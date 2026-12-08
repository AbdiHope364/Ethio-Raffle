export function formatETB(amount: number): string {
  const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : (Number(amount) || 0);
  try {
    return new Intl.NumberFormat('am-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 2,
    }).format(safeAmount);
  } catch (e) {
    return `${safeAmount.toLocaleString()} ETB`;
  }
}

export function formatEthiopianPhone(phone: string): string {
  if (!phone) return '';
  const phoneStr = String(phone);
  const cleaned = phoneStr.replace(/\D/g, '');
  if (cleaned.startsWith('251')) {
    return `+${cleaned}`;
  }
  if (cleaned.startsWith('0')) {
    return `+251${cleaned.substring(1)}`;
  }
  if (cleaned.length === 9) {
    return `+251${cleaned}`;
  }
  return phoneStr;
}

export function generateTicketNumber(raffleId: string, index: number): string {
  const prefix = raffleId.substring(0, 4).toUpperCase();
  const paddedIndex = String(index).padStart(6, '0');
  return `${prefix}-${paddedIndex}`;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ==========================================
// ETHIOPIAN TAXATION & VAT REGULATION
// Proclamation No. 285/2002 & 1341/2024 (VAT)
// Proclamation No. 505/2006 (National Lottery Administration)
// ==========================================

export const ETHIOPIAN_VAT_RATE = 0.15; // 15% Standard Ethiopian VAT
export const ETHIOPIAN_LOTTERY_WITHHOLDING_RATE = 0.15; // 15% Prize Withholding Tax
export const LOTTERY_TAX_THRESHOLD_ETB = 1000; // Taxable threshold for lottery prizes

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
export function calculateVAT(
  amount: number,
  inclusive: boolean = true,
  rate: number = ETHIOPIAN_VAT_RATE
): VatCalculationResult {
  const safeAmount = Math.max(0, Number(amount) || 0);
  if (inclusive) {
    const net = Math.round((safeAmount / (1 + rate)) * 100) / 100;
    const vat = Math.round((safeAmount - net) * 100) / 100;
    return {
      netAmount: net,
      vatAmount: vat,
      totalAmount: safeAmount,
      vatRate: rate,
      isInclusive: true,
    };
  } else {
    const vat = Math.round(safeAmount * rate * 100) / 100;
    const total = Math.round((safeAmount + vat) * 100) / 100;
    return {
      netAmount: safeAmount,
      vatAmount: vat,
      totalAmount: total,
      vatRate: rate,
      isInclusive: false,
    };
  }
}

/**
 * Calculates Lottery Prize Withholding Tax under Ethiopian Proclamation 505/2006.
 * Prizes > 1,000 ETB are subject to 15% tax deduction before payout.
 */
export function calculatePrizeTax(prizeAmount: number): {
  grossPrize: number;
  taxableAmount: number;
  taxDeducted: number;
  netPayout: number;
  taxRate: number;
} {
  const gross = Math.max(0, Number(prizeAmount) || 0);
  if (gross <= LOTTERY_TAX_THRESHOLD_ETB) {
    return {
      grossPrize: gross,
      taxableAmount: 0,
      taxDeducted: 0,
      netPayout: gross,
      taxRate: 0,
    };
  }

  const tax = Math.round(gross * ETHIOPIAN_LOTTERY_WITHHOLDING_RATE * 100) / 100;
  const net = Math.round((gross - tax) * 100) / 100;

  return {
    grossPrize: gross,
    taxableAmount: gross,
    taxDeducted: tax,
    netPayout: net,
    taxRate: ETHIOPIAN_LOTTERY_WITHHOLDING_RATE,
  };
}
