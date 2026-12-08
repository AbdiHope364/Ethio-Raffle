'use client';

import React, { useState } from 'react';
import { Header, Button } from '@ethioluck/ui';

interface CertifiedDraw {
  id: string;
  raffleTitle: string;
  drawDate: string;
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  totalTickets: number;
  expectedWinner: string;
  category: string;
}

const PAST_DRAWS: CertifiedDraw[] = [
  {
    id: 'DRAW-2026-001',
    raffleTitle: 'Toyota Land Cruiser 300 GR Sport',
    drawDate: 'Dec 31, 2026 - 18:00 EAT',
    serverSeed: 'eth_sec_99482fbc84102948aee772183c509214b7e8d',
    serverSeedHash: 'c9f8021c252ef7a29a0088921bf1283c7402a71d798a004efbe885408e019f2a',
    clientSeed: 'NBE-USD-ETB-CLOSING-20261231-134.82',
    totalTickets: 5000,
    expectedWinner: '#0042',
    category: 'Luxury 4x4',
  },
  {
    id: 'DRAW-2026-002',
    raffleTitle: 'Suzuki Dzire 2024 GLX Sedan',
    drawDate: 'Sep 27, 2026 - 15:30 EAT',
    serverSeed: 'eth_sec_3198bb409aef823108c90021fa440811eef2a',
    serverSeedHash: '4a6b29d914e30018f972b9a7ec1d8032ba8e268f7004fce511d7fbeea4182903',
    clientSeed: 'ETHIO-TELECOM-SUBSCRIBER-BLOCK-88194',
    totalTickets: 3000,
    expectedWinner: '#0086',
    category: 'Sedan',
  },
  {
    id: 'DRAW-2026-003',
    raffleTitle: 'iPhone 16 Pro Max 1TB (Titanium)',
    drawDate: 'Aug 15, 2026 - 20:00 EAT',
    serverSeed: 'eth_sec_77810ea38102377a092cbb44983210aa98001',
    serverSeedHash: '8b7f20e8832a89001bca00192418eefc32900fae12089cf129984eef010248a1',
    clientSeed: 'CBE-TRANS-LEDGER-HASH-0941940124',
    totalTickets: 1000,
    expectedWinner: '#0145',
    category: 'Flagship Tech',
  },
];

