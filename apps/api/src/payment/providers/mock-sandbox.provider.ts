import { Injectable } from '@nestjs/common';
import { PaymentStatus } from '@ethioluck/types';
import {
  IPaymentProvider,
  PaymentInitParams,
  PaymentInitResult,
  WebhookVerificationResult,
} from '../interfaces/payment-provider.interface';

@Injectable()
export class MockSandboxProviderService implements IPaymentProvider {
  async initiate(params: PaymentInitParams): Promise<PaymentInitResult> {
    const providerTxRef = `SANDBOX-${Date.now()}-${params.reference}`;
    const checkoutUrl = `https://sandbox.ethioluck.et/simulate-payment?ref=${params.reference}&amount=${params.amount}`;
    const qrPayload = JSON.stringify({
      sandbox: true,
      reference: params.reference,
      amount: params.amount,
      phone: params.userPhone,
      timestamp: Date.now(),
    });

    return {
      providerTxRef,
      checkoutUrl,
      qrPayload,
      rawResponse: {
        success: true,
        message: 'Sandbox payment session created. Auto-approval or webhook simulation ready.',
        reference: params.reference,
        simulatedProviderRef: providerTxRef,
      },
    };
  }

  async verifyWebhook(headers: Record<string, any>, payload: any): Promise<WebhookVerificationResult> {
    const parsedPayload = typeof payload === 'string' ? JSON.parse(payload) : payload;
    const paymentReference = parsedPayload.reference || parsedPayload.outTradeNo || parsedPayload.tx_ref;
    const isFailure = parsedPayload.simulateFailure === true;

    return {
      isValid: true,
      paymentReference,
      providerTxRef: parsedPayload.providerTxRef || `SIM-TX-${Date.now()}`,
      status: isFailure ? PaymentStatus.FAILED : PaymentStatus.SUCCESSFUL,
      rawPayload: parsedPayload,
    };
  }
}

