import React from 'react';
export interface PhoneInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    label?: string;
    error?: string;
    disabled?: boolean;
    required?: boolean;
    className?: string;
    id?: string;
}
export declare const PhoneInput: React.FC<PhoneInputProps>;
//# sourceMappingURL=PhoneInput.d.ts.map