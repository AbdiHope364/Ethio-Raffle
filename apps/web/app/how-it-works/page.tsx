'use client';

import React, { useState } from 'react';
import { Header, Button } from '@ethioluck/ui';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: 'How are winning tickets determined on EthioLuck?',
    answer:
      'EthioLuck uses a Provably Fair cryptographic architecture. Before any ticket sales begin, a secret server seed is hashed using SHA-256 and published publicly. When the draw executes, public entropy (such as the National Bank of Ethiopia closing exchange rate or verified blockchain hash) is merged with the secret seed using HMAC-SHA256. The resulting integer modulo total tickets determines the single winning ticket. Anyone can independently verify this using our public verification tool.',
  },
  {
    question: 'Can I pick my own specific lucky ticket number?',
    answer:
      'Yes! EthioLuck offers dual selection modes: you can either click "Auto-Pick" for quick random selection, or switch to "Choose Your Numbers" to browse the interactive ticket grid and pick your exact desired numbers (e.g., #0042, #0086, #0145) while they remain available.',
  },
  {
    question: 'What payment methods are supported in Ethiopia?',
    answer:
      'You can pay using Telebirr (via automated USSD push or Telebirr SuperApp QR), Commercial Bank of Ethiopia (CBE Birr), Chapa Pay (Visa, Mastercard, local debit cards), and Bank of Abyssinia (BOA Online). Payment confirmation takes less than 5 seconds.',
  },
  {
    question: 'What taxes apply to raffle tickets and prize winnings in Ethiopia?',
    answer:
      'Ticket sales are subject to standard 15% Value Added Tax (VAT), which is clearly itemized at checkout (Proclamation 285/2002). In accordance with Ethiopian National Lottery Proclamation No. 505/2006 and Ministry of Revenues (MoR) directives, lottery prize winnings are subject to a statutory 15% withholding tax. EthioLuck handles this transparently so winners receive a formal MoR tax clearance certificate.',
  },
  {
    question: 'How do I claim a physical prize like a car or phone?',
    answer:
      'Winners are instantly notified via SMS to their registered Ethiopian phone number and receive an in-app digital award certificate. Physical prizes (such as vehicles and laptops) are handed over at our verified bonded escrow warehouse in Addis Ababa upon presentation of a valid Fayda National ID or Kebele ID within 90 calendar days.',
  },
  {
    question: 'What happens if a raffle does not reach its minimum ticket threshold?',
    answer:
      'Under Ethiopian trade and consumer protection regulations, if a campaign fails to meet the minimum required threshold by the scheduled deadline, the draw may be granted an authorized extension or 100% of participant funds are automatically refunded to the buyer’s Telebirr or bank account.',
  },
];

