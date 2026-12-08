'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { formatETB } from '@ethioluck/utils';
import { Header } from '@ethioluck/ui';

interface RaffleItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'VEHICLES' | 'TECH';
  badgeCategory: string;
  badgeStatus: string;
  price: number;
  sold: number;
  total: number;
  drawSchedule: string;
  image: string;
  featured?: boolean;
}

const RAFFLE_CATALOG: RaffleItem[] = [
  {
    id: 'lc300',
    title: 'Toyota Land Cruiser 300',
    subtitle: 'GR Sport Edition — Land Cruiser 2024',
    category: 'VEHICLES',
    badgeCategory: 'AUTOMOTIVE',
    badgeStatus: 'Ends Soon',
    price: 500,
    sold: 18450,
    total: 25000,
    drawSchedule: 'Next Friday, 8:00 PM EAT',
    image: '/raffle_car_mockup.jpg',
    featured: true,
  },
  {
    id: 'dzire2024',
    title: 'Suzuki Dzire 2024',
    subtitle: 'Automatic • Special Red Interior',
    category: 'VEHICLES',
    badgeCategory: 'COMPACT SEDAN',
    badgeStatus: 'Ends in 2 days',
    price: 200,
    sold: 4210,
    total: 5000,
    drawSchedule: 'This Sunday',
    image: '/raffle_car_mockup.jpg',
  },
  {
    id: 'iphone16pm',
    title: 'iPhone 16 Pro Max (1TB)',
    subtitle: 'Desert Titanium • Factory Unlocked',
    category: 'TECH',
    badgeCategory: 'FLAGSHIP TECH',
    badgeStatus: 'New Drop',
    price: 100,
    sold: 1890,
    total: 2000,
    drawSchedule: '24 hrs after Sellout',
    image: '/raffle_car_mockup.jpg',
  },
];

