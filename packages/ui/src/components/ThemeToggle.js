'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThemeToggle = void 0;
const react_1 = __importDefault(require("react"));
const ThemeContext_1 = require("../context/ThemeContext");
const ThemeToggle = ({ className = '', showLabel = false, iconClassName = '', }) => {
    const { theme, toggleTheme } = (0, ThemeContext_1.useTheme)();
    const iconClasses = iconClassName || 'w-5 h-5 sm:w-4.5 sm:h-4.5';
    return (<button onClick={toggleTheme} type="button" className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${theme === 'dark'
            ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700 shadow-sm'
            : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300 shadow-sm'} ${className}`} aria-label="Toggle Light/Dark Theme" title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}>
      {theme === 'dark' ? (<>
          <svg className={`${iconClasses} text-amber-400 shrink-0`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>
          </svg>
          {showLabel && <span>Light Mode</span>}
        </>) : (<>
          <svg className={`${iconClasses} text-slate-700 dark:text-slate-200 shrink-0`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
          </svg>
          {showLabel && <span>Dark Mode</span>}
        </>)}
    </button>);
};
exports.ThemeToggle = ThemeToggle;
//# sourceMappingURL=ThemeToggle.js.map