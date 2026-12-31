'use client';

import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';

export default function AgentResetPasswordPage() {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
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

    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/agent/reset-password', {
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
      setSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 px-4 py-10">
      <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-amber-500/15 blur-3xl" />
      <section className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-2xl shadow-slate-900/10 backdrop-blur-xl sm:p-8">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
            {isComplete ? <CheckCircle2 className="h-7 w-7" /> : <Lock className="h-7 w-7" />}
          </div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure password reset
          </p>
          <h1 className="mt-4 text-2xl font-black tracking-tight text-slate-900">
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
              <label htmlFor="agent-new-password" className="mb-2 block text-sm font-bold text-slate-700">
                New password
              </label>
              <input
                id="agent-new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div>
              <label htmlFor="agent-confirm-password" className="mb-2 block text-sm font-bold text-slate-700">
                Confirm new password
              </label>
              <input
                id="agent-confirm-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            {error && (
              <p role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={!token || submitting}
              className="h-12 w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:from-emerald-500 hover:to-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Updating password…' : 'Reset password'}
            </button>
          </form>
        )}

        <a
          href="/"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to agent login
        </a>
      </section>
    </main>
  );
}