export default function WebHomePage() {
  const router = useRouter();

  // Active Category Filter for Live Raffles
  const [activeCategory, setActiveCategory] = useState<'ALL' | 'VEHICLES' | 'TECH'>('ALL');

  // Currently Selected Raffle
  const [selectedRaffle, setSelectedRaffle] = useState<RaffleItem>(RAFFLE_CATALOG[0]);

  // Mode: Quick Pick vs Specific Number
  const [selectionMode, setSelectionMode] = useState<'AUTO' | 'SPECIFIC'>('AUTO');
  const [autoQuantity, setAutoQuantity] = useState<number>(3);
  const [selectedTickets, setSelectedTickets] = useState<string[]>(['042', '088', '145']);
  const [reservationNotice, setReservationNotice] = useState<string | null>(null);

  // Specific grid controls
  const [ticketSearch, setTicketSearch] = useState<string>('');
  const [ticketFilter, setTicketFilter] = useState<'ALL' | 'AVAILABLE' | 'RESERVED' | 'SOLD'>('ALL');
  const [ticketRange, setTicketRange] = useState<'1-100' | '101-200' | 'ALL'>('1-100');

  // 200-Ticket Mock Pool
  const allTickets = useMemo(() => {
    return Array.from({ length: 200 }, (_, i) => {
      const num = i + 1;
      const numStr = String(num).padStart(3, '0');
      let status: 'available' | 'reserved' | 'sold' = 'available';
      if ([3, 6, 8, 13, 22, 28, 35, 41, 50, 58, 73, 89, 104, 118, 142, 167, 188].includes(num)) {
        status = 'sold';
      } else if ([5, 11, 18, 24, 31, 45, 52, 66, 84, 95, 112, 133, 156, 179].includes(num)) {
        status = 'reserved';
      }
      return { number: numStr, status };
    });
  }, []);

  const visibleRangeTickets = useMemo(() => {
    if (ticketRange === '1-100') return allTickets.slice(0, 100);
    if (ticketRange === '101-200') return allTickets.slice(100, 200);
    return allTickets;
  }, [allTickets, ticketRange]);

  const filteredTickets = useMemo(() => {
    return visibleRangeTickets.filter((t) => {
      const matchesSearch = t.number.includes(ticketSearch.trim());
      const matchesFilter = ticketFilter === 'ALL' || t.status.toUpperCase() === ticketFilter;
      return matchesSearch && matchesFilter;
    });
  }, [visibleRangeTickets, ticketSearch, ticketFilter]);

  // Auto assign random tickets
  const autoAssignTickets = (qty: number) => {
    const availableNumbers = allTickets.filter((t) => t.status === 'available').map((t) => t.number);
    const shuffled = [...availableNumbers].sort(() => 0.5 - Math.random());
    const picked = shuffled.slice(0, Math.min(qty, shuffled.length));
    setSelectedTickets(picked);
    setAutoQuantity(qty);
    setReservationNotice(null);
  };

  // Increment / decrement stepper
  const handleQuantityChange = (delta: number) => {
    const nextQty = Math.max(1, Math.min(20, autoQuantity + delta));
    autoAssignTickets(nextQty);
  };

  // Toggle specific ticket
  const handleToggleSpecificTicket = (numStr: string, status: string) => {
    if (status !== 'available') return;
    setSelectedTickets((prev) => {
      if (prev.includes(numStr)) {
        if (prev.length === 1) return prev;
        return prev.filter((n) => n !== numStr);
      } else {
        return [...prev, numStr];
      }
    });
    setReservationNotice(null);
  };

  // Select raffle from catalog & scroll to picker
  const handleSelectRaffle = (raffle: RaffleItem) => {
    setSelectedRaffle(raffle);
    setReservationNotice(null);
    const pickerEl = document.getElementById('choose-number');
    if (pickerEl) {
      pickerEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Proceed to Checkout
  const handleReserve = () => {
    if (selectedTickets.length === 0) {
      setReservationNotice('Please select at least 1 ticket before proceeding.');
      return;
    }

    const totalAmount = selectedTickets.length * selectedRaffle.price;
    const query = new URLSearchParams({
      tickets: selectedTickets.join(','),
      ticket: selectedTickets[0] || '042',
      raffle: selectedRaffle.title,
      price: String(selectedRaffle.price),
      count: String(selectedTickets.length),
      total: String(totalAmount),
    });

    router.push(`/checkout?${query.toString()}`);
  };

  const filteredRaffles = useMemo(() => {
    if (activeCategory === 'ALL') return RAFFLE_CATALOG;
    return RAFFLE_CATALOG.filter((r) => r.category === activeCategory);
  }, [activeCategory]);

  const flagshipRaffle = RAFFLE_CATALOG[0];
  const flagshipPct = Math.round((flagshipRaffle.sold / flagshipRaffle.total) * 1000) / 10;

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface selection:bg-primary selection:text-on-primary font-sans pb-16 md:pb-0">
      {/* 1. Unified Common Header */}
      <Header activeRoute="/" appName="EthioLuck" />

      {/* Main Content Area */}
      <main className="flex-1 space-y-12 sm:space-y-16 lg:space-y-20 pb-14 sm:pb-20">
        
        {/* ============================================================== */}
        {/* 2. HERO SECTION (2-Column Split on Desktop, Stacked on Mobile) */}
        {/* ============================================================== */}
        <section className="relative pt-6 sm:pt-10 lg:pt-14 px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 overflow-hidden">
          {/* Subtle ambient glow */}
          <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-60" />
          <div className="pointer-events-none absolute top-12 right-1/6 w-80 h-80 bg-tertiary/10 rounded-full blur-3xl opacity-50" />

          <div className="relative w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center">
            
            {/* LEFT: Brand Value Prop & CTAs (7 cols on xl, 6 on lg) */}
            <div className="lg:col-span-6 xl:col-span-7 space-y-6 text-center lg:text-left">
              
              {/* Top Amber Compliance Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-tertiary/10 border border-tertiary/30 text-tertiary text-xs font-bold uppercase tracking-wider shadow-sm">
                <span>⚡</span>
                <span>ETHIOPIA&apos;S CERTIFIED DIGITAL RAFFLE</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tight text-white leading-[1.06]">
                Your Chance. <br />
                Your Lucky{' '}
                <span className="text-tertiary">
                  Number.
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-on-surface-variant text-sm sm:text-base lg:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Every draw is provably fair. Powered by SHA-256 pre-commitments and public entropy for tamper-evident digital raffles across Ethiopia.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-1">
                <a
                  href="#raffles"
                  className="w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-primary hover:bg-primary-container active:scale-[0.98] text-on-primary font-black text-sm sm:text-base rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2"
                >
                  <span>Explore Raffles</span>
                  <span className="text-lg leading-none">↓</span>
                </a>
                <a
                  href="/how-it-works"
                  className="w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-surface-container hover:bg-surface-container-high text-on-surface border border-outline-variant/40 font-bold text-sm sm:text-base rounded-xl transition-all flex items-center justify-center"
                >
                  How it Works
                </a>
              </div>

              {/* 3 Value Badges */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-2 text-xs sm:text-sm text-on-surface font-medium">
                <span className="flex items-center gap-2 px-3.5 py-2 bg-surface-container border border-outline-variant/30 rounded-full">
                  <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>Transparent Draws</span>
                </span>

                <span className="flex items-center gap-2 px-3.5 py-2 bg-surface-container border border-outline-variant/30 rounded-full">
                  <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                  </svg>
                  <span>Proven Fairness</span>
                </span>

                <span className="flex items-center gap-2 px-3.5 py-2 bg-surface-container border border-outline-variant/30 rounded-full">
                  <svg className="w-4 h-4 text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>Instant Payouts</span>
                </span>
              </div>

              {/* Desktop Live Platform Strip */}
              <div className="hidden sm:grid grid-cols-3 gap-4 pt-4 border-t border-outline-variant/20 text-left">
                <div>
                  <div className="text-[11px] uppercase font-bold tracking-wider text-on-surface-variant">Escrow Custody</div>
                  <div className="text-sm font-black text-white mt-0.5">100% Bonded Assets</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase font-bold tracking-wider text-on-surface-variant">Payment Rails</div>
                  <div className="text-sm font-black text-primary mt-0.5">Telebirr • CBE • Chapa</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase font-bold tracking-wider text-on-surface-variant">Audit Protocol</div>
                  <div className="text-sm font-black text-tertiary mt-0.5">SHA-256 Commit-Reveal</div>
                </div>
              </div>
            </div>

            {/* RIGHT: Flagship Featured Draw Card (5 cols on xl, 6 on lg) */}
            <div className="lg:col-span-6 xl:col-span-5 text-left">
              <div className="bg-surface-container border border-outline-variant/40 hover:border-primary/40 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden transition-all">
                {/* Badges Bar */}
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <span className="px-3 py-1 bg-tertiary/15 text-tertiary border border-tertiary/30 text-[11px] font-bold rounded-full flex items-center gap-1.5">
                    <span>★</span>
                    <span>Flagship Featured Draw</span>
                  </span>
                  <span className="px-2.5 py-1 bg-surface-container-high text-on-surface-variant text-[11px] font-medium rounded-full flex items-center gap-1">
                    <span>⏱</span>
                    <span>Closes in: 4d 18h</span>
                  </span>
                </div>

                {/* Car Photo Container */}
                <div className="relative w-full h-52 sm:h-64 lg:h-72 rounded-2xl overflow-hidden bg-surface-container-lowest border border-outline-variant/30 group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={flagshipRaffle.image}
                    alt={flagshipRaffle.title}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/20 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-surface-container-lowest/85 backdrop-blur-md border border-outline-variant/40 text-primary font-bold">
                      🛡️ Bole Escrow Verified
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-surface-container-lowest/85 backdrop-blur-md border border-outline-variant/40 text-on-surface font-mono">
                      0Km • Tax Cleared
                    </span>
                  </div>
                </div>

                {/* Prize Details & Pricing */}
                <div className="pt-4 space-y-3.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-bold tracking-wider uppercase text-primary">
                        FLAGSHIP RAFFLE
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-white">
                        {flagshipRaffle.title}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10px] text-on-surface-variant uppercase font-semibold">Entry</div>
                      <div className="text-xl sm:text-2xl font-black text-tertiary font-mono tabular-nums">
                        {formatETB(flagshipRaffle.price)}
                      </div>
                    </div>
                  </div>

                  {/* Progress Stats */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-on-surface-variant font-medium tabular-nums">
                      <span>Tickets Sold</span>
                      <span className="text-on-surface font-semibold font-mono">
                        {flagshipRaffle.sold.toLocaleString()} / {flagshipRaffle.total.toLocaleString()} ({flagshipPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-container-lowest rounded-full overflow-hidden border border-outline-variant/30">
                      <div className="h-full bg-gradient-to-r from-brand-600 via-primary to-tertiary rounded-full w-[73.8%]" />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSelectRaffle(flagshipRaffle)}
                      className="flex-1 min-h-[48px] py-3.5 bg-primary hover:bg-primary-container active:scale-[0.98] text-on-primary font-black text-sm rounded-xl shadow-lg shadow-primary/20 transition-all text-center"
                    >
                      Select Lucky Numbers Now
                    </button>
                    <a
                      href={`/raffles/${flagshipRaffle.id}`}
                      className="min-h-[48px] px-4 py-3.5 bg-surface-container-high hover:bg-surface-bright text-on-surface border border-outline-variant/40 text-sm font-bold rounded-xl transition-colors flex items-center justify-center"
                    >
                      Specs →
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ============================================================== */}
        {/* 3. EXPLORE LIVE RAFFLES SECTION                                */}
        {/* ============================================================== */}
        <section id="raffles" className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Explore Live Raffles
              </h2>
              <p className="text-on-surface-variant text-xs sm:text-sm mt-1">
                Find your next winning opportunity across verified Ethiopian prize pools
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              {[
                { id: 'ALL', label: `All (${RAFFLE_CATALOG.length})` },
                { id: 'VEHICLES', label: 'Luxury Vehicles' },
                { id: 'TECH', label: 'Tech & Gadgets' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id as any)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 ${
                    activeCategory === cat.id
                      ? 'bg-primary text-on-primary font-black shadow-sm'
                      : 'bg-surface-container border border-outline-variant/30 text-on-surface-variant hover:text-white hover:bg-surface-container-high'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRaffles.map((raffle) => {
              const progressPct = Math.round((raffle.sold / raffle.total) * 100);
              const isSelected = selectedRaffle.id === raffle.id;

              return (
                <div
                  key={raffle.id}
                  className={`bg-surface-container border rounded-2xl p-5 space-y-4 flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'border-primary ring-1 ring-primary/40 shadow-lg shadow-primary/10'
                      : 'border-outline-variant/30 hover:border-outline-variant'
                  }`}
                >
                  <div className="space-y-3.5">
                    {/* Badge line */}
                    <div className="flex justify-between items-center text-xs">
                      <span className="px-2.5 py-0.5 bg-surface-container-high text-on-surface-variant font-bold rounded-md text-[10px] tracking-wide">
                        {raffle.badgeCategory}
                      </span>
                      <span className="text-[11px] text-tertiary font-semibold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />
                        {raffle.badgeStatus}
                      </span>
                    </div>

                    {/* Image */}
                    <div className="h-44 sm:h-48 bg-surface-container-lowest rounded-xl overflow-hidden border border-outline-variant/30 relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={raffle.image}
                        alt={raffle.title}
                        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/90 via-transparent to-transparent flex items-end p-3">
                        <span className="text-[11px] text-on-surface font-medium">
                          Draw: {raffle.drawSchedule}
                        </span>
                      </div>
                    </div>

                    {/* Titles */}
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-lg font-bold text-white">{raffle.title}</h3>
                        <span className="text-base font-black text-tertiary font-mono tabular-nums shrink-0">
                          {formatETB(raffle.price)}
                        </span>
                      </div>
                      <p className="text-on-surface-variant text-xs mt-1">{raffle.subtitle}</p>
                    </div>
                  </div>

                  {/* Progress & Select */}
                  <div className="space-y-3.5 pt-3 border-t border-outline-variant/20">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-on-surface-variant font-medium tabular-nums">
                        <span>Sold: {raffle.sold.toLocaleString()} / {raffle.total.toLocaleString()}</span>
                        <span className="text-on-surface font-semibold font-mono">{progressPct}%</span>
                      </div>
                      <div className="w-full h-2 bg-surface-container-lowest rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-brand-600 via-primary to-tertiary rounded-full"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectRaffle(raffle)}
                        className={`flex-1 min-h-[44px] py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                          isSelected
                            ? 'bg-primary text-on-primary shadow-md font-black'
                            : 'bg-surface-container-high hover:bg-surface-bright text-primary border border-outline-variant/40'
                        }`}
                      >
                        <span>{isSelected ? '✓ Selected' : 'Select Numbers'}</span>
                      </button>

                      <a
                        href={`/raffles/${raffle.id}`}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container-high text-on-surface-variant hover:text-white border border-outline-variant/40 text-xs font-semibold transition-colors flex items-center justify-center"
                        title="View Full Showcase & Specs"
                      >
                        Specs →
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================== */}
        {/* 4. CHOOSE YOUR LUCKY NUMBERS (2-Column Studio on Desktop)      */}
        {/* ============================================================== */}
        <section id="choose-number" className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 scroll-mt-20">
          <div className="bg-surface-container border border-outline-variant/30 rounded-3xl p-5 sm:p-7 lg:p-8 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              
              {/* LEFT: Number Picker Controls (8 cols on xl, 7 on lg) */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-5">
                {/* Header info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-bold border border-primary/20">
                      Live Raffle: {selectedRaffle.title}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight pt-1">
                      Choose Your Lucky Numbers
                    </h2>
                    <p className="text-on-surface-variant text-xs sm:text-sm">
                      Pick individual tickets or auto-generate your lucky combination
                    </p>
                  </div>

                  {/* Mode Tabs */}
                  <div className="grid grid-cols-2 p-1 bg-surface-container-lowest rounded-xl border border-outline-variant/30 w-full sm:w-72 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectionMode('AUTO')}
                      className={`py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                        selectionMode === 'AUTO'
                          ? 'bg-surface-container-high text-white shadow-sm font-black'
                          : 'text-on-surface-variant hover:text-white'
                      }`}
                    >
                      Quick Pick
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectionMode('SPECIFIC')}
                      className={`py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                        selectionMode === 'SPECIFIC'
                          ? 'bg-surface-container-high text-white shadow-sm font-black'
                          : 'text-on-surface-variant hover:text-white'
                      }`}
                    >
                      Specific Numbers
                    </button>
                  </div>
                </div>

                {/* Mode 1: Quick Pick UI */}
                {selectionMode === 'AUTO' ? (
                  <div className="space-y-5 pt-2 bg-surface-container-low border border-outline-variant/20 rounded-2xl p-5">
                    <div className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                      SELECT TICKET QUANTITY
                    </div>

                    {/* Quick Chips: 1, 3, 5, 10, 20 */}
                    <div className="grid grid-cols-5 gap-2.5 max-w-lg">
                      {[1, 3, 5, 10, 20].map((qty) => (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => autoAssignTickets(qty)}
                          className={`min-h-[48px] py-2.5 rounded-xl text-sm font-bold transition-all border ${
                            autoQuantity === qty
                              ? 'bg-primary text-on-primary border-primary-container font-black shadow-md shadow-primary/20'
                              : 'bg-surface-container-lowest border-outline-variant/30 text-on-surface hover:border-outline-variant'
                          }`}
                        >
                          {qty}
                        </button>
                      ))}
                    </div>

                    {/* Stepper + Lucky Random Button */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <div className="flex items-center bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(-1)}
                          className="w-10 h-10 flex items-center justify-center text-on-surface hover:bg-surface-container-high rounded-lg text-lg font-bold"
                        >
                          -
                        </button>
                        <span className="px-5 text-sm font-black text-white font-mono tabular-nums">
                          {autoQuantity} Tickets
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(1)}
                          className="w-10 h-10 flex items-center justify-center text-on-surface hover:bg-surface-container-high rounded-lg text-lg font-bold"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => autoAssignTickets(autoQuantity)}
                        className="min-h-[48px] px-5 py-2.5 bg-surface-container-high hover:bg-surface-bright text-on-surface text-xs font-bold rounded-xl border border-outline-variant/40 flex items-center gap-2 transition-colors"
                      >
                        <span>🎲</span>
                        <span>Lucky Randomize</span>
                      </button>
                    </div>

                    {/* Price Formula */}
                    <div className="text-xs text-on-surface-variant pt-1 font-mono tabular-nums">
                      Formula:{' '}
                      <span className="text-on-surface font-bold">
                        {autoQuantity} × {selectedRaffle.price} ETB ={' '}
                      </span>
                      <span className="text-tertiary font-black">
                        {formatETB(autoQuantity * selectedRaffle.price)}
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Mode 2: Specific Numbers Grid */
                  <div className="space-y-4 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-1.5 p-1 bg-surface-container-lowest rounded-xl border border-outline-variant/30">
                        {(['1-100', '101-200', 'ALL'] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setTicketRange(r)}
                            className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                              ticketRange === r
                                ? 'bg-surface-container-highest text-white'
                                : 'text-on-surface-variant hover:text-white'
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={ticketSearch}
                          onChange={(e) => setTicketSearch(e.target.value)}
                          placeholder="Search #..."
                          className="px-3 py-1.5 bg-surface-container-lowest border border-outline-variant/30 rounded-lg text-xs text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:border-primary font-mono w-28"
                        />
                        <div className="flex items-center gap-1 bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-0.5">
                          {(['ALL', 'AVAILABLE'] as const).map((f) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => setTicketFilter(f)}
                              className={`px-2 py-1 rounded text-[11px] font-bold ${
                                ticketFilter === f ? 'bg-surface-container-high text-white' : 'text-on-surface-variant'
                              }`}
                            >
                              {f === 'ALL' ? 'All' : 'Avail'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* 200-Ticket Grid */}
                    <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-10 gap-1.5 max-h-72 overflow-y-auto p-3 bg-surface-container-lowest rounded-2xl border border-outline-variant/30">
                      {filteredTickets.map((t) => {
                        const isSelected = selectedTickets.includes(t.number);
                        const isSold = t.status === 'sold';
                        const isReserved = t.status === 'reserved';

                        return (
                          <button
                            key={t.number}
                            type="button"
                            disabled={isSold || isReserved}
                            onClick={() => handleToggleSpecificTicket(t.number, t.status)}
                            className={`min-h-[42px] py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                              isSelected
                                ? 'ticket-cell-selected'
                                : isSold
                                ? 'ticket-cell-sold'
                                : isReserved
                                ? 'ticket-cell-reserved'
                                : 'ticket-cell-available'
                            }`}
                          >
                            #{t.number}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-4 text-xs text-on-surface-variant">
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-surface-container-high border border-outline-variant/40" /> Available</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-brand-600" /> Selected</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-tertiary/40 border border-tertiary" /> Reserved</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-surface-container-lowest border border-outline-variant/40" /> Sold</span>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT: Dedicated Reservation Summary Panel (4 cols on xl, 5 on lg) */}
              <div className="lg:col-span-5 xl:col-span-4 bg-surface-container-low border border-outline-variant/40 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Reservation Summary
                  </span>
                  <span className="text-xs font-bold text-primary">
                    {selectedTickets.length} Ticket{selectedTickets.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div>
                  <div className="text-[11px] text-on-surface-variant">Selected Campaign</div>
                  <div className="text-sm font-black text-white mt-0.5">{selectedRaffle.title}</div>
                </div>

                {/* Number Chips */}
                <div className="space-y-1.5">
                  <div className="text-[11px] text-on-surface-variant">Lucky Numbers</div>
                  <div className="flex flex-wrap items-center gap-1.5 max-h-28 overflow-y-auto">
                    {selectedTickets.map((num) => (
                      <span
                        key={num}
                        className="px-2.5 py-1 bg-primary/10 text-primary border border-primary/30 rounded-lg text-xs font-mono font-bold"
                      >
                        #{num}
                      </span>
                    ))}
                  </div>
                </div>

                {reservationNotice && (
                  <div className="p-2.5 rounded-xl bg-error/10 border border-error/30 text-error text-xs font-semibold">
                    {reservationNotice}
                  </div>
                )}

                <div className="pt-3 border-t border-outline-variant/20 flex items-baseline justify-between">
                  <div>
                    <div className="text-[10px] text-on-surface-variant uppercase font-semibold">Total Price</div>
                    <div className="text-2xl font-black text-tertiary font-mono tabular-nums">
                      {formatETB(selectedTickets.length * selectedRaffle.price)}
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-on-surface-variant">
                    15% VAT Included
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleReserve}
                  className="w-full min-h-[48px] px-6 py-3.5 bg-primary hover:bg-primary-container active:scale-[0.98] text-on-primary font-black text-sm rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2"
                >
                  <span>🛒</span>
                  <span>Proceed to Checkout</span>
                  <span>→</span>
                </button>
              </div>

            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* 5. HOW ETHIOLUCK WORKS (3-Column Grid on Tablet/Desktop)       */}
        {/* ============================================================== */}
        <section id="how-it-works" className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                How EthioLuck Works
              </h2>
              <p className="text-on-surface-variant text-xs sm:text-sm mt-1">
                Three simple steps to secure, verifiable rewards
              </p>
            </div>
            <a
              href="/draws/verify"
              className="text-xs sm:text-sm font-bold text-primary hover:text-primary-container inline-flex items-center gap-1"
            >
              <span>Read Provably Fair Whitepaper</span>
              <span>→</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant/30 space-y-3">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary font-black text-lg flex items-center justify-center border border-primary/20">
                1
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">Choose Your Raffle</h3>
              <p className="text-on-surface-variant text-xs sm:text-sm leading-relaxed">
                Browse live active campaigns with fully audited prize pools, bonded physical custody, and transparent draw dates.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant/30 space-y-3">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary font-black text-lg flex items-center justify-center border border-primary/20">
                2
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">Select Tickets &amp; Pay</h3>
              <p className="text-on-surface-variant text-xs sm:text-sm leading-relaxed">
                Pick your lucky tickets or use quick pick. Complete payment via Telebirr, CBE Birr, or Chapa instantly.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant/30 space-y-3">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary font-black text-lg flex items-center justify-center border border-primary/20">
                3
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">Verify Results</h3>
              <p className="text-on-surface-variant text-xs sm:text-sm leading-relaxed">
                Watch provably fair cryptographic commit-reveal draws. Every winner can be independently validated with SHA-256.
              </p>
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* 6. RECENT CERTIFIED WINNERS (3-Column Grid on Tablet/Desktop)  */}
        {/* ============================================================== */}
        <section id="winners" className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Recent Certified Winners
                </h2>
                <span className="text-tertiary text-xl">🏆</span>
              </div>
              <p className="text-on-surface-variant text-xs sm:text-sm mt-1">
                Every win is backed by transparent cryptographic records
              </p>
            </div>

            <a
              href="/winners"
              className="text-xs sm:text-sm font-bold text-primary hover:text-primary-container whitespace-nowrap"
            >
              All Winners →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: 'Abebe K. (Addis Ababa)',
                prize: 'Toyota Land Cruiser 300',
                ticket: '#018412',
                date: 'Aug 14, 2026',
              },
              {
                name: 'Mizan T. (Hawassa)',
                prize: 'iPhone 16 Pro Max (1TB)',
                ticket: '#001842',
                date: 'Jul 3, 2026',
              },
              {
                name: 'Dawit M. (Bahir Dar)',
                prize: '50,000 ETB Cash Prize',
                ticket: '#01783',
                date: 'Aug 28, 2026',
              },
            ].map((winner) => (
              <div
                key={winner.ticket}
                className="p-5 rounded-2xl bg-surface-container border border-outline-variant/30 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-on-surface font-bold text-xs shrink-0">
                    👤
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">{winner.name}</span>
                      <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-mono font-bold rounded">
                        {winner.ticket}
                      </span>
                    </div>
                    <div className="text-xs text-on-surface-variant">
                      Won: <strong className="text-on-surface">{winner.prize}</strong>
                    </div>
                    <div className="text-[11px] text-on-surface-variant/70">{winner.date}</div>
                  </div>
                </div>

                <a
                  href="/winners"
                  className="text-xs font-bold text-primary hover:text-primary-container inline-flex items-center gap-1 pt-2 border-t border-outline-variant/20"
                >
                  <span>View Verification</span>
                  <span>→</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================== */}
        {/* 7. TRANSPARENCY & SELLER PARTNER (2-Column Split on Desktop)   */}
        {/* ============================================================== */}
        <section id="transparency" className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: Provably Fair Verification (7 cols) */}
            <div className="lg:col-span-7 bg-surface-container border border-outline-variant/30 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-lg sm:text-xl font-black text-white">Every Draw. Independently Verifiable.</h3>
                    <p className="text-primary text-xs font-semibold">
                      SHA-256 Pre-Commitment + Block Hash Entropy
                    </p>
                  </div>
                </div>

                <p className="text-on-surface-variant text-xs sm:text-sm leading-relaxed">
                  Before tickets open, our draw seed is hashed and published publicly. After the draw concludes, the revealed seed allows anyone to re-run and verify the winning ticket.
                </p>

                {/* Commitment Hash Box */}
                <div className="p-3.5 bg-surface-container-lowest rounded-xl border border-outline-variant/30 space-y-1.5 font-mono">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-on-surface-variant font-semibold">Commitment Hash: 92...c078 (Toyota LC300)</span>
                    <span className="px-1.5 py-0.5 bg-primary/10 text-primary font-bold rounded border border-primary/20">
                      VERIFIED
                    </span>
                  </div>
                  <div className="text-[11px] text-on-surface break-all select-all">
                    7a39d845e69e224716b14299b8d234a78c001f3e8432a10129f12b6a93bf526
                  </div>
                </div>
              </div>

              <div>
                <a
                  href="/draws/verify"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-surface-container-high hover:bg-surface-bright text-white text-xs font-bold rounded-xl border border-outline-variant/40 transition-colors"
                >
                  <span>Verify a Past Draw</span>
                  <span>→</span>
                </a>
              </div>
            </div>

            {/* Right: Seller Partner Banner (5 cols) */}
            <div id="seller" className="lg:col-span-5 bg-surface-container border border-outline-variant/30 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3.5">
                <span className="inline-block px-3 py-1 bg-tertiary/10 text-tertiary text-[11px] font-bold rounded-full border border-tertiary/30">
                  Partner with EthioLuck
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  Have Something Valuable to Raffle?
                </h2>
                <p className="text-on-surface-variant text-xs sm:text-sm leading-relaxed">
                  Partner with EthioLuck to showcase high-value vehicles, real estate, or electronics to tens of thousands of verified participants across Ethiopia with automated escrow settlement.
                </p>
              </div>

              <div>
                <a
                  href="/seller/register"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-tertiary hover:bg-tertiary-container text-on-tertiary font-black text-xs sm:text-sm rounded-xl transition-colors"
                >
                  <span>Become a Seller Partner</span>
                  <span>→</span>
                </a>
              </div>
            </div>

          </div>
        </section>

      </main>

      {/* ============================================================== */}
      {/* 8. TRUST & COMPLIANCE FOOTER                                   */}
      {/* ============================================================== */}
      <footer className="border-t border-outline-variant/20 bg-surface-container-lowest pt-8 pb-12 text-on-surface-variant text-xs">
        <div className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 space-y-6">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <span className="flex items-center gap-1.5 px-3 py-1 bg-surface-container border border-outline-variant/30 rounded-full text-[11px] font-medium text-on-surface">
                <span>🛡️</span>
                <span>Licensed NLA Operator Protected</span>
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 bg-surface-container border border-outline-variant/30 rounded-full text-[11px] font-medium text-on-surface">
                <span>🔞</span>
                <span>18+ Responsible Play Enforced</span>
              </span>
            </div>

            {/* Links */}
            <div className="flex flex-wrap justify-center md:justify-end gap-4 text-xs font-semibold text-on-surface-variant">
              <a href="/how-it-works" className="hover:text-primary transition-colors">About</a>
              <a href="/terms" className="hover:text-primary transition-colors">Terms of Service</a>
              <a href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</a>
              <a href="/responsible" className="hover:text-primary transition-colors">Responsible Play</a>
              <a href="/how-it-works" className="hover:text-primary transition-colors">Contact Support</a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-outline-variant/20 text-center sm:text-left">
            <div className="text-on-surface-variant/70 text-[11px]">
              © 2026 EthioLuck Technologies. Licensed under Ethiopian National Lottery Administration regulations. Addis Ababa, Ethiopia.
            </div>
            <span className="inline-block px-3 py-1 bg-error-container/40 text-error border border-error/30 rounded-full text-[10px] font-bold">
              18+ Only · Play responsibly
            </span>
          </div>
        </div>
      </footer>

      {/* ============================================================== */}
      {/* 9. FIXED MOBILE BOTTOM TAB NAVIGATION BAR                      */}
      {/* ============================================================== */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-lg border-t border-outline-variant/30 px-2 py-1.5 flex items-center justify-around shadow-2xl"
      >
        <a
          href="#raffles"
          className="flex flex-col items-center justify-center py-1 px-3 text-primary text-[10px] font-bold"
        >
          <span className="text-base leading-tight">🎟️</span>
          <span>Live</span>
        </a>

        <a
          href="/how-it-works"
          className="flex flex-col items-center justify-center py-1 px-3 text-on-surface-variant hover:text-white text-[10px] font-semibold"
        >
          <span className="text-base leading-tight">❓</span>
          <span>FAQs</span>
        </a>

        <a
          href="/winners"
          className="flex flex-col items-center justify-center py-1 px-3 text-on-surface-variant hover:text-white text-[10px] font-semibold"
        >
          <span className="text-base leading-tight">🏆</span>
          <span>Winners</span>
        </a>

        <a
          href="/draws/verify"
          className="flex flex-col items-center justify-center py-1 px-3 text-on-surface-variant hover:text-white text-[10px] font-semibold"
        >
          <span className="text-base leading-tight">🛡️</span>
          <span>Verify</span>
        </a>

        <a
          href="/login"
          className="flex flex-col items-center justify-center py-1 px-3 text-on-surface-variant hover:text-white text-[10px] font-semibold"
        >
          <span className="text-base leading-tight">👤</span>
          <span>Account</span>
        </a>
      </nav>
    </div>
  );
}
