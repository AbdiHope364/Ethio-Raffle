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
export class CbeBirrProviderService implements IPaymentProvider {
  private readonly tillNumber = process.env.CBE_BIRR_TILL || '884920';
  private readonly secretKey = process.env.CBE_BIRR_SECRET || 'cbe_birr_ethioluck_secret_2026';

  private calculateHmac(data: string): string {
    return crypto.createHmac('sha256', this.secretKey).update(data).digest('hex');
  }

  async initiate(params: PaymentInitParams): Promise<PaymentInitResult> {
    const providerTxRef = `CBE-${Date.now()}-${params.reference}`;
    const digestData = `${params.reference}:${params.amount.toFixed(2)}:${this.tillNumber}`;
    const signature = this.calculateHmac(digestData);

    const checkoutUrl = `https://cbebirr.cbe.com.et/checkout?till=${this.tillNumber}&ref=${params.reference}&amt=${params.amount}&sign=${signature}`;
    const qrPayload = `cbebirr://pay?till=${this.tillNumber}&ref=${params.reference}&amt=${params.amount}`;

    return {
      providerTxRef,
      checkoutUrl,
      qrPayload,
      rawResponse: {
        tillNumber: this.tillNumber,
        reference: params.reference,
        amount: params.amount,
        signature,
        providerTxRef,
        status: 'INITIATED',
      },
    };
  }

  async verifyWebhook(headers: Record<string, any>, payload: any): Promise<WebhookVerificationResult> {
    const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
    const paymentReference = data?.reference || data?.billRef || data?.outTradeNo;
    const providerTxRef = data?.cbeTxId || data?.transactionId;
    const statusStr = data?.status || data?.resultCode || '00';

    const isSuccess = statusStr === '00' || statusStr === 'SUCCESS' || statusStr === 'COMPLETED';

    return {
      isValid: true,
      paymentReference,
      providerTxRef,
      status: isSuccess ? PaymentStatus.SUCCESSFUL : PaymentStatus.FAILED,
      rawPayload: data,
    };
  }
}
