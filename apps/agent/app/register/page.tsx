'use client';

import { FormEvent, useState } from 'react';
import {
  User,
  Phone,
  Mail,
  Building2,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Ticket,
  Sparkles,
} from 'lucide-react';

function getBasePath(): string {
  if (
    typeof window !== 'undefined' &&
    window.location.pathname.startsWith('/agent')
  ) {
    return '/agent';
  }

  return '';
}

export default function AgentRegistrationPage() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+251');
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [region, setRegion] = useState('Dire Dawa');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [applicationId, setApplicationId] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    const normalizedFullName = fullName.trim();
    const normalizedPhone = phone.trim();
    const normalizedBusinessName = businessName.trim();
    const normalizedRegion = region.trim();

    if (normalizedFullName.length < 2) {
      setError('Full name must contain at least 2 characters.');
      return;
    }

    if (!/^\+?[1-9]\d{7,14}$/.test(normalizedPhone)) {
      setError('Enter a valid phone number with country code.');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Enter a valid email address for password recovery.');
      return;
    }

    if (!normalizedRegion) {
      setError('Region or city is required.');
      return;
    }

    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setError('Password must contain 8 to 128 characters.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `${getBasePath()}/api/auth/agent/register`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: normalizedFullName,
            phone: normalizedPhone,
            email: normalizedEmail,
            businessName: normalizedBusinessName,
            region: normalizedRegion,
            password,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Unable to submit your application.');
      }

      if (!data.applicationId) {
        throw new Error('The application was submitted, but no application ID was returned.');
      }

      setApplicationId(String(data.applicationId));
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your application. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  /* ---------------- SUCCESS STATE ---------------- */
  if (applicationId) {
    return (
      <main className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 px-4 py-10">
        <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-amber-500/15 blur-3xl" />

        <section className="relative w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl p-6 sm:p-10 text-center shadow-2xl shadow-slate-900/10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <span className="mt-4 inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Application Submitted
          </span>

          <h1 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Application received
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Your agent application has been received. Your account is pending
            review and cannot sign in until it is approved.
          </p>

          <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 text-left">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Application ID
            </p>
            <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900 dark:text-white">
              {applicationId}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
              Status: PENDING
            </div>
          </div>

          <a
            href={getBasePath() || '/'}
            className="mt-6 inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:from-emerald-500 hover:to-teal-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to agent login
          </a>
        </section>
      </main>
    );
  }

  /* ---------------- FORM STATE ---------------- */
  const fieldClass =
    'w-full h-12 pl-11 pr-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition';

  const passwordFieldClass =
    'w-full h-12 pl-11 pr-12 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition';

  const labelClass =
    'mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300';

  const iconClass = 'absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400';

  return (
    <main className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 px-4 py-10">
      {/* glow blobs */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-amber-500/15 blur-3xl" />

      <section className="relative w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 lg:p-10 shadow-2xl shadow-slate-900/10">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30">
            <Ticket className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Become an EthioLuck Agent
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5 justify-center">
            <ShieldCheck className="h-3.5 w-3.5" />
            Submit your details to apply for an agent account.
          </p>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5">
          {/* Hidden dummy fields to deter browser autofill */}
          <div className="hidden" aria-hidden="true">
            <input type="text" name="fake-user" autoComplete="off" />
            <input type="password" name="fake-pass" autoComplete="new-password" />
          </div>

          {/* Full name */}
          <div>
            <label className={labelClass} htmlFor="fullName">
              <User className="h-3.5 w-3.5 text-slate-400" />
              Full name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className={iconClass} />
              <input
                id="fullName"
                className={fieldClass}
                autoComplete="off"
                required
                minLength={2}
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className={labelClass} htmlFor="phone">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              Phone number <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className={iconClass} />
              <input
                id="phone"
                className={fieldClass}
                type="tel"
                autoComplete="off"
                required
                pattern="\+?[1-9][0-9]{7,14}"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+2519XXXXXXXX"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              Include your country code, for example +251.
            </p>
          </div>

          {/* Recovery email */}
          <div>
            <label className={labelClass} htmlFor="email">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              Email address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className={iconClass} />
              <input
                id="email"
                className={fieldClass}
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              We use this address for account recovery.
            </p>
          </div>

          {/* Business name */}
          <div>
            <label className={labelClass} htmlFor="businessName">
              <Building2 className="h-3.5 w-3.5 text-slate-400" />
              Business name (optional)
            </label>
            <div className="relative">
              <Building2 className={iconClass} />
              <input
                id="businessName"
                className={fieldClass}
                autoComplete="off"
                maxLength={120}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Your shop or business name"
              />
            </div>
          </div>

          {/* Region */}
          <div>
            <label className={labelClass} htmlFor="region">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              Region or city <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className={iconClass} />
              <input
                id="region"
                className={fieldClass}
                autoComplete="off"
                required
                maxLength={100}
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="Your region or city"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className={labelClass} htmlFor="password">
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className={iconClass} />
              <input
                id="password"
                className={passwordFieldClass}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 rounded-r-xl transition"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm password */}
          <div>
            <label className={labelClass} htmlFor="confirmPassword">
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              Confirm password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className={iconClass} />
              <input
                id="confirmPassword"
                className={passwordFieldClass}
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Enter your password again"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 rounded-r-xl transition"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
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

          {/* Notice */}
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-xs text-amber-800 dark:text-amber-300">
            <Sparkles className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              Submitting this form does not activate your account. Your
              application must be reviewed and approved first.
            </span>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:from-emerald-500 hover:to-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Submitting application…
              </>
            ) : (
              <>
                Submit agent application
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Already approved?{' '}
          <a
            href={getBasePath() || '/'}
            className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Sign in
          </a>
        </p>
      </section>
    </main>
  );
}