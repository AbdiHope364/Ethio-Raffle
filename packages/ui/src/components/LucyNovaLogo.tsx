'use client';

import React from 'react';

export interface LucyNovaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'full' | 'mark' | 'compact';
  brandName?: 'EthioLuck' | 'Lucy Nova';
  showTagline?: boolean;
  taglineText?: string;
  className?: string;
  href?: string;
}

export const LucyNovaLogo: React.FC<LucyNovaLogoProps> = ({
  size = 'md',
  variant = 'full',
  brandName = 'EthioLuck',
  showTagline = true,
  taglineText = 'Verified Digital Raffles',
  className = '',
  href,
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9 sm:w-10 sm:h-10',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
  };

  const taglineSizes = {
    sm: 'text-[8px]',
    md: 'text-[9px] sm:text-[10px]',
    lg: 'text-[11px]',
  };

  const logoContent = (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 group ${className}`}>
      {/* Attractive Supernova Star Emblem */}
      <div
        className={`relative ${iconSizes[size]} rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-amber-400 p-[1.5px] shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 group-hover:scale-105 transition-all duration-300 shrink-0`}
      >
        <div className="w-full h-full bg-slate-950/90 rounded-[10px] sm:rounded-[14px] flex items-center justify-center relative overflow-hidden backdrop-blur-sm">
          {/* Ambient Supernova Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/30 via-transparent to-amber-400/30 opacity-70 group-hover:opacity-100 transition-opacity" />

          {/* Precision 8-Point Nova Sparkle SVG */}
          <svg
            className="w-4/5 h-4/5 text-amber-300 relative z-10 transition-transform duration-500 group-hover:rotate-12"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="lucyNovaGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="45%" stopColor="#FBBF24" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
              <linearGradient id="novaCenter" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#FDE68A" />
              </linearGradient>
            </defs>

            {/* Diagonal secondary rays */}
            <path
              d="M18 7 L21 15 L29 18 L21 21 L18 29 L15 21 L7 18 L15 15 Z"
              fill="url(#lucyNovaGold)"
              opacity="0.5"
              transform="rotate(45 18 18)"
            />

            {/* Primary Cardinal Nova Rays */}
            <path
              d="M18 3 L21.5 14.5 L33 18 L21.5 21.5 L18 33 L14.5 21.5 L3 18 L14.5 14.5 Z"
              fill="url(#lucyNovaGold)"
            />

            {/* Glowing Center Core */}
            <circle cx="18" cy="18" r="3.5" fill="url(#novaCenter)" />
            <circle cx="18" cy="18" r="1.5" fill="#FFFFFF" />

            {/* Small celestial orbital spark */}
            <circle cx="27" cy="9" r="1" fill="#34D399" />
            <circle cx="9" cy="27" r="1" fill="#FBBF24" />
          </svg>
        </div>
      </div>

      {/* Brand Typography */}
      {variant !== 'mark' && (
        <div className="flex flex-col justify-center">
          <div className={`font-black tracking-tight leading-none text-slate-900 dark:text-white flex items-center gap-0.5 ${textSizes[size]}`}>
            {brandName === 'EthioLuck' ? (
              <>
                <span>ETHIO</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-amber-400 to-amber-500 font-extrabold flex items-center">
                  LUCK
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
                </span>
              </>
            ) : (
              <>
                <span>LUCY</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 font-extrabold flex items-center">
                  NOVA
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse ml-0.5" />
                </span>
              </>
            )}
          </div>

          {showTagline && (
            <span
              className={`block uppercase tracking-widest font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 leading-none ${taglineSizes[size]}`}
            >
              {taglineText}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <a href={href} className="inline-block focus:outline-none focus:ring-2 focus:ring-emerald-500/50 rounded-xl">
        {logoContent}
      </a>
    );
  }

  return logoContent;
};

