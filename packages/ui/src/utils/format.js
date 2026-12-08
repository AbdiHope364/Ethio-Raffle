"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatETB = void 0;
/**
 * Formats an amount into Ethiopian Birr presentation string.
 * e.g., 500 => "500 ETB", 1500000 => "1,500,000 ETB"
 */
const formatETB = (amount) => {
    const formatted = Number(amount || 0).toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });
    return `${formatted} ETB`;
};
exports.formatETB = formatETB;
//# sourceMappingURL=format.js.map