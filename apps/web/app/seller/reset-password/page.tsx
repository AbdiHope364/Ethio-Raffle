'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { Header } from '@raffle/ui';
import { ArrowLeft, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';

export default function SellerResetPasswordPage() {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fragmentToken = new URLSearchParams(window.location.hash.slice(1)).get('token');
    const queryToken = new URLSearchParams(window.location.search).get('token');
    setToken(fragmentToken || queryToken || '');
    if (fragmentToken || queryToken) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/auth/seller/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'This reset link is invalid or expired.');
      }
      setIsComplete(true);
      setPassword('');
      setConfirmPassword('');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to contact the authentication service.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900">
      <Header activeRoute="/seller" appName="EthioLuck" />
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
              {isComplete ? <CheckCircle2 className="h-7 w-7" /> : <Lock className="h-7 w-7" />}
            </div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure password reset
            </p>
            <h1 className="mt-4 text-2xl font-extrabold">
              {isComplete ? 'Password updated' : 'Choose a new password'}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {isComplete
                ? 'Your password has been changed. Sign in again with your new password.'
                : 'Create a new password with at least 8 characters. This link expires after 15 minutes.'}
            </p>
          </div>

          {!isComplete && (
            <form onSubmit={handleSubmit} className="space-y-5">
              {!token && (
                <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  This reset link is missing or invalid. Request a new link to continue.
                </p>
              )}
              <div>
                <label htmlFor="seller-new-password" className="mb-2 block text-sm font-semibold">
                  New password
                </label>
                <input
                  id="seller-new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <div>
                <label htmlFor="seller-confirm-password" className="mb-2 block text-sm font-semibold">
                  Confirm new password
                </label>
                <input
                  id="seller-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={!token || isSubmitting}
                className="h-12 w-full rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Updating password…' : 'Reset password'}
              </button>
            </form>
          )}

          <Link
            href="/seller/login"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to seller login
          </Link>
        </section>
      </main>
    </div>
  );
}
