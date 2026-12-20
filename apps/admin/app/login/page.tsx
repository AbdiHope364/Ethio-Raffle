'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, Phone, AlertCircle, Loader2, ArrowRight, KeyRound } from 'lucide-react';
import { useAdminAuth } from '../../lib/auth-context';

export default function AdminLoginPage() {
  const { login, verifyMfa, error: sessionError } = useAdminAuth();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [mfaStep, setMfaStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanedPhone = phone.trim();
    if (!cleanedPhone) {
      setFormError('Phone number is required.');
      return;
    }
    if (!password || password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await login(cleanedPhone, password, remember);
      if (result.mfaRequired) {
        setMfaStep(true);
      }
    } catch (err: any) {
      setFormError(err?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!otpCode.trim() || otpCode.trim().length < 4) {
      setFormError('Please enter a valid verification code.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyMfa(otpCode.trim());
    } catch (err: any) {
      setFormError(err?.message || 'Invalid verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = formError || sessionError;

  return (
    <div className="min-h-screen bg-admin-bg text-admin-text grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand & Security Panel */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 bg-admin-sidebar border-r border-admin-border relative overflow-hidden flex-col justify-between p-12">
        {/* Subtle Geometric Pattern */}
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.04] pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="admin-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#10B981" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#admin-grid)" />
        </svg>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-admin-accent/15 border border-admin-accent/40 flex items-center justify-center text-admin-accent font-bold text-lg">
            E
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-admin-text">EthioLuck</div>
            <div className="text-xs font-medium text-admin-accent uppercase tracking-wider">
              Admin Console
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-admin-accent/10 border border-admin-accent/25 text-admin-accent text-xs font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>Restricted Operations Environment</span>
          </div>

          <h1 className="text-3xl xl:text-4xl font-bold tracking-tight text-admin-text leading-tight">
            Financial oversight, draw integrity, and regulatory control.
          </h1>

          <p className="text-sm text-admin-muted leading-relaxed">
            Authorized personnel only. All administrative actions, ledger adjustments, KYC approvals, and cryptographic draw executions are recorded in an immutable audit trail.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-admin-border">
            <div>
              <div className="text-xs font-semibold text-admin-text">Role-Based Access</div>
              <div className="text-xs text-admin-muted mt-0.5">Enforced server-side per endpoint</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-admin-text">Audit Logging</div>
              <div className="text-xs text-admin-muted mt-0.5">Tamper-evident event history</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-admin-muted">
          © 2026 EthioLuck Technologies • Addis Ababa, Ethiopia
        </div>
      </div>

      {/* Right Authentication Form */}
      <div className="lg:col-span-7 xl:col-span-6 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center gap-3 pb-2">
            <div className="w-9 h-9 rounded-lg bg-admin-accent/15 border border-admin-accent/40 flex items-center justify-center text-admin-accent font-bold">
              E
            </div>
            <div>
              <div className="text-sm font-bold text-admin-text">EthioLuck</div>
              <div className="text-[11px] font-medium text-admin-accent uppercase tracking-wider">
                Admin Console
              </div>
            </div>
          </div>

          <div className="bg-admin-card border border-admin-border rounded-xl p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-admin-text tracking-tight">
                {mfaStep ? 'Two-Factor Verification' : 'Welcome back'}
              </h2>
              <p className="text-xs text-admin-muted">
                {mfaStep
                  ? 'Enter the one-time verification code from your authenticator or SMS.'
                  : 'Sign in with your administrator phone number and password.'}
              </p>
            </div>

            {displayError && (
              <div className="p-3 rounded-lg bg-admin-danger/10 border border-admin-danger/30 flex items-start gap-2.5 text-xs text-admin-danger">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{displayError}</span>
              </div>
            )}

            {!mfaStep ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="admin-phone" className="block text-xs font-medium text-admin-text">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-admin-muted absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+251911000000"
                      className="w-full bg-admin-bg border border-admin-border rounded-lg pl-9 pr-3 py-2.5 text-sm text-admin-text placeholder:text-admin-muted/50 focus:outline-none focus:border-admin-accent"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="admin-password" className="block text-xs font-medium text-admin-text">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-admin-muted absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full bg-admin-bg border border-admin-border rounded-lg pl-9 pr-10 py-2.5 text-sm text-admin-text placeholder:text-admin-muted/50 focus:outline-none focus:border-admin-accent"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-admin-muted hover:text-admin-text"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-admin-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="rounded border-admin-border bg-admin-bg text-admin-accent focus:ring-admin-accent"
                    />
                    <span>Remember session</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-admin-accent hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleMfaSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="admin-otp" className="block text-xs font-medium text-admin-text">
                    Verification Code (OTP)
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-admin-muted absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Enter 6-digit code"
                      className="w-full bg-admin-bg border border-admin-border rounded-lg pl-9 pr-3 py-2.5 text-sm font-mono tracking-widest text-admin-text placeholder:text-admin-muted/50 focus:outline-none focus:border-admin-accent"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-admin-accent hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify &amp; Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMfaStep(false);
                    setOtpCode('');
                    setFormError(null);
                  }}
                  className="w-full text-xs text-admin-muted hover:text-admin-text py-1"
                >
                  ← Back to Sign In
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-admin-border flex items-center gap-2 text-[11px] text-admin-muted">
              <Lock className="w-3.5 h-3.5 text-admin-accent shrink-0" />
              <span>Encrypted session • Unauthorized access attempts are logged.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
