export class DepositWalletDto {
  amount!: number;
  paymentReference?: string;
}

export class WithdrawWalletDto {
  amount!: number;
  bankAccount?: string;
}

export class TaxConfigDto {
  name?: string;
  vatEnabled!: boolean;
  ratePercent!: number;
  isThresholdActive?: boolean;
  thresholdAmount?: number;
  feeMode!: 'PERCENTAGE' | 'FIXED_PER_TICKET';
  platformFeePercent!: number;
  fixedFeePerTicket!: number;
}
