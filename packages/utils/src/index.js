"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LOTTERY_TAX_THRESHOLD_ETB = exports.ETHIOPIAN_LOTTERY_WITHHOLDING_RATE = exports.ETHIOPIAN_VAT_RATE = void 0;
exports.formatETB = formatETB;
exports.formatEthiopianPhone = formatEthiopianPhone;
exports.generateTicketNumber = generateTicketNumber;
exports.sleep = sleep;
exports.calculateVAT = calculateVAT;
exports.calculatePrizeTax = calculatePrizeTax;
function formatETB(amount) {
    const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : (Number(amount) || 0);
    try {
        return new Intl.NumberFormat('am-ET', {
            style: 'currency',
            currency: 'ETB',
            minimumFractionDigits: 2,
        }).format(safeAmount);
    }
    catch (e) {
        return `${safeAmount.toLocaleString()} ETB`;
    }
}
function formatEthiopianPhone(phone) {
    if (!phone)
        return '';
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
function generateTicketNumber(raffleId, index) {
    const prefix = raffleId.substring(0, 4).toUpperCase();
    const paddedIndex = String(index).padStart(6, '0');
    return `${prefix}-${paddedIndex}`;
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
// ==========================================
// ETHIOPIAN TAXATION & VAT REGULATION
// Proclamation No. 285/2002 & 1341/2024 (VAT)
// Proclamation No. 505/2006 (National Lottery Administration)
// ==========================================
exports.ETHIOPIAN_VAT_RATE = 0.15; // 15% Standard Ethiopian VAT
exports.ETHIOPIAN_LOTTERY_WITHHOLDING_RATE = 0.15; // 15% Prize Withholding Tax
exports.LOTTERY_TAX_THRESHOLD_ETB = 1000; // Taxable threshold for lottery prizes
/**
 * Calculates Ethiopian Government VAT (15%).
 * @param amount Base price in ETB
 * @param inclusive If true (recommended for B2C consumer tickets), price includes VAT.
 *                  If false, 15% VAT is added on top at checkout.
 * @param rate VAT rate (default 0.15)
 */
function calculateVAT(amount, inclusive = true, rate = exports.ETHIOPIAN_VAT_RATE) {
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
    }
    else {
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
function calculatePrizeTax(prizeAmount) {
    const gross = Math.max(0, Number(prizeAmount) || 0);
    if (gross <= exports.LOTTERY_TAX_THRESHOLD_ETB) {
        return {
            grossPrize: gross,
            taxableAmount: 0,
            taxDeducted: 0,
            netPayout: gross,
            taxRate: 0,
        };
    }
    const tax = Math.round(gross * exports.ETHIOPIAN_LOTTERY_WITHHOLDING_RATE * 100) / 100;
    const net = Math.round((gross - tax) * 100) / 100;
    return {
        grossPrize: gross,
        taxableAmount: gross,
        taxDeducted: tax,
        netPayout: net,
        taxRate: exports.ETHIOPIAN_LOTTERY_WITHHOLDING_RATE,
    };
}
//# sourceMappingURL=index.js.map