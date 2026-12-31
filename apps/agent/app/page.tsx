'use client';

import React, { FormEvent, useCallback, useEffect, useState } from 'react';
import { formatETB } from '@raffle/utils';
import {
  ShieldCheck,
  Phone,
  Lock,
  LogIn,
  LogOut,
  Wallet,
  Percent,
  TrendingUp,
  BadgeCheck,
  MapPin,
  Building2,
  CreditCard,
  Fingerprint,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  Ticket,
  Eye,
  EyeOff,
} from 'lucide-react';

interface AgentProfile {
  id: string;
  fullName: string;
  businessName: string | null;
  phone: string;
  region: string;
  tier: string;
  status: string;
  commissionRate: number;
  dailySalesLimit: number;
  walletMode: string;
  floatBalance: number;
  creditLimit: number;
  isVerified: boolean;
}

interface AuthenticatedAgent {
  success: boolean;
  agent?: AgentProfile;
  error?: string;
}

function getBasePath(): string {
  if (
    typeof window !== 'undefined' &&
    window.location.pathname.startsWith('/agent')
  ) {
    return '/agent';
  }
  return '';
}

export default function AgentHomePage() {
  const [agent, setAgent] = useState<AgentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const verifySession = useCallback(async () => {
    try {
      const response = await fetch(`${getBasePath()}/api/auth/agent/me`, {
        cache: 'no-store',
      });

      if (!response.ok) {
        setAgent(null);
        return;
      }

      const data: AuthenticatedAgent = await response.json();

      if (data.success && data.agent) {
        setAgent(data.agent);
      } else {
        setAgent(null);
      }
    } catch {
      setError('Unable to connect to the authentication service.');
      setAgent(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void verifySession();
  }, [verifySession]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch(`${getBasePath()}/api/auth/agent/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phone.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Login failed. Check your credentials.');
      }

      setPassword('');
      await verifySession();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch(`${getBasePath()}/api/auth/agent/logout`, {
        method: 'POST',
      });
    } finally {
      setAgent(null);
      setPhone('');
      setPassword('');
      setError('');
    }
  }

  /* ---------------- LOADING ---------------- */
  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center space-y-4">
          <div className="relative w-12 h-12 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20" />
            <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Verifying agent session…
          </p>
        </div>
      </main>
    );
  }

  /* ---------------- LOGIN ---------------- */
  if (!agent) {
    return (
      <main className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 px-4 py-10">
        {/* glow blobs */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-amber-500/15 blur-3xl" />

        <section className="relative w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-slate-900/10">
          {/* Header */}
          <div className="text-center space-y-2 mb-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30">
              <Ticket className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              EthioLuck Agent
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5 justify-center">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure Point-of-Sale Portal
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            autoComplete="off"
            className="space-y-5"
          >
            {/* Hidden dummy fields to stop browser autofill */}
            <div className="hidden" aria-hidden="true">
              <input type="text" name="fake-user" autoComplete="off" />
              <input type="password" name="fake-pass" autoComplete="new-password" />
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <label
                htmlFor="agent-phone"
                className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                Registered phone number
              </label>
              <input
                id="agent-phone"
                type="tel"
                autoComplete="off"
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+251 9XX XXX XXX"
                className="
                  w-full h-12 px-4 rounded-xl
                  bg-slate-50 dark:bg-slate-950/60
                  border border-slate-200 dark:border-slate-800
                  text-slate-900 dark:text-white
                  placeholder:text-slate-400 dark:placeholder:text-slate-500
                  focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20
                  transition
                "
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label
                htmlFor="agent-password"
                className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                <Lock className="h-3.5 w-3.5 text-slate-400" />
                Password
              </label>
              <div className="relative">
                <input
                  id="agent-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="
                    w-full h-12 pl-4 pr-12 rounded-xl
                    bg-slate-50 dark:bg-slate-950/60
                    border border-slate-200 dark:border-slate-800
                    text-slate-900 dark:text-white
                    placeholder:text-slate-400 dark:placeholder:text-slate-500
                    focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20
                    transition
                  "
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="
                    absolute inset-y-0 right-0 flex items-center justify-center
                    w-12 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200
                    focus:outline-none focus:ring-2 focus:ring-emerald-500/20 rounded-r-xl
                    transition
                  "
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="-mt-2 text-right">
              <a
                href="/agent/forgot-password"
                className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Forgot Password?
              </a>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 text-sm text-rose-700 dark:text-rose-300"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || !phone.trim() || !password}
              className="
                w-full h-12 rounded-xl
                bg-gradient-to-r from-emerald-600 to-teal-600
                text-white font-extrabold
                shadow-lg shadow-emerald-600/25
                hover:from-emerald-500 hover:to-teal-500
                disabled:opacity-50 disabled:cursor-not-allowed
                transition
                inline-flex items-center justify-center gap-2
              "
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Sign in securely
                </>
              )}
            </button>
          </form>

          {/* Register link */}
          <div className="mt-6 text-center">
            <a
              href={`${getBasePath()}/register`}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Apply to become an agent
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-6">
            Access is restricted to approved, active agents.
          </p>
        </section>
      </main>
    );
  }

  /* ---------------- DASHBOARD ---------------- */
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-tight">
                EthioLuck Agent
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                Agent Operations Portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Welcome card */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xl shadow-slate-900/5">
          <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Welcome back
              </p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                {agent.fullName}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" />
                {agent.businessName || 'Registered Agent'}
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <MapPin className="h-3.5 w-3.5" />
                {agent.region}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-3 py-1.5 text-xs font-bold border border-emerald-500/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {agent.status}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border ${
                  agent.isVerified
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20'
                }`}
              >
                <BadgeCheck className="h-3.5 w-3.5" />
                {agent.isVerified ? 'Verified' : 'Not verified'}
              </span>
            </div>
          </div>
        </section>

        {/* Stats grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            icon={<Wallet className="h-5 w-5" />}
            label="Available Float Balance"
            value={formatETB(agent.floatBalance)}
            hint={`Wallet mode: ${agent.walletMode}`}
            tone="emerald"
            mono
          />
          <StatCard
            icon={<Percent className="h-5 w-5" />}
            label="Commission Rate"
            value={`${agent.commissionRate}%`}
            hint="Agent commission policy"
            tone="violet"
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label="Daily Sales Limit"
            value={formatETB(agent.dailySalesLimit)}
            hint={`Tier: ${agent.tier}`}
            tone="amber"
            mono
          />
        </section>

        {/* Portal info */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-sm">
          <div>
            <h3 className="text-lg font-bold">Agent Portal</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Your authenticated profile is connected. Ticket sales, float
              top-ups, and commission payouts will be enabled after their
              server-side transaction and payment workflows are implemented.
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-800 dark:text-amber-300">
                Financial operations are currently disabled.
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-400/80 mt-1">
                No simulated ticket numbers, local balance deductions, or
                unverified deposits are accepted in this portal.
              </p>
            </div>
          </div>
        </section>

        {/* Information */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h3 className="text-sm font-bold mb-4 inline-flex items-center gap-1.5">
            <Fingerprint className="h-4 w-4 text-slate-400" />
            Agent Information
          </h3>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoRow
              icon={<Phone className="h-3.5 w-3.5" />}
              label="Phone"
              value={agent.phone}
            />
            <InfoRow
              icon={<Fingerprint className="h-3.5 w-3.5" />}
              label="Agent ID"
              value={agent.id}
              mono
              breakAll
            />
            <InfoRow
              icon={<Building2 className="h-3.5 w-3.5" />}
              label="Business"
              value={agent.businessName || 'Not provided'}
            />
            <InfoRow
              icon={<CreditCard className="h-3.5 w-3.5" />}
              label="Credit Limit"
              value={formatETB(agent.creditLimit)}
              mono
            />
          </dl>
        </section>
      </div>
    </main>
  );
}

/* ---------------- Sub-components ---------------- */

function StatCard({
  icon,
  label,
  value,
  hint,
  tone,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
  tone: 'emerald' | 'violet' | 'amber';
  mono?: boolean;
}) {
  const tones = {
    emerald:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    violet:
      'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
    amber:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  };

  return (
    <div className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-700 transition-all">
      <div
        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${tones[tone]}`}
      >
        {icon}
      </div>
      <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p
        className={`mt-1 text-2xl font-black text-slate-900 dark:text-white ${
          mono ? 'font-mono tabular-nums' : ''
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
  mono,
  breakAll,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
  breakAll?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-3">
      <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {icon}
        {label}
      </dt>
      <dd
        className={`mt-1 text-sm font-semibold text-slate-900 dark:text-white ${
          mono ? 'font-mono text-xs' : ''
        } ${breakAll ? 'break-all' : ''}`}
      >
        {value}
      </dd>
    </div>
  );
}