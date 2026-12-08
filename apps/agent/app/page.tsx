'use client';

import React, { useState } from 'react';
import { Header, Button, PhoneInput, QRCode } from '@ethioluck/ui';
import { formatETB } from '@ethioluck/utils';

interface RaffleOption {
  id: string;
  title: string;
  price: number;
}

export default function AgentHomePage() {
  const [floatBalance, setFloatBalance] = useState<number>(15400);
  const [customerPhone, setCustomerPhone] = useState<string>('911234567');
  const [selectedRaffleId, setSelectedRaffleId] = useState<string>('lc300');
  const [quantity, setQuantity] = useState<number>(2);

  // Modals
  const [issuedTicket, setIssuedTicket] = useState<{
    txId: string;
    raffleTitle: string;
    ticketNumbers: string[];
    totalCost: number;
    phone: string;
    date: string;
  } | null>(null);

  const [showTopUpModal, setShowTopUpModal] = useState<boolean>(false);
  const [topUpAmount, setTopUpAmount] = useState<number>(5000);

  const raffles: RaffleOption[] = [
    { id: 'lc300', title: 'Toyota Land Cruiser 300 (500 ETB)', price: 500 },
    { id: 'dzire2024', title: 'Suzuki Dzire 2024 (200 ETB)', price: 200 },
    { id: 'iphone16pm', title: 'iPhone 16 Pro Max 1TB (100 ETB)', price: 100 },
  ];

  const currentRaffle = raffles.find((r) => r.id === selectedRaffleId) || raffles[0];
  const totalCost = quantity * currentRaffle.price;
  const isFloatSufficient = floatBalance >= totalCost;

  const handleIssueTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerPhone || customerPhone.length < 9) {
      alert('Please enter a valid 9-digit Ethiopian mobile number.');
      return;
    }

    if (!isFloatSufficient) {
      alert('Insufficient agent float balance. Please top-up.');
      return;
    }

    // Deduct float
    setFloatBalance((prev) => prev - totalCost);

    // Generate random ticket numbers for counter sale
    const generated = Array.from({ length: quantity }, () =>
      String(Math.floor(Math.random() * 5000) + 1).padStart(4, '0')
    );

    setIssuedTicket({
      txId: `POS-AA-${Date.now().toString().slice(-6)}`,
      raffleTitle: currentRaffle.title,
      ticketNumbers: generated,
      totalCost,
      phone: `+251 ${customerPhone}`,
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
  };

  const handleTopUpConfirm = () => {
    setFloatBalance((prev) => prev + Number(topUpAmount));
    setShowTopUpModal(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* 1. Header */}
      <Header
        appName="EthioLuck Agent POS"
        subtitle="Certified Counter & Field Sales Terminal"
        userRole="Licensed POS Operator"
      />

      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-4 sm:py-6 lg:py-8 space-y-6">
        
        {/* Terminal Header & Float Balance Card */}
        <section className="bg-surface-container-low border border-outline-variant/40 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant font-medium">Terminal ID:</span>
              <span className="px-2 py-0.5 rounded bg-surface-container-highest text-slate-200 font-mono text-[11px] font-bold">
                TERM-AA-042
              </span>
              <span className="text-xs text-primary font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                ONLINE
              </span>
            </div>
            <div className="text-[11px] text-on-surface-variant font-medium pt-1">
              Available Cash Float Balance
            </div>
            <div className="text-3xl sm:text-4xl font-black text-primary font-mono tabular-nums">
              {formatETB(floatBalance)}
            </div>
          </div>

          <Button
            variant="vip"
            size="md"
            onClick={() => setShowTopUpModal(true)}
            className="self-start sm:self-auto font-black"
          >
            <span>+ Top-Up Float</span>
          </Button>
        </section>

        {/* 2. Quick Counter Sales Terminal Form */}
        <section className="bg-surface-container-low border border-outline-variant/40 rounded-2xl p-5 sm:p-7 space-y-5 shadow-lg">
          <div className="border-b border-outline-variant/30 pb-3">
            <h2 className="text-headline-sm font-bold text-white flex items-center gap-2">
              <span>🎟️</span>
              <span>Issue Official Ticket to Customer</span>
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Cash ticket purchase at counter. Instant SMS delivery to customer phone & thermal receipt printing.
            </p>
          </div>

          <form onSubmit={handleIssueTicket} className="space-y-4">
            {/* Phone Input using Highland Vault PhoneInput */}
            <PhoneInput
              label="Customer Mobile Phone Number"
              required
              value={customerPhone}
              onChange={setCustomerPhone}
              placeholder="911 234 567"
            />

            {/* Raffle Selection Dropdown */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300">
                Select Active Raffle Campaign *
              </label>
              <select
                value={selectedRaffleId}
                onChange={(e) => setSelectedRaffleId(e.target.value)}
                className="w-full h-12 bg-surface-container-lowest border border-outline-variant rounded-xl px-4 text-xs font-bold text-white focus:outline-none focus:border-primary"
              >
                {raffles.map((r) => (
                  <option key={r.id} value={r.id} className="bg-surface text-white">
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity Stepper */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300">
                Ticket Quantity *
              </label>
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-surface-container-lowest border border-outline-variant rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-slate-300 hover:bg-slate-800 rounded-lg text-lg font-bold"
                  >
                    -
                  </button>
                  <span className="px-5 text-sm font-black text-white font-mono tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-10 h-10 flex items-center justify-center text-slate-300 hover:bg-slate-800 rounded-lg text-lg font-bold"
                  >
                    +
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  {[1, 3, 5, 10].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setQuantity(step)}
                      className={`px-3 py-2 rounded-lg font-mono font-bold border ${
                        quantity === step
                          ? 'bg-primary text-surface border-primary font-black'
                          : 'bg-surface-container-lowest border-outline-variant text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {step}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Total Cost & Float Deduction Check */}
            <div className="p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/30 flex items-baseline justify-between tabular-nums">
              <div>
                <span className="text-[10px] text-on-surface-variant uppercase font-bold block">
                  Total Cash to Collect from Customer:
                </span>
                <span className="text-2xl font-black text-primary font-mono">
                  {formatETB(totalCost)}
                </span>
              </div>

              <div className="text-right text-xs">
                <span className="text-on-surface-variant block">Float after deduction:</span>
                <span
                  className={`font-mono font-bold ${
                    isFloatSufficient ? 'text-slate-200' : 'text-red-400'
                  }`}
                >
                  {formatETB(floatBalance - totalCost)}
                </span>
              </div>
            </div>

            {/* Action Button */}
            <Button
              variant="ethiopian"
              size="lg"
              fullWidth
              type="submit"
              disabled={!isFloatSufficient}
              className="text-base font-black shadow-lg"
            >
              <span>Issue Printed / SMS Ticket ({formatETB(totalCost)})</span>
              <span>→</span>
            </Button>
          </form>
        </section>

      </main>

      {/* ============================================================== */}
      {/* MODAL 1: THERMAL RECEIPT & ISSUED TICKET CONFIRMATION          */}
      {/* ============================================================== */}
      {issuedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setIssuedTicket(null)} />
          <div className="relative z-10 w-full max-w-sm bg-white text-slate-900 rounded-3xl p-6 space-y-4 shadow-2xl font-sans text-center">
            
            <div className="space-y-1 border-b border-slate-200 pb-3">
              <div className="text-xs font-black tracking-widest text-emerald-700 uppercase">
                EthioLuck Point-of-Sale
              </div>
              <h3 className="text-base font-bold text-slate-900">Official Lottery Cash Receipt</h3>
              <div className="text-[10px] font-mono text-slate-500">Ref: {issuedTicket.txId}</div>
            </div>

            <div className="text-left space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Campaign:</span>
                <span className="font-bold text-slate-900 truncate max-w-[180px]">{issuedTicket.raffleTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Customer Phone:</span>
                <span className="font-mono font-bold text-slate-900">{issuedTicket.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Time:</span>
                <span className="text-slate-700">{issuedTicket.date}</span>
              </div>
            </div>

            {/* Ticket Numbers Grid */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Issued Ticket Number(s)
              </span>
              <div className="flex flex-wrap justify-center gap-1.5">
                {issuedTicket.ticketNumbers.map((num) => (
                  <span
                    key={num}
                    className="px-3 py-1 bg-emerald-600 text-white font-mono font-black text-sm rounded-lg"
                  >
                    #{num}
                  </span>
                ))}
              </div>
            </div>

            {/* QR Code */}
            <div className="flex flex-col items-center justify-center py-1">
              <QRCode value={`https://ethioluck.et/draws/verify?tx=${issuedTicket.txId}`} size={110} />
              <span className="text-[9px] text-slate-400 font-mono mt-1">Scan to verify cryptographic draw hash</span>
            </div>

            <div className="text-xs font-black text-slate-900 border-t border-slate-200 pt-2 flex justify-between">
              <span>Total Paid:</span>
              <span className="font-mono text-emerald-700 text-sm">{formatETB(issuedTicket.totalCost)}</span>
            </div>

            <div className="pt-2 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800"
              >
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => setIssuedTicket(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 2: TOP-UP FLOAT BALANCE                                  */}
      {/* ============================================================== */}
      {showTopUpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setShowTopUpModal(false)} />
          <div className="relative z-10 w-full max-w-md bg-surface-container-low border border-outline-variant/60 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/30">
              <h3 className="text-base font-black text-white">Recharge Agent Float</h3>
              <button type="button" onClick={() => setShowTopUpModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-on-surface-variant">
                Deposit funds into your agent operational account via Telebirr SuperApp or Commercial Bank of Ethiopia (CBE) direct B2B transfer.
              </p>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Top-Up Amount (ETB):</label>
                <div className="grid grid-cols-3 gap-2 pb-2">
                  {[2500, 5000, 10000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setTopUpAmount(amt)}
                      className={`py-2 rounded-xl font-mono font-bold text-xs border ${
                        topUpAmount === amt
                          ? 'bg-primary text-surface border-primary font-black'
                          : 'bg-surface-container-lowest border-outline-variant text-slate-300'
                      }`}
                    >
                      {formatETB(amt)}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={500}
                  step={500}
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(Number(e.target.value))}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-3 text-white font-mono text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/30 text-[11px] space-y-1">
                <span className="text-primary font-bold">CBE Virtual Account Number:</span>
                <div className="font-mono text-white">CBE-ETHIOLUCK-AA042</div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button variant="secondary" size="sm" type="button" onClick={() => setShowTopUpModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="button" onClick={handleTopUpConfirm}>
                  Confirm Deposit ({formatETB(topUpAmount)})
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
