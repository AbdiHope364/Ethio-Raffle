'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Button = void 0;
const react_1 = __importDefault(require("react"));
const Button = ({ variant = 'primary', size = 'md', fullWidth = false, children, className = '', ...props }) => {
    const sizeStyles = {
        sm: 'px-3.5 py-1.5 text-xs rounded-lg',
        md: 'px-6 py-3 text-sm font-bold rounded-xl',
        lg: 'px-8 py-4 text-base font-extrabold rounded-2xl',
    };
    const baseStyles = 'inline-flex items-center justify-center gap-2 font-sans transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
    const variants = {
        // Primary: Emerald 600 background, White text, layered with emerald glow (0 0 20px rgba(5,150,105,0.3)), active darkens to #047857
        primary: 'bg-[#059669] hover:bg-[#047857] active:bg-[#065f46] text-white shadow-[0_0_20px_rgba(5,150,105,0.3)] hover:shadow-[0_0_24px_rgba(5,150,105,0.45)] focus:ring-[#34d399]',
        // Secondary: Transparent background with 1px Slate 700 border, hovering to Slate 800 with white text
        secondary: 'bg-transparent hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700/80 hover:border-slate-600 focus:ring-slate-500',
        // Prize VIP CTA: Amber 500 gradient to Amber 600 with Slate 950 bold typography for immediate visual dominance
        vip: 'bg-gradient-to-r from-[#f59e0b] via-[#fbbf24] to-[#d97706] text-slate-950 font-black shadow-[0_0_28px_rgba(245,158,11,0.35)] hover:brightness-105 active:brightness-95 focus:ring-amber-400',
        // Danger
        danger: 'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-lg shadow-red-900/30 focus:ring-red-400',
        // Ethiopian National Tricolor Accent
        ethiopian: 'bg-gradient-to-r from-[#009a44] via-[#fed100] to-[#e4002b] text-slate-950 font-black hover:brightness-110 shadow-lg focus:ring-amber-400',
    };
    const widthStyle = fullWidth ? 'w-full' : '';
    return (<button className={`${baseStyles} ${sizeStyles[size]} ${variants[variant]} ${widthStyle} ${className}`} {...props}>
      {children}
    </button>);
};
exports.Button = Button;
//# sourceMappingURL=Button.js.map