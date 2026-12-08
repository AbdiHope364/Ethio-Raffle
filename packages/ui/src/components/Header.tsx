'use client';

import React, { useState, useEffect } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { LucyNovaLogo } from './LucyNovaLogo';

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

export const Header: React.FC<HeaderProps> = ({
  appName = 'EthioLuck',
  subtitle,
  userRole,
  showLogo = true,
  showEthiopianStripe = true,
  activeRoute = '/',
  variant = 'main',
  backUrl = '/',
  backLabel = 'Back',
  onBack,
  actionButton,
  maxWidthClass,
  className = '',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Lock body scroll and listen for Escape key when mobile menu drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setMobileMenuOpen(false);
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [mobileMenuOpen]);

  const handleBackClick = () => {
    if (onBack) {
      onBack();
    } else if (typeof window !== 'undefined') {
      if (backUrl) {
        window.location.href = backUrl;
      } else {
        window.history.back();
      }
    }
  };

  // ----------------------------------------------------
  // VARIANT: CHECKOUT HEADER
  // ----------------------------------------------------
  if (variant === 'checkout') {
    return (
      <div className={`w-full ${className}`}>
        {showEthiopianStripe && (
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-600 via-amber-400 to-red-600" />
        )}
        <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5 transition-colors duration-200">
          <div className={`w-full ${maxWidthClass || ''} mx-auto flex items-center justify-between`}>
            <button
              type="button"
              onClick={handleBackClick}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
              <span>{backLabel}</span>
            </button>

            <div className="flex items-center gap-2.5">
              {showLogo ? (
                <LucyNovaLogo href="/" size="sm" showTagline={false} />
              ) : (
                <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">{appName}</span>
              )}
              <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30">
                Safe Checkout
              </span>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle
                className="w-9 h-9 p-0 flex items-center justify-center rounded-xl"
                iconClassName="w-5 h-5"
              />
            </div>
          </div>
        </header>
      </div>
    );
  }

  // ----------------------------------------------------
  // VARIANT: MINIMAL HEADER
  // ----------------------------------------------------
  if (variant === 'minimal') {
    return (
      <div className={`w-full ${className}`}>
        {showEthiopianStripe && (
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-600 via-amber-400 to-red-600" />
        )}
        <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5 transition-colors duration-200">
          <div className={`w-full ${maxWidthClass || ''} mx-auto flex items-center justify-between`}>
            <div className="flex items-center gap-3">
              {backUrl && (
                <button
                  type="button"
                  onClick={handleBackClick}
                  className="mr-2 flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>{backLabel}</span>
                </button>
              )}
              {showLogo ? (
                <LucyNovaLogo href="/" size="sm" showTagline={!subtitle} taglineText={subtitle || 'Verified Platform'} />
              ) : (
                <h1 className="text-xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">{appName}</h1>
              )}
            </div>
            <div className="flex items-center gap-3">
              {userRole && (
                <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 text-xs rounded-full font-medium border border-slate-200 dark:border-slate-700">
                  Role: {userRole}
                </span>
              )}
              <ThemeToggle showLabel />
            </div>
          </div>
        </header>
      </div>
    );
  }

  // ----------------------------------------------------
  // VARIANT: MAIN UNIFIED COMMON HEADER
  // ----------------------------------------------------
  const navItems = [
    { label: 'Raffles', href: '/#raffles', activeKey: '/#raffles' },
    { label: 'How It Works', href: '/how-it-works', activeKey: '/how-it-works' },
    { label: 'Pick Number', href: '/#choose-number', activeKey: '/#choose-number' },
    { label: 'Verify Draws', href: '/draws/verify', activeKey: '/draws/verify' },
    { label: 'Winners', href: '/winners', activeKey: '/winners' },
    { label: 'Become a Seller', href: '/seller/register', activeKey: '/seller/register', isSeller: true },
  ];

  return (
    <div className={`w-full ${className}`}>
      {/* Top Ethiopian Color Accent Bar */}
      {showEthiopianStripe && (
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-600 via-amber-400 to-red-600" />
      )}

      {/* Main Header Bar */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-3.5 transition-colors duration-200">
        <div className={`w-full ${maxWidthClass || ''} mx-auto flex items-center justify-between`}>
          {/* Logo */}
          {showLogo ? (
            <LucyNovaLogo href="/" size="md" showTagline taglineText={subtitle || 'Verified Ethiopian Raffles'} />
          ) : (
            <div>
              <h1 className="text-xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">{appName}</h1>
              {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
            </div>
          )}

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = activeRoute === item.activeKey;
              if (item.isSeller) {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className={`transition-colors font-semibold ${
                      isActive
                        ? 'text-amber-600 dark:text-amber-400 border-b-2 border-amber-500 pb-0.5'
                        : 'text-amber-600 dark:text-amber-400 hover:text-amber-500'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              }

              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`transition-colors ${
                    isActive
                      ? 'text-emerald-600 dark:text-emerald-400 font-bold border-b-2 border-emerald-500 pb-0.5'
                      : 'text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Desktop Right Action Buttons & Theme Toggle */}
          <div className="hidden md:flex items-center gap-3">
            {userRole && (
              <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 text-xs rounded-full font-medium border border-slate-200 dark:border-slate-700">
                Role: {userRole}
              </span>
            )}

            <ThemeToggle showLabel />

            <a
              href="/login"
              className={`px-4 py-2 text-sm font-semibold transition-colors ${
                activeRoute === '/login'
                  ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Login
            </a>

            {actionButton ? (
              actionButton
            ) : (
              <a
                href="/#raffles"
                className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-xl shadow-md shadow-emerald-500/20 transition-all hover:shadow-emerald-500/40"
              >
                Browse Raffles
              </a>
            )}
          </div>

          {/* Mobile Right Controls: Theme Toggle & Menu Toggle Button */}
          <div className="md:hidden flex items-center gap-2 ml-auto">
            <ThemeToggle
              className="w-9 h-9 p-0 flex items-center justify-center rounded-xl"
              iconClassName="w-5 h-5"
            />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={mobileMenuOpen}
              className={`relative flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer ${
                mobileMenuOpen
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30 ring-2 ring-emerald-400'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-700/90 text-slate-800 dark:text-slate-100 border border-slate-300/80 dark:border-slate-700/80 shadow-sm'
              }`}
            >
              {mobileMenuOpen ? (
                <svg className="w-5 h-5 text-slate-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-slate-800 dark:text-slate-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sliding Sidebar Drawer & Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] md:hidden" role="dialog" aria-modal="true" aria-label="Navigation Menu">
          {/* Backdrop Blur Overlay */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity duration-300"
            aria-hidden="true"
          />

          {/* Sliding Right Sidebar Drawer */}
          <aside
            className="fixed top-0 right-0 bottom-0 z-[101] w-[85vw] max-w-sm h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between overflow-y-auto transition-transform duration-300 ease-out"
          >
            {/* Top Section */}
            <div className="p-5 space-y-5">
              {/* Drawer Header: Logo + Close Button */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <LucyNovaLogo href="/" size="sm" showTagline taglineText="Verified Raffles" />

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation sidebar"
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-all active:scale-95"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Quick Status Badge */}
              <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Verified Digital Raffles • Live Draw</span>
              </div>

              {/* Navigation Links with Icons */}
              <nav className="space-y-1.5">
                <a
                  href="/#raffles"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all group ${
                    activeRoute === '/#raffles'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                      : 'text-slate-800 dark:text-slate-200 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 border-transparent hover:border-emerald-500/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 002 2 2 2 0 002 2h10a2 2 0 002-2 2 2 0 002-2V7a2 2 0 00-2-2H5z" />
                      </svg>
                    </div>
                    <div>
                      <span className="block text-sm font-bold">Featured Raffles</span>
                      <span className="block text-[11px] text-slate-400">Grand cars, cash & tech pools</span>
                    </div>
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>

                <a
                  href="/#choose-number"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all group ${
                    activeRoute === '/#choose-number'
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                      : 'text-slate-800 dark:text-slate-200 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400 border-transparent hover:border-amber-500/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                      </svg>
                    </div>
                    <div>
                      <span className="block text-sm font-bold">Pick Your Lucky Number</span>
                      <span className="block text-[11px] text-slate-400">Interactive 200-ticket grid</span>
                    </div>
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>

                <a
                  href="/how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all group ${
                    activeRoute === '/how-it-works'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                      : 'text-slate-800 dark:text-slate-200 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 border-transparent hover:border-emerald-500/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <span className="block text-sm font-bold">How It Works</span>
                      <span className="block text-[11px] text-slate-400">Step-by-step participation guide</span>
                    </div>
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>

                <a
                  href="/draws/verify"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all group ${
                    activeRoute === '/draws/verify'
                      ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30'
                      : 'text-slate-800 dark:text-slate-200 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 border-transparent hover:border-emerald-500/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                    <div>
                      <span className="block text-sm font-bold">Transparency & Proof</span>
                      <span className="block text-[11px] text-slate-400">Cryptographic HMAC fairness</span>
                    </div>
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>

                <a
                  href="/winners"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all group ${
                    activeRoute === '/winners'
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                      : 'text-slate-800 dark:text-slate-200 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 border-transparent hover:border-emerald-500/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                      </svg>
                    </div>
                    <div>
                      <span className="block text-sm font-bold">Verified Winners</span>
                      <span className="block text-[11px] text-slate-400">Recent public payouts & certificates</span>
                    </div>
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>

                <a
                  href="/seller/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all group mt-2 ${
                    activeRoute === '/seller/register'
                      ? 'bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/40'
                      : 'text-amber-700 dark:text-amber-400 bg-amber-500/5 hover:bg-amber-500/10 border-amber-500/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div>
                      <span className="block text-sm font-bold flex items-center gap-1.5">
                        Become a Seller
                        <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase rounded bg-amber-500 text-slate-950">Partner</span>
                      </span>
                      <span className="block text-[11px] text-amber-600/80 dark:text-amber-400/70">Verified TIN onboarding</span>
                    </div>
                  </div>
                  <svg className="w-4 h-4 text-amber-500 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>
              </nav>
            </div>

            {/* Drawer Bottom Actions & Legal/Compliance Badge */}
            <div className="p-5 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/70 dark:bg-slate-950/40">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 py-1">
                <span className="font-semibold">Display Theme:</span>
                <ThemeToggle showLabel />
              </div>

              <div className="space-y-2 pt-1">
                <a
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl border border-slate-200 dark:border-slate-700 transition-colors text-center"
                >
                  Buyer & Seller Login
                </a>
                <a
                  href="/#raffles"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs text-center rounded-xl shadow-lg shadow-emerald-500/20 transition-transform active:scale-[0.98]"
                >
                  Browse Active Raffles →
                </a>
              </div>

              {/* Ethiopian Color Strip and Trust Seal */}
              <div className="pt-2 text-center">
                <div className="h-1 w-full bg-gradient-to-r from-emerald-600 via-amber-400 to-red-600 rounded-full mb-2" />
                <span className="text-[10px] text-slate-400 tracking-wide font-medium">
                  National Lottery Proclamation 505/2006 Compliant
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
