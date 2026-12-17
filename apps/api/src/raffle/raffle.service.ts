import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { prisma } from '@raffle/database';
import { RaffleStatus, AuditAction } from '@raffle/types';
import { CreateRaffleDto } from './dto/create-raffle.dto';
import { UpdateRaffleDto } from './dto/update-raffle.dto';

@Injectable()
export class RaffleService {
  private async getApprovedSeller(userId: string) {
    const seller = await prisma.seller.findUnique({
      where: { userId },
    });

    if (!seller || seller.status !== 'APPROVED') {
      throw new ForbiddenException(
        'Only approved sellers can create or manage raffles',
      );
    }

    return seller;
  }

  private async getActorType(userId: string): Promise<string> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    return ['ADMIN', 'SUPER_ADMIN', 'DRAW_ADMIN'].includes(user.role)
      ? 'ADMIN'
      : 'SELLER';
  }

  private async writeAudit(
    actorId: string,
    action: AuditAction,
    raffleId: string,
    afterState?: unknown,
    beforeState?: unknown,
  ) {
    await prisma.auditLog.create({
      data: {
        actorId,
        actorType: await this.getActorType(actorId),
        action,
        entityType: 'RAFFLE',
        entityId: raffleId,
        beforeState: beforeState
          ? JSON.stringify(beforeState)
          : undefined,
        afterState: afterState
          ? JSON.stringify(afterState)
          : undefined,
      },
    });
  }

  private validateRaffleDto(dto: CreateRaffleDto) {
    if (!dto.prizes || dto.prizes.length !== 1) {
      throw new BadRequestException(
        'The current database supports exactly one primary prize per raffle',
      );
    }

    if (dto.rules && dto.rules.length > 0) {
      throw new BadRequestException(
        'Raffle rules are not supported by the current database schema',
      );
    }

    const prize = dto.prizes[0];

    if (!prize.title || !prize.imageUrl) {
      throw new BadRequestException(
        'The primary prize requires a title and image URL',
      );
    }

    if (!Number.isFinite(dto.ticketPrice) || dto.ticketPrice <= 0) {
      throw new BadRequestException('Ticket price must be greater than zero');
    }

    if (!Number.isInteger(dto.totalTickets) || dto.totalTickets <= 0) {
      throw new BadRequestException('Total tickets must be a positive integer');
    }

    const startDate = new Date(dto.startDate);
    const drawDate = new Date(dto.drawDate || dto.endDate);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(drawDate.getTime())
    ) {
      throw new BadRequestException('Invalid raffle date');
    }

    if (drawDate <= startDate) {
      throw new BadRequestException(
        'Draw date must be later than the start date',
      );
    }

    if (!Number.isFinite(prize.cashValue) || prize.cashValue < 0) {
      throw new BadRequestException('Prize value cannot be negative');
    }
  }

  private getRaffleData(dto: CreateRaffleDto) {
    const prize = dto.prizes[0];

    return {
      title: dto.title,
      description: [
        dto.description,
        prize.description,
      ]
        .filter(Boolean)
        .join('\n\n'),
      category: dto.category || prize.prizeType,
      prizeName: prize.title,
      prizeImage: prize.imageUrl!,
      declaredMarketValue: prize.cashValue,
      prizeValue: prize.cashValue,
      ticketPrice: dto.ticketPrice,
      totalTickets: dto.totalTickets,
      maxTicketsPerUser: dto.maxTicketsPerUser ?? 100,
      drawDate: new Date(dto.drawDate || dto.endDate),
    };
  }

  private async getOwnedRaffle(userId: string, raffleId: string) {
    const seller = await this.getApprovedSeller(userId);

    const raffle = await prisma.raffle.findUnique({
      where: { id: raffleId },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    if (raffle.sellerId !== seller.id) {
      throw new ForbiddenException('You can only manage your own raffles');
    }

    return raffle;
  }

  async createRaffle(userId: string, dto: CreateRaffleDto) {
    const seller = await this.getApprovedSeller(userId);

    this.validateRaffleDto(dto);

    const raffle = await prisma.raffle.create({
      data: {
        sellerId: seller.id,
        ...this.getRaffleData(dto),
        status: RaffleStatus.DRAFT,
        moderationStatus: 'PENDING_APPROVAL',
      },
    });

    await this.writeAudit(
      userId,
      AuditAction.RAFFLE_CREATED,
      raffle.id,
      {
        title: raffle.title,
        ticketPrice: raffle.ticketPrice,
        totalTickets: raffle.totalTickets,
        prizeName: raffle.prizeName,
        prizeValue: raffle.prizeValue,
      },
    );

    return raffle;
  }

  async editRaffle(
    userId: string,
    raffleId: string,
    dto: UpdateRaffleDto,
  ) {
    const existing = await this.getOwnedRaffle(userId, raffleId);

    if (!['DRAFT', 'SUBMITTED'].includes(existing.status)) {
      throw new BadRequestException(
        `Cannot edit raffle while in status ${existing.status}`,
      );
    }

    this.validateRaffleDto(dto);

    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: this.getRaffleData(dto),
    });

    await this.writeAudit(
      userId,
      AuditAction.RAFFLE_UPDATED,
      raffleId,
      updated,
      existing,
    );

    return updated;
  }

  async submitRaffle(userId: string, raffleId: string) {
    const raffle = await this.getOwnedRaffle(userId, raffleId);

    if (!['DRAFT', 'REJECTED'].includes(raffle.status)) {
      throw new BadRequestException(
        `Cannot submit raffle while in status ${raffle.status}`,
      );
    }

    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: {
        status: RaffleStatus.SUBMITTED,
        moderationStatus: 'PENDING_APPROVAL',
      },
    });

    await this.writeAudit(
      userId,
      AuditAction.RAFFLE_SUBMITTED,
      raffleId,
      { status: updated.status },
    );

    return updated;
  }

  async approveRaffle(adminUserId: string, raffleId: string) {
    const actorType = await this.getActorType(adminUserId);

    if (actorType !== 'ADMIN') {
      throw new ForbiddenException('Only administrators can approve raffles');
    }

    const raffle = await prisma.raffle.findUnique({
      where: { id: raffleId },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    if (raffle.status !== 'SUBMITTED') {
      throw new BadRequestException(
        `Cannot approve raffle while in status ${raffle.status}`,
      );
    }

    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: {
        status: RaffleStatus.APPROVED,
        moderationStatus: 'APPROVED',
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: adminUserId,
        actorType: 'ADMIN',
        action: AuditAction.RAFFLE_APPROVED,
        entityType: 'RAFFLE',
        entityId: raffleId,
        beforeState: JSON.stringify({ status: raffle.status }),
        afterState: JSON.stringify({ status: updated.status }),
      },
    });

    return updated;
  }

  async publishRaffle(userId: string, raffleId: string) {
    const raffle = await this.getOwnedRaffle(userId, raffleId);

    if (raffle.status !== 'APPROVED') {
      throw new BadRequestException(
        'Only approved raffles can be published',
      );
    }

    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: { status: RaffleStatus.ACTIVE },
    });

    await this.writeAudit(
      userId,
      AuditAction.RAFFLE_PUBLISHED,
      raffleId,
      { status: updated.status },
    );

    return updated;
  }

  async pauseRaffle(userId: string, raffleId: string) {
    const raffle = await this.getOwnedRaffle(userId, raffleId);

    if (raffle.status !== 'ACTIVE') {
      throw new BadRequestException('Only active raffles can be paused');
    }

    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: { status: RaffleStatus.PAUSED },
    });

    await this.writeAudit(
      userId,
      AuditAction.RAFFLE_PAUSED,
      raffleId,
      { status: updated.status },
    );

    return updated;
  }

  async closeRaffle(userId: string, raffleId: string) {
    const raffle = await this.getOwnedRaffle(userId, raffleId);

    if (!['ACTIVE', 'PAUSED'].includes(raffle.status)) {
      throw new BadRequestException(
        `Cannot close raffle while in status ${raffle.status}`,
      );
    }

    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: { status: RaffleStatus.SALES_CLOSED },
    });

    await this.writeAudit(
      userId,
      AuditAction.RAFFLE_CLOSED,
      raffleId,
      { status: updated.status },
    );

    return updated;
  }

  async getRaffles(status?: RaffleStatus, category?: string) {
    return prisma.raffle.findMany({
      where: {
        status: status ?? RaffleStatus.ACTIVE,
        category: category || undefined,
      },
      include: {
        seller: {
          select: {
            businessName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getRaffleById(raffleId: string) {
    const raffle = await prisma.raffle.findUnique({
      where: { id: raffleId },
      include: {
        seller: {
          select: {
            id: true,
            businessName: true,
            rating: true,
          },
        },
      },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    return raffle;
  }
}
