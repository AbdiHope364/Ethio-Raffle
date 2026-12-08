import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { prisma } from '@ethioluck/database';
import { PaymentProvider, PaymentStatus, AuditAction } from '@ethioluck/types';
import { TicketService } from '../ticket/ticket.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { IPaymentProvider } from './interfaces/payment-provider.interface';
import { TelebirrProviderService } from './providers/telebirr.provider';
import { CbeBirrProviderService } from './providers/cbe-birr.provider';
import { ChapaProviderService } from './providers/chapa.provider';
import { BoaProviderService } from './providers/boa.provider';
import { FlutterwaveProviderService } from './providers/flutterwave.provider';
import { MockSandboxProviderService } from './providers/mock-sandbox.provider';

@Injectable()
export class PaymentService {
  private readonly providers: Map<PaymentProvider, IPaymentProvider>;

  constructor(
    private readonly ticketService: TicketService,
    private readonly telebirrProvider: TelebirrProviderService,
    private readonly cbeBirrProvider: CbeBirrProviderService,
    private readonly chapaProvider: ChapaProviderService,
    private readonly boaProvider: BoaProviderService,
    private readonly flutterwaveProvider: FlutterwaveProviderService,
    private readonly mockSandboxProvider: MockSandboxProviderService,
  ) {
    this.providers = new Map<PaymentProvider, IPaymentProvider>([
      [PaymentProvider.TELEBIRR, this.telebirrProvider],
      [PaymentProvider.CBE_BIRR, this.cbeBirrProvider],
      [PaymentProvider.CHAPA, this.chapaProvider],
      [PaymentProvider.BOA, this.boaProvider],
      [PaymentProvider.FLUTTERWAVE, this.flutterwaveProvider],
      [PaymentProvider.MOCK_SANDBOX, this.mockSandboxProvider],
    ]);
  }

  private getProvider(provider: PaymentProvider): IPaymentProvider {
    const handler = this.providers.get(provider);
    if (!handler) {
      throw new BadRequestException(`Payment provider '${provider}' is not supported`);
    }
    return handler;
  }

