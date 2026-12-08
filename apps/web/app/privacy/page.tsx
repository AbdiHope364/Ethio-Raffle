'use client';

import React from 'react';
import { Header } from '@ethioluck/ui';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* Highland Vault Common Header */}
      <Header activeRoute="/privacy" appName="EthioLuck" />

      {/* Main Container */}
      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-8 sm:py-14 space-y-10">
        
        {/* Title Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/30 text-secondary text-xs font-bold uppercase tracking-wider">
            Data Protection & Confidentiality
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            Effective Date: January 1, 2026 • Compliant with Ethiopian Telecommunications & Financial Data Protection Standards
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-6 sm:p-10 shadow-elevation-1 space-y-8 text-sm text-on-surface-variant leading-relaxed">
          
          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              1. Our Privacy Commitment
            </h2>
            <p>
              EthioLuck is committed to protecting the personal and financial information of all participants and sellers using our digital raffle services. This Privacy Policy details how we collect, store, utilize, and protect your information under the laws of the Federal Democratic Republic of Ethiopia.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              2. Information We Collect
            </h2>
            <p>
              When you purchase a ticket or register as a partner seller on EthioLuck, we may collect:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li><strong>Contact Information:</strong> Ethiopian mobile telephone number (+251), full name, and email address (for sellers).</li>
              <li><strong>Transaction Data:</strong> Telebirr order IDs, CBE transaction references, Chapa payment receipts, ticket numbers, and amounts paid.</li>
              <li><strong>KYC & Prize Claiming Documents:</strong> Fayda National Digital Identification number, Kebele ID, or Trade License (for registered sellers only).</li>
              <li><strong>Technical Logs:</strong> IP address, device browser type, and cryptographic audit proofs for system verification.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              3. Public Transparency vs Participant Privacy (Data Masking)
            </h2>
            <p>
              While EthioLuck is built on complete transparency and provably fair auditability, we strictly respect our participants&apos; personal privacy.
            </p>
            <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 text-xs">
              <strong className="text-primary block font-bold mb-1">Mandatory Phone Masking Rule:</strong>
              On public winner leaderboards, recent draw tickers, and digital certificates, participant telephone numbers are permanently masked (e.g., <code>+251 91 1*** 428</code>). Unmasked phone numbers and residential addresses are never disclosed to the public or third-party advertisers.
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              4. How We Use Your Information
            </h2>
            <p>
              Your data is utilized solely for legitimate operational and regulatory requirements:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li>To issue digital raffle tickets and bind them securely to your phone number.</li>
              <li>To notify you via SMS when a draw has concluded or when you have won a prize.</li>
              <li>To transmit mandatory 15% VAT and 15% withholding tax clearance records to the Ethiopian Ministry of Revenues (MoR).</li>
              <li>To comply with audit directives issued by the Ethiopian National Lottery Administration (NLA).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              5. Data Security & Storage
            </h2>
            <p>
              We implement industry-standard encryption protocols (TLS 1.3, AES-256 for database secrets) to protect sensitive participant data. Payment credentials are handled directly through certified financial gateways (Telebirr, CBE, Chapa); EthioLuck never stores raw banking PINs, OTP passwords, or debit card CVVs on its servers.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              6. Contact Our Data Compliance Officer
            </h2>
            <p>
              If you have any questions regarding your data or wish to exercise your data access rights, please contact our Compliance Office:
            </p>
            <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 text-xs space-y-1">
              <div><strong>EthioLuck Platform</strong> — Legal & Compliance Division</div>
              <div>Bole Sub-City, Addis Ababa, Ethiopia</div>
              <div>Email: <code>privacy@ethioluck.et</code> | Customer Care: <code>+251 11 6** ****</code></div>
            </div>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant/20 bg-surface-container-low py-8 text-xs text-on-surface-variant">
        <div className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="font-extrabold text-sm text-on-surface">EthioLuck Privacy & Trust</div>
          <div>© 2026 EthioLuck. All participant data protected under Ethiopian telecom privacy laws.</div>
        </div>
      </footer>
    </div>
  );
}
