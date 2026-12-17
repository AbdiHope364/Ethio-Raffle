import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { prisma } from '@raffle/database';
import { RaffleStatus, TicketStatus } from '@raffle/types';
import { ReserveTicketDto } from './dto/reserve-ticket.dto';
import { ConfirmTicketDto } from './dto/confirm-ticket.dto';

const RESERVATION_MINUTES = 5;

function padTicketNumber(num: number, maxDigits = 5): string {
  return String(num).padStart(maxDigits, '0');
}

@Injectable()
export class TicketService {
  /**
   * Expire unpaid purchase orders and release their reserved ticket rows.
   * Only RESERVED tickets linked to expired PENDING orders are deleted.
   */
  async cleanupExpiredReservations(raffleId?: string) {
    const now = new Date();

    const expiredOrders = await prisma.purchaseOrder.findMany({
      where: {
        raffleId: raffleId || undefined,
        status: 'PENDING',
        expiresAt: { lte: now },
      },
      select: { id: true },
    });

    if (expiredOrders.length === 0) {
      return 0;
    }

    const orderIds = expiredOrders.map((order) => order.id);

    await prisma.$transaction(async (tx) => {
      await tx.ticket.deleteMany({
        where: {
          purchaseOrderId: { in: orderIds },
          status: TicketStatus.RESERVED,
        },
      });

      await tx.purchaseOrder.updateMany({
        where: {
          id: { in: orderIds },
          status: 'PENDING',
        },
        data: { status: 'EXPIRED' },
      });
    });

    return expiredOrders.length;
  }

