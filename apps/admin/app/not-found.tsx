import Link from 'next/link';
import React from 'react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-on-surface p-6 text-center font-sans">
      <div className="w-16 h-16 rounded-2xl bg-tertiary/10 text-tertiary flex items-center justify-center mb-4 border border-tertiary/30 font-black text-2xl font-mono shadow-glow-gold tabular-nums">
        404
      </div>
      <h1 className="text-3xl font-extrabold mb-2 text-on-surface">Admin Page Not Found</h1>
      <p className="text-on-surface-variant max-w-md mb-6 text-sm">
        The requested administrative console section was not found.
      </p>
      <Link
        href="/"
        className="px-6 py-3 bg-primary hover:bg-primary-container text-surface font-extrabold rounded-xl transition-all shadow-glow-emerald"
      >
        Return to Dashboard
      </Link>
    </div>
  );
}
