import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { prisma } from '@ethioluck/database';
import { ClaimStatus, PayoutStatus, AuditAction } from '@ethioluck/types';
import { LedgerService } from '../ledger/ledger.service';
import { ClaimPrizeDto, ReviewClaimDto } from './dto/claim-prize.dto';

@Injectable()
export class WinnerService {
  constructor(private readonly ledgerService: LedgerService) {}

  /**
   * Winner Dashboard: Get all prizes won by current user
   */
  async getMyWinnings(userId: string) {
    const winners = await prisma.winner.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        prize: true,
        ticket: {
          include: {
            raffle: true,
          },
        },
        claim: {
          include: {
            payout: true,
          },
        },
      },
    });

    return winners.map((w) => ({
      winnerId: w.id,
      raffleId: w.ticket.raffleId,
      raffleTitle: w.ticket.raffle.title,
      ticketNumber: w.ticket.ticketNumber,
      rank: w.rank,
      prize: {
        prizeId: w.prize.id,
        title: w.prize.title,
        description: w.prize.description,
        prizeType: w.prize.prizeType,
        cashValue: w.prize.cashValue,
        imageUrl: w.prize.imageUrl,
      },
      claim: w.claim
        ? {
            claimId: w.claim.id,
            claimCode: w.claim.claimCode,
            status: w.claim.status,
            claimedAt: w.claim.claimedAt,
            expiresAt: w.claim.expiresAt,
            payout: w.claim.payout || null,
          }
        : null,
      dashboardCard: {
        headline: 'Congratulations! You won!',
        prizeTitle: w.prize.title,
        raffleTitle: w.ticket.raffle.title,
        ticketDisplay: `#${w.ticket.ticketNumber}`,
        canClaim: w.claim ? w.claim.status === ('UNCLAIMED' as any) : false,
      },
    }));
  }

  /**
   * Initiate Prize Claim with mandatory Identity Verification check
   */
  async initiatePrizeClaim(userId: string, dto: ClaimPrizeDto) {
    const claim = await prisma.prizeClaim.findUnique({
      where: { claimCode: dto.claimCode },
      include: {
        winner: {
          include: {
            user: true,
            prize: true,
            ticket: { include: { raffle: true } },
          },
        },
      },
    });

    if (!claim) {
      throw new NotFoundException('Invalid or non-existent prize claim code');
    }

    if (claim.winner.userId !== userId) {
      throw new UnauthorizedException('You are not authorized to claim this prize');
    }

    const now = new Date();
    if (claim.expiresAt <= now || claim.status === ('EXPIRED' as any)) {
      throw new BadRequestException('Prize claim period has expired');
    }

    if (claim.status !== ('UNCLAIMED' as any)) {
      throw new BadRequestException(`Prize claim is already in status '${claim.status}'`);
    }

    // MANDATORY IDENTITY VERIFICATION CHECK
    if (!claim.winner.user.isVerified) {
      throw new BadRequestException(
        'Identity verification required. Please submit Fayda/Government ID verification before claiming your prize.',
      );
    }

    // Update claim status to PENDING_VERIFICATION
    const updatedClaim = await prisma.prizeClaim.update({
      where: { id: claim.id },
      data: {
        status: ClaimStatus.PENDING_VERIFICATION as any,
      },
    });

    // Notify user
    await prisma.notification.create({
      data: {
        userId,
        title: 'Prize Claim Submitted',
        message: `Your claim for '${claim.winner.prize.title}' (${claim.winner.ticket.raffle.title}) has been submitted for admin verification.`,
        channel: 'IN_APP',
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.PRIZE_CLAIMED as any,
        entityType: 'PRIZE_CLAIM',
        entityId: claim.id,
        changesJson: JSON.stringify({
          claimCode: claim.claimCode,
          prizeTitle: claim.winner.prize.title,
          payoutMethod: dto.payoutMethod || 'DEFAULT',
        }),
      },
    });

    return {
      claimId: updatedClaim.id,
      claimCode: updatedClaim.claimCode,
      status: updatedClaim.status,
      message: 'Prize claim submitted successfully. Pending admin review & payout approval.',
    };
  }

  /**
   * Admin Review & Approval for Prize Claim (calculates 15% Ethiopian tax for cash > 1,000 ETB and processes net payout)
   */
  async adminReviewClaim(adminUserId: string, dto: ReviewClaimDto) {
    const claim = await prisma.prizeClaim.findUnique({
      where: { id: dto.prizeClaimId },
      include: {
        winner: {
          include: {
            user: true,
            prize: true,
            ticket: { include: { raffle: true } },
          },
        },
      },
    });

    if (!claim) {
      throw new NotFoundException('Prize claim not found');
    }

    if (dto.action === 'REJECT') {
      const rejectedClaim = await prisma.prizeClaim.update({
        where: { id: claim.id },
        data: {
          status: ClaimStatus.REJECTED as any,
        },
      });

      await prisma.notification.create({
        data: {
          userId: claim.winner.userId,
          title: 'Prize Claim Rejected',
          message: `Your prize claim for '${claim.winner.prize.title}' was rejected. Reason: ${dto.notes || 'Verification failed'}`,
          channel: 'IN_APP',
        },
      });

      return {
        claimId: rejectedClaim.id,
        status: rejectedClaim.status,
        action: 'REJECTED',
      };
    }

    // APPROVE Action
    const taxConfig = await this.ledgerService.getTaxConfiguration();
    const grossAmount = claim.winner.prize.cashValue || 0.0;

    // Calculate 15% Ethiopian Tax on cash prizes above threshold (1,000 ETB)
    let taxDeducted = 0.0;
    if (
      claim.winner.prize.prizeType === 'CASH' &&
      taxConfig.vatEnabled &&
      grossAmount >= taxConfig.thresholdAmount
    ) {
      taxDeducted = grossAmount * (taxConfig.ratePercent / 100.0);
    }

    const netAmount = Math.max(0, grossAmount - taxDeducted);
    const payoutMethod = 'DIRECT_WALLET_DEPOSIT';

    // Create PrizePayout record
    const payout = await prisma.prizePayout.create({
      data: {
        prizeClaimId: claim.id,
        grossAmount,
        taxDeducted,
        netAmount,
        payoutMethod,
        status: PayoutStatus.PROCESSING as any,
      },
    });

    // If cash prize, deposit net amount to Winner's Wallet via LedgerService
    if (claim.winner.prize.prizeType === 'CASH' && netAmount > 0) {
      await this.ledgerService.depositToWallet(claim.winner.userId, {
        amount: netAmount,
        paymentReference: `PRIZE_PAYOUT_${payout.id}`,
      });
    }

    // Update Payout and Claim status to PAID_OUT
    await prisma.prizePayout.update({
      where: { id: payout.id },
      data: {
        status: PayoutStatus.SUCCESSFUL as any,
        processedAt: new Date(),
      },
    });

    const approvedClaim = await prisma.prizeClaim.update({
      where: { id: claim.id },
      data: {
        status: ClaimStatus.PAID_OUT as any,
        claimedAt: new Date(),
      },
    });

    // Log notification & audit trail
    await prisma.notification.create({
      data: {
        userId: claim.winner.userId,
        title: 'Prize Payout Approved & Paid!',
        message: `Congratulations! Your prize '${claim.winner.prize.title}' has been approved. Net amount of ${netAmount} ETB (Gross: ${grossAmount} ETB, Tax: ${taxDeducted} ETB) has been credited to your wallet.`,
        channel: 'IN_APP',
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: AuditAction.PAYOUT_PROCESSED as any,
        entityType: 'PRIZE_PAYOUT',
        entityId: payout.id,
        changesJson: JSON.stringify({
          winnerUserId: claim.winner.userId,
          grossAmount,
          taxDeducted,
          netAmount,
          payoutMethod,
        }),
      },
    });

    return {
      claimId: approvedClaim.id,
      status: approvedClaim.status,
      payoutId: payout.id,
      grossAmount,
      taxDeducted,
      netAmount,
      payoutStatus: PayoutStatus.SUCCESSFUL,
      message: 'Prize claim approved and net payout processed successfully.',
    };
  }

  /**
   * Get all claims for Admin review queue
   */
  async getAdminClaimsQueue() {
    return prisma.prizeClaim.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        winner: {
          include: {
            user: { select: { id: true, name: true, phone: true, isVerified: true } },
            prize: true,
            ticket: { include: { raffle: true } },
          },
        },
        payout: true,
      },
    });
  }

  /**
   * Get user claim history
   */
  async getMyClaims(userId: string) {
    return prisma.prizeClaim.findMany({
      where: { winner: { userId } },
      orderBy: { createdAt: 'desc' },
      include: {
        winner: {
          include: { prize: true, ticket: { include: { raffle: true } } },
        },
        payout: true,
      },
    });
  }
}