  async getTicketPool(
    raffleId: string,
    offset = 1,
    limit = 100,
  ) {
    if (!Number.isInteger(offset) || offset < 1) {
      throw new BadRequestException('Offset must be a positive integer');
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
      throw new BadRequestException('Limit must be between 1 and 500');
    }

    await this.cleanupExpiredReservations(raffleId);

    const raffle = await prisma.raffle.findUnique({
      where: { id: raffleId },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    const now = new Date();
    const end = Math.min(offset + limit - 1, raffle.totalTickets);

    const tickets = await prisma.ticket.findMany({
      where: {
        raffleId,
        ticketNumber: { gte: offset, lte: end },
        status: {
          in: [
            TicketStatus.SOLD,
            TicketStatus.CONFIRMED,
            TicketStatus.WINNER,
            TicketStatus.RESERVED,
          ],
        },
      },
      select: {
        ticketNumber: true,
        status: true,
        reservedUntil: true,
      },
    });

    const soldCount = await prisma.ticket.count({
      where: {
        raffleId,
        status: {
          in: [
            TicketStatus.SOLD,
            TicketStatus.CONFIRMED,
            TicketStatus.WINNER,
          ],
        },
      },
    });

    const activeReservedCount = await prisma.ticket.count({
      where: {
        raffleId,
        status: TicketStatus.RESERVED,
        reservedUntil: { gt: now },
      },
    });

    const ticketMap = new Map(
      tickets.map((ticket) => [ticket.ticketNumber, ticket]),
    );

    const pool: Array<{
      ticketNumber: string;
      status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
      expiresInSeconds: number | undefined;
    }> = [];

    for (let number = offset; number <= end; number++) {
      const ticket = ticketMap.get(number);

      let status: 'AVAILABLE' | 'RESERVED' | 'SOLD' = 'AVAILABLE';
      let expiresInSeconds: number | undefined;

      if (
        ticket &&
        [
          TicketStatus.SOLD,
          TicketStatus.CONFIRMED,
          TicketStatus.WINNER,
        ].includes(ticket.status as TicketStatus)
      ) {
        status = 'SOLD';
      } else if (
        ticket?.status === TicketStatus.RESERVED &&
        ticket.reservedUntil &&
        ticket.reservedUntil > now
      ) {
        status = 'RESERVED';
        expiresInSeconds = Math.max(
          0,
          Math.floor(
            (ticket.reservedUntil.getTime() - now.getTime()) / 1000,
          ),
        );
      }

      pool.push({
        ticketNumber: padTicketNumber(number),
        status,
        expiresInSeconds,
      });
    }

    return {
      raffleId: raffle.id,
      raffleTitle: raffle.title,
      pricePerTicket: raffle.ticketPrice,
      totalTickets: raffle.totalTickets,
      soldCount,
      reservedCount: activeReservedCount,
      availableCount: Math.max(
        0,
        raffle.totalTickets - soldCount - activeReservedCount,
      ),
      pool,
    };
  }

  async reserveTickets(userId: string, dto: ReserveTicketDto) {
    if (!dto.ticketNumbers || dto.ticketNumbers.length === 0) {
      throw new BadRequestException(
        'At least one ticket number must be selected',
      );
    }

    await this.cleanupExpiredReservations(dto.raffleId);

    const raffle = await prisma.raffle.findUnique({
      where: { id: dto.raffleId },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    if (raffle.status !== RaffleStatus.ACTIVE) {
      throw new BadRequestException(
        `Ticket sales are not active for this raffle (Status: ${raffle.status})`,
      );
    }

    if (dto.ticketNumbers.length > raffle.maxTicketsPerUser) {
      throw new BadRequestException(
        `Cannot reserve more than ${raffle.maxTicketsPerUser} tickets per transaction`,
      );
    }

    const numbers = dto.ticketNumbers.map((value) => {
      const normalized = value.trim();

      if (!/^\d+$/.test(normalized)) {
        throw new BadRequestException(
          `Invalid ticket number: ${value}`,
        );
      }

      const number = Number(normalized);

      if (
        !Number.isSafeInteger(number) ||
        number < 1 ||
        number > raffle.totalTickets
      ) {
        throw new BadRequestException(
          `Ticket number ${value} is outside the valid range`,
        );
      }

      return number;
    });

    if (new Set(numbers).size !== numbers.length) {
      throw new BadRequestException(
        'Duplicate ticket numbers in reservation request',
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, phone: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + RESERVATION_MINUTES * 60 * 1000,
    );

    const totalAmount = numbers.length * raffle.ticketPrice;
    const orderNumber = `PUR-${Date.now()}-${randomUUID().slice(0, 8)}`;

    try {
      const reservation = await prisma.$transaction(async (tx) => {
        // Check all requested numbers before creating the order.
        const existingTickets = await tx.ticket.findMany({
          where: {
            raffleId: raffle.id,
            ticketNumber: { in: numbers },
          },
          select: {
            ticketNumber: true,
            status: true,
            reservedUntil: true,
          },
        });

        if (existingTickets.length > 0) {
          const unavailable = existingTickets
            .map((ticket) => padTicketNumber(ticket.ticketNumber))
            .join(', ');

          throw new ConflictException(
            `These ticket numbers are no longer available: ${unavailable}`,
          );
        }

        const order = await tx.purchaseOrder.create({
          data: {
            orderNumber,
            customerPhone: user.phone,
            userId: user.id,
            raffleId: raffle.id,
            quantity: numbers.length,
            unitPrice: raffle.ticketPrice,
            totalAmount,
            status: 'PENDING',
            expiresAt,
          },
        });

        // The unique (raffleId, ticketNumber) constraint protects
        // against concurrent reservations of the same ticket.
        for (const ticketNumber of numbers) {
          await tx.ticket.create({
            data: {
              raffleId: raffle.id,
              purchaseOrderId: order.id,
              userId: user.id,
              customerPhone: user.phone,
              ticketNumber,
              purchaseMethod: 'ONLINE',
              status: TicketStatus.RESERVED,
              reservedUntil: expiresAt,
              reservedByPhone: user.phone,
            },
          });
        }

        return order;
      });

      return {
        reservationId: reservation.id,
        orderNumber: reservation.orderNumber,
        raffleId: raffle.id,
        ticketNumbers: numbers.map((number) =>
          padTicketNumber(number),
        ),
        count: numbers.length,
        pricePerTicket: raffle.ticketPrice,
        totalAmount,
        expiresAt: reservation.expiresAt,
        remainingSeconds: RESERVATION_MINUTES * 60,
      };
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      // Prisma unique constraint conflict: another request reserved
      // one or more of these numbers first.
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'One or more selected tickets were just reserved by another buyer. Refresh the ticket pool and try again.',
        );
      }

      throw error;
    }
  }

  async getReservationStatus(reservationId: string) {
    await this.cleanupExpiredReservations();

    const reservation = await prisma.purchaseOrder.findUnique({
      where: { id: reservationId },
      include: {
        tickets: {
          select: {
            ticketNumber: true,
            status: true,
          },
        },
      },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    const now = new Date();
    const remainingSeconds = Math.max(
      0,
      Math.floor(
        (reservation.expiresAt.getTime() - now.getTime()) / 1000,
      ),
    );

    return {
      reservationId: reservation.id,
      orderNumber: reservation.orderNumber,
      raffleId: reservation.raffleId,
      ticketNumbers: reservation.tickets.map((ticket) =>
        padTicketNumber(ticket.ticketNumber),
      ),
      totalAmount: reservation.totalAmount,
      status: reservation.status,
      expiresAt: reservation.expiresAt,
      remainingSeconds,
      isExpired:
        reservation.status === 'EXPIRED' ||
        (reservation.status === 'PENDING' && remainingSeconds === 0),
    };
  }

  /**
   * Deliberately disabled.
   *
   * A client request cannot prove that a payment succeeded.
   * Ticket issuance must be performed by verified, idempotent
   * payment-provider fulfillment after payment verification.
   */
  async confirmReservationPayment(
    _userId: string,
    _dto: ConfirmTicketDto,
  ): Promise<never> {
    throw new BadRequestException(
      'Direct payment confirmation is disabled. Tickets are issued only after the payment provider confirms a successful payment.',
    );
  }
}
