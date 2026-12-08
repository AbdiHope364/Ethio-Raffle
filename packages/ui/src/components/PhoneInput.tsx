'use client';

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

export const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  placeholder = '911 234 567',
  label,
  error,
  disabled = false,
  required = false,
  className = '',
  id = 'ethio-phone-input',
}) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Keep numbers only, strip leading +251 or 0 if pasted
    let clean = e.target.value.replace(/[^0-9]/g, '');
    if (clean.startsWith('251')) {
      clean = clean.slice(3);
    } else if (clean.startsWith('0')) {
      clean = clean.slice(1);
    }
    onChange(clean.slice(0, 9));
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-bold text-slate-300">
          {label} {required && <span className="text-emerald-500">*</span>}
        </label>
      )}

      {/* Container: Height 48px, Slate 900 base with Slate 800 border, Slate 100 text */}
      <div
        className={`h-12 bg-[#0f172a] border rounded-xl flex items-center transition-all duration-150 overflow-hidden ${
          error
            ? 'border-red-500 ring-2 ring-red-500/20'
            : 'border-[#1e293b] focus-within:border-[#059669] focus-within:ring-2 focus-within:ring-[#059669]/20'
        } ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
      >
        {/* Phone Prefix: Hardcoded +251 flag selector with vertical Slate 800 divider */}
        <div className="px-3.5 h-full bg-[#151b2d] flex items-center gap-1.5 text-xs font-bold text-slate-200 border-r border-[#1e293b] shrink-0 select-none">
          <span className="text-sm">🇪🇹</span>
          <span className="font-mono text-emerald-400">+251</span>
        </div>

        {/* Numeric Input Field */}
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          disabled={disabled}
          required={required}
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder}
          className="w-full h-full bg-transparent px-3 text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none"
        />
      </div>

      {error && (
        <p className="text-[11px] font-medium text-red-400 mt-1">{error}</p>
      )}
    </div>
  );
};
