'use client';

import React from 'react';

export interface RaffleProgressBarProps {
  sold: number;
  total: number;
  showMeta?: boolean;
  className?: string;
  urgentThreshold?: number; // percentage, defaults to 85%
}

export const RaffleProgressBar: React.FC<RaffleProgressBarProps> = ({
  sold,
  total,
  showMeta = true,
  className = '',
  urgentThreshold = 85,
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round((sold / total) * 100)));
  const ticketsLeft = Math.max(0, total - sold);
  const isUrgent = percentage >= urgentThreshold;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {showMeta && (
        <div className="flex justify-between items-center text-xs font-medium tabular-nums">
          <span className="text-slate-400">
            <strong className="text-slate-200 font-semibold">{ticketsLeft.toLocaleString()}</strong> Tickets Left
          </span>
          <span className={`font-bold font-mono ${isUrgent ? 'text-[#f59e0b]' : 'text-slate-200'}`}>
            {percentage}%
          </span>
        </div>
      )}

      {/* Track: 6px tall, Slate 800 background, fully rounded */}
      <div className="w-full h-1.5 bg-[#1e293b] rounded-full overflow-hidden p-[1px] border border-white/5">
        {/* Fill: Gradient from #059669 to #34D399. Shifts to Amber 500 if >85% capacity */}
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isUrgent
              ? 'bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] shadow-[0_0_8px_rgba(245,158,11,0.5)]'
              : 'bg-gradient-to-r from-[#059669] to-[#34d399] shadow-[0_0_8px_rgba(5,150,105,0.4)]'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
