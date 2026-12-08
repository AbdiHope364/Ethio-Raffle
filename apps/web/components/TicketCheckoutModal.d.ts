import React from 'react';
export interface TicketCheckoutModalProps {
    isOpen: boolean;
    onClose: () => void;
    ticketNumber: string;
    raffleTitle?: string;
    ticketPrice?: number;
    onPaymentSuccess?: (ticketNumber: string, reference: string) => void;
}
export type PaymentProviderType = 'TELEBIRR' | 'CBE_BIRR' | 'CHAPA' | 'BOA' | 'WALLET';
export declare function TicketCheckoutModal({ isOpen, onClose, ticketNumber, raffleTitle, ticketPrice, onPaymentSuccess, }: TicketCheckoutModalProps): React.JSX.Element | null;
//# sourceMappingURL=TicketCheckoutModal.d.ts.map