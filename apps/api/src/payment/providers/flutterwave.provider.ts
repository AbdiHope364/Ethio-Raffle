import { Injectable } from '@nestjs/common';
import { PaymentStatus } from '@ethioluck/types';
import {
  IPaymentProvider,
  PaymentInitParams,
  PaymentInitResult,
  WebhookVerificationResult,
} from '../interfaces/payment-provider.interface';

@Injectable()
export class FlutterwaveProviderService implements IPaymentProvider {
  private readonly secretHash = process.env.FLW_SECRET_HASH || 'FLW_ETHIOLUCK_HASH_2026';

  async initiate(params: PaymentInitParams): Promise<PaymentInitResult> {
    const providerTxRef = `FLW-${Date.now()}-${params.reference}`;
    const checkoutUrl = `https://checkout.flutterwave.com/v3/hosted/pay/${providerTxRef}`;

    const requestPayload = {
      tx_ref: params.reference,
      amount: params.amount,
      currency: params.currency || 'ETB',
      redirect_url: params.returnUrl || 'https://ethioluck.et/payment/callback',
      customer: {
        email: params.userEmail || 'customer@ethioluck.et',
        phonenumber: params.userPhone || '0900000000',
        name: params.userName || 'EthioLuck Buyer',
      },
      customizations: {
        title: 'EthioLuck Lottery & Raffle',
        description: params.description,
      },
    };

    return {
      providerTxRef,
      checkoutUrl,
      rawResponse: {
        status: 'success',
        message: 'Hosted payment link created',
        data: { link: checkoutUrl },
        payloadSent: requestPayload,
      },
    };
  }

  async verifyWebhook(headers: Record<string, any>, payload: any): Promise<WebhookVerificationResult> {
    const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
    const signature = headers['verif-hash'] || headers['x-flw-signature'];

    let isValid = true;
    if (signature && this.secretHash) {
      isValid = signature === this.secretHash;
    }

    const txRef = data?.txRef || data?.tx_ref || data?.data?.tx_ref;
    const providerTxRef = data?.id || data?.data?.id;
    const statusStr = data?.status || data?.data?.status;

    const isSuccess = statusStr === 'successful' || statusStr === 'SUCCESSFUL';

    return {
      isValid,
      paymentReference: txRef,
      providerTxRef: providerTxRef ? String(providerTxRef) : undefined,
      status: isSuccess ? PaymentStatus.SUCCESSFUL : PaymentStatus.FAILED,
      rawPayload: data,
    };
  }
}
