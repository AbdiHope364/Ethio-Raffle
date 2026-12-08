export class ClaimPrizeDto {
  claimCode!: string;
  payoutMethod?: string;
  bankAccountOrPhone?: string;
}

export class ReviewClaimDto {
  prizeClaimId!: string;
  action!: 'APPROVE' | 'REJECT';
  notes?: string;
}
