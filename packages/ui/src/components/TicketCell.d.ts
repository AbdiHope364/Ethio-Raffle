import React from 'react';
export type TicketStatus = 'available' | 'selected' | 'reserved' | 'sold';
export interface TicketCellProps {
    number: string;
    status: TicketStatus;
    onClick?: (number: string) => void;
    className?: string;
    disabled?: boolean;
}
export declare const TicketCell: React.FC<TicketCellProps>;
//# sourceMappingURL=TicketCell.d.ts.map