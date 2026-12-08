import { PaymentProvider } from '@ethioluck/types';

export class InitiatePaymentDto {
  reservationId!: string;
  provider!: PaymentProvider;
  returnUrl?: string;
  agentId?: string;
}
