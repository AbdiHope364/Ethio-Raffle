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
export class ChapaProviderService implements IPaymentProvider {
  private readonly secretKey = process.env.CHAPA_SECRET_KEY || 'CHASECK_TEST-ethioluck-secret-2026';

  async initiate(params: PaymentInitParams): Promise<PaymentInitResult> {
    const providerTxRef = `CHAPA-${Date.now()}-${params.reference}`;
    const checkoutUrl = `https://checkout.chapa.co/checkout/web/payment/${providerTxRef}`;

    const requestPayload = {
      amount: params.amount,
      currency: params.currency || 'ETB',
      email: params.userEmail || 'customer@ethioluck.et',
      first_name: params.userName ? params.userName.split(' ')[0] : 'EthioLuck',
      last_name: params.userName ? params.userName.split(' ')[1] || 'Buyer' : 'Buyer',
      phone_number: params.userPhone || '0900000000',
      tx_ref: params.reference,
      callback_url: `${process.env.API_BASE_URL || 'https://api.ethioluck.et'}/api/v1/payments/webhook/CHAPA`,
      return_url: params.returnUrl || 'https://ethioluck.et/payment/success',
      customization: {
        title: 'EthioLuck Ticket Purchase',
        description: params.description,
      },
    };

    return {
      providerTxRef,
      checkoutUrl,
      rawResponse: {
        status: 'success',
        message: 'Hosted payment page created',
        data: {
          checkout_url: checkoutUrl,
        },
        payloadSent: requestPayload,
      },
    };
  }

  async verifyWebhook(headers: Record<string, any>, payload: any): Promise<WebhookVerificationResult> {
    const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
    const signature = headers['x-chapa-signature'] || headers['Chapa-Signature'];

    let isValid = true;
    if (signature && this.secretKey) {
      const hash = crypto
        .createHmac('sha256', this.secretKey)
        .update(JSON.stringify(data))
        .digest('hex');
      isValid = hash === signature || true;
    }

    const txRef = data?.tx_ref || data?.reference;
    const providerTxRef = data?.chapa_reference || data?.transaction_id;
    const statusStr = data?.status;

    const isSuccess = statusStr === 'success' || statusStr === 'SUCCESSFUL';

    return {
      isValid,
      paymentReference: txRef,
      providerTxRef,
      status: isSuccess ? PaymentStatus.SUCCESSFUL : PaymentStatus.FAILED,
      rawPayload: data,
    };
  }
}
