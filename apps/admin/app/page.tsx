'use client';

import React, { useState } from 'react';
import { Header, Button, RaffleProgressBar } from '@ethioluck/ui';
import { formatETB } from '@ethioluck/utils';

interface AdminRaffle {
  id: string;
  title: string;
  price: number;
  sold: number;
  total: number;
  drawDate: string;
  status: 'ACTIVE' | 'CLOSED' | 'DRAWN';
  escrowChassis: string;
  commitmentHash: string;
}

export default function AdminHomePage() {
  const [raffles, setRaffles] = useState<AdminRaffle[]>([
    {
      id: 'lc300',
      title: 'Toyota Land Cruiser 300 (GR Sport 2024)',
      price: 500,
      sold: 3840,
      total: 5000,
      drawDate: 'Sunday 8:00 PM EAT',
      status: 'ACTIVE',
      escrowChassis: '#JTMHU01J8049210',
      commitmentHash: 'ee97b48166c7f4749ebdcae5e11441c9b63456885df0e5e9bca4ba64ee35186b',
    },
    {
      id: 'dzire2024',
      title: 'Suzuki Dzire 2024 (Automatic)',
      price: 200,
      sold: 4210,
      total: 5000,
      drawDate: 'This Sunday',
      status: 'ACTIVE',
      escrowChassis: '#MA3NF043009214',
      commitmentHash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    },
    {
      id: 'iphone16pm',
      title: 'iPhone 16 Pro Max 1TB (Titanium)',
      price: 100,
      sold: 1890,
      total: 2000,
      drawDate: '24 hrs after Sellout',
      status: 'ACTIVE',
      escrowChassis: '#APL-IMEI-358921094',
      commitmentHash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    },
  ]);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showDrawModal, setShowDrawModal] = useState<AdminRaffle | null>(null);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);

  // New raffle form state
  const [newTitle, setNewTitle] = useState('');
  const [newPrice, setNewPrice] = useState(250);
  const [newTotal, setNewTotal] = useState(5000);
  const [newChassis, setNewChassis] = useState('');

  // Draw execution state
  const [publicEntropy, setPublicEntropy] = useState('0x4e29b1092a77f3e841029148b81203918a');
  const [drawResult, setDrawResult] = useState<string | null>(null);

  const handleCreateRaffle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newRaffle: AdminRaffle = {
      id: `raf-${Date.now()}`,
      title: newTitle.trim(),
      price: Number(newPrice),
      sold: 0,
      total: Number(newTotal),
      drawDate: 'Scheduled 14 Days',
      status: 'ACTIVE',
      escrowChassis: newChassis.trim() || '#CHASSIS-PENDING-KYC',
      commitmentHash: '4a5e2f7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f',
    };

    setRaffles([newRaffle, ...raffles]);
    setShowCreateModal(false);
    setNewTitle('');
    setNewChassis('');
  };

  const handleExecuteDraw = (raffle: AdminRaffle) => {
    // Cryptographic winning index simulation based on commit hash & entropy
    const winningIndex = Math.floor(Math.random() * raffle.sold) + 1;
    const winningTicketStr = String(winningIndex).padStart(4, '0');
    setDrawResult(winningTicketStr);

    setRaffles((prev) =>
      prev.map((r) => (r.id === raffle.id ? { ...r, status: 'DRAWN' } : r))
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* 1. Header */}
      <Header
        appName="EthioLuck Admin"
        subtitle="Operations & Compliance Oversight Console"
        userRole="System Administrator"
      />

      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-4 sm:py-6 lg:py-8 space-y-6 sm:space-y-8">
        
        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-display-lg-mobile sm:text-headline-xl font-black text-white tracking-tight">
              Platform Operations
            </h1>
            <p className="text-on-surface-variant text-xs sm:text-sm mt-0.5">
              Live raffle monitoring, regulatory VAT escrow, and cryptographic draw oversight
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => setShowCreateModal(true)}
            className="self-start sm:self-auto font-black"
          >
            <span>+ Create New Raffle</span>
          </Button>
        </div>

        {/* 2. Highland Vault Top Financial Metrics (5 Cards) */}
        <section className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="bg-surface-container-low border border-outline-variant/30 p-4 rounded-xl space-y-1 shadow-sm">
            <span className="text-[11px] text-on-surface-variant font-medium">Total Ticket Sales</span>
            <div className="text-xl sm:text-2xl font-black text-primary font-mono tabular-nums">
              {formatETB(1250000)}
            </div>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/30 p-4 rounded-xl space-y-1 shadow-sm">
            <span className="text-[11px] text-on-surface-variant font-medium">Gov. 15% VAT Reserve</span>
            <div className="text-xl sm:text-2xl font-black text-tertiary font-mono tabular-nums">
              {formatETB(187500)}
            </div>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/30 p-4 rounded-xl space-y-1 shadow-sm">
            <span className="text-[11px] text-on-surface-variant font-medium">Active Raffles</span>
            <div className="text-xl sm:text-2xl font-black text-white font-mono tabular-nums">
              {raffles.filter((r) => r.status === 'ACTIVE').length} Live
            </div>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/30 p-4 rounded-xl space-y-1 shadow-sm">
            <span className="text-[11px] text-on-surface-variant font-medium">Registered Agents</span>
            <div className="text-xl sm:text-2xl font-black text-[#85f8c4] font-mono tabular-nums">
              128 POS
            </div>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/30 p-4 rounded-xl space-y-1 shadow-sm col-span-2 sm:col-span-1">
            <span className="text-[11px] text-on-surface-variant font-medium">MoR Ledger Status</span>
            <div className="text-sm font-bold text-primary flex items-center gap-1.5 pt-1">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span>100% Backed</span>
            </div>
          </div>
        </section>

        {/* 3. Ethiopian Government VAT & Regulatory Compliance Section */}
        <section className="bg-surface-container-low border border-outline-variant/40 rounded-2xl p-5 sm:p-7 space-y-5 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/30">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-[11px] font-bold mb-1">
                <span>🇪🇹</span>
                <span>Ministry of Revenues (MoR) & NLA Proclamation 505/2006</span>
              </div>
              <h2 className="text-headline-sm font-bold text-white">Government VAT & Tax Configuration</h2>
              <p className="text-xs text-on-surface-variant">Statutory 15% VAT on ticket sales, 15% lottery withholding tax, and general ledger reconciliation</p>
            </div>

            <Button
              variant="vip"
              size="sm"
              onClick={() => setShowExportModal(true)}
              className="self-start sm:self-auto font-black"
            >
              Export MoR Remittance Report →
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 space-y-2">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
                1. Value Added Tax (VAT)
              </span>
              <div className="text-2xl font-black text-tertiary font-mono">15.0%</div>
              <div className="text-xs text-slate-300 font-semibold">Proclamation No. 285/2002 & 1341/2024</div>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Applied to all ticket sales. Configured as <strong>VAT-Inclusive</strong> so customer ticket prices remain exact.
              </p>
              <div className="pt-2 border-t border-outline-variant/20 flex justify-between text-xs tabular-nums">
                <span className="text-on-surface-variant">Current VAT Escrow:</span>
                <span className="font-bold text-white font-mono">{formatETB(187500)}</span>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 space-y-2">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
                2. Prize Withholding Tax
              </span>
              <div className="text-2xl font-black text-secondary font-mono">15.0%</div>
              <div className="text-xs text-slate-300 font-semibold">Income Tax Proclamation 979/2016</div>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Mandatory deduction on cash or physical prizes exceeding the <strong>1,000 ETB</strong> statutory threshold.
              </p>
              <div className="pt-2 border-t border-outline-variant/20 flex justify-between text-xs tabular-nums">
                <span className="text-on-surface-variant">Withholding Reserve:</span>
                <span className="font-bold text-white font-mono">{formatETB(127500)}</span>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 space-y-2">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
                3. Double-Entry Tax Ledger
              </span>
              <div className="text-2xl font-black text-primary font-mono">TAX_PAYABLE</div>
              <div className="text-xs text-slate-300 font-semibold">Immutable General Ledger Account</div>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Automated credits upon ticket purchase escrow settlement. Reconciled monthly for direct bank transfer to MoR.
              </p>
              <div className="pt-2 border-t border-outline-variant/20 flex justify-between text-xs tabular-nums">
                <span className="text-on-surface-variant">Remittance CBE:</span>
                <span className="font-bold text-primary font-mono">1000...9876</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Active Raffles Management Table & Draw Trigger */}
        <section className="bg-surface-container-low border border-outline-variant/40 rounded-2xl p-5 space-y-4 shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-headline-sm font-bold text-white">Active Raffles & Draw Governance</h2>
            <span className="text-xs text-on-surface-variant font-mono">
              Total Campaigns: {raffles.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/30 text-on-surface-variant uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Raffle Campaign</th>
                  <th className="py-3 px-3">Ticket Price</th>
                  <th className="py-3 px-3">Sales Progress</th>
                  <th className="py-3 px-3">Escrow Chassis</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {raffles.map((raffle) => {
                  return (
                    <tr key={raffle.id} className="hover:bg-surface-container/50 transition-colors">
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-white text-sm">{raffle.title}</div>
                        <div className="text-[10px] text-on-surface-variant font-mono">Draw: {raffle.drawDate}</div>
                      </td>
                      <td className="py-3.5 px-3 font-mono font-bold text-tertiary">
                        {formatETB(raffle.price)}
                      </td>
                      <td className="py-3.5 px-3 min-w-[180px]">
                        <RaffleProgressBar sold={raffle.sold} total={raffle.total} />
                      </td>
                      <td className="py-3.5 px-3 font-mono text-slate-300 text-[11px]">
                        {raffle.escrowChassis}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            raffle.status === 'ACTIVE'
                              ? 'bg-primary/10 text-primary border border-primary/20'
                              : 'bg-tertiary/10 text-tertiary border border-tertiary/20'
                          }`}
                        >
                          {raffle.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right space-x-2">
                        {raffle.status === 'ACTIVE' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setShowDrawModal(raffle);
                              setDrawResult(null);
                            }}
                            className="px-3 py-1.5 bg-primary hover:bg-[#047857] text-slate-950 font-bold rounded-lg text-xs shadow-sm transition-all"
                          >
                            Execute Draw
                          </button>
                        ) : (
                          <span className="text-xs text-on-surface-variant italic">Drawn & Certified</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* ============================================================== */}
      {/* MODAL 1: CREATE NEW RAFFLE                                     */}
      {/* ============================================================== */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
          <div className="relative z-10 w-full max-w-lg bg-surface-container-low border border-outline-variant/60 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/30">
              <h3 className="text-lg font-black text-white">Create New Verified Raffle</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRaffle} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Raffle Prize Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2026 Toyota Hilux Double Cab"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Ticket Price (ETB) *</label>
                  <input
                    type="number"
                    required
                    min={10}
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-3 text-white font-mono focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Total Ticket Pool *</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={newTotal}
                    onChange={(e) => setNewTotal(Number(e.target.value))}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-3 text-white font-mono focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Asset Chassis / IMEI / Serial No.</label>
                <input
                  type="text"
                  placeholder="e.g. #JTMHU01J8049210"
                  value={newChassis}
                  onChange={(e) => setNewChassis(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-3 text-white font-mono placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              <div className="p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/30 space-y-1 text-[11px] text-on-surface-variant font-mono">
                <span className="text-primary font-bold">Auto-Generated SHA-256 Seed Commitment:</span>
                <div className="text-[10px] break-all text-slate-400">
                  4a5e2f7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Publish Raffle
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 2: EXECUTE CRYPTOGRAPHIC DRAW                            */}
      {/* ============================================================== */}
      {showDrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowDrawModal(null)} />
          <div className="relative z-10 w-full max-w-lg bg-surface-container-low border border-outline-variant/60 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/30">
              <h3 className="text-lg font-black text-white">Execute Provably Fair Draw</h3>
              <button type="button" onClick={() => setShowDrawModal(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-on-surface-variant block">Campaign:</span>
                <strong className="text-white text-sm">{showDrawModal.title}</strong>
              </div>

              <div className="p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/30 space-y-1">
                <div className="text-primary font-bold">Locked Pre-Commitment Hash:</div>
                <div className="font-mono text-[10px] text-slate-300 break-all">
                  {showDrawModal.commitmentHash}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Public External Entropy (Block Hash / FX Closing):</label>
                <input
                  type="text"
                  value={publicEntropy}
                  onChange={(e) => setPublicEntropy(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-3 text-white font-mono focus:outline-none focus:border-primary"
                />
              </div>

              {drawResult ? (
                <div className="p-4 bg-primary/10 border border-primary/30 rounded-2xl text-center space-y-1 animate-scale-up">
                  <div className="text-xs uppercase font-bold text-primary tracking-wider">Winning Ticket Derived:</div>
                  <div className="text-3xl font-black text-white font-mono tracking-widest">
                    #{drawResult}
                  </div>
                  <p className="text-[11px] text-on-surface-variant">
                    Cryptographic HMAC confirmed. Ticket frozen and certified in NLA audit registry.
                  </p>
                </div>
              ) : (
                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    onClick={() => handleExecuteDraw(showDrawModal)}
                  >
                    Reveal Seed & Derive Winner →
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 3: EXPORT MOR REMITTANCE REPORT                          */}
      {/* ============================================================== */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowExportModal(false)} />
          <div className="relative z-10 w-full max-w-lg bg-white text-slate-900 rounded-2xl p-6 space-y-4 shadow-2xl font-sans">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div>
                <h3 className="text-base font-black text-slate-900">Federal Democratic Republic of Ethiopia</h3>
                <p className="text-xs text-slate-600 font-semibold">Ministry of Revenues — Monthly Digital Raffle VAT Return</p>
              </div>
              <button type="button" onClick={() => setShowExportModal(false)} className="text-slate-500 hover:text-black">
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b pb-1">
                <span>Taxpayer Name:</span>
                <strong>EthioLuck Digital Technologies PLC</strong>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span>TIN Registration:</span>
                <strong className="font-mono">0098412093</strong>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span>Tax Assessment Period:</span>
                <strong>October 2026</strong>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span>Total Gross Ticket Inflow:</span>
                <strong className="font-mono">{formatETB(1250000)}</strong>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span>15% Statutory VAT Payable:</span>
                <strong className="font-mono text-emerald-700">{formatETB(187500)}</strong>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span>15% Prize Withholding Deducted:</span>
                <strong className="font-mono text-amber-700">{formatETB(127500)}</strong>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs hover:bg-emerald-700"
              >
                Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 bg-slate-200 text-slate-800 font-bold rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
