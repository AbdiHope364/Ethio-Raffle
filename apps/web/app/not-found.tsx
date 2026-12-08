import React from 'react';
import Link from 'next/link';
import { Header, Button } from '@ethioluck/ui';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* Highland Vault Common Header */}
      <Header activeRoute="/404" appName="EthioLuck" />

      <main className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="max-w-md w-full bg-surface-container border border-outline-variant/30 rounded-2xl p-8 sm:p-10 text-center space-y-6 shadow-elevation-2">
          <div className="w-16 h-16 rounded-2xl bg-tertiary/10 text-tertiary border border-tertiary/30 flex items-center justify-center mx-auto text-2xl font-black font-mono shadow-glow-gold tabular-nums">
            404
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface">
              Page Not Found
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              The page or raffle campaign you are looking for does not exist, has moved, or has already concluded.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Link
              href="/"
              className="w-full py-3 bg-primary hover:bg-primary-container text-surface font-extrabold text-xs sm:text-sm rounded-xl shadow-glow-emerald transition-all text-center"
            >
              Return to Raffles
            </Link>
            <Link
              href="/draws/verify"
              className="w-full py-3 bg-surface-container-low hover:bg-surface-container-high text-on-surface font-semibold text-xs sm:text-sm rounded-xl border border-outline-variant/30 transition-all text-center"
            >
              Verify Past Draws
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
