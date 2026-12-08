import React from 'react';
export interface RaffleCardProps {
    id: string;
    title: string;
    subtitle?: string;
    price: number;
    sold: number;
    total: number;
    image: string;
    badgeCategory?: string;
    badgeStatus?: string;
    countdownText?: string;
    isVip?: boolean;
    onSelect?: (id: string) => void;
    onViewDetails?: (id: string) => void;
    className?: string;
}
export declare const RaffleCard: React.FC<RaffleCardProps>;
//# sourceMappingURL=RaffleCard.d.ts.map