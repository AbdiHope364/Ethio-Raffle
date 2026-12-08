'use client';

import React from 'react';
import { Header } from '@ethioluck/ui';

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* Highland Vault Common Header */}
      <Header activeRoute="/terms" appName="EthioLuck" />

      {/* Main Container */}
      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-8 sm:py-14 space-y-10">
        
        {/* Title Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
            Legal & Regulatory Framework
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            Last Updated: January 1, 2026 • Compliant with Ethiopian National Lottery Proclamation No. 505/2006
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-6 sm:p-10 shadow-elevation-1 space-y-8 text-sm text-on-surface-variant leading-relaxed">
          
          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              1. Regulatory Authority & Licensing
            </h2>
            <p>
              EthioLuck operates as a licensed digital raffle and lottery technology system provider in the Federal Democratic Republic of Ethiopia. All digital promotions, commercial lottery pools, and customer draws hosted on the platform are structured in strict compliance with:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li><strong>Ethiopian National Lottery Administration (NLA) Proclamation No. 505/2006</strong></li>
              <li><strong>Trade Registration and Business Licensing Proclamation No. 980/2016</strong></li>
              <li><strong>National Bank of Ethiopia (NBE) Electronic Payment Directives</strong></li>
              <li><strong>Ministry of Revenues (MoR) Value Added Tax and Withholding Directives</strong></li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              2. Participant Eligibility (Strict 18+ Rule)
            </h2>
            <p>
              Participation in any EthioLuck raffle is strictly restricted to individuals who:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li>Are at least eighteen (18) years of age at the time of ticket purchase.</li>
              <li>Are citizens or lawful residents of the Federal Democratic Republic of Ethiopia.</li>
              <li>Possess an active Ethiopian mobile telecom account (Ethio Telecom or Safaricom Ethiopia) registered in their legal name.</li>
              <li>Can produce a valid Fayda National Digital ID, Kebele Identification Card, or Ethiopian Passport upon claiming any prize.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              3. Ticket Purchases, Reservations & Non-Refundability
            </h2>
            <p>
              When a participant initiates a ticket selection (either via automated random selection or specific ticket picking), the selected ticket numbers are placed on a temporary 10-minute reservation hold.
            </p>
            <p>
              Upon successful webhook receipt from Telebirr, CBE Birr, Chapa, or Bank of Abyssinia confirming settlement, the tickets are irrevocably transferred to the participant&apos;s phone number. Once a draw ticket has been successfully issued, <strong>purchases are non-refundable</strong> unless a raffle is officially canceled by the operator or regulatory authority due to force majeure.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              4. Ethiopian Government VAT & Lottery Withholding Tax
            </h2>
            <p>
              In compliance with Ministry of Revenues (MoR) mandates:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li><strong>Ticket Sales (15% VAT):</strong> Standard 15% Value Added Tax is computed and itemized transparently on every ticket checkout invoice (Proclamation 285/2002).</li>
              <li><strong>Prize Payouts (15% Lottery Withholding Tax):</strong> Under Proclamation 505/2006, gross winnings above 1,000 ETB are subject to statutory 15% lottery withholding tax. For cash prizes, this tax is automatically withheld and remitted directly to the Ministry of Revenues with an official tax clearance certificate issued to the winner. For physical goods (e.g., vehicles), tax obligations are settled according to the seller escrow agreement.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              5. Provably Fair Draw Mechanics
            </h2>
            <p>
              EthioLuck employs an immutable Provably Fair cryptographic protocol. The platform commits to a SHA-256 server seed hash prior to commencing any ticket sales. At the designated draw time, external unpredictability (public client seed) is incorporated to derive the winning ticket index deterministically via HMAC-SHA256. Neither EthioLuck, system administrators, nor registered sellers have the technical capability to alter, preselect, or bias the outcome.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              6. Prize Claims & Handover Protocol
            </h2>
            <p>
              Winners will be contacted immediately via SMS to their registered telephone number. Cash prizes are transferred directly via electronic bank settlement. Physical prizes (including motor vehicles and consumer electronics) must be claimed within <strong>ninety (90) calendar days</strong> from the official public draw date at EthioLuck’s designated verification center in Addis Ababa.
            </p>
            <p>
              Prizes unclaimed after 90 days shall be surrendered to the National Lottery Administration in accordance with Ethiopian law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-on-surface">
              7. Governing Law & Jurisdiction
            </h2>
            <p>
              These Terms and Conditions shall be governed by and construed in accordance with the laws of the Federal Democratic Republic of Ethiopia. Any legal dispute arising under or in connection with these terms shall be subject to the exclusive jurisdiction of the Federal Courts of Ethiopia sitting in Addis Ababa.
            </p>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant/20 bg-surface-container-low py-8 text-xs text-on-surface-variant">
        <div className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="font-extrabold text-sm text-on-surface">EthioLuck Legal Counsel</div>
          <div>© 2026 EthioLuck. All legal rights reserved. Proclamation 505/2006 compliance.</div>
        </div>
      </footer>
    </div>
  );
}