  async initiatePayment(userId: string, dto: InitiatePaymentDto) {
    const reservation = await prisma.ticketReservation.findUnique({
      where: { id: dto.reservationId },
      include: { raffle: true, user: true },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    if (reservation.userId !== userId) {
      throw new BadRequestException('Unauthorized to pay for this reservation');
    }

    const now = new Date();
    if (reservation.expiresAt <= now || reservation.status === ('EXPIRED' as any)) {
      throw new BadRequestException('Reservation has expired. Please select new tickets.');
    }

    if (reservation.status === ('CONFIRMED' as any)) {
      throw new BadRequestException('Reservation is already paid & confirmed');
    }

    const reference = `PAY-ETH-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const payment = await prisma.payment.create({
      data: {
        userId,
        reservationId: reservation.id,
        amount: reservation.totalAmount,
        currency: 'ETB',
        provider: dto.provider as any,
        reference,
        status: PaymentStatus.INITIATED as any,
      },
    });

    const providerHandler = this.getProvider(dto.provider);
    const initResult = await providerHandler.initiate({
      paymentId: payment.id,
      reference,
      amount: reservation.totalAmount,
      currency: 'ETB',
      userPhone: reservation.user.phone,
      userEmail: reservation.user.email || undefined,
      userName: reservation.user.name || undefined,
      description: `Raffle Ticket Purchase - ${reservation.raffle.title} (${reservation.ticketNumbers.length} tickets)`,
      returnUrl: dto.returnUrl,
    });

    await prisma.paymentAttempt.create({
      data: {
        paymentId: payment.id,
        providerTxRef: initResult.providerTxRef,
        rawRequest: JSON.stringify(dto),
        rawResponse: JSON.stringify(initResult.rawResponse),
        status: PaymentStatus.PENDING as any,
      },
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: PaymentStatus.PENDING as any },
    });

    return {
      paymentId: payment.id,
      reference: payment.reference,
      reservationId: reservation.id,
      amount: payment.amount,
      currency: payment.currency,
      provider: payment.provider,
      checkoutUrl: initResult.checkoutUrl,
      qrPayload: initResult.qrPayload,
      status: PaymentStatus.PENDING,
      expiresAt: reservation.expiresAt,
    };
  }

  async handleWebhook(provider: PaymentProvider, headers: Record<string, any>, payload: any) {
    const rawPayloadStr = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const signature = headers['x-signature'] || headers['x-chapa-signature'] || headers['verif-hash'] || null;

    const webhookLog = await prisma.paymentWebhook.create({
      data: {
        provider: provider as any,
        eventPayload: rawPayloadStr,
        signature: signature ? String(signature) : null,
        processed: false,
      },
    });

    const providerHandler = this.getProvider(provider);
    const verification = await providerHandler.verifyWebhook(headers, payload);

    if (!verification.isValid) {
      return {
        processed: false,
        error: 'Invalid webhook signature or tampered payload',
      };
    }

    const reference = verification.paymentReference;
    if (!reference) {
      return {
        processed: false,
        error: 'Payment reference missing from webhook payload',
      };
    }

    const payment = await prisma.payment.findUnique({
      where: { reference },
      include: { user: true },
    });

    if (!payment) {
      return {
        processed: false,
        error: `Payment with reference '${reference}' not found`,
      };
    }

    await prisma.paymentWebhook.update({
      where: { id: webhookLog.id },
      data: { paymentId: payment.id },
    });

    if (payment.status === (PaymentStatus.SUCCESSFUL as any)) {
      return {
        processed: true,
        message: 'Payment was already processed successfully',
        status: PaymentStatus.SUCCESSFUL,
      };
    }

    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: verification.status as any },
    });

    await prisma.paymentAttempt.create({
      data: {
        paymentId: payment.id,
        providerTxRef: verification.providerTxRef,
        rawRequest: JSON.stringify(headers),
        rawResponse: JSON.stringify(verification.rawPayload),
        status: verification.status as any,
      },
    });

    if (verification.status === PaymentStatus.SUCCESSFUL) {
      let targetReservation = payment.reservationId
        ? await prisma.ticketReservation.findUnique({
            where: { id: payment.reservationId },
          })
        : null;

      if (!targetReservation) {
        targetReservation = await prisma.ticketReservation.findFirst({
          where: {
            userId: payment.userId,
            totalAmount: payment.amount,
            status: 'PENDING' as any,
          },
          orderBy: { createdAt: 'desc' },
        });
      }

      if (targetReservation) {
        try {
          await this.ticketService.confirmReservationPayment(payment.userId, {
            reservationId: targetReservation.id,
          });

          await prisma.auditLog.create({
            data: {
              userId: payment.userId,
              action: AuditAction.TICKET_PURCHASED as any,
              entityType: 'PAYMENT',
              entityId: payment.id,
              changesJson: JSON.stringify({
                paymentId: payment.id,
                reference: payment.reference,
                reservationId: targetReservation.id,
                ticketsCount: targetReservation.ticketCount,
                amount: payment.amount,
                provider,
              }),
            },
          });
        } catch (err: any) {
          // Late-payment recovery policy:
          // Payment arrived after reservation expired and tickets were taken
          await prisma.payment.update({
            where: { id: payment.id },
            data: { status: PaymentStatus.SETTLED_PENDING_REFUND as any },
          });

          await prisma.auditLog.create({
            data: {
              userId: payment.userId,
              action: AuditAction.PAYMENT_REFUNDED as any,
              entityType: 'PAYMENT',
              entityId: payment.id,
              changesJson: JSON.stringify({
                error: err.message,
                reason: 'Late payment after reservation expiry; tickets unavailable. Flagged for refund.',
                amount: payment.amount,
                provider,
              }),
            },
          });
        }
      }

      await prisma.paymentWebhook.update({
        where: { id: webhookLog.id },
        data: { processed: true },
      });
    }

    return {
      processed: true,
      reference: payment.reference,
      status: verification.status,
      message: `Payment status updated to ${verification.status}`,
    };
  }

  async getPaymentStatus(reference: string, userId?: string) {
    const payment = await prisma.payment.findUnique({
      where: { reference },
      include: {
        attempts: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
    });

    if (!payment) {
      throw new NotFoundException(`Payment reference '${reference}' not found`);
    }

    if (userId && payment.userId !== userId) {
      throw new BadRequestException('Unauthorized to view this payment');
    }

    return {
      id: payment.id,
      reference: payment.reference,
      amount: payment.amount,
      currency: payment.currency,
      provider: payment.provider,
      status: payment.status,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
      latestAttempt: payment.attempts[0] || null,
    };
  }

  async getUserPayments(userId: string) {
    return prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        attempts: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
  }
}
