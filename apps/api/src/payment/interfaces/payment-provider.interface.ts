import { PaymentStatus } from '@ethioluck/types';

export interface PaymentInitParams {
  paymentId: string;
  reference: string;
  amount: number;
  currency: string;
  userPhone?: string;
  userEmail?: string;
  userName?: string;
  description: string;
  returnUrl?: string;
}

export interface PaymentInitResult {
  providerTxRef?: string;
  checkoutUrl?: string;
  qrPayload?: string;
  rawResponse: Record<string, any>;
}

export interface WebhookVerificationResult {
  isValid: boolean;
  paymentReference: string;
  providerTxRef?: string;
  status: PaymentStatus;
  rawPayload: Record<string, any>;
}

export interface IPaymentProvider {
  initiate(params: PaymentInitParams): Promise<PaymentInitResult>;
  verifyWebhook(headers: Record<string, any>, payload: any): Promise<WebhookVerificationResult>;
}
