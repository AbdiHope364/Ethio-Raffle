import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { prisma } from '@ethioluck/database';
import { ReservationStatus, TicketStatus, RaffleStatus } from '@ethioluck/types';
import { ReserveTicketDto } from './dto/reserve-ticket.dto';
import { ConfirmTicketDto } from './dto/confirm-ticket.dto';

function padTicketNumber(num: number | string, maxDigits: number = 5): string {
  const digits = typeof num === 'number' ? num.toString() : num;
  return digits.padStart(maxDigits, '0');
}

export interface TicketPoolItem {
  ticketNumber: string;
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
  expiresInSeconds?: number;
}

@Injectable()
export class TicketService {
  async cleanupExpiredReservations(raffleId?: string) {
    const now = new Date();
    const expiredReservations = await prisma.ticketReservation.findMany({
      where: {
        raffleId: raffleId ? raffleId : undefined,
        status: ReservationStatus.PENDING as any,
        expiresAt: { lte: now },
      },
    });

    if (expiredReservations.length > 0) {
      await prisma.ticketReservation.updateMany({
        where: {
          id: { in: expiredReservations.map((r) => r.id) },
        },
        data: {
          status: ReservationStatus.EXPIRED as any,
        },
      });
    }

    return expiredReservations.length;
  }

