import React from 'react';
export interface HeaderProps {
    appName?: string;
    subtitle?: string;
    userRole?: string;
    showLogo?: boolean;
    showEthiopianStripe?: boolean;
    activeRoute?: string;
    variant?: 'main' | 'checkout' | 'minimal';
    backUrl?: string;
    backLabel?: string;
    onBack?: () => void;
    actionButton?: React.ReactNode;
    maxWidthClass?: string;
    className?: string;
}
export declare const Header: React.FC<HeaderProps>;
//# sourceMappingURL=Header.d.ts.map