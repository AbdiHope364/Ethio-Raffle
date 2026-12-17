import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { prisma } from '@raffle/database';
import { AuditAction, RaffleStatus } from '@raffle/types';
import { ProvablyFairDrawEngine, MerkleTree } from '@raffle/draw-engine';
import { CreateDrawDto } from './dto/create-draw.dto';

@Injectable()
export class DrawService {
  /**
   * Publish the commitment before executing the draw.
   * The secret seed is stored internally and is not returned publicly.
   */
  async createDrawCommitment(dto: CreateDrawDto) {
    const raffle = await prisma.raffle.findUnique({
      where: { id: dto.raffleId },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    if (raffle.commitHash || raffle.drawnAt) {
      throw new ConflictException('A draw commitment already exists for this raffle');
    }

    const commitment = ProvablyFairDrawEngine.generateCommitment(dto.blockHash);

    const updated = await prisma.raffle.update({
      where: { id: raffle.id },
      data: {
        commitHash: commitment.secretSeedHash,
        secretSeed: commitment.secretSeed,
        publicEntropy: commitment.blockHash,
        drawScheduledTime: new Date(dto.scheduledTime),
        status: RaffleStatus.DRAW_PENDING,
      },
    });

    return {
      drawId: updated.id,
      raffleId: updated.id,
      raffleTitle: updated.title,
      scheduledTime: updated.drawScheduledTime,
      status: updated.status,
      secretSeedHash: commitment.secretSeedHash,
      blockHash: commitment.blockHash,
    };
  }

  /**
   * Freeze the eligible ticket universe before the draw.
   * The route's drawId parameter is the raffle ID.
   */
  async takeTicketSnapshot(drawId: string) {
    const raffle = await prisma.raffle.findUnique({
      where: { id: drawId },
      include: { drawSnapshot: true },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    if (!raffle.commitHash || !raffle.secretSeed || !raffle.publicEntropy) {
      throw new BadRequestException('Publish the draw commitment before taking a snapshot');
    }

    if (raffle.drawSnapshot) {
      throw new ConflictException('An immutable ticket snapshot already exists');
    }

    const tickets = await prisma.ticket.findMany({
      where: { raffleId: raffle.id, status: 'CONFIRMED' },
      orderBy: { ticketNumber: 'asc' },
    });

    if (tickets.length === 0) {
      throw new BadRequestException('Cannot take snapshot: no confirmed tickets found');
    }

    const ticketNumbers = tickets.map((ticket) => String(ticket.ticketNumber));
    const merkleRoot = MerkleTree.buildTree(ticketNumbers).root;

    const snapshotHash = crypto
      .createHash('sha256')
      .update(`${raffle.id}:${merkleRoot}:${raffle.commitHash}`)
      .digest('hex');

    const snapshot = await prisma.drawSnapshot.create({
      data: {
        raffleId: raffle.id,
        snapshotNumber: `SNAP-${Date.now()}-${raffle.id.slice(0, 8)}`,
        totalTickets: raffle.totalTickets,
        soldTickets: tickets.length,
        eligibleTicketCount: tickets.length,
        ticketUniverseHash: merkleRoot,
        commitmentHash: raffle.commitHash,
        secretSeedHash: raffle.commitHash,
        publicEntropy: raffle.publicEntropy,
        algorithmVersion: 'SHA-256-COMMIT-REVEAL-v2',
        snapshotHash,
      },
    });

    return {
      drawId: raffle.id,
      raffleId: raffle.id,
      eligibleTicketCount: snapshot.eligibleTicketCount,
      merkleRoot: snapshot.ticketUniverseHash,
      snapshotHash: snapshot.snapshotHash,
      status: 'SNAPSHOT_LOCKED',
    };
  }

  /**
   * Execute one provably fair winner selection.
   * Seller escrow settlement and prize delivery remain separate workflows.
   */
  async executeDraw(drawId: string) {
    const raffle = await prisma.raffle.findUnique({
      where: { id: drawId },
      include: {
        drawSnapshot: true,
        drawAudit: true,
      },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    if (raffle.drawnAt || raffle.drawAudit) {
      throw new ConflictException('This raffle draw has already been executed');
    }

    if (!raffle.secretSeed || !raffle.commitHash || !raffle.publicEntropy) {
      throw new BadRequestException('Draw commitment is missing');
    }

    if (!raffle.drawSnapshot) {
      throw new BadRequestException('Take the immutable ticket snapshot before execution');
    }

    const tickets = await prisma.ticket.findMany({
      where: { raffleId: raffle.id, status: 'CONFIRMED' },
      orderBy: { ticketNumber: 'asc' },
    });

    if (tickets.length === 0) {
      throw new BadRequestException('No confirmed tickets available for the draw');
    }

    if (tickets.length !== raffle.drawSnapshot.eligibleTicketCount) {
      throw new ConflictException('Eligible ticket count changed after snapshot creation');
    }

    const ticketNumbers = tickets.map((ticket) => String(ticket.ticketNumber));
    const currentMerkleRoot = MerkleTree.buildTree(ticketNumbers).root;

    if (currentMerkleRoot !== raffle.drawSnapshot.ticketUniverseHash) {
      throw new ConflictException('Ticket universe does not match the locked snapshot');
    }

    const drawResult = ProvablyFairDrawEngine.executeDraw(
      raffle.secretSeed,
      raffle.drawSnapshot.ticketUniverseHash,
      raffle.publicEntropy,
      ticketNumbers,
      1,
    );

    const winningTicketNumber = Number(drawResult.winningTickets[0]);
    const winningTicket = tickets.find(
      (ticket) => ticket.ticketNumber === winningTicketNumber,
    );

    if (!winningTicket) {
      throw new BadRequestException('Draw engine returned an unknown winning ticket');
    }

    const seedHash = crypto
      .createHash('sha256')
      .update(raffle.secretSeed)
      .digest('hex');

    if (seedHash !== raffle.commitHash) {
      throw new ConflictException('Secret seed does not match the published commitment');
    }

    const executedAt = new Date();

    await prisma.$transaction(async (tx) => {
      await tx.ticket.update({
        where: { id: winningTicket.id },
        data: { status: 'WINNER' },
      });

      await tx.raffle.update({
        where: { id: raffle.id },
        data: {
          status: RaffleStatus.COMPLETED,
          drawnAt: executedAt,
          revealedSeed: raffle.secretSeed,
          winningTicketNumber,
          winnerTicketId: winningTicket.id,
          winnerUserId: winningTicket.userId,
        },
      });

      await tx.drawAudit.create({
        data: {
          raffleId: raffle.id,
          commitHash: raffle.commitHash!,
          secretSeed: raffle.secretSeed!,
          publicEntropy: raffle.publicEntropy,
          totalSoldTickets: tickets.length,
          winningTicketNumber,
          formulaDescription: JSON.stringify({
            algorithm: 'SHA-256-COMMIT-REVEAL-v2',
            merkleRoot: raffle.drawSnapshot!.ticketUniverseHash,
            proofHash: drawResult.proofHash,
            finalSeedHash: drawResult.finalSeedHash,
            winningTicketNumber,
          }),
        },
      });

      await tx.auditLog.create({
        data: {
          actorType: 'SYSTEM',
          action: AuditAction.DRAW_EXECUTED,
          entityType: 'RAFFLE',
          entityId: raffle.id,
          afterState: JSON.stringify({
            winningTicketNumber,
            winningTicketId: winningTicket.id,
            proofHash: drawResult.proofHash,
          }),
        },
      });
    });

    return {
      drawId: raffle.id,
      raffleId: raffle.id,
      raffleTitle: raffle.title,
      executedTime: executedAt,
      revealedSecretSeed: raffle.secretSeed,
      secretSeedHash: raffle.commitHash,
      merkleRoot: raffle.drawSnapshot.ticketUniverseHash,
      blockHash: raffle.publicEntropy,
      winningTicketNumber,
      proofHash: drawResult.proofHash,
      winner: {
        ticketId: winningTicket.id,
        ticketNumber: winningTicket.ticketNumber,
        userId: winningTicket.userId,
      },
      escrowSettled: false,
    };
  }

  /**
   * Public verification of the commitment, snapshot and winning ticket.
   */
  async verifyDraw(drawId: string) {
    const raffle = await prisma.raffle.findUnique({
      where: { id: drawId },
      include: {
        drawSnapshot: true,
        drawAudit: true,
        winnerUser: {
          select: { id: true, fullName: true, phone: true },
        },
      },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    if (!raffle.drawSnapshot || !raffle.commitHash) {
      return {
        drawId: raffle.id,
        status: raffle.status,
        isExecuted: false,
        message: 'Draw commitment or ticket snapshot has not been created.',
      };
    }

    if (!raffle.drawAudit || !raffle.revealedSeed || !raffle.winningTicketNumber) {
      return {
        drawId: raffle.id,
        status: raffle.status,
        secretSeedHash: raffle.commitHash,
        merkleRoot: raffle.drawSnapshot.ticketUniverseHash,
        isExecuted: false,
        message: 'Draw has not been executed yet.',
      };
    }

    const tickets = await prisma.ticket.findMany({
      where: {
        raffleId: raffle.id,
        status: { in: ['CONFIRMED', 'WINNER'] },
      },
      orderBy: { ticketNumber: 'asc' },
    });

    const ticketNumbers = tickets.map((ticket) => String(ticket.ticketNumber));

    const isValid = ProvablyFairDrawEngine.verifyDrawProof(
      raffle.revealedSeed,
      raffle.commitHash,
      raffle.drawSnapshot.ticketUniverseHash,
      raffle.publicEntropy || '',
      ticketNumbers,
      [String(raffle.winningTicketNumber)],
    );

    return {
      drawId: raffle.id,
      raffleTitle: raffle.title,
      executedTime: raffle.drawnAt,
      revealedSecretSeed: raffle.revealedSeed,
      secretSeedHash: raffle.commitHash,
      merkleRoot: raffle.drawSnapshot.ticketUniverseHash,
      blockHash: raffle.publicEntropy,
      winningTicketNumber: raffle.winningTicketNumber,
      isValid,
      verificationMessage: isValid
        ? 'Provably fair verification passed.'
        : 'Provably fair verification failed.',
    };
  }

  /**
   * Get draw information without exposing the unrevealed secret seed.
   */
  async getDrawByRaffle(raffleId: string) {
    const raffle = await prisma.raffle.findUnique({
      where: { id: raffleId },
      include: {
        drawSnapshot: true,
        drawAudit: true,
        winnerUser: {
          select: { id: true, fullName: true, phone: true },
        },
      },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    const { secretSeed: _privateSeed, ...publicRaffle } = raffle;

    return {
      ...publicRaffle,
      drawId: raffle.id,
      isExecuted: Boolean(raffle.drawnAt),
    };
  }
}
