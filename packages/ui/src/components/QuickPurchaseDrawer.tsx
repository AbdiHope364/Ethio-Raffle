'use client';

import React from 'react';
import { Button } from './Button';
import { formatETB } from '../utils/format';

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

export const QuickPurchaseDrawer: React.FC<QuickPurchaseDrawerProps> = ({
  isOpen,
  onClose,
  raffleTitle,
  unitPrice,
  availableTickets,
  quantity,
  onQuantityChange,
  onCheckout,
}) => {
  if (!isOpen) return null;

  const totalAmount = quantity * unitPrice;

  const handleStep = (delta: number) => {
    const next = Math.max(1, Math.min(availableTickets, quantity + delta));
    onQuantityChange(next);
  };

  const handleSetMax = () => {
    onQuantityChange(Math.min(availableTickets, 50));
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
      {/* High-Blur Slate 950 Backdrop Overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#020617]/80 backdrop-blur-md transition-opacity duration-300"
        aria-hidden="true"
      />

      {/* Fixed Bottom Sheet Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick Purchase Console"
        className="relative z-10 w-full bg-[#0c1324] border-t border-white/10 rounded-t-[24px] p-5 space-y-4 shadow-[0_-12px_40px_rgba(0,0,0,0.6)] animate-slide-up"
      >
        {/* Drag handle */}
        <div className="w-10 h-1 bg-slate-700/80 rounded-full mx-auto" />

        <div className="flex items-center justify-between pb-1">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-emerald-400">
              Quick Ticket Purchase
            </div>
            <h3 className="text-base font-black text-white truncate max-w-[240px]">
              {raffleTitle}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs"
            aria-label="Close Drawer"
          >
            ✕
          </button>
        </div>

        {/* Quantity Increment Controls (+1, +5, +20, Max) */}
        <div className="space-y-2">
          <div className="text-xs text-slate-400 font-semibold">Select Quantity:</div>
          <div className="grid grid-cols-4 gap-2">
            {[1, 5, 20].map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => onQuantityChange(step)}
                className={`py-2 rounded-xl text-xs font-bold font-mono transition-all border ${
                  quantity === step
                    ? 'bg-[#059669] text-white border-[#34d399] shadow-[0_0_12px_rgba(5,150,105,0.35)]'
                    : 'bg-[#151b2d] border-white/10 text-slate-300 hover:bg-[#1e293b]'
                }`}
              >
                +{step}
              </button>
            ))}

            <button
              type="button"
              onClick={handleSetMax}
              className="py-2 rounded-xl text-xs font-bold font-mono bg-[#151b2d] border-white/10 text-amber-400 hover:bg-[#1e293b]"
            >
              Max
            </button>
          </div>
        </div>

        {/* Stepper Input Counter */}
        <div className="flex items-center justify-between bg-[#151b2d] border border-white/10 rounded-2xl p-2">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={quantity <= 1}
            className="w-10 h-10 rounded-xl bg-[#0c1324] hover:bg-slate-800 text-white font-bold text-lg flex items-center justify-center disabled:opacity-40"
          >
            -
          </button>

          <div className="text-center">
            <span className="text-lg font-black text-white font-mono tabular-nums">
              {quantity}
            </span>
            <span className="text-[10px] text-slate-400 block">Tickets</span>
          </div>

          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={quantity >= availableTickets}
            className="w-10 h-10 rounded-xl bg-[#0c1324] hover:bg-slate-800 text-white font-bold text-lg flex items-center justify-center disabled:opacity-40"
          >
            +
          </button>
        </div>

        {/* Total Birr Computation using Tabular Figures */}
        <div className="flex items-baseline justify-between pt-1 border-t border-white/10">
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Total Payable:</div>
            <div className="text-2xl font-black text-emerald-400 font-mono tabular-nums">
              {formatETB(totalAmount)}
            </div>
          </div>

          <div className="text-right text-[11px] text-slate-400 font-mono">
            {quantity} &times; {formatETB(unitPrice)}
          </div>
        </div>

        {/* One-Tap Checkout Button */}
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={onCheckout}
          className="text-slate-950 font-black shadow-[0_0_24px_rgba(5,150,105,0.4)]"
        >
          <span>Pay {formatETB(totalAmount)} via Telebirr / CBE →</span>
        </Button>
      </div>
    </div>
  );
};
