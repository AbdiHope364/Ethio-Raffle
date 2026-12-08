'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { formatETB, formatEthiopianPhone, calculateVAT } from '@ethioluck/utils';
import { Header, QRCode, PhoneInput, Button } from '@ethioluck/ui';

export type PaymentProviderType = 'TELEBIRR' | 'CBE_BIRR' | 'CHAPA' | 'BOA' | 'WALLET';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const getParam = React.useCallback(
    (key: string): string | null => {
      try {
        if (searchParams && typeof searchParams.get === 'function') {
          const val = searchParams.get(key);
          if (val !== null && val !== undefined) return val;
        }
      } catch (e) {
        // Fallback to window below
      }

      if (typeof window !== 'undefined') {
        try {
          const urlParams = new URLSearchParams(window.location.search);
          return urlParams.get(key);
        } catch (e) {
          return null;
        }
      }
      return null;
    },
    [searchParams]
  );

  const navigateHome = React.useCallback(() => {
    if (router && typeof router.push === 'function') {
      router.push('/');
    } else if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  }, [router]);

  // Multi-ticket query parameter parsing
  const ticketsParam = getParam('tickets') || getParam('ticket') || '0042,0086,0145';
  const ticketList = React.useMemo(() => {
    return ticketsParam
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }, [ticketsParam]);

  const raffleTitleParam = getParam('raffle') || 'Toyota Land Cruiser 300 (GR Sport 2024)';
  const priceParam = Number(getParam('price')) || 500;
  const totalAmount = Number(getParam('total')) || ticketList.length * priceParam;

  // Ethiopian 15% VAT calculation (VAT-inclusive pricing)
  const vatInfo = React.useMemo(() => {
    return calculateVAT(totalAmount, true);
  }, [totalAmount]);

  const [step, setStep] = useState<'DETAILS' | 'PROCESSING' | 'SUCCESS'>('DETAILS');
  const [selectedProvider, setSelectedProvider] = useState<PaymentProviderType>('TELEBIRR');
  const [phone, setPhone] = useState<string>('911234567');
  const [showOptionalFields, setShowOptionalFields] = useState<boolean>(false);
  const [buyerName, setBuyerName] = useState<string>('');
  const [buyerEmail, setBuyerEmail] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(300); // 5 mins
  const [paymentRef, setPaymentRef] = useState<string>('');
  const [ticketSerials, setTicketSerials] = useState<{ number: string; serial: string }[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setPaymentRef(`PAY-ETH-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`);
    setTicketSerials(
      ticketList.map((t) => ({
        number: t,
        serial: `ETL-TKT-2026-${t}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      }))
    );
  }, [ticketList]);

  useEffect(() => {
    if (step === 'SUCCESS') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setErrorMessage('Reservation timer expired! Please return to home and pick your tickets again.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [step]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTimer = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.trim().replace(/\s+/g, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      setErrorMessage('Please enter a valid Ethiopian mobile phone number (e.g. 911234567).');
      return;
    }

    setErrorMessage(null);
    setStep('PROCESSING');

    setTimeout(() => {
      setStep('SUCCESS');
    }, 2400);
  };

  const providers = [
    {
      id: 'TELEBIRR' as PaymentProviderType,
      name: 'Telebirr',
      subtitle: 'Instant USSD Push Notification',
      badge: 'Fastest (Recommended)',
      primary: true,
      textColor: 'text-primary',
    },
    {
      id: 'CBE_BIRR' as PaymentProviderType,
      name: 'CBE Birr',
      subtitle: 'Commercial Bank of Ethiopia',
      badge: 'Direct Bank',
      primary: true,
      textColor: 'text-tertiary',
    },
    {
      id: 'CHAPA' as PaymentProviderType,
      name: 'Chapa',
      subtitle: 'Debit Cards & All Mobile Wallets',
      badge: 'Cards',
      primary: false,
      textColor: 'text-on-surface',
    },
    {
      id: 'BOA' as PaymentProviderType,
      name: 'Bank of Abyssinia',
      subtitle: 'BOA Online Direct Payment',
      badge: 'Bank',
      primary: false,
      textColor: 'text-on-surface',
    },
    {
      id: 'WALLET' as PaymentProviderType,
      name: 'EthioLuck Wallet',
      subtitle: '0% Platform Fee instant balance',
      badge: 'Balance',
      primary: false,
      textColor: 'text-secondary',
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface flex flex-col">
      {/* Highland Vault Common Header */}
      <Header variant="checkout" onBack={navigateHome} activeRoute="/checkout" appName="EthioLuck" />

      {/* Main Container */}
      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-6 sm:py-10 space-y-6">
        
        {/* Step Progress Pills */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold max-w-xl mx-auto">
          <div
            className={`py-2.5 px-2 rounded-xl border transition-all ${
              step === 'DETAILS'
                ? 'bg-primary text-surface border-primary shadow-glow-emerald font-extrabold'
                : 'bg-surface-container-low border-outline-variant/30 text-on-surface-variant'
            }`}
          >
            1. Select & Pay
          </div>
          <div
            className={`py-2.5 px-2 rounded-xl border transition-all ${
              step === 'PROCESSING'
                ? 'bg-tertiary text-surface border-tertiary shadow-glow-gold font-extrabold'
                : 'bg-surface-container-low border-outline-variant/30 text-on-surface-variant'
            }`}
          >
            2. Phone PIN
          </div>
          <div
            className={`py-2.5 px-2 rounded-xl border transition-all ${
              step === 'SUCCESS'
                ? 'bg-primary text-surface border-primary shadow-glow-emerald font-extrabold'
                : 'bg-surface-container-low border-outline-variant/30 text-on-surface-variant'
            }`}
          >
            3. Digital Ticket
          </div>
        </div>

        {/* STEP 1: PAYMENT DETAILS */}
        {step === 'DETAILS' && (
          <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start space-y-6 lg:space-y-0">
            
            {/* Left Column: Payment Method & Details (7 cols on desktop) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Payment Method & Checkout Form */}
              <form onSubmit={handleSubmitPayment} className="bg-surface-container border border-outline-variant/30 rounded-2xl p-5 sm:p-6 shadow-elevation-1 space-y-5">
                
                {/* Payment Method Selector */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Choose Payment Method
                  </label>

                  {/* Primary Ethiopian Gateways (Telebirr & CBE Birr) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {providers.slice(0, 2).map((p) => {
                      const isSelected = selectedProvider === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedProvider(p.id)}
                          className={`p-4 rounded-xl border text-left transition-all relative flex flex-col justify-between gap-2 ${
                            isSelected
                              ? 'bg-primary/10 border-primary ring-2 ring-primary/40 shadow-glow-emerald'
                              : 'bg-surface-container-low border-outline-variant/30 hover:border-primary/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`text-base font-extrabold ${p.textColor}`}>{p.name}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant">
                              {p.badge}
                            </span>
                          </div>
                          <span className="text-xs text-on-surface-variant">
                            {p.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Other payment methods */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {providers.slice(2).map((p) => {
                      const isSelected = selectedProvider === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedProvider(p.id)}
                          className={`p-3 rounded-xl border text-center transition-all ${
                            isSelected
                              ? 'bg-primary/10 border-primary ring-2 ring-primary/40 shadow-glow-emerald text-on-surface'
                              : 'bg-surface-container-low border-outline-variant/30 hover:border-primary/40 text-on-surface-variant'
                          }`}
                        >
                          <span className="block text-xs font-bold truncate">{p.name}</span>
                          <span className="block text-[10px] text-on-surface-variant truncate">{p.badge}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Ethiopian Mobile Phone Input */}
                <div className="space-y-1.5 pt-2">
                  <label className="block text-xs font-bold text-on-surface-variant">
                    Mobile Phone for USSD Prompt <span className="text-error">*</span>
                  </label>
                  <PhoneInput
                    value={phone}
                    onChange={(val) => setPhone(val)}
                    placeholder="911 234 567"
                    required
                  />
                  <p className="text-[11px] text-on-surface-variant">
                    A USSD payment prompt will pop up on your mobile device.
                  </p>
                </div>

                {/* Optional Fields Toggle */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowOptionalFields(!showOptionalFields)}
                    className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                  >
                    <span>{showOptionalFields ? '− Hide' : '+ Optional:'} Add Buyer Name & Email for Digital Receipt</span>
                  </button>

                  {showOptionalFields && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={buyerName}
                          onChange={(e) => setBuyerName(e.target.value)}
                          placeholder="Abebe Bikila"
                          className="w-full px-3 py-2.5 bg-surface-container-low border border-outline-variant/30 rounded-xl text-xs text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={buyerEmail}
                          onChange={(e) => setBuyerEmail(e.target.value)}
                          placeholder="buyer@example.com"
                          className="w-full px-3 py-2.5 bg-surface-container-low border border-outline-variant/30 rounded-xl text-xs text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {errorMessage && (
                  <div className="p-3 bg-error/10 border border-error/30 rounded-xl text-error text-xs font-medium">
                    {errorMessage}
                  </div>
                )}

                {/* Submit CTA */}
                <Button
                  variant="primary"
                  type="submit"
                  disabled={timeLeft === 0}
                  className="w-full py-4 text-base font-extrabold shadow-glow-emerald"
                >
                  <span>Pay {formatETB(totalAmount)} via {selectedProvider}</span>
                  <svg className="w-5 h-5 ml-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Button>

                <div className="text-center">
                  <span className="text-[11px] text-on-surface-variant">
                    🔒 Bank Escrow Guaranteed · 100% Refundable if draw requirements are not met
                  </span>
                </div>
              </form>
            </div>

            {/* Right Column: Order Summary & VAT breakdown (5 cols on desktop, sticky) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              
              {/* Countdown Reservation Notice */}
              <div className="bg-tertiary/10 border border-tertiary/30 rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-3 text-tertiary">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-ping shrink-0" />
                  <span className="truncate">Tickets Held Exclusively for You</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] uppercase font-semibold text-on-surface-variant hidden sm:inline">Expires in:</span>
                  <span className="font-mono font-bold text-sm sm:text-base text-tertiary tracking-wider bg-surface-container px-2.5 py-0.5 rounded-lg border border-tertiary/40 tabular-nums">
                    {formattedTimer}
                  </span>
                </div>
              </div>

              {/* Order Summary Box */}
              <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-5 sm:p-6 shadow-elevation-1 space-y-4">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant/20">
                  <div>
                    <span className="text-[10px] uppercase font-extrabold text-primary tracking-wider">
                      {ticketList.length} Ticket{ticketList.length > 1 ? 's' : ''} Reserved
                    </span>
                    <h1 className="text-lg sm:text-xl font-extrabold text-on-surface pt-0.5">
                      {raffleTitleParam}
                    </h1>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] uppercase font-bold text-on-surface-variant block">Total Due</span>
                    <span className="text-xl sm:text-2xl font-extrabold text-primary tabular-nums">
                      {formatETB(totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Reserved Lucky Numbers Chips */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-on-surface-variant flex items-center justify-between">
                    <span>Selected Lucky Numbers:</span>
                    <span className="text-[11px] text-on-surface-variant">{ticketList.length} total</span>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1">
                    {ticketList.map((num) => (
                      <span
                        key={num}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-surface-container-high text-primary border border-outline-variant/40 rounded-lg font-mono font-bold text-sm tabular-nums"
                      >
                        #{num}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Itemized Price & Government VAT Breakdown */}
                <div className="pt-3 border-t border-outline-variant/20 text-xs space-y-2">
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Tickets ({ticketList.length} × {formatETB(priceParam)}):</span>
                    <span className="font-medium text-on-surface tabular-nums">{formatETB(totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Taxable Base (Net):</span>
                    <span className="font-mono text-on-surface tabular-nums">{formatETB(vatInfo.netAmount)}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span className="flex items-center gap-1.5">
                      <span>Gov. 15% VAT:</span>
                      <span className="text-[10px] text-primary font-bold bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20">
                        Proclamation 285/2002
                      </span>
                    </span>
                    <span className="font-bold text-primary font-mono tabular-nums">
                      {formatETB(vatInfo.vatAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-on-surface-variant pt-2 border-t border-outline-variant/20">
                    <span className="flex items-center gap-1 text-primary font-medium">
                      <span>✓</span> Escrow Protected (0% Extra Fees)
                    </span>
                    <span className="text-on-surface-variant font-medium">15% VAT Included in Total</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* STEP 2: USSD AUTHORIZATION SCREEN */}
        {step === 'PROCESSING' && (
          <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-6 sm:p-10 text-center space-y-6 shadow-elevation-2 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto text-primary animate-spin">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-on-surface">
                Approve Payment on Phone
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant max-w-sm mx-auto leading-relaxed">
                A USSD authorization request of <strong className="text-primary tabular-nums">{formatETB(totalAmount)}</strong> was sent to <strong className="text-on-surface font-mono">{formatEthiopianPhone(phone)}</strong>.
              </p>
            </div>

            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/30 text-xs font-mono text-on-surface-variant space-y-1.5">
              <div>Provider: <span className="text-on-surface font-bold">{selectedProvider}</span></div>
              <div>Reference: <span className="text-tertiary font-bold">{paymentRef}</span></div>
              <div className="text-primary font-bold animate-pulse pt-1">
                Waiting for mobile PIN entry...
              </div>
            </div>

            <div className="pt-2">
              <Button
                variant="secondary"
                onClick={() => setStep('SUCCESS')}
                className="w-full py-3 text-xs font-bold"
              >
                Simulate Instant Approval (Demo)
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS & DIGITAL TICKET RECEIPT WITH QR CODE */}
        {step === 'SUCCESS' && (
          <div className="bg-surface-container border border-primary/40 rounded-2xl p-6 sm:p-8 md:p-10 text-center space-y-6 shadow-elevation-3 max-w-2xl mx-auto print:border-none print:shadow-none print:p-2">
            {/* Top Success Badge */}
            <div className="flex items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/20 text-primary border border-primary/40 flex items-center justify-center shadow-glow-emerald">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="text-left">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/30">
                  Payment Confirmed & Verified
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-on-surface">
                  Tickets Issued Successfully!
                </h2>
              </div>
            </div>

            {/* Official Digital Ticket Certificate & Fiscal Receipt Card */}
            <div className="p-5 sm:p-7 bg-surface-container-low border border-primary/30 rounded-2xl text-left space-y-5 shadow-inner print:bg-white print:border-slate-300">
              
              {/* Receipt Header & Fiscal Stamp */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant/20 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm tracking-tight text-on-surface">EthioLuck</span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                      Official e-Fis Voucher
                    </span>
                  </div>
                  <div className="text-[11px] text-on-surface-variant font-mono mt-1">
                    MoR TIN: <strong className="text-on-surface">0094182903</strong> • VAT Reg: <strong className="text-on-surface">1194029104</strong>
                  </div>
                  <div className="text-[10px] text-on-surface-variant font-mono">
                    Terminal ID: ET-MOR-FIS-99214 • Fiscal Ref: {paymentRef}
                  </div>
                </div>

                <div className="sm:text-right">
                  <span className="text-[10px] uppercase font-bold text-on-surface-variant block">Total Amount Paid</span>
                  <div className="text-xl font-extrabold text-tertiary tabular-nums">{formatETB(totalAmount)}</div>
                  <span className="text-[10px] text-primary font-medium">15% Ethiopian VAT Included</span>
                </div>
              </div>

              {/* Main Content Grid: Tickets & Scannable QR Code */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                {/* Left Section: Raffle Title & Ticket Serials (7 cols) */}
                <div className="md:col-span-7 space-y-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-on-surface-variant block">Raffle Competition</span>
                    <div className="text-sm font-bold text-on-surface leading-tight">{raffleTitleParam}</div>
                  </div>

                  {/* Ticket Serials List */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-on-surface-variant block">
                      Assigned Lucky Numbers ({ticketSerials.length}):
                    </span>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {ticketSerials.map((ts) => (
                        <div
                          key={ts.number}
                          className="flex items-center justify-between p-2.5 bg-surface-container border border-outline-variant/30 rounded-xl text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-primary text-surface font-mono font-black rounded text-xs tabular-nums">
                              #{ts.number}
                            </span>
                            <span className="font-mono text-on-surface-variant text-[11px] truncate max-w-[120px] sm:max-w-[160px]">
                              {ts.serial}
                            </span>
                          </div>
                          <span className="text-primary text-[10px] font-bold uppercase shrink-0">
                            VALID
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Section: Authentic Digital QR Code (5 cols) */}
                <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-surface-container border border-outline-variant/30 rounded-2xl shadow-sm">
                  <QRCode
                    value={
                      typeof window !== 'undefined'
                        ? `${window.location.origin}/draws/verify?ref=${encodeURIComponent(paymentRef)}&tickets=${encodeURIComponent(ticketList.join(','))}`
                        : `https://ethioluck.et/draws/verify?ref=${paymentRef}&tickets=${ticketList.join(',')}`
                    }
                    size={135}
                    label="Scan to verify on public ledger"
                  />
                  <a
                    href={`/draws/verify?ref=${encodeURIComponent(paymentRef)}&tickets=${encodeURIComponent(ticketList.join(','))}`}
                    className="mt-2 text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
                  >
                    <span>Audit Ticket Hash</span>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Fiscal & Tax Remittance Receipt Summary */}
              <div className="pt-3 border-t border-outline-variant/20 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-on-surface-variant">
                <div>
                  <span className="block text-[9px] uppercase font-bold text-on-surface-variant">Net Taxable Base</span>
                  <strong className="text-on-surface font-mono tabular-nums">{formatETB(vatInfo.netAmount)}</strong>
                </div>
                <div>
                  <span className="block text-[9px] uppercase font-bold text-on-surface-variant">15% Gov. VAT</span>
                  <strong className="text-primary font-mono tabular-nums">{formatETB(vatInfo.vatAmount)}</strong>
                </div>
                <div>
                  <span className="block text-[9px] uppercase font-bold text-on-surface-variant">Payment Channel</span>
                  <strong className="text-on-surface">{selectedProvider}</strong>
                </div>
                <div>
                  <span className="block text-[9px] uppercase font-bold text-on-surface-variant">Payer Phone</span>
                  <strong className="text-on-surface font-mono truncate block tabular-nums">{phone}</strong>
                </div>
              </div>

              {/* Compliance & Regulatory Seal */}
              <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between text-[10px] text-on-surface-variant">
                <span>National Lottery Proclamation No. 505/2006</span>
                <span className="font-semibold text-primary">100% Escrow Guaranteed</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 print:hidden">
              <Button
                variant="secondary"
                onClick={() => window.print()}
                className="w-full sm:w-1/2 py-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Print Official Receipt</span>
              </Button>
              <Button
                variant="primary"
                onClick={navigateHome}
                className="w-full sm:w-1/2 py-3 text-xs sm:text-sm font-extrabold shadow-glow-emerald"
              >
                Browse More Raffles
              </Button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default function TicketCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-surface text-on-surface font-mono text-sm">
          Loading Checkout Session...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
