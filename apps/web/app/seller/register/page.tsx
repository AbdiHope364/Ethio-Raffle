'use client';

import React, { useState } from 'react';
import { Header, Button, PhoneInput } from '@ethioluck/ui';

export default function SellerRegisterPage() {
  const [formData, setFormData] = useState({
    businessName: '',
    tinNumber: '',
    faydaId: '',
    phoneNumber: '911234567',
    email: '',
    bankName: 'CBE',
    accountNumber: '',
    prizeCategory: 'Electronics',
    agreeTerms: false,
  });

  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.agreeTerms) {
      alert('Please accept the Ethiopian Regulatory & EthioLuck Seller Agreement to proceed.');
      return;
    }
    const randomRef = 'ETH-SELLER-' + Math.floor(100000 + Math.random() * 900000);
    setSubmittedRef(randomRef);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* Highland Vault Common Header */}
      <Header activeRoute="/seller/register" appName="EthioLuck" />

      {/* Main Content Container */}
      <main className="flex-1 py-12 px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 w-full">
        {submittedRef ? (
          <div className="max-w-2xl mx-auto bg-surface-container border border-primary/40 rounded-2xl p-8 sm:p-12 text-center space-y-6 shadow-glow-emerald">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 text-primary flex items-center justify-center mx-auto border border-primary/30 shadow-glow-emerald">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                Application Submitted
              </span>
              <h1 className="text-3xl font-extrabold text-on-surface mt-3">
                Seller KYC Application Received!
              </h1>
              <p className="text-on-surface-variant text-sm mt-2 leading-relaxed">
                Thank you for applying to become a verified raffle provider on EthioLuck. Our compliance team will audit your TIN & Fayda credentials within 24 business hours.
              </p>
            </div>

            <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 space-y-1.5 text-xs font-mono">
              <div className="text-on-surface-variant">Application Reference ID:</div>
              <div className="text-tertiary font-extrabold text-lg tabular-nums">{submittedRef}</div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                variant="primary"
                onClick={() => {
                  window.location.href = '/';
                }}
                className="w-full sm:w-auto px-6 py-3 text-sm font-extrabold shadow-glow-emerald text-center"
              >
                Return to EthioLuck Landing
              </Button>
              <Button
                variant="secondary"
                onClick={() => setSubmittedRef(null)}
                className="w-full sm:w-auto px-6 py-3 text-sm font-bold text-center"
              >
                Submit Another Application
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Info Panel */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-tertiary/10 border border-tertiary/30 text-tertiary text-xs font-bold uppercase tracking-wider">
                Partner With EthioLuck
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold text-on-surface tracking-tight leading-tight">
                Become a Verified <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-tertiary via-primary-container to-primary">
                  Raffle Provider
                </span>
              </h1>

              <p className="text-on-surface-variant text-sm sm:text-base leading-relaxed">
                Publish digital promotions, sell tickets transparently across Ethiopia via Telebirr & CBE, and let EthioLuck execute provably fair draws with automated escrow.
              </p>

              {/* Requirement Bullet points */}
              <div className="space-y-4 pt-2 text-xs sm:text-sm text-on-surface-variant">
                <div className="flex items-start gap-3 bg-surface-container p-4 rounded-xl border border-outline-variant/30 shadow-elevation-1">
                  <div className="w-8 h-8 rounded-lg bg-tertiary/10 text-tertiary font-bold flex items-center justify-center shrink-0">✓</div>
                  <div>
                    <strong className="block text-on-surface font-bold">Business TIN Verification</strong>
                    <span className="text-on-surface-variant text-xs">Valid Ethiopian Trade License or Registered Business TIN</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-surface-container p-4 rounded-xl border border-outline-variant/30 shadow-elevation-1">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">✓</div>
                  <div>
                    <strong className="block text-on-surface font-bold">Verified Settlement Account</strong>
                    <span className="text-on-surface-variant text-xs">Instant payout integration with Commercial Bank of Ethiopia (CBE) or Telebirr Merchant</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-surface-container p-4 rounded-xl border border-outline-variant/30 shadow-elevation-1">
                  <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary font-bold flex items-center justify-center shrink-0">✓</div>
                  <div>
                    <strong className="block text-on-surface font-bold">Provably Fair Compliance</strong>
                    <span className="text-on-surface-variant text-xs">Cryptographic SHA-256 pre-draw seed commitment agreement</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Registration Form */}
            <div className="lg:col-span-7 bg-surface-container border border-outline-variant/30 rounded-2xl p-6 sm:p-10 shadow-elevation-2 space-y-6">
              <div>
                <h2 className="text-2xl font-extrabold text-on-surface">Seller Registration Form</h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  Fill in your credentials to apply for EthioLuck Seller Portal access.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1">
                      Business / Brand Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Abyssinia Auto Trading"
                      value={formData.businessName}
                      onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl text-sm font-medium text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1">
                      Taxpayer Identification Number (TIN) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="0012345678"
                      value={formData.tinNumber}
                      onChange={(e) => setFormData({ ...formData, tinNumber: e.target.value })}
                      className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl text-sm font-medium text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-mono tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1">
                      Fayda National ID / Passport No *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="FIN-9876-5432"
                      value={formData.faydaId}
                      onChange={(e) => setFormData({ ...formData, faydaId: e.target.value })}
                      className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl text-sm font-medium text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1">
                      Business Phone Number *
                    </label>
                    <PhoneInput
                      value={formData.phoneNumber}
                      onChange={(val) => setFormData({ ...formData, phoneNumber: val })}
                      placeholder="911 234 567"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">
                    Contact Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="contact@business.et"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl text-sm font-medium text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1">
                      Settlement Bank / Wallet *
                    </label>
                    <select
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl text-sm font-medium text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      <option value="CBE">Commercial Bank of Ethiopia (CBE)</option>
                      <option value="Telebirr">Telebirr Merchant Wallet</option>
                      <option value="BOA">Bank of Abyssinia</option>
                      <option value="Awash">Awash Bank</option>
                      <option value="Dashen">Dashen Bank</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1">
                      Account / Merchant Number *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="1000123456789"
                      value={formData.accountNumber}
                      onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                      className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl text-sm font-medium text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-mono tabular-nums"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.agreeTerms}
                      onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                      className="mt-1 w-4 h-4 text-primary rounded border-outline-variant/40 bg-surface-container-low"
                    />
                    <span className="text-xs text-on-surface-variant leading-relaxed">
                      I certify that all information provided is accurate and compliant with the National Lottery Administration & Ethiopian Trade Regulations.
                    </span>
                  </label>
                </div>

                <Button
                  variant="vip"
                  type="submit"
                  className="w-full py-4 text-sm font-extrabold shadow-glow-gold text-center"
                >
                  Submit Seller Application →
                </Button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant/20 bg-surface-container-low py-8 text-xs text-on-surface-variant">
        <div className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="font-extrabold text-sm text-on-surface">EthioLuck Partner Network</div>
          <div>© 2026 EthioLuck. Certified under Ethiopian National Lottery Proclamation 505/2006.</div>
        </div>
      </footer>
    </div>
  );
}
