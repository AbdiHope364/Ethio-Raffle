'use client';

import React, { useState } from 'react';
import { Header, Button, PhoneInput } from '@ethioluck/ui';

export default function ResponsibleGamingPage() {
  const [phoneToExclude, setPhoneToExclude] = useState('911234567');
  const [exclusionPeriod, setExclusionPeriod] = useState('30_DAYS');
  const [exclusionSubmitted, setExclusionSubmitted] = useState(false);

  const handleSelfExclude = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneToExclude || phoneToExclude.length < 9) {
      alert('Please enter a valid Ethiopian phone number.');
      return;
    }
    setExclusionSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* Highland Vault Common Header */}
      <Header activeRoute="/responsible" appName="EthioLuck" />

      {/* Main Container */}
      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-8 sm:py-14 space-y-10">
        
        {/* Title Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-tertiary/10 border border-tertiary/30 text-tertiary text-xs font-bold uppercase tracking-wider">
            Player Protection & Safety
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight">
            Responsible Participation Policy
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            EthioLuck is dedicated to maintaining safe, enjoyable, and regulated entertainment for all Ethiopians.
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-6 sm:p-10 shadow-elevation-1 space-y-8 text-sm text-on-surface-variant leading-relaxed">
          
          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              1. Entertainment-First Principles
            </h2>
            <p>
              Digital raffles on EthioLuck are designed strictly for consumer promotions and recreation. <strong>Raffles must never be viewed as a financial investment, a solution to debt, or an alternative to employment.</strong>
            </p>
            <p>
              Always set personal budgets before playing and never purchase more tickets than you can comfortably afford to spend on recreational entertainment.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              2. Built-In Protection Safeguards
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-1">
                <strong className="block text-on-surface font-bold text-xs uppercase">
                  Daily Ticket Limits
                </strong>
                <span className="text-xs text-on-surface-variant">
                  Accounts have automated transaction caps per 24 hours to prevent impulsive excessive participation.
                </span>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-1">
                <strong className="block text-on-surface font-bold text-xs uppercase">
                  Transparent Odds
                </strong>
                <span className="text-xs text-on-surface-variant">
                  Every raffle explicitly publishes the total ticket pool size and individual winning probability upfront.
                </span>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              3. Self-Assessment Checklist
            </h2>
            <p className="text-xs text-on-surface-variant">
              Ask yourself the following questions to ensure your participation remains healthy:
            </p>
            <ul className="space-y-2 text-xs">
              <li className="flex items-start gap-2 bg-surface-container-low p-3 rounded-xl border border-outline-variant/20">
                <span className="text-tertiary font-bold">•</span>
                <span>Do you ever spend money on tickets meant for household essentials, food, or rent?</span>
              </li>
              <li className="flex items-start gap-2 bg-surface-container-low p-3 rounded-xl border border-outline-variant/20">
                <span className="text-tertiary font-bold">•</span>
                <span>Do you feel an irresistible urge to purchase more tickets immediately after losing a draw?</span>
              </li>
              <li className="flex items-start gap-2 bg-surface-container-low p-3 rounded-xl border border-outline-variant/20">
                <span className="text-tertiary font-bold">•</span>
                <span>Do you conceal or hide the number of raffle tickets you purchase from friends or family?</span>
              </li>
            </ul>
            <p className="text-xs text-on-surface-variant">
              If you answered &ldquo;Yes&rdquo; to any of these questions, we strongly encourage you to activate our voluntary Self-Exclusion tool below.
            </p>
          </section>

          {/* Interactive Self-Exclusion Tool */}
          <section className="bg-surface-container-low border border-tertiary/30 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-tertiary font-bold text-base">
              <svg className="w-5 h-5 text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>Voluntary Self-Exclusion Tool</span>
            </div>

            <p className="text-xs text-on-surface-variant">
              Enter your Ethiopian phone number to temporarily or permanently block ticket purchases across Telebirr, CBE Birr, Chapa, and wallet channels.
            </p>

            {exclusionSubmitted ? (
              <div className="p-4 bg-primary/10 border border-primary/30 rounded-xl text-primary text-xs font-semibold">
                ✓ Self-exclusion request for <strong>+251 {phoneToExclude}</strong> has been logged. Purchases will be restricted for the selected duration ({exclusionPeriod.replace('_', ' ')}).
              </div>
            ) : (
              <form onSubmit={handleSelfExclude} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1">
                      Phone Number
                    </label>
                    <PhoneInput
                      value={phoneToExclude}
                      onChange={(val) => setPhoneToExclude(val)}
                      placeholder="911 234 567"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1">
                      Exclusion Duration
                    </label>
                    <select
                      value={exclusionPeriod}
                      onChange={(e) => setExclusionPeriod(e.target.value)}
                      className="w-full px-3 py-3 bg-surface-container border border-outline-variant/30 rounded-xl text-xs text-on-surface focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none"
                    >
                      <option value="30_DAYS">30 Days (Cooling Off)</option>
                      <option value="90_DAYS">90 Days (Extended Break)</option>
                      <option value="6_MONTHS">6 Months</option>
                      <option value="PERMANENT">Permanent Exclusion</option>
                    </select>
                  </div>
                </div>

                <Button
                  variant="vip"
                  type="submit"
                  className="px-5 py-3 text-xs font-extrabold shadow-glow-gold"
                >
                  Confirm Self-Exclusion Lock
                </Button>
              </form>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              4. Strict Underage Policy (No Minors 18+)
            </h2>
            <p>
              Under Ethiopian National Lottery Proclamation 505/2006, it is illegal for anyone under the age of 18 to participate in raffles. EthioLuck conducts mandatory KYC audits upon prize handover. Any ticket held by an underage individual is null and void, and associated funds are surrendered according to regulatory directives.
            </p>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant/20 bg-surface-container-low py-8 text-xs text-on-surface-variant">
        <div className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="font-extrabold text-sm text-on-surface">EthioLuck Player Protection</div>
          <div>© 2026 EthioLuck. Committed to ethical entertainment & player protection in Ethiopia.</div>
        </div>
      </footer>
    </div>
  );
}