  async getTicketPool(raffleId: string, offset: number = 1, limit: number = 100) {
    await this.cleanupExpiredReservations(raffleId);

    const raffle = await prisma.raffle.findUnique({
      where: { id: raffleId },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    const now = new Date();

    const soldTickets = await prisma.ticket.findMany({
      where: {
        raffleId,
        status: TicketStatus.SOLD as any,
      },
      select: { ticketNumber: true },
    });
    const soldSet = new Set(soldTickets.map((t) => t.ticketNumber));

    const activeReservations = await prisma.ticketReservation.findMany({
      where: {
        raffleId,
        status: ReservationStatus.PENDING as any,
        expiresAt: { gt: now },
      },
      select: { ticketNumbers: true, expiresAt: true },
    });

    const reservedSet = new Set<string>();
    const reservationExpiryMap = new Map<string, number>();

    for (const res of activeReservations) {
      const secondsLeft = Math.max(0, Math.floor((res.expiresAt.getTime() - now.getTime()) / 1000));
      for (const num of res.ticketNumbers) {
        reservedSet.add(num);
        reservationExpiryMap.set(num, secondsLeft);
      }
    }

    const end = Math.min(offset + limit - 1, raffle.totalTickets);
    const pool: TicketPoolItem[] = [];

    for (let i = offset; i <= end; i++) {
      const ticketNum = padTicketNumber(i, 5);
      let status: 'AVAILABLE' | 'RESERVED' | 'SOLD' = 'AVAILABLE';
      let expiresInterval: number | undefined = undefined;

      if (soldSet.has(ticketNum)) {
        status = 'SOLD';
      } else if (reservedSet.has(ticketNum)) {
        status = 'RESERVED';
        expiresInterval = reservationExpiryMap.get(ticketNum);
      }

      pool.push({
        ticketNumber: ticketNum,
        status,
        expiresInSeconds: expiresInterval,
      });
    }

    return {
      raffleId: raffle.id,
      raffleTitle: raffle.title,
      pricePerTicket: raffle.ticketPrice,
      totalTickets: raffle.totalTickets,
      soldCount: soldSet.size,
      reservedCount: reservedSet.size,
      availableCount: raffle.totalTickets - (soldSet.size + reservedSet.size),
      pool,
    };
  }

  async reserveTickets(userId: string, dto: ReserveTicketDto) {
    await this.cleanupExpiredReservations(dto.raffleId);

    if (!dto.ticketNumbers || dto.ticketNumbers.length === 0) {
      throw new BadRequestException('At least one ticket number must be selected');
    }

    const raffle = await prisma.raffle.findUnique({
      where: { id: dto.raffleId },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    if (raffle.status !== ('ACTIVE' as any)) {
      throw new BadRequestException(`Ticket sales are not active for this raffle (Status: ${raffle.status})`);
    }

    if (dto.ticketNumbers.length > raffle.maxTicketsPerUser) {
      throw new BadRequestException(`Cannot reserve more than ${raffle.maxTicketsPerUser} tickets per transaction`);
    }

    const formattedNumbers = dto.ticketNumbers.map((n) => padTicketNumber(n, 5));

    const uniqueSubmission = new Set(formattedNumbers);
    if (uniqueSubmission.size !== formattedNumbers.length) {
      throw new BadRequestException('Duplicate ticket numbers in reservation request');
    }

    const now = new Date();

    const existingSold = await prisma.ticket.findMany({
      where: {
        raffleId: dto.raffleId,
        ticketNumber: { in: formattedNumbers },
        status: TicketStatus.SOLD as any,
      },
    });

    if (existingSold.length > 0) {
      const taken = existingSold.map((t) => t.ticketNumber).join(', ');
      throw new ConflictException(`The following ticket(s) are already SOLD: ${taken}`);
    }

    const activeReservations = await prisma.ticketReservation.findMany({
      where: {
        raffleId: dto.raffleId,
        status: ReservationStatus.PENDING as any,
        expiresAt: { gt: now },
      },
    });

    for (const res of activeReservations) {
      for (const num of formattedNumbers) {
        if (res.ticketNumbers.includes(num)) {
          throw new ConflictException(`Ticket number ${num} is currently RESERVED by another buyer`);
        }
      }
    }

    const totalAmount = formattedNumbers.length * raffle.ticketPrice;
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    const reservation = await prisma.ticketReservation.create({
      data: {
        raffleId: dto.raffleId,
        userId,
        ticketNumbers: formattedNumbers,
        ticketCount: formattedNumbers.length,
        totalAmount,
        status: ReservationStatus.PENDING as any,
        expiresAt,
      },
    });

    return {
      reservationId: reservation.id,
      raffleId: raffle.id,
      ticketNumbers: formattedNumbers,
      count: formattedNumbers.length,
      pricePerTicket: raffle.ticketPrice,
      totalAmount,
      expiresAt: reservation.expiresAt,
      remainingSeconds: 300,
    };
  }

  async getReservationStatus(reservationId: string) {
    await this.cleanupExpiredReservations();

    const reservation = await prisma.ticketReservation.findUnique({
      where: { id: reservationId },
      include: { raffle: true },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    const now = new Date();
    const remainingSeconds = Math.max(0, Math.floor((reservation.expiresAt.getTime() - now.getTime()) / 1000));

    return {
      reservationId: reservation.id,
      raffleId: reservation.raffleId,
      ticketNumbers: reservation.ticketNumbers,
      totalAmount: reservation.totalAmount,
      status: reservation.status,
      expiresAt: reservation.expiresAt,
      remainingSeconds,
      isExpired: remainingSeconds === 0 || reservation.status === ('EXPIRED' as any),
    };
  }

  async confirmReservationPayment(userId: string, dto: ConfirmTicketDto) {
    const reservation = await prisma.ticketReservation.findUnique({
      where: { id: dto.reservationId },
      include: { raffle: true },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    if (reservation.userId !== userId) {
      throw new BadRequestException('Unauthorized to confirm this reservation');
    }

    const now = new Date();
    if (reservation.expiresAt <= now || reservation.status === ('EXPIRED' as any)) {
      throw new BadRequestException('Reservation timer has expired. Please select tickets again.');
    }

    if (reservation.status === ('CONFIRMED' as any)) {
      throw new BadRequestException('Reservation has already been confirmed & paid');
    }

    const createdTickets = await prisma.$transaction(async (tx) => {
      const tickets: any[] = [];

      for (const ticketNum of reservation.ticketNumbers) {
        const ticket = await tx.ticket.upsert({
          where: {
            raffleId_ticketNumber: {
              raffleId: reservation.raffleId,
              ticketNumber: ticketNum,
            },
          },
          update: {
            buyerId: userId,
            agentId: dto.agentId || null,
            status: TicketStatus.SOLD as any,
            purchasedAt: new Date(),
            ticketReservationId: reservation.id,
          },
          create: {
            raffleId: reservation.raffleId,
            buyerId: userId,
            agentId: dto.agentId || null,
            ticketNumber: ticketNum,
            price: reservation.raffle.ticketPrice,
            status: TicketStatus.SOLD as any,
            purchasedAt: new Date(),
            ticketReservationId: reservation.id,
          },
        });
        tickets.push(ticket);
      }

      await tx.ticketReservation.update({
        where: { id: reservation.id },
        data: { status: ReservationStatus.CONFIRMED as any },
      });

      const updatedRaffle = await tx.raffle.update({
        where: { id: reservation.raffleId },
        data: {
          soldTickets: { increment: reservation.ticketNumbers.length },
        },
      });

      if (updatedRaffle.soldTickets >= updatedRaffle.totalTickets) {
        await tx.raffle.update({
          where: { id: reservation.raffleId },
          data: { status: RaffleStatus.SALES_CLOSED as any },
        });
      }

      return tickets;
    });

    return {
      success: true,
      message: `${createdTickets.length} ticket(s) confirmed and issued successfully`,
      tickets: createdTickets,
    };
  }
}
