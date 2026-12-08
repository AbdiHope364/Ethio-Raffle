export class VerifySellerDto {
  sellerProfileId!: string;
  action!: 'APPROVE' | 'REJECT' | 'SUSPEND';
  reason?: string;
}
