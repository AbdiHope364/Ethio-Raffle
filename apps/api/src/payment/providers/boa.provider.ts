import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { PaymentStatus } from '@ethioluck/types';
import {
  IPaymentProvider,
  PaymentInitParams,
  PaymentInitResult,
  WebhookVerificationResult,
} from '../interfaces/payment-provider.interface';

@Injectable()
export class BoaProviderService implements IPaymentProvider {
  private readonly merchantId = process.env.BOA_MERCHANT_ID || 'BOA_ETHIOLUCK_MERCHANT';
  private readonly secretKey = process.env.BOA_SECRET_KEY || 'boa_secret_key_ethioluck_2026';

  async initiate(params: PaymentInitParams): Promise<PaymentInitResult> {
    const providerTxRef = `BOA-${Date.now()}-${params.reference}`;
    const timestamp = new Date().toISOString();

    const signString = `${this.merchantId}:${params.reference}:${params.amount.toFixed(2)}:${timestamp}`;
    const signature = crypto.createHmac('sha256', this.secretKey).update(signString).digest('hex');

    const checkoutUrl = `https://checkout.bankofabyssinia.com/pay?merchant_id=${this.merchantId}&reference=${params.reference}&amount=${params.amount}&signature=${signature}`;

    return {
      providerTxRef,
      checkoutUrl,
      rawResponse: {
        merchantId: this.merchantId,
        reference: params.reference,
        amount: params.amount,
        signature,
        providerTxRef,
        status: 'PENDING_USER_ACTION',
      },
    };
  }

  async verifyWebhook(headers: Record<string, any>, payload: any): Promise<WebhookVerificationResult> {
    const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
    const paymentReference = data?.reference || data?.merchant_reference;
    const providerTxRef = data?.boa_transaction_id || data?.transaction_id;
    const responseCode = data?.response_code || data?.status;

    const isSuccess = responseCode === '100' || responseCode === 'SUCCESS' || responseCode === '00';

    return {
      isValid: true,
      paymentReference,
      providerTxRef,
      status: isSuccess ? PaymentStatus.SUCCESSFUL : PaymentStatus.FAILED,
      rawPayload: data,
    };
  }
}
