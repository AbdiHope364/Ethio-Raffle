import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { createHash } from 'crypto';
import { prisma } from '@raffle/database';
import { ClaimPrizeDto, ReviewClaimDto } from './dto/claim-prize.dto';

@Injectable()
export class WinnerService {
  /**
   * Get raffles won by the current user.
   * Winner information is stored directly on the Raffle model.
   */
  async getMyWinnings(userId: string) {
    const raffles = await prisma.raffle.findMany({
      where: { winnerUserId: userId },
      include: {
        redemption: true,
        tickets: {
          where: { status: 'WINNER' },
          take: 1,
        },
      },
      orderBy: { drawnAt: 'desc' },
    });

    return raffles.map((raffle) => {
      const ticket =
        raffle.tickets.find(
          (item) => item.id === raffle.winnerTicketId,
        ) ?? raffle.tickets[0];

      const redemption = raffle.redemption;

      return {
        winnerId: raffle.id,
        raffleId: raffle.id,
        raffleTitle: raffle.title,
        ticketNumber: ticket?.ticketNumber ?? raffle.winningTicketNumber,
        prize: {
          title: raffle.prizeName,
          description: raffle.description,
          prizeType: raffle.category === 'CASH' ? 'CASH' : 'ITEM',
          cashValue: raffle.cashEquivalentAmount,
          imageUrl: raffle.prizeImage,
        },
        claim: redemption
          ? {
              claimId: redemption.id,
              claimCode: redemption.claimQrCode,
              status: redemption.deliveryStatus,
              choice: redemption.choice,
              createdAt: redemption.createdAt,
              expiresAt: redemption.autoReleaseDeadline,
              qrScannedTimestamp: redemption.qrScannedTimestamp,
              disputeReason: redemption.disputeReason,
            }
          : null,
        dashboardCard: {
          headline: 'Congratulations! You won!',
          prizeTitle: raffle.prizeName,
          raffleTitle: raffle.title,
          ticketDisplay: ticket
            ? `#${ticket.ticketNumber}`
            : raffle.winningTicketNumber
              ? `#${raffle.winningTicketNumber}`
              : '—',
          canClaim:
            !!redemption &&
            redemption.deliveryStatus === 'PENDING_SELECTION',
        },
      };
    });
  }

