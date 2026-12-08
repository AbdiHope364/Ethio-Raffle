import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { prisma } from '@ethioluck/database';
import { RaffleStatus, AuditAction, UserRole } from '@ethioluck/types';
import { CreateRaffleDto } from './dto/create-raffle.dto';
import { UpdateRaffleDto } from './dto/update-raffle.dto';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class RaffleService {
  private async getApprovedSellerProfile(userId: string) {
    const seller = await prisma.sellerProfile.findUnique({
      where: { userId },
    });

    if (!seller || seller.status !== ('APPROVED' as any)) {
      throw new ForbiddenException('Only approved sellers with verified status can create or manage raffles');
    }

    return seller;
  }

  async createRaffle(userId: string, dto: CreateRaffleDto) {
    const seller = await this.getApprovedSellerProfile(userId);

    const baseSlug = slugify(dto.title);
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

    const raffle = await prisma.raffle.create({
      data: {
        sellerProfileId: seller.id,
        title: dto.title,
        slug: uniqueSlug,
        category: dto.category || 'GENERAL',
        description: dto.description,
        ticketPrice: dto.ticketPrice,
        totalTickets: dto.totalTickets,
        maxTicketsPerUser: dto.maxTicketsPerUser || 100,
        status: RaffleStatus.DRAFT as any,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        drawDate: dto.drawDate ? new Date(dto.drawDate) : new Date(dto.endDate),
        prizes: {
          create: dto.prizes.map((p, idx) => ({
            tier: p.tier || idx + 1,
            title: p.title,
            description: p.description,
            prizeType: p.prizeType as any,
            cashValue: p.cashValue,
            imageUrl: p.imageUrl,
          })),
        },
        rules: dto.rules
          ? {
              create: dto.rules.map((r) => ({
                ruleKey: r.ruleKey,
                ruleValue: r.ruleValue,
              })),
            }
          : undefined,
      },
      include: {
        prizes: true,
        rules: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.RAFFLE_CREATED as any,
        entityType: 'Raffle',
        entityId: raffle.id,
        changesJson: JSON.stringify({ title: dto.title, ticketPrice: dto.ticketPrice }),
      },
    });

    return raffle;
  }

  async editRaffle(userId: string, raffleId: string, dto: UpdateRaffleDto) {
    const seller = await this.getApprovedSellerProfile(userId);
    const existing = await prisma.raffle.findUnique({ where: { id: raffleId } });

    if (!existing) {
      throw new NotFoundException('Raffle not found');
    }

    if (existing.sellerProfileId !== seller.id) {
      throw new ForbiddenException('You can only edit your own raffles');
    }

    if (!['DRAFT', 'SUBMITTED', 'REJECTED'].includes(existing.status)) {
      throw new BadRequestException(`Cannot edit raffle while in status ${existing.status}`);
    }

    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: {
        title: dto.title,
        category: dto.category,
        description: dto.description,
        ticketPrice: dto.ticketPrice,
        totalTickets: dto.totalTickets,
        maxTicketsPerUser: dto.maxTicketsPerUser,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        drawDate: dto.drawDate ? new Date(dto.drawDate) : undefined,
      },
      include: {
        prizes: true,
        rules: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.RAFFLE_UPDATED as any,
        entityType: 'Raffle',
        entityId: raffleId,
      },
    });

    return updated;
  }

  async submitRaffle(userId: string, raffleId: string) {
    const seller = await this.getApprovedSellerProfile(userId);
    const raffle = await prisma.raffle.findUnique({
      where: { id: raffleId },
      include: { prizes: true },
    });

    if (!raffle || raffle.sellerProfileId !== seller.id) {
      throw new ForbiddenException('You can only submit your own raffles');
    }

    if (raffle.prizes.length === 0) {
      throw new BadRequestException('Raffle must have at least 1 prize configured before submission');
    }

    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: { status: RaffleStatus.SUBMITTED as any },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.RAFFLE_SUBMITTED as any,
        entityType: 'Raffle',
        entityId: raffleId,
      },
    });

    return updated;
  }

  async approveRaffle(adminUserId: string, raffleId: string) {
    const raffle = await prisma.raffle.findUnique({ where: { id: raffleId } });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    const now = new Date();
    const newStatus = raffle.startDate <= now ? RaffleStatus.ACTIVE : RaffleStatus.SCHEDULED;

    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: { status: newStatus as any },
    });

    await prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: AuditAction.RAFFLE_APPROVED as any,
        entityType: 'Raffle',
        entityId: raffleId,
        changesJson: JSON.stringify({ newStatus }),
      },
    });

    return updated;
  }

  async publishRaffle(userId: string, raffleId: string) {
    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: { status: RaffleStatus.ACTIVE as any },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.RAFFLE_PUBLISHED as any,
        entityType: 'Raffle',
        entityId: raffleId,
      },
    });

    return updated;
  }

  async pauseRaffle(userId: string, raffleId: string) {
    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: { status: RaffleStatus.PAUSED as any },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.RAFFLE_PAUSED as any,
        entityType: 'Raffle',
        entityId: raffleId,
      },
    });

    return updated;
  }

  async closeRaffle(userId: string, raffleId: string) {
    const updated = await prisma.raffle.update({
      where: { id: raffleId },
      data: { status: RaffleStatus.SALES_CLOSED as any },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.RAFFLE_CLOSED as any,
        entityType: 'Raffle',
        entityId: raffleId,
      },
    });

    return updated;
  }

  async getRaffles(status?: RaffleStatus, category?: string) {
    return prisma.raffle.findMany({
      where: {
        status: status ? (status as any) : (RaffleStatus.ACTIVE as any),
        category: category ? category : undefined,
      },
      include: {
        prizes: true,
        sellerProfile: {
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
        prizes: true,
        rules: true,
        sellerProfile: {
          include: {
            business: true,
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
