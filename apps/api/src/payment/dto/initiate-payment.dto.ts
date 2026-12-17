import { PaymentProvider } from '@raffle/types';

export class InitiatePaymentDto {
  reservationId!: string;
  provider!: PaymentProvider;
  returnUrl?: string;
  agentId?: string;
}
