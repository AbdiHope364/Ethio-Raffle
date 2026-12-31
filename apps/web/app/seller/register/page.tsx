'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Header, Button, PhoneInput } from '@raffle/ui';
import {
  CheckCircle2,
  ShieldCheck,
  Building2,
  Banknote,
  FileCheck2,
  Sparkles,
  ArrowRight,
  Lock,
  Mail,
  Phone,
  CreditCard,
  User,
  Briefcase,
} from 'lucide-react';

type FormState = {
  fullName: string;
  password: string;
  companyName: string;
  address: string;
  city: string;
  businessName: string;
  tinNumber: string;
  faydaId: string;
  phoneNumber: string;
  email: string;
  bankName: string;
  accountNumber: string;
  prizeCategory: string;
  agreeTerms: boolean;
};

const initialState: FormState = {
  fullName: '',
  password: '',
  companyName: '',
  address: '',
  city: '',
  businessName: '',
  tinNumber: '',
  faydaId: '',
  phoneNumber: '',
  email: '',
  bankName: 'CBE',
  accountNumber: '',
  prizeCategory: 'Electronics',
  agreeTerms: false,
};

export default function SellerRegisterPage() {
  const [formData, setFormData] = useState<FormState>(initialState);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!formData.agreeTerms) {
      setError(
        'Please accept the Ethiopian Regulatory & EthioLuck Seller Agreement to proceed.'
      );
      return;
    }

    if (!/^9\d{8}$/.test(formData.phoneNumber)) {
      setError('Enter a valid Ethiopian mobile number with 9 digits.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError('Enter a valid email address for password recovery.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Account password must be at least 8 characters.');
      return;
    }

    const requiredTextFields: Array<[string, string]> = [
      ['full name', formData.fullName],
      ['company or legal name', formData.companyName],
      ['business address', formData.address],
      ['city', formData.city],
      ['business name', formData.businessName],
      ['TIN', formData.tinNumber],
      ['account or merchant number', formData.accountNumber],
    ];
    const missingField = requiredTextFields.find(([, value]) => !value.trim());
    if (missingField) {
      setError(`Enter ${missingField[0]} to complete your seller application.`);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/seller/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: `+251${formData.phoneNumber}`,
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          businessName: formData.businessName.trim(),
          prizeCategory: formData.prizeCategory,
          companyName: formData.companyName.trim(),
          tinNumber: formData.tinNumber.trim(),
          address: formData.address.trim(),
          city: formData.city.trim(),
          faydaId: formData.faydaId.trim() || undefined,
          payoutAccount: formData.accountNumber.trim()
            ? `${formData.bankName}:${formData.accountNumber.trim()}`
            : undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success || !data.applicationId) {
        throw new Error(
          data.error ||
            data.message ||
            'Unable to submit your seller application.'
        );
      }

      setSubmittedRef(String(data.applicationId));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to contact the registration service. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 font-sans">
      <Header activeRoute="/seller/register" appName="EthioLuck" />

      <main className="flex-1 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        {submittedRef ? (
          <SuccessPanel
            refId={submittedRef}
            onReset={() => {
              setSubmittedRef(null);
              setFormData(initialState);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* ---------------- LEFT: INFO PANEL ---------------- */}
            <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Partner With EthioLuck
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.1]">
                Become a Verified{' '}
                <span className="block bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-500 bg-clip-text text-transparent">
                  Raffle Provider
                </span>
              </h1>

              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400">
                Publish digital promotions, sell tickets transparently across
                Ethiopia via Telebirr & CBE, and let EthioLuck execute provably
                fair draws with automated escrow.
              </p>

              {/* Requirements */}
              <div className="space-y-3">
                <RequirementRow
                  icon={<FileCheck2 className="w-4 h-4" />}
                  tone="amber"
                  title="Business TIN Verification"
                  subtitle="Valid Ethiopian Trade License or Registered Business TIN"
                />
                <RequirementRow
                  icon={<Banknote className="w-4 h-4" />}
                  tone="emerald"
                  title="Verified Settlement Account"
                  subtitle="Instant payout integration with CBE or Telebirr Merchant"
                />
                <RequirementRow
                  icon={<ShieldCheck className="w-4 h-4" />}
                  tone="violet"
                  title="Provably Fair Compliance"
                  subtitle="Cryptographic SHA-256 pre-draw seed commitment agreement"
                />
              </div>

              {/* Trust footer */}
              <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2">
                <Lock className="w-3.5 h-3.5" />
                Bank-grade encryption · Data stays in Ethiopia
              </div>
            </aside>

            {/* ---------------- RIGHT: FORM ---------------- */}
            <section className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl shadow-slate-900/5 p-5 sm:p-8 lg:p-10">
                <div className="mb-6 sm:mb-8">
                  <h2 className="text-xl sm:text-2xl font-extrabold">
                    Seller Registration Form
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Fill in your credentials to apply for EthioLuck Seller Portal
                    access.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6" noValidate>
                  {/* --- Account details --- */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Full Legal Name" required icon={<User className="w-4 h-4" />}>
                      <input
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Your full legal name"
                        value={formData.fullName}
                        onChange={(e) => update('fullName', e.target.value)}
                        className={inputCls}
                      />
                    </Field>

                    <Field label="Account Password" required icon={<Lock className="w-4 h-4" />}>
                      <input
                        type="password"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        placeholder="At least 8 characters"
                        value={formData.password}
                        onChange={(e) => update('password', e.target.value)}
                        className={inputCls}
                      />
                    </Field>
                  </div>

                  {/* --- Business legal details --- */}
                  <Field label="Registered Company / Legal Name" required icon={<Building2 className="w-4 h-4" />}>
                    <input
                      type="text"
                      required
                      placeholder="Legal name on your business documents"
                      value={formData.companyName}
                      onChange={(e) => update('companyName', e.target.value)}
                      className={inputCls}
                    />
                  </Field>

                  <Field label="Business Address" required icon={<Briefcase className="w-4 h-4" />}>
                    <input
                      type="text"
                      required
                      placeholder="Street, building, or registered business address"
                      value={formData.address}
                      onChange={(e) => update('address', e.target.value)}
                      className={inputCls}
                    />
                  </Field>

                  <Field label="City" required icon={<Building2 className="w-4 h-4" />}>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Addis Ababa"
                      value={formData.city}
                      onChange={(e) => update('city', e.target.value)}
                      className={inputCls}
                    />
                  </Field>

                  {/* --- Row 1 --- */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Business / Brand Name"
                      required
                      icon={<Building2 className="w-4 h-4" />}
                    >
                      <input
                        type="text"
                        required
                        placeholder="e.g. Abyssinia Auto Trading"
                        value={formData.businessName}
                        onChange={(e) => update('businessName', e.target.value)}
                        className={inputCls}
                      />
                    </Field>

                    <Field
                      label="Taxpayer ID (TIN)"
                      required
                      icon={<FileCheck2 className="w-4 h-4" />}
                    >
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        placeholder="0012345678"
                        value={formData.tinNumber}
                        onChange={(e) => update('tinNumber', e.target.value)}
                        className={`${inputCls} font-mono tabular-nums`}
                      />
                    </Field>
                  </div>

                  {/* --- Row 2 --- */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Fayda National ID / Passport (Optional)"
                      icon={<User className="w-4 h-4" />}
                    >
                      <input
                        type="text"
                        placeholder="FIN-9876-5432"
                        value={formData.faydaId}
                        onChange={(e) => update('faydaId', e.target.value)}
                        className={`${inputCls} font-mono`}
                      />
                    </Field>

                    <Field
                    label="Business Phone Number"
                    required
                    icon={<Phone className="w-4 h-4" />}
                     >
                    <PhoneInput
                      value={formData.phoneNumber}
                      onChange={(val) => update('phoneNumber', val)}
                      placeholder="911 234 567"
                      required
                      className="
                        w-full px-4 py-3
                        bg-slate-50 dark:bg-slate-950/60
                        border border-slate-200 dark:border-slate-800
                        rounded-xl text-sm font-medium
                        text-slate-900 dark:text-slate-100
                        placeholder:text-slate-400 dark:placeholder:text-slate-500
                        focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20
                        transition
                      "
                    />
                  </Field>
                   </div>
                  {/* --- Row 3 --- */}
                  <Field label="Contact Email Address (for password recovery)" icon={<Mail className="w-4 h-4" />}>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      maxLength={254}
                      placeholder="contact@business.et"
                      value={formData.email}
                      onChange={(e) => update('email', e.target.value)}
                      className={inputCls}
                    />
                  </Field>

                  {/* --- Row 4 --- */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Settlement Bank / Wallet"
                      required
                      icon={<Banknote className="w-4 h-4" />}
                    >
                      <select
                        value={formData.bankName}
                        onChange={(e) => update('bankName', e.target.value)}
                        className={inputCls}
                      >
                        <option value="CBE">Commercial Bank of Ethiopia (CBE)</option>
                        <option value="Telebirr">Telebirr Merchant Wallet</option>
                        <option value="BOA">Bank of Abyssinia</option>
                        <option value="Awash">Awash Bank</option>
                        <option value="Dashen">Dashen Bank</option>
                      </select>
                    </Field>

                    <Field
                      label="Account / Merchant Number"
                      required
                      icon={<CreditCard className="w-4 h-4" />}
                    >
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        placeholder="1000123456789"
                        value={formData.accountNumber}
                        onChange={(e) => update('accountNumber', e.target.value)}
                        className={`${inputCls} font-mono tabular-nums`}
                      />
                    </Field>
                  </div>

                  {/* --- Terms --- */}
                  <label
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition ${
                      formData.agreeTerms
                        ? 'border-emerald-500/50 bg-emerald-50/60 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.agreeTerms}
                      onChange={(e) => update('agreeTerms', e.target.checked)}
                      className="mt-0.5 w-5 h-5 rounded accent-emerald-600 shrink-0"
                    />
                    <span className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      I certify that all information provided is accurate and
                      compliant with the{' '}
                      <strong className="text-slate-900 dark:text-white">
                        National Lottery Administration
                      </strong>{' '}
                      & Ethiopian Trade Regulations.
                    </span>
                  </label>

                  {/* --- Error --- */}
                  {error && (
                    <div className="rounded-xl border border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 px-4 py-3 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-300">
                      {error}
                    </div>
                  )}

                  {/* --- Submit --- */}
                  <Button
                    variant="vip"
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 text-sm font-extrabold shadow-lg shadow-amber-500/20 inline-flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? 'Submitting Application...' : 'Submit Seller Application'}
                    {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                  </Button>

                  <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
                    By submitting you agree to our Terms & Privacy Policy.
                  </p>
                </form>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="font-extrabold text-sm text-slate-900 dark:text-white">
            EthioLuck Partner Network
          </div>
          <div className="text-center sm:text-right">
            © 2026 EthioLuck. Certified under Ethiopian National Lottery
            Proclamation 505/2006.
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ---------------- Helpers ---------------- */

const inputCls =
  'w-full px-4 py-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition';

function Field({
  label,
  required,
  icon,
  children,
}: {
  label: string;
  required?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
        {icon && <span className="text-slate-400">{icon}</span>}
        {label}
        {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function RequirementRow({
  icon,
  title,
  subtitle,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  tone: 'amber' | 'emerald' | 'violet';
}) {
  const tones = {
    amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    emerald:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    violet:
      'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
  };
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${tones[tone]}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <strong className="block text-sm font-bold text-slate-900 dark:text-white">
          {title}
        </strong>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {subtitle}
        </span>
      </div>
    </div>
  );
}

function SuccessPanel({
  refId,
  onReset,
}: {
  refId: string;
  onReset: () => void;
}) {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="relative overflow-hidden rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-6 sm:p-10 text-center shadow-xl">
        {/* glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />

        <div className="relative">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <span className="mt-4 inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Application Submitted
          </span>

          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold">
            Seller KYC Application Received!
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Thank you for applying to become a verified raffle provider on
            EthioLuck. Our compliance team will audit your TIN & Fayda
            credentials within 24 business hours.
          </p>

          <div className="mt-4 inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            Account status: Pending approval
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
            <div className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Application Reference ID
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
              {refId}
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/seller"
              className="inline-flex w-full sm:w-auto items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
            >
              Go to Seller Login
            </Link>
            <Button
              variant="secondary"
              onClick={onReset}
              className="w-full sm:w-auto px-6 py-3 text-sm font-bold"
            >
              Submit Another Application
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}