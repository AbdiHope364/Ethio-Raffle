'use client';

import React from 'react';
import { RaffleProgressBar } from './RaffleProgressBar';
import { Button } from './Button';
import { formatETB } from '../utils/format';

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

export const RaffleCard: React.FC<RaffleCardProps> = ({
  id,
  title,
  subtitle,
  price,
  sold,
  total,
  image,
  badgeCategory = 'Verified Raffle',
  badgeStatus = 'Live Draw',
  countdownText,
  isVip = false,
  onSelect,
  onViewDetails,
  className = '',
}) => {
  return (
    <div
      className={`bg-[#0f172a] rounded-[24px] border border-white/[0.06] hover:border-[#059669]/40 transition-all duration-300 flex flex-col justify-between overflow-hidden group shadow-lg ${
        isVip ? 'ring-1 ring-[#f59e0b]/30 shadow-[0_0_24px_rgba(245,158,11,0.12)]' : ''
      } ${className}`}
    >
      {/* Media Window: 16:9 Aspect Ratio, rounded-t-2xl, floating badges */}
      <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-transparent to-black/40 pointer-events-none" />

        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold rounded-full backdrop-blur-md flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {badgeStatus}
            </span>
            {badgeCategory && (
              <span className="px-2.5 py-1 bg-slate-900/80 text-slate-300 border border-slate-700/60 text-[10px] font-semibold rounded-full backdrop-blur-md">
                {badgeCategory}
              </span>
            )}
          </div>

          {countdownText && (
            <span className="px-2.5 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] font-bold rounded-full backdrop-blur-md flex items-center gap-1">
              <span>⏱</span>
              <span>{countdownText}</span>
            </span>
          )}
        </div>
      </div>

      {/* Content Area: 20px padding (p-5), strict vertical stacking */}
      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {/* Title & Valuation */}
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-lg font-black text-white group-hover:text-emerald-400 transition-colors truncate">
              {title}
            </h3>
            <div className="text-right shrink-0">
              <span className="text-base font-black text-amber-400 font-mono tabular-nums">
                {formatETB(price)}
              </span>
              <span className="text-[10px] text-slate-400 block font-medium">/ ticket</span>
            </div>
          </div>

          {subtitle && (
            <p className="text-xs text-slate-400 line-clamp-1 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {/* Progress Tracker (6px track, >85% capacity shift) */}
        <div className="space-y-3.5 pt-2 border-t border-white/[0.06]">
          <RaffleProgressBar sold={sold} total={total} />

          {/* Quick-Select Action Bar */}
          <div className="flex items-center gap-2 pt-1">
            <Button
              variant={isVip ? 'vip' : 'primary'}
              size="sm"
              fullWidth
              onClick={() => onSelect?.(id)}
            >
              <span>Select Numbers</span>
            </Button>

            {onViewDetails && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onViewDetails(id)}
                className="shrink-0 text-[11px]"
              >
                <span>Details →</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
