'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketCell = void 0;
const react_1 = __importDefault(require("react"));
const TicketCell = ({ number, status, onClick, className = '', disabled = false, }) => {
    const isAvailable = status === 'available';
    const isSelected = status === 'selected';
    const isReserved = status === 'reserved';
    const isSold = status === 'sold';
    const handleClick = () => {
        if (disabled || isSold || isReserved)
            return;
        if (onClick) {
            onClick(number);
        }
    };
    // Dimensions: 48px × 48px on mobile, 44px × 44px on desktop with spring transition
    const baseClasses = 'relative w-12 h-12 sm:w-11 sm:h-11 rounded-lg flex flex-col items-center justify-center font-mono text-xs font-bold transition-all duration-150 select-none';
    const statusClasses = {
        // Available: Slate 800 surface, 1px border rgba(255, 255, 255, 0.1), Slate 200 text
        available: 'bg-[#1e293b] hover:bg-[#283548] border border-white/10 hover:border-[#059669]/60 text-slate-200 cursor-pointer active:scale-95',
        // Selected: Emerald 600 surface, border Emerald 400, crisp white text, inward spring transform
        selected: 'bg-[#059669] border border-[#34d399] text-white font-black shadow-[0_0_16px_rgba(5,150,105,0.4)] scale-[0.96] cursor-pointer ring-1 ring-[#34d399]/50',
        // Reserved: Dark Slate with Amber 500 dashed border, Amber 400 text, and micro-lock badge
        reserved: 'bg-[#0f172a] border border-dashed border-[#f59e0b] text-[#fbbf24] cursor-not-allowed',
        // Sold: Slate 900 background, Slate 600 text with a 45-degree diagonal strike line
        sold: 'bg-[#0f172a]/60 border border-slate-800 text-slate-600 cursor-not-allowed pointer-events-none line-through overflow-hidden',
    };
    return (<button type="button" disabled={disabled || isSold || isReserved} onClick={handleClick} aria-label={`Ticket ${number} - ${status}`} className={`${baseClasses} ${statusClasses[status]} ${className}`}>
      {/* 45-degree diagonal strike line for sold state */}
      {isSold && (<span className="absolute inset-0 pointer-events-none" style={{
                background: 'linear-gradient(45deg, transparent 46%, rgba(148, 163, 184, 0.35) 48%, rgba(148, 163, 184, 0.35) 52%, transparent 54%)',
            }}/>)}

      {/* Ticket Number */}
      <span className="leading-none z-10">{number}</span>

      {/* Selected Indicator */}
      {isSelected && (<span className="text-[9px] leading-none mt-0.5 text-white/90 font-bold z-10">✓</span>)}

      {/* Reserved Micro-Lock Badge */}
      {isReserved && (<span className="text-[8px] leading-none mt-0.5 text-[#fbbf24] font-sans font-semibold z-10 flex items-center gap-0.5">
          <span>🔒</span>
        </span>)}
    </button>);
};
exports.TicketCell = TicketCell;
//# sourceMappingURL=TicketCell.js.map