export default function HowItWorksPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* Highland Vault Common Header */}
      <Header activeRoute="/how-it-works" appName="EthioLuck" />

      {/* Main Container */}
      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-8 sm:py-14 space-y-16">
        
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
            Simple • Transparent • Provably Fair
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight">
            How EthioLuck Works
          </h1>

          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            EthioLuck makes participating in verified digital raffles safe, simple, and exciting. Here is a complete overview of the process from ticket selection to prize handover.
          </p>
        </div>

        {/* 5-Step Visual Journey */}
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-extrabold text-on-surface">
              The 5-Step Winner Journey
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
              From choosing your ticket to collecting your prize in 5 transparent steps
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            {/* Step 1 */}
            <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-5 text-center flex flex-col items-center justify-between hover:border-primary/40 transition-all shadow-elevation-1 group">
              <div className="w-full flex flex-col items-center text-center space-y-2">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 group-hover:bg-primary group-hover:text-surface transition-all duration-300 shadow-sm mx-auto">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                </div>
                <span className="text-2xl sm:text-3xl font-extrabold text-primary/40 font-mono block tabular-nums">
                  01
                </span>
                <h3 className="font-extrabold text-base text-on-surface">
                  Browse Raffles
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Explore active campaigns with verified luxury assets like Toyota Land Cruiser 300, Suzuki Dzire, and cash pools.
                </p>
              </div>
              <div className="pt-4 text-[11px] font-bold text-primary text-center">
                100% Escrow Backed →
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-5 text-center flex flex-col items-center justify-between hover:border-tertiary/40 transition-all shadow-elevation-1 group">
              <div className="w-full flex flex-col items-center text-center space-y-2">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-tertiary/10 text-tertiary flex items-center justify-center group-hover:scale-110 group-hover:bg-tertiary group-hover:text-surface transition-all duration-300 shadow-sm mx-auto">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                </div>
                <span className="text-2xl sm:text-3xl font-extrabold text-tertiary/40 font-mono block tabular-nums">
                  02
                </span>
                <h3 className="font-extrabold text-base text-on-surface">
                  Choose Tickets
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Use fast Auto-Pick bundles or pick your specific lucky numbers directly from the interactive ticket grid.
                </p>
              </div>
              <div className="pt-4 text-[11px] font-bold text-tertiary text-center">
                Dual Selection Mode →
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-5 text-center flex flex-col items-center justify-between hover:border-primary/40 transition-all shadow-elevation-1 group">
              <div className="w-full flex flex-col items-center text-center space-y-2">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 group-hover:bg-primary group-hover:text-surface transition-all duration-300 shadow-sm mx-auto">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <span className="text-2xl sm:text-3xl font-extrabold text-primary/40 font-mono block tabular-nums">
                  03
                </span>
                <h3 className="font-extrabold text-base text-on-surface">
                  Instant Payment
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Pay securely via Telebirr USSD push, CBE Birr, Chapa cards, or BOA. Your tickets are held exclusively in escrow.
                </p>
              </div>
              <div className="pt-4 text-[11px] font-bold text-primary text-center">
                Zero Hidden Charges →
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-5 text-center flex flex-col items-center justify-between hover:border-secondary/40 transition-all shadow-elevation-1 group">
              <div className="w-full flex flex-col items-center text-center space-y-2">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center group-hover:scale-110 group-hover:bg-secondary group-hover:text-surface transition-all duration-300 shadow-sm mx-auto">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </div>
                <span className="text-2xl sm:text-3xl font-extrabold text-secondary/40 font-mono block tabular-nums">
                  04
                </span>
                <h3 className="font-extrabold text-base text-on-surface">
                  Live Public Draw
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Watch the draw happen in real time. Winner is computed mathematically with SHA-256 HMAC pre-commitment seed.
                </p>
              </div>
              <div className="pt-4 text-[11px] font-bold text-secondary text-center">
                Provably Fair Math →
              </div>
            </div>

            {/* Step 5 */}
            <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-5 text-center flex flex-col items-center justify-between hover:border-tertiary/40 transition-all shadow-elevation-1 group">
              <div className="w-full flex flex-col items-center text-center space-y-2">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-tertiary/10 text-tertiary flex items-center justify-center group-hover:scale-110 group-hover:bg-tertiary group-hover:text-surface transition-all duration-300 shadow-sm mx-auto">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                  </svg>
                </div>
                <span className="text-2xl sm:text-3xl font-extrabold text-tertiary/40 font-mono block tabular-nums">
                  05
                </span>
                <h3 className="font-extrabold text-base text-on-surface">
                  Claim Your Prize
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Instant bank payout or official vehicle handover in Addis Ababa with full Ministry of Revenues tax certification.
                </p>
              </div>
              <div className="pt-4 text-[11px] font-bold text-tertiary text-center">
                Official Certification →
              </div>
            </div>
          </div>
        </div>

        {/* Payment Gateways Grid */}
        <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-6 sm:p-8 shadow-elevation-2 space-y-6">
          <div className="border-b border-outline-variant/20 pb-4">
            <h3 className="text-xl font-extrabold text-on-surface">Supported Payment Methods</h3>
            <p className="text-xs text-on-surface-variant mt-1">
              Integrated with Ethiopia&apos;s leading financial infrastructure for instant, automated ticket issuance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                TB
              </div>
              <h4 className="font-bold text-sm text-on-surface">Telebirr (ኢትዮ ቴሌኮም)</h4>
              <p className="text-xs text-on-surface-variant">
                Instant USSD push prompt (*127#) or direct QR payment via Telebirr SuperApp.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-tertiary/10 text-tertiary flex items-center justify-center font-bold text-sm">
                CBE
              </div>
              <h4 className="font-bold text-sm text-on-surface">CBE Birr</h4>
              <p className="text-xs text-on-surface-variant">
                Direct mobile banking checkout via Commercial Bank of Ethiopia.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center font-bold text-sm">
                CP
              </div>
              <h4 className="font-bold text-sm text-on-surface">Chapa Pay</h4>
              <p className="text-xs text-on-surface-variant">
                Visa, Mastercard, and Ethiopian domestic bank cards with 3D Secure verification.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                BOA
              </div>
              <h4 className="font-bold text-sm text-on-surface">Bank of Abyssinia</h4>
              <p className="text-xs text-on-surface-variant">
                Direct online portal settlement with Bank of Abyssinia e-banking accounts.
              </p>
            </div>
          </div>
        </div>

        {/* Frequently Asked Questions Accordion */}
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-on-surface">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Clear answers regarding regulation, fairness, tickets, and prize claiming.
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-3">
            {FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="bg-surface-container border border-outline-variant/30 rounded-2xl overflow-hidden shadow-elevation-1"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-on-surface hover:text-primary transition-colors"
                >
                  <span>{faq.question}</span>
                  <span className="text-xl font-mono text-primary">
                    {openFaq === idx ? '−' : '+'}
                  </span>
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-on-surface-variant leading-relaxed border-t border-outline-variant/20 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA Banner */}
        <div className="bg-surface-container-high border border-primary/30 text-on-surface rounded-2xl p-8 sm:p-12 text-center space-y-4 shadow-glow-emerald">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Pick Your Lucky Number?
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant max-w-xl mx-auto leading-relaxed">
            Browse our verified vehicle, smartphone, and cash raffles right now and experience provably fair draws.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Button
              variant="primary"
              onClick={() => {
                window.location.href = '/#raffles';
              }}
              className="px-8 py-3.5 text-sm font-extrabold shadow-glow-emerald"
            >
              Browse Active Raffles →
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                window.location.href = '/draws/verify';
              }}
              className="px-8 py-3.5 text-sm font-bold"
            >
              Verify Draw Proof
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant/20 bg-surface-container-low py-8 text-xs text-on-surface-variant">
        <div className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="font-extrabold text-sm text-on-surface">EthioLuck Transparency Portal</div>
          <div>© 2026 EthioLuck. All operations licensed under National Lottery Proclamation 505/2006.</div>
        </div>
      </footer>
    </div>
  );
}
