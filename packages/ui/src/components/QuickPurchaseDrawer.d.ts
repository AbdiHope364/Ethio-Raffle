import React from 'react';
export interface QuickPurchaseDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    raffleTitle: string;
    unitPrice: number;
    availableTickets: number;
    quantity: number;
    onQuantityChange: (qty: number) => void;
    onCheckout: () => void;
}
export declare const QuickPurchaseDrawer: React.FC<QuickPurchaseDrawerProps>;
//# sourceMappingURL=QuickPurchaseDrawer.d.ts.map