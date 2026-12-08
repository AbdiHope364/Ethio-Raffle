export declare function formatETB(amount: number): string;
export declare function formatEthiopianPhone(phone: string): string;
export declare function generateTicketNumber(raffleId: string, index: number): string;
export declare function sleep(ms: number): Promise<void>;
export declare const ETHIOPIAN_VAT_RATE = 0.15;
export declare const ETHIOPIAN_LOTTERY_WITHHOLDING_RATE = 0.15;
export declare const LOTTERY_TAX_THRESHOLD_ETB = 1000;
export interface VatCalculationResult {
    netAmount: number;
    vatAmount: number;
    totalAmount: number;
    vatRate: number;
    isInclusive: boolean;
}
/**
 * Calculates Ethiopian Government VAT (15%).
 * @param amount Base price in ETB
 * @param inclusive If true (recommended for B2C consumer tickets), price includes VAT.
 *                  If false, 15% VAT is added on top at checkout.
 * @param rate VAT rate (default 0.15)
 */
export declare function calculateVAT(amount: number, inclusive?: boolean, rate?: number): VatCalculationResult;
/**
 * Calculates Lottery Prize Withholding Tax under Ethiopian Proclamation 505/2006.
 * Prizes > 1,000 ETB are subject to 15% tax deduction before payout.
 */
export declare function calculatePrizeTax(prizeAmount: number): {
    grossPrize: number;
    taxableAmount: number;
    taxDeducted: number;
    netPayout: number;
    taxRate: number;
};
//# sourceMappingURL=index.d.ts.map