async function sha256Hex(message: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default function ProvablyFairVerifyPage() {
  const [serverSeed, setServerSeed] = useState(PAST_DRAWS[0].serverSeed);
  const [committedHash, setCommittedHash] = useState(PAST_DRAWS[0].serverSeedHash);
  const [clientSeed, setClientSeed] = useState(PAST_DRAWS[0].clientSeed);
  const [totalTickets, setTotalTickets] = useState(PAST_DRAWS[0].totalTickets.toString());

  const [verificationResult, setVerificationResult] = useState<{
    calculatedHash: string;
    hashMatches: boolean;
    combinedDigest: string;
    winningIndex: number;
    winningTicket: string;
    verifiedAt: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);

    try {
      const ticketsCount = parseInt(totalTickets, 10) || 100;
      // 1. Verify pre-commitment hash
      const computedHash = await sha256Hex(serverSeed.trim());
      const hashMatches = computedHash.toLowerCase() === committedHash.trim().toLowerCase();

      // 2. Derive deterministic winner index from ServerSeed + ClientSeed
      const combinedInput = `${serverSeed.trim()}:${clientSeed.trim()}`;
      const combinedDigest = await sha256Hex(combinedInput);

      // Take first 12 hex digits as uint48
      const hexSlice = combinedDigest.slice(0, 12);
      const decValue = parseInt(hexSlice, 16);
      const winningIndex = decValue % ticketsCount;
      const digitsCount = ticketsCount.toString().length;
      const winningTicket = '#' + (winningIndex + 1).toString().padStart(Math.max(3, digitsCount), '0');

      setVerificationResult({
        calculatedHash: computedHash,
        hashMatches,
        combinedDigest,
        winningIndex,
        winningTicket,
        verifiedAt: new Date().toLocaleTimeString(),
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadDraw = (draw: CertifiedDraw) => {
    setServerSeed(draw.serverSeed);
    setCommittedHash(draw.serverSeedHash);
    setClientSeed(draw.clientSeed);
    setTotalTickets(draw.totalTickets.toString());
    setVerificationResult(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* Highland Vault Common Header */}
      <Header activeRoute="/draws/verify" appName="EthioLuck" />

      {/* Main Container */}
      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-8 sm:py-12 space-y-10">
        
        {/* Hero Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Provably Fair Cryptographic Engine
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight">
            Verify Draw Proof & Fairness
          </h1>

          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            Every ticket drawn on EthioLuck is mathematically auditable. Enter the revealed seed parameters below to independently verify that no operator or seller could predetermine or manipulate the winner.
          </p>
        </div>

        {/* Quick Past Certified Draws */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-on-surface-variant">
              Quick Verify: Official Past Draws
            </h2>
            <span className="text-xs text-primary font-semibold">
              Click any draw to load seeds
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            {PAST_DRAWS.map((draw) => {
              const isSelected = committedHash === draw.serverSeedHash;
              return (
                <button
                  key={draw.id}
                  type="button"
                  onClick={() => loadDraw(draw)}
                  className={`text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-primary/10 border-primary ring-2 ring-primary/30 shadow-glow-emerald'
                      : 'bg-surface-container border-outline-variant/30 hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-on-surface-variant mb-1">
                    <span className="font-mono">{draw.id}</span>
                    <span className="px-2 py-0.5 rounded bg-surface-container-high font-mono text-[10px] text-on-surface-variant">
                      {draw.category}
                    </span>
                  </div>
                  <div className="font-extrabold text-sm text-on-surface">{draw.raffleTitle}</div>
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="text-on-surface-variant">{draw.drawDate}</span>
                    <span className="font-mono font-extrabold text-tertiary tabular-nums">{draw.expectedWinner}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Verification Form */}
        <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-6 sm:p-8 md:p-10 shadow-elevation-2 space-y-6">
          <div className="border-b border-outline-variant/20 pb-4">
            <h3 className="text-xl font-extrabold text-on-surface">Independent Audit Console</h3>
            <p className="text-xs text-on-surface-variant mt-1">
              Runs client-side in your browser using W3C Web Cryptography API standards.
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                1. Secret Server Seed (Revealed After Draw Execution)
              </label>
              <input
                type="text"
                value={serverSeed}
                onChange={(e) => setServerSeed(e.target.value)}
                placeholder="e.g. eth_sec_99482fbc..."
                className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl font-mono text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
              <span className="block text-[11px] text-on-surface-variant mt-1">
                The cryptographic secret generated by EthioLuck prior to ticket sales.
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                2. Pre-Committed SHA-256 Hash (Published Prior to Sale)
              </label>
              <input
                type="text"
                value={committedHash}
                onChange={(e) => setCommittedHash(e.target.value)}
                placeholder="64-character SHA-256 hex string"
                className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl font-mono text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
              <span className="block text-[11px] text-on-surface-variant mt-1">
                Verified against the hash published in public draw notices before any buyer could reserve numbers.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                  3. Public Client Seed (External Entropy)
                </label>
                <input
                  type="text"
                  value={clientSeed}
                  onChange={(e) => setClientSeed(e.target.value)}
                  placeholder="e.g. NBE Forex Rate or Telecom Block Hash"
                  className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl font-mono text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                  4. Ticket Pool Size
                </label>
                <input
                  type="number"
                  value={totalTickets}
                  onChange={(e) => setTotalTickets(e.target.value)}
                  min="1"
                  max="1000000"
                  className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/30 rounded-xl font-mono text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary tabular-nums"
                  required
                />
              </div>
            </div>

            <Button
              variant="primary"
              type="submit"
              disabled={loading}
              className="w-full py-4 text-sm font-extrabold shadow-glow-emerald flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Computing Cryptographic Proof...</span>
              ) : (
                <>
                  <svg className="w-5 h-5 text-surface" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Verify Provably Fair Result</span>
                </>
              )}
            </Button>
          </form>

          {/* Verification Audit Result Output */}
          {verificationResult && (
            <div className="mt-6 p-6 rounded-2xl bg-surface-container-low border border-primary/40 space-y-5 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant/20 pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                      verificationResult.hashMatches
                        ? 'bg-primary text-surface shadow-glow-emerald'
                        : 'bg-error text-surface'
                    }`}
                  >
                    {verificationResult.hashMatches ? '✓' : '✗'}
                  </div>
                  <div>
                    <div className="font-extrabold text-base sm:text-lg text-on-surface">
                      {verificationResult.hashMatches
                        ? 'PROVABLY FAIR & 100% VERIFIED'
                        : 'HASH MISMATCH DETECTED'}
                    </div>
                    <span className="text-xs text-on-surface-variant">
                      Audit computed at {verificationResult.verifiedAt}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-on-surface-variant block">Determined Winning Ticket</span>
                  <div className="text-2xl sm:text-3xl font-extrabold text-tertiary font-mono tabular-nums">
                    {verificationResult.winningTicket}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-3.5 bg-surface-container rounded-xl border border-outline-variant/30 space-y-1">
                  <span className="text-on-surface-variant block text-[10px] uppercase font-bold">Pre-Commitment Check:</span>
                  <div className="break-all text-on-surface">
                    Calculated: <strong className="text-primary">{verificationResult.calculatedHash}</strong>
                  </div>
                  <div className="text-[11px] text-on-surface-variant pt-1">
                    Matches initial commitment: {verificationResult.hashMatches ? 'TRUE (0 tampering)' : 'FALSE'}
                  </div>
                </div>

                <div className="p-3.5 bg-surface-container rounded-xl border border-outline-variant/30 space-y-1">
                  <span className="text-on-surface-variant block text-[10px] uppercase font-bold">Deterministic Index Formula:</span>
                  <div className="text-on-surface">
                    Combined SHA-256 Digest: {verificationResult.combinedDigest.slice(0, 16)}...
                  </div>
                  <div className="text-primary font-bold pt-1">
                    Index: {verificationResult.winningIndex} (Ticket {verificationResult.winningTicket})
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Informational Explainer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="p-6 bg-surface-container rounded-2xl border border-outline-variant/30 space-y-2">
            <h4 className="font-extrabold text-sm text-on-surface">1. Pre-Draw Commitment</h4>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              EthioLuck publishes a cryptographic SHA-256 hash of the server secret before ticket sales begin. The secret cannot be modified after the hash is published without failing verification.
            </p>
          </div>

          <div className="p-6 bg-surface-container rounded-2xl border border-outline-variant/30 space-y-2">
            <h4 className="font-extrabold text-sm text-on-surface">2. Unpredictable Entropy</h4>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              At the moment of the draw, a public client seed is incorporated (such as National Bank of Ethiopia closing rates). Neither party can manipulate this number in advance.
            </p>
          </div>

          <div className="p-6 bg-surface-container rounded-2xl border border-outline-variant/30 space-y-2">
            <h4 className="font-extrabold text-sm text-on-surface">3. Public Transparency</h4>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Anyone with access to a browser can run this formula. You do not need to take our word for it—math and cryptography guarantee 100% fair execution.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant/20 bg-surface-container-low py-8 text-xs text-on-surface-variant">
        <div className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="font-extrabold text-sm text-on-surface">EthioLuck Transparency Portal</div>
          <div>© 2026 EthioLuck. All cryptographic seeds recorded under Ethiopian National Lottery compliance.</div>
        </div>
      </footer>
    </div>
  );
}