  /**
   * Submit a winner's claim using the secure QR claim token.
   * This does not trigger a payout or release seller escrow.
   */
  async initiatePrizeClaim(userId: string, dto: ClaimPrizeDto) {
    if (!dto.claimCode?.trim()) {
      throw new BadRequestException('A valid claim code is required');
    }

    const claim = await prisma.redemption.findUnique({
      where: { claimQrCode: dto.claimCode.trim() },
      include: { raffle: true },
    });

    if (!claim) {
      throw new NotFoundException('Invalid or non-existent prize claim code');
    }

    if (claim.winnerUserId !== userId) {
      throw new UnauthorizedException(
        'You are not authorized to claim this prize',
      );
    }

    const suppliedHash = createHash('sha256')
      .update(dto.claimCode.trim())
      .digest('hex');

    if (suppliedHash !== claim.claimQrHash) {
      throw new UnauthorizedException('Claim code verification failed');
    }

    if (claim.autoReleaseDeadline <= new Date()) {
      throw new BadRequestException('Prize claim period has expired');
    }

    if (claim.deliveryStatus !== 'PENDING_SELECTION') {
      throw new ConflictException(
        `This claim is already in status '${claim.deliveryStatus}'`,
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        isVerified: true,
        kycStatus: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Winner account not found');
    }

    if (!user.isVerified && user.kycStatus !== 'VERIFIED') {
      throw new BadRequestException(
        'Identity verification is required before claiming your prize. Please complete Fayda/government ID verification.',
      );
    }

    const updatedClaim = await prisma.$transaction(async (tx) => {
      const updated = await tx.redemption.update({
        where: { id: claim.id },
        data: {
          deliveryStatus: 'QR_GENERATED',
        },
      });

      await tx.notification.create({
        data: {
          userId,
          customerPhone: claim.winnerPhone,
          raffleId: claim.raffleId,
          title: 'Prize Claim Submitted',
          message: `Your claim for '${claim.raffle.prizeName}' in '${claim.raffle.title}' has been submitted.`,
          type: 'PRIZE_CLAIM',
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: userId,
          actorType: 'USER',
          action: 'PRIZE_CLAIMED',
          entityType: 'REDEMPTION',
          entityId: claim.id,
          afterState: JSON.stringify({
            deliveryStatus: updated.deliveryStatus,
            raffleId: claim.raffleId,
          }),
        },
      });

      return updated;
    });

    return {
      claimId: updatedClaim.id,
      claimCode: updatedClaim.claimQrCode,
      status: updatedClaim.deliveryStatus,
      message:
        'Prize claim submitted. Delivery verification is pending.',
    };
  }

  /**
   * Admin review of an existing redemption.
   * Approval is only possible after delivery has been verified.
   * This does not itself transfer money or settle escrow.
   */
  async adminReviewClaim(adminUserId: string, dto: ReviewClaimDto) {
    const claim = await prisma.redemption.findUnique({
      where: { id: dto.prizeClaimId },
      include: { raffle: true },
    });

    if (!claim) {
      throw new NotFoundException('Prize claim not found');
    }

    if (claim.deliveryStatus === 'AUTO_APPROVED') {
      throw new ConflictException('This claim has already been approved');
    }

    if (dto.action === 'REJECT') {
      const reason = dto.notes?.trim() || 'Verification failed';

      const rejectedClaim = await prisma.$transaction(async (tx) => {
        const updated = await tx.redemption.update({
          where: { id: claim.id },
          data: {
            deliveryStatus: 'DISPUTED',
            disputeReason: reason,
            disputedAt: new Date(),
          },
        });

        await tx.notification.create({
          data: {
            userId: claim.winnerUserId,
            customerPhone: claim.winnerPhone,
            raffleId: claim.raffleId,
            title: 'Prize Claim Disputed',
            message: `Your claim for '${claim.raffle.prizeName}' requires further review. Reason: ${reason}`,
            type: 'PRIZE_CLAIM',
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: adminUserId,
            actorType: 'ADMIN',
            action: 'PRIZE_CLAIM_REJECTED',
            entityType: 'REDEMPTION',
            entityId: claim.id,
            beforeState: JSON.stringify({
              deliveryStatus: claim.deliveryStatus,
            }),
            afterState: JSON.stringify({
              deliveryStatus: updated.deliveryStatus,
              disputeReason: reason,
            }),
          },
        });

        return updated;
      });

      return {
        claimId: rejectedClaim.id,
        status: rejectedClaim.deliveryStatus,
        action: 'REJECTED',
        message: 'Claim marked as disputed for further resolution.',
      };
    }

    if (dto.action !== 'APPROVE') {
      throw new BadRequestException('Unsupported claim review action');
    }

    if (claim.deliveryStatus !== 'VERIFIED_COMPLETE') {
      throw new BadRequestException(
        'Delivery must be verified before admin approval. No payout or escrow release has been performed.',
      );
    }

    const approvedClaim = await prisma.$transaction(async (tx) => {
      const updated = await tx.redemption.update({
        where: { id: claim.id },
        data: {
          deliveryStatus: 'AUTO_APPROVED',
        },
      });

      await tx.notification.create({
        data: {
          userId: claim.winnerUserId,
          customerPhone: claim.winnerPhone,
          raffleId: claim.raffleId,
          title: 'Prize Delivery Approved',
          message: `Delivery verification for '${claim.raffle.prizeName}' has been approved.`,
          type: 'PRIZE_CLAIM',
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: adminUserId,
          actorType: 'ADMIN',
          action: 'PRIZE_DELIVERY_APPROVED',
          entityType: 'REDEMPTION',
          entityId: claim.id,
          beforeState: JSON.stringify({
            deliveryStatus: claim.deliveryStatus,
          }),
          afterState: JSON.stringify({
            deliveryStatus: updated.deliveryStatus,
          }),
        },
      });

      return updated;
    });

    return {
      claimId: approvedClaim.id,
      status: approvedClaim.deliveryStatus,
      action: 'APPROVED',
      escrowSettled: false,
      payoutProcessed: false,
      message:
        'Delivery verification approved. Financial settlement remains a separate workflow.',
    };
  }

  /**
   * Admin queue of all winner redemptions.
   */
  async getAdminClaimsQueue() {
    return prisma.redemption.findMany({
      include: {
        raffle: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get redemption history for the current winner.
   */
  async getMyClaims(userId: string) {
    return prisma.redemption.findMany({
      where: { winnerUserId: userId },
      include: {
        raffle: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
