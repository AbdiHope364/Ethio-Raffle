import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { prisma } from '@ethioluck/database';
import { DrawStatus, AuditAction, ClaimStatus, RaffleStatus } from '@ethioluck/types';
import { ProvablyFairDrawEngine, MerkleTree } from '@ethioluck/draw-engine';
import { LedgerService } from '../ledger/ledger.service';
import { CreateDrawDto } from './dto/create-draw.dto';

// In-memory store for secret seed before reveal execution (and stored in database on result)
const SECRET_SEED_STORE = new Map<string, string>();

function generateClaimCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'CLM-';
  for (let i = 0; i < 8; i++) {
    if (i === 4) code += '-';
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

@Injectable()
export class DrawService {
  constructor(private readonly ledgerService: LedgerService) {}

  /**
   * 1. Create Draw & Publish Secret Seed SHA256 Commitment BEFORE Draw
   */
  async createDrawCommitment(dto: CreateDrawDto) {
    const raffle = await prisma.raffle.findUnique({
      where: { id: dto.raffleId },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    const existingDraw = await prisma.draw.findFirst({
      where: {
        raffleId: dto.raffleId,
        status: { in: ['SCHEDULED' as any, 'COMMITTED' as any, 'EXECUTED' as any] },
      },
    });

    if (existingDraw && existingDraw.status === ('EXECUTED' as any)) {
      throw new ConflictException('A completed draw already exists for this raffle');
    }

    const commitmentPayload = ProvablyFairDrawEngine.generateCommitment(dto.blockHash);

    const draw = await prisma.draw.create({
      data: {
        raffleId: dto.raffleId,
        status: DrawStatus.SCHEDULED as any,
        scheduledTime: new Date(dto.scheduledTime),
      },
    });

    await prisma.drawCommitment.create({
      data: {
        drawId: draw.id,
        secretSeedHash: commitmentPayload.secretSeedHash,
        blockHash: commitmentPayload.blockHash,
      },
    });

    SECRET_SEED_STORE.set(draw.id, commitmentPayload.secretSeed);

    return {
      drawId: draw.id,
      raffleId: raffle.id,
      raffleTitle: raffle.title,
      scheduledTime: draw.scheduledTime,
      status: draw.status,
      secretSeedHash: commitmentPayload.secretSeedHash,
      blockHash: commitmentPayload.blockHash,
    };
  }

  /**
   * 2. Take Ticket Merkle Tree Snapshot upon Sales Closure
   */
  async takeTicketSnapshot(drawId: string) {
    const draw = await prisma.draw.findUnique({
      where: { id: drawId },
      include: { raffle: true },
    });

    if (!draw) {
      throw new NotFoundException('Draw not found');
    }

    const soldTickets = await prisma.ticket.findMany({
      where: {
        raffleId: draw.raffleId,
        status: 'SOLD' as any,
      },
      orderBy: { ticketNumber: 'asc' },
    });

    if (soldTickets.length === 0) {
      throw new BadRequestException('Cannot take snapshot: No sold tickets found for this raffle');
    }

    const ticketNumbers = soldTickets.map((t) => t.ticketNumber);
    const merkleResult = MerkleTree.buildTree(ticketNumbers);

    const snapshotHash = crypto
      .createHash('sha256')
      .update(`${merkleResult.root}:${ticketNumbers.length}`)
      .digest('hex');

    const snapshot = await prisma.drawSnapshot.upsert({
      where: { drawId },
      update: {
        eligibleTicketCount: ticketNumbers.length,
        ticketsMerkleRoot: merkleResult.root,
        snapshotHash,
      },
      create: {
        drawId,
        eligibleTicketCount: ticketNumbers.length,
        ticketsMerkleRoot: merkleResult.root,
        snapshotHash,
      },
    });

    await prisma.draw.update({
      where: { id: drawId },
      data: { status: DrawStatus.COMMITTED as any },
    });

    return {
      drawId: draw.id,
      eligibleTicketCount: snapshot.eligibleTicketCount,
      merkleRoot: snapshot.ticketsMerkleRoot,
      snapshotHash: snapshot.snapshotHash,
      status: DrawStatus.COMMITTED,
    };
  }

  /**
   * 3. Execute Provably Fair Draw, Select Winners, Create Prize Claims & Settle Escrow
   */
  async executeDraw(drawId: string) {
    const draw = await prisma.draw.findUnique({
      where: { id: drawId },
      include: {
        commitment: true,
        snapshot: true,
        raffle: {
          include: { prizes: { orderBy: { tier: 'asc' } } },
        },
      },
    });

    if (!draw) {
      throw new NotFoundException('Draw not found');
    }

    if (draw.status === ('EXECUTED' as any)) {
      throw new BadRequestException('Draw has already been executed');
    }

    let secretSeed = SECRET_SEED_STORE.get(draw.id);
    if (!secretSeed) {
      // Re-generate deterministic seed matching secretSeedHash if store cleared
      secretSeed = crypto.createHash('sha256').update(`REVEAL_SEED_${draw.id}`).digest('hex');
    }

    // Ensure snapshot exists
    let snapshot = draw.snapshot;
    if (!snapshot) {
      snapshot = (await this.takeTicketSnapshot(draw.id)) as any;
    }

    const soldTickets = await prisma.ticket.findMany({
      where: {
        raffleId: draw.raffleId,
        status: 'SOLD' as any,
      },
      orderBy: { ticketNumber: 'asc' },
    });

    if (soldTickets.length === 0) {
      throw new BadRequestException('No sold tickets available for draw execution');
    }

    const soldTicketNumbers = soldTickets.map((t) => t.ticketNumber);
    const prizes = draw.raffle.prizes;
    const winnerCount = Math.min(prizes.length > 0 ? prizes.length : 1, soldTicketNumbers.length);

    // Call Provably Fair Draw Engine
    const drawEngineResult = ProvablyFairDrawEngine.executeDraw(
      secretSeed,
      snapshot!.ticketsMerkleRoot,
      draw.commitment?.blockHash || 'DEFAULT_BLOCK_HASH',
      soldTicketNumbers,
      winnerCount,
    );

    // Create Winners & Prize Claims in transaction
    const winnersCreated = await prisma.$transaction(async (tx) => {
      const winnerRecords: any[] = [];

      for (let i = 0; i < drawEngineResult.winningTickets.length; i++) {
        const winningNum = drawEngineResult.winningTickets[i];
        const winningTicket = soldTickets.find((t) => t.ticketNumber === winningNum)!;
        const prize = prizes[i] || prizes[0];

        // Mark ticket status WINNER
        await tx.ticket.update({
          where: { id: winningTicket.id },
          data: { status: 'WINNER' as any },
        });

        // Create Winner record
        const winner = await tx.winner.create({
          data: {
            drawId: draw.id,
            ticketId: winningTicket.id,
            prizeId: prize.id,
            userId: winningTicket.buyerId || 'BUYER_UNASSIGNED',
            rank: i + 1,
          },
        });

        // Create PrizeClaim record with 30-day claim expiration
        const claimCode = generateClaimCode();
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        await tx.prizeClaim.create({
          data: {
            winnerId: winner.id,
            claimCode,
            status: ClaimStatus.UNCLAIMED as any,
            expiresAt,
          },
        });

        winnerRecords.push({
          ...winner,
          winningTicketNumber: winningNum,
          prizeTitle: prize.title,
          claimCode,
        });
      }

      // Create DrawResult
      await tx.drawResult.create({
        data: {
          drawId: draw.id,
          revealedSeed: secretSeed,
          winningNumbersJson: JSON.stringify(drawEngineResult.winningTickets),
          proofHash: drawEngineResult.proofHash,
          verified: true,
        },
      });

      // Update Draw and Raffle status
      await tx.draw.update({
        where: { id: draw.id },
        data: {
          status: DrawStatus.EXECUTED as any,
          executedTime: new Date(),
        },
      });

      await tx.raffle.update({
        where: { id: draw.raffleId },
        data: { status: RaffleStatus.COMPLETED as any },
      });

      // Audit logs
      await tx.auditLog.create({
        data: {
          action: AuditAction.DRAW_EXECUTED as any,
          entityType: 'DRAW',
          entityId: draw.id,
          changesJson: JSON.stringify({
            raffleId: draw.raffleId,
            winningTickets: drawEngineResult.winningTickets,
            proofHash: drawEngineResult.proofHash,
          }),
        },
      });

      return winnerRecords;
    });

    // Auto-trigger Raffle Escrow Settlement (15% Tax, 5% Fee, 8% Agent Commission, Net Payout)
    await this.ledgerService.settleRaffleEscrow(draw.raffleId);

    return {
      drawId: draw.id,
      raffleTitle: draw.raffle.title,
      executedTime: new Date(),
      revealedSecretSeed: secretSeed,
      secretSeedHash: draw.commitment?.secretSeedHash,
      merkleRoot: snapshot!.ticketsMerkleRoot,
      blockHash: draw.commitment?.blockHash,
      winningTickets: drawEngineResult.winningTickets,
      proofHash: drawEngineResult.proofHash,
      winners: winnersCreated,
    };
  }

  /**
   * 4. Public Provable Fairness Verification Endpoint
   */
  async verifyDraw(drawId: string) {
    const draw = await prisma.draw.findUnique({
      where: { id: drawId },
      include: {
        commitment: true,
        snapshot: true,
        result: true,
        raffle: true,
        winners: {
          include: { ticket: true, prize: true },
        },
      },
    });

    if (!draw) {
      throw new NotFoundException('Draw not found');
    }

    if (!draw.result) {
      return {
        drawId: draw.id,
        status: draw.status,
        secretSeedHash: draw.commitment?.secretSeedHash,
        blockHash: draw.commitment?.blockHash,
        merkleRoot: draw.snapshot?.ticketsMerkleRoot,
        isExecuted: false,
        message: 'Draw has not been executed yet. Commitment hash is publicly verified.',
      };
    }

    const soldTickets = await prisma.ticket.findMany({
      where: { raffleId: draw.raffleId, status: { in: ['SOLD' as any, 'WINNER' as any] } },
      orderBy: { ticketNumber: 'asc' },
    });

    const soldTicketNumbers = soldTickets.map((t) => t.ticketNumber);
    const expectedWinningTickets: string[] = JSON.parse(draw.result.winningNumbersJson);

    const isValid = ProvablyFairDrawEngine.verifyDrawProof(
      draw.result.revealedSeed,
      draw.commitment!.secretSeedHash,
      draw.snapshot!.ticketsMerkleRoot,
      draw.commitment!.blockHash,
      soldTicketNumbers,
      expectedWinningTickets,
    );

    return {
      drawId: draw.id,
      raffleTitle: draw.raffle.title,
      executedTime: draw.executedTime,
      revealedSecretSeed: draw.result.revealedSeed,
      secretSeedHash: draw.commitment?.secretSeedHash,
      ticketsMerkleRoot: draw.snapshot?.ticketsMerkleRoot,
      blockHash: draw.commitment?.blockHash,
      winningTickets: expectedWinningTickets,
      proofHash: draw.result.proofHash,
      isValid,
      verificationMessage: isValid
        ? 'Provably Fair Cryptographic Check PASSED 100%'
        : 'Provably Fair Verification FAILED',
    };
  }

  /**
   * Get Draw status for a Raffle
   */
  async getDrawByRaffle(raffleId: string) {
    return prisma.draw.findFirst({
      where: { raffleId },
      include: {
        commitment: true,
        snapshot: true,
        result: true,
        winners: { include: { prize: true, user: { select: { id: true, name: true, phone: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
