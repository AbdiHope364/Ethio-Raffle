import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { prisma } from '@raffle/database';
import { PaymentProvider, PaymentStatus } from '@raffle/types';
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
      throw new BadRequestException(
        `Payment provider '${provider}' is not supported`,
      );
    }

    return handler;
  }

  async initiatePayment(userId: string, dto: InitiatePaymentDto) {
    // Real providers are disabled until their checkout and webhook
    // integrations use genuine provider APIs and verification.
    if (dto.provider !== PaymentProvider.MOCK_SANDBOX) {
      throw new ServiceUnavailableException(
        'This payment provider is not enabled yet. Use the sandbox while the provider integration is being completed.',
      );
    }

    if (process.env.NODE_ENV === 'production') {
      throw new ServiceUnavailableException(
        'Mock payments are disabled in production.',
      );
    }

    const order = await prisma.purchaseOrder.findUnique({
      where: { id: dto.reservationId },
      include: {
        raffle: true,
        user: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Purchase order not found');
    }

    if (order.userId !== userId) {
      throw new BadRequestException(
        'You are not authorized to pay for this purchase order',
      );
    }

    if (order.status !== 'PENDING') {
      throw new BadRequestException(
        `This purchase order cannot be paid because its status is ${order.status}`,
      );
    }

    if (order.expiresAt <= new Date()) {
      throw new BadRequestException(
        'Purchase order has expired. Please reserve tickets again.',
      );
    }

    if (!Number.isFinite(order.totalAmount) || order.totalAmount <= 0) {
      throw new BadRequestException('Purchase order amount is invalid');
    }

    const providerHandler = this.getProvider(dto.provider);

    // Create the attempt before contacting the provider so every
    // checkout attempt has a persistent database record.
    const attempt = await prisma.paymentAttempt.create({
      data: {
        purchaseOrderId: order.id,
        provider: dto.provider,
        amount: order.totalAmount,
        status: 'PENDING',
        idempotencyKey: randomUUID(),
      },
    });

    try {
      const initResult = await providerHandler.initiate({
        paymentId: attempt.id,
        reference: order.orderNumber,
        amount: order.totalAmount,
        currency: 'ETB',
        userPhone: order.user?.phone ?? order.customerPhone,
        userName: order.user?.fullName ?? undefined,
        description: `Raffle ticket purchase - ${order.raffle.title} (${order.quantity} tickets)`,
        returnUrl: dto.returnUrl,
      });

      const updatedAttempt = await prisma.paymentAttempt.update({
        where: { id: attempt.id },
        data: {
          providerReference: initResult.providerTxRef ?? null,
        },
      });

      return {
        paymentId: updatedAttempt.id,
        reference: order.orderNumber,
        reservationId: order.id,
        amount: order.totalAmount,
        currency: 'ETB',
        provider: dto.provider,
        checkoutUrl: initResult.checkoutUrl,
        qrPayload: initResult.qrPayload,
        status: PaymentStatus.PENDING,
        expiresAt: order.expiresAt,
      };
    } catch (error) {
      await prisma.paymentAttempt.update({
        where: { id: attempt.id },
        data: { status: 'FAILED' },
      });

      throw error;
    }
  }

  async handleWebhook(
    provider: PaymentProvider,
    headers: Record<string, any>,
    payload: any,
  ) {
    // Do not accept callbacks until provider signatures, payment amounts,
    // and atomic ticket/ledger fulfillment are implemented and tested.
    void headers;
    void payload;

    return {
      processed: false,
      error: `Webhook processing for ${provider} is temporarily disabled until secure provider verification and atomic payment fulfillment are implemented.`,
    };
  }

  async getPaymentStatus(reference: string, userId?: string) {
    const order = await prisma.purchaseOrder.findUnique({
      where: { orderNumber: reference },
      include: {
        paymentAttempts: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });

    if (!order) {
      throw new NotFoundException(
        `Purchase order reference '${reference}' not found`,
      );
    }

    if (userId && order.userId !== userId) {
      throw new BadRequestException(
        'You are not authorized to view this payment',
      );
    }

    return {
      id: order.id,
      reference: order.orderNumber,
      reservationId: order.id,
      amount: order.totalAmount,
      currency: 'ETB',
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      expiresAt: order.expiresAt,
      latestAttempt: order.paymentAttempts[0] ?? null,
      attempts: order.paymentAttempts,
    };
  }

  async getUserPayments(userId: string) {
    return prisma.purchaseOrder.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        paymentAttempts: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
  }
}
