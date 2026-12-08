'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { formatETB } from '@ethioluck/utils';
import { Header } from '@ethioluck/ui';

interface RaffleDetailData {
  id: string;
  batchId: string;
  tierBadge: string;
  title: string;
  subtitle: string;
  category: string;
  badgeStatus: string;
  closesIn: string;
  price: number;
  sold: number;
  total: number;
  drawDate: string;
  image: string;
  thumbnails: string[];
  specs: {
    engine: { title: string; subtitle: string };
    transmission: { title: string; subtitle: string };
    exterior: { title: string; subtitle: string };
    interior: { title: string; subtitle: string };
  };
  escrowChassis: string;
  commitmentHash: string;
}

const RAFFLE_DETAILS: Record<string, RaffleDetailData> = {
  lc300: {
    id: 'lc300',
    batchId: 'BATCH: ELC-2024-R-01',
    tierBadge: 'Tier-1 Sovereign Prize',
    title: 'Toyota Land Cruiser 300 (GR Sport 2024)',
    subtitle: '3.5L Twin-Turbo V6 • Brand New 0Km • Ethiopian Customs Cleared • Addis Ababa Delivery Included',
    category: 'SUV Luxury',
    badgeStatus: 'Active Raffle',
    closesIn: '14h 12m',
    price: 500,
    sold: 3840,
    total: 5000,
    drawDate: 'Sunday 8:00 PM',
    image: '/raffle_car_mockup.jpg',
    thumbnails: [
      '/raffle_car_mockup.jpg',
      '/raffle_car_mockup.jpg',
      '/raffle_car_mockup.jpg',
      '/raffle_car_mockup.jpg',
    ],
    specs: {
      engine: { title: '3.5L Twin-Turbo V6', subtitle: '409 HP • 650 Nm Torque' },
      transmission: { title: '10-Speed Automatic', subtitle: 'Full-time 4WD with Lockers' },
      exterior: { title: 'Prestige Black', subtitle: 'Metallic Ceramic Finish' },
      interior: { title: 'GR Dual Red/Black', subtitle: 'Ventilated Nappa Leather' },
    },
    escrowChassis: '#JTMHU0FJ8049210',
    commitmentHash: 'e4c852ab1c49872e65fe874e7fe8ebcb612ac0c82283a04e5ff825cfda',
  },
  dzire2024: {
    id: 'dzire2024',
    batchId: 'BATCH: ELC-2024-R-02',
    tierBadge: 'Popular Daily Car',
    title: 'Suzuki Dzire 2024',
    subtitle: 'Automatic • Brand New 0Km • Economical 1.2L DualJet • Delivery Included',
    category: 'Compact Sedan',
    badgeStatus: 'Active Raffle',
    closesIn: '2d 12h',
    price: 200,
    sold: 4210,
    total: 5000,
    drawDate: 'Sunday 8:00 PM',
    image: '/raffle_car_mockup.jpg',
    thumbnails: ['/raffle_car_mockup.jpg'],
    specs: {
      engine: { title: '1.2L DualJet K12N', subtitle: '89 HP • Ultra Economical' },
      transmission: { title: 'AGS 5-Speed Auto', subtitle: 'Fuel-saving transmission' },
      exterior: { title: 'Magma Grey Metallic', subtitle: 'Clear Coat Gloss' },
      interior: { title: 'Dual-Tone Black & Beige', subtitle: 'Ergonomic Cloth Trim' },
    },
    escrowChassis: '#MA3NF043009214',
    commitmentHash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
  },
  iphone16pm: {
    id: 'iphone16pm',
    batchId: 'BATCH: ELC-2024-R-03',
    tierBadge: 'Flagship Tech Drop',
    title: 'iPhone 16 Pro Max (1TB)',
    subtitle: 'Desert Titanium • Factory Unlocked • Apple Care+ 1 Year Included',
    category: 'Flagship Tech',
    badgeStatus: 'Active Raffle',
    closesIn: '24 hrs after Sellout',
    price: 100,
    sold: 1890,
    total: 2000,
    drawDate: '24 hrs after Sellout',
    image: '/raffle_car_mockup.jpg',
    thumbnails: ['/raffle_car_mockup.jpg'],
    specs: {
      engine: { title: 'Apple A18 Pro Chip', subtitle: '6-core CPU • 6-core GPU' },
      transmission: { title: '1TB NVMe Flash', subtitle: 'Superfast ProRes Raw' },
      exterior: { title: 'Desert Titanium', subtitle: 'Aerospace Grade 5' },
      interior: { title: '6.9" Super Retina XDR', subtitle: 'ProMotion 120Hz OLED' },
    },
    escrowChassis: '#APL-IMEI-358921094',
    commitmentHash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
  },
};

export default function RaffleDetailPage() {
  const router = useRouter();
  const params = useParams();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const currentId = (rawId as string) || 'lc300';

  const raffle = RAFFLE_DETAILS[currentId] || RAFFLE_DETAILS.lc300;

  // Gallery active thumbnail
  const [activeThumb, setActiveThumb] = useState<number>(0);

  // Selected tickets: defaults to matching mockup tickets #0042, #0086, #0145
  const [selectedTickets, setSelectedTickets] = useState<string[]>(['0042', '0086', '0145']);
  const [batchRange, setBatchRange] = useState<'001-040' | '041-080' | '081-120' | '121-160' | '161-200'>('041-080');
  const [searchNumber, setSearchNumber] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'how-to-win' | 'rules' | 'delivery' | '18+'>('how-to-win');

  // Dev preview mode
  const [devState, setDevState] = useState<'active' | 'sold-out'>('active');

  // Live Cart Hold Countdown (counts down from 09:59 to simulate ticket hold session)
  const [holdSeconds, setHoldSeconds] = useState<number>(599);
  useEffect(() => {
    const timer = setInterval(() => {
      setHoldSeconds((prev) => (prev > 0 ? prev - 1 : 599));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatHoldTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Generate numbers per batch for the grid
  const batchNumbers = useMemo(() => {
    let start = 41;
    let end = 80;
    if (batchRange === '001-040') { start = 1; end = 40; }
    else if (batchRange === '041-080') { start = 41; end = 80; }
    else if (batchRange === '081-120') { start = 81; end = 120; }
    else if (batchRange === '121-160') { start = 121; end = 160; }
    else if (batchRange === '161-200') { start = 161; end = 200; }

    const reservedList = [46, 56, 75, 95, 112, 137, 156];
    const soldList = [48, 52, 60, 71, 89, 104, 118, 142];

    return Array.from({ length: end - start + 1 }, (_, i) => {
      const num = start + i;
      const numStr = String(num).padStart(4, '0');
      let status: 'available' | 'reserved' | 'sold' = 'available';
      if (devState === 'sold-out' || soldList.includes(num)) {
        status = 'sold';
      } else if (reservedList.includes(num)) {
        status = 'reserved';
      }
      return { number: numStr, status };
    });
  }, [batchRange, devState]);

  // Toggle ticket
  const toggleTicket = (numStr: string, status: string) => {
    if (status !== 'available') return;
    setSelectedTickets((prev) => {
      if (prev.includes(numStr)) {
        if (prev.length === 1) return prev; // keep at least 1
        return prev.filter((n) => n !== numStr);
      } else {
        return [...prev, numStr];
      }
    });
  };

  // Fast auto-pick bundles with tiered pricing matching screenshot
  const handleAutoPickBundle = (qty: number) => {
    const availableNumbers = Array.from({ length: 200 }, (_, i) => String(i + 1).padStart(4, '0'))
      .filter((n) => !['0046', '0048', '0052', '0056', '0060', '0071'].includes(n));
    const shuffled = [...availableNumbers].sort(() => 0.5 - Math.random());
    setSelectedTickets(shuffled.slice(0, qty));
  };

  // Clear all tickets
  const handleClearAll = () => {
    setSelectedTickets([]);
  };

  // Pricing calculation supporting bundle discounts (e.g. 6 for 2,900 ETB, 10 for 4,700 ETB)
  const totalPrice = useMemo(() => {
    const count = selectedTickets.length;
    if (count === 1) return 500;
    if (count === 3) return 1500;
    if (count === 6) return 2900;
    if (count === 10) return 4700;
    return count * raffle.price;
  }, [selectedTickets.length, raffle.price]);

  // Proceed to Checkout
  const handleCheckout = () => {
    const ticketsToUse = selectedTickets.length > 0 ? selectedTickets : ['0042', '0086', '0145'];
    const query = new URLSearchParams({
      tickets: ticketsToUse.join(','),
      ticket: ticketsToUse[0] || '0042',
      raffle: raffle.title,
      price: String(raffle.price),
      count: String(ticketsToUse.length),
      total: String(totalPrice),
    });
    router.push(`/checkout?${query.toString()}`);
  };

  const progressPercent = Math.round((raffle.sold / raffle.total) * 100);
  const remainingTickets = raffle.total - raffle.sold;

  // Reusable Ticket Velocity & Pricing Card (used on mobile inline and desktop sticky sidebar)
  const renderPricingCard = () => (
    <div className="bg-surface-container border border-outline-variant/30 rounded-3xl p-5 space-y-4 shadow-xl">
      <div className="flex items-baseline justify-between">
        <div>
          <div className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">
            TICKET ENTRY PRICE
          </div>
          <div className="text-3xl sm:text-4xl font-black text-primary font-mono tabular-nums">
            {formatETB(raffle.price)}
          </div>
        </div>

        <div className="text-right space-y-0.5">
          <div className="text-[11px] text-tertiary font-bold flex items-center justify-end gap-1">
            <span>⚡</span>
            <span>Closing Fast</span>
          </div>
          <div className="text-[11px] text-on-surface-variant">
            Guaranteed draw: <strong className="text-on-surface">{raffle.drawDate}</strong>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-on-surface-variant font-medium tabular-nums">
          <span>{raffle.sold.toLocaleString()} / {raffle.total.toLocaleString()} Tickets Claimed</span>
          <span className="text-on-surface font-bold font-mono">{progressPercent}%</span>
        </div>
        <div className="w-full h-2.5 bg-surface-container-lowest rounded-full overflow-hidden p-0.5 border border-outline-variant/30">
          <div
            className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-brand-600 via-primary to-primary-fixed"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-on-surface-variant pt-1">
        <span className="text-tertiary font-semibold flex items-center gap-1">
          <span>📦</span>
          <span>{remainingTickets.toLocaleString()} Tickets Remaining</span>
        </span>
        <span className="text-on-surface-variant/70 text-[11px]">Live verified pool</span>
      </div>

      {/* Jump to number picker */}
      <a
        href="#choose-number"
        className="w-full min-h-[48px] py-3.5 bg-primary hover:bg-primary-container active:scale-[0.99] text-on-primary font-black text-sm rounded-2xl shadow-lg shadow-primary/20 transition-all text-center flex items-center justify-center gap-2"
      >
        <span>🎟️</span>
        <span>Choose Your Numbers</span>
      </a>
    </div>
  );

  // Reusable Cart & Selection Summary Card (used on mobile inline and desktop sticky sidebar)
  const renderCartSummaryCard = () => (
    <div className="p-5 bg-surface-container border border-outline-variant/30 rounded-3xl space-y-4 shadow-xl">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold uppercase tracking-wider text-on-surface-variant">YOUR SELECTED TICKETS</span>
        <div className="flex items-center gap-2">
          <span className="text-primary font-mono font-bold text-[11px] flex items-center gap-1">
            <span>⏱</span>
            <span>Hold for {formatHoldTime(holdSeconds)}</span>
          </span>
          <button
            type="button"
            onClick={handleClearAll}
            className="text-[11px] text-error hover:underline ml-2"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Selected Pills */}
      <div className="flex flex-wrap items-center gap-1.5 min-h-[36px]">
        {selectedTickets.length === 0 ? (
          <span className="text-xs text-on-surface-variant/60 italic">No tickets selected yet. Choose above.</span>
        ) : (
          selectedTickets.map((num) => (
            <span
              key={num}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary border border-primary/30 rounded-lg text-xs font-mono font-bold"
            >
              <span>#{num}</span>
              <button
                type="button"
                onClick={() => toggleTicket(num, 'available')}
                className="text-primary hover:text-white ml-0.5"
                aria-label={`Remove ticket #${num}`}
              >
                ✕
              </button>
            </span>
          ))
        )}
      </div>

      {/* Calculation & Pricing */}
      <div className="pt-2.5 border-t border-outline-variant/30 space-y-1.5 text-xs">
        <div className="flex justify-between text-on-surface-variant">
          <span>Tickets selected:</span>
          <span className="text-on-surface font-bold">{selectedTickets.length} Tickets</span>
        </div>
        <div className="flex justify-between text-on-surface-variant">
          <span>Subtotal calculation:</span>
          <span className="text-on-surface font-mono">{selectedTickets.length} x {formatETB(raffle.price)}</span>
        </div>
      </div>

      {/* Total Payable & Payment Options */}
      <div className="flex items-baseline justify-between pt-1">
        <div>
          <div className="text-[10px] text-on-surface-variant font-semibold uppercase">Total Payable:</div>
          <div className="text-2xl sm:text-3xl font-black text-primary font-mono tabular-nums">
            {formatETB(totalPrice)}
          </div>
        </div>

        {/* Supported Payment Logos */}
        <div className="text-right space-y-1">
          <div className="text-[10px] text-on-surface-variant/70 font-semibold">Payment Rails:</div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold">
            <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">Telebirr</span>
            <span className="px-1.5 py-0.5 rounded bg-tertiary/10 text-tertiary border border-tertiary/20">CBE Birr</span>
            <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">Chapa</span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={handleCheckout}
        disabled={selectedTickets.length === 0}
        className="w-full min-h-[48px] py-3.5 bg-primary hover:bg-primary-container active:scale-[0.99] disabled:opacity-50 text-on-primary font-black text-sm rounded-2xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2"
      >
        <span>Continue to Checkout</span>
        <span>→</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans pb-28 md:pb-16 selection:bg-primary selection:text-on-primary">
      {/* 1. Highland Vault Unified Header */}
      <Header activeRoute="/#raffles" appName="EthioLuck" />

      {/* Responsive Main Container: Full width across all screens */}
      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-4 sm:py-6 lg:py-8 space-y-6">
        
        {/* Navigation & Action Bar */}
        <div className="flex items-center justify-between text-xs text-on-surface-variant pb-1">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-surface-container border border-outline-variant/30 rounded-xl text-on-surface hover:text-white font-semibold transition-all active:scale-95"
          >
            <span>‹</span>
            <span>Browse Raffles</span>
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.share) {
                  navigator.share({ title: raffle.title, url: window.location.href });
                } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Raffle link copied to clipboard!');
                }
              }}
              className="p-2.5 bg-surface-container border border-outline-variant/30 hover:border-outline-variant rounded-xl text-on-surface-variant hover:text-white transition-all active:scale-95"
              aria-label="Share Raffle"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
            </button>
            <button
              type="button"
              className="p-2.5 bg-surface-container border border-outline-variant/30 hover:border-outline-variant rounded-xl text-on-surface-variant hover:text-white transition-all active:scale-95"
              aria-label="Bookmark"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Breadcrumb Trail */}
        <div className="text-[11px] text-on-surface-variant flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
          <a href="/" className="hover:text-primary transition-colors">Home</a>
          <span>/</span>
          <a href="/#raffles" className="hover:text-primary transition-colors">Raffles</a>
          <span>/</span>
          <span className="text-on-surface font-medium truncate">{raffle.title}</span>
        </div>

        {/* 2-Column Responsive Layout: Left Main Column + Right Sticky Sidebar on Desktop (lg+) */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-8 xl:gap-10 items-start">
          
          {/* LEFT MAIN COLUMN (Mobile: 100%, Desktop: 7 or 8 cols) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6 sm:space-y-8">
            
            {/* 2. Hero Asset Showcase & Gallery */}
            <div className="space-y-3">
              <div className="relative w-full h-64 sm:h-80 md:h-[420px] lg:h-[480px] xl:h-[520px] bg-surface-container-lowest rounded-3xl overflow-hidden border border-outline-variant/30 shadow-2xl group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={raffle.thumbnails[activeThumb] || raffle.image}
                  alt={raffle.title}
                  className="w-full h-full object-cover object-center transition-all duration-300 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/85 via-transparent to-surface-container-lowest/40 pointer-events-none" />

                {/* Top Badges on Image */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-primary/20 text-primary border border-primary/40 text-[10px] sm:text-xs font-bold rounded-full flex items-center gap-1.5 backdrop-blur-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                      {raffle.badgeStatus}
                    </span>
                    <span className="px-2.5 py-1 bg-tertiary/20 text-tertiary border border-tertiary/40 text-[10px] sm:text-xs font-bold rounded-full flex items-center gap-1 backdrop-blur-md">
                      <span>⏱</span>
                      <span>Draws in {raffle.closesIn}</span>
                    </span>
                  </div>

                  <span className="px-2.5 py-1 bg-surface-container-lowest/80 text-on-surface-variant text-[10px] sm:text-xs font-semibold rounded-full border border-outline-variant/40 backdrop-blur-md">
                    {raffle.category}
                  </span>
                </div>

                {/* Bottom Centered Escrow Badge */}
                <div className="absolute bottom-3 left-3.5 right-3.5 sm:bottom-5 sm:left-6 sm:right-6">
                  <div className="px-3.5 py-2 sm:px-5 sm:py-2.5 bg-surface-container-lowest/90 border border-outline-variant/40 backdrop-blur-md rounded-xl sm:rounded-2xl flex items-center justify-between text-xs sm:text-sm font-semibold shadow-lg">
                    <span className="text-primary flex items-center gap-1.5">
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      <span>Escrow Secured • Addis Ababa</span>
                    </span>
                    <span className="text-tertiary font-bold">0km Brand New</span>
                  </div>
                </div>
              </div>

              {/* 4 Thumbnails Row */}
              <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
                {raffle.thumbnails.map((thumb, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveThumb(idx)}
                    className={`h-16 sm:h-20 md:h-24 rounded-xl sm:rounded-2xl overflow-hidden border transition-all ${
                      activeThumb === idx
                        ? 'border-primary ring-2 ring-primary/30 scale-[0.98]'
                        : 'border-outline-variant/30 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumb} alt={`Angle ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Title & Tier Header */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-xs font-mono font-bold">
                <span className="px-2.5 py-1 bg-surface-container-high text-on-surface-variant rounded-lg border border-outline-variant/40">
                  {raffle.batchId}
                </span>
                <span className="px-2.5 py-1 bg-primary/10 text-primary rounded-lg border border-primary/30">
                  {raffle.tierBadge}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
                {raffle.title}
              </h1>

              <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                {raffle.subtitle}
              </p>
            </div>

            {/* Mobile / Tablet Inline Pricing Card (Visible on mobile/tablet, hidden on desktop where sidebar takes over) */}
            <div className="lg:hidden">
              {renderPricingCard()}
            </div>

            {/* 4. Prize Specifications (2x2 on Mobile, 4 Across on Tablet/Desktop + Escrow Box) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <span>🚗</span>
                  <span>Prize Specifications</span>
                </h2>
                <span className="px-2.5 py-1 bg-primary/10 text-primary text-[10px] sm:text-xs font-bold rounded-lg border border-primary/20">
                  100% Tax Cleared
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 bg-surface-container border border-outline-variant/30 rounded-2xl space-y-1">
                  <div className="text-[10px] sm:text-xs text-on-surface-variant uppercase font-semibold flex items-center gap-1">
                    <span>⚙️</span> Engine
                  </div>
                  <div className="text-sm sm:text-base font-bold text-white">{raffle.specs.engine.title}</div>
                  <div className="text-[11px] sm:text-xs text-on-surface-variant">{raffle.specs.engine.subtitle}</div>
                </div>

                <div className="p-4 bg-surface-container border border-outline-variant/30 rounded-2xl space-y-1">
                  <div className="text-[10px] sm:text-xs text-on-surface-variant uppercase font-semibold flex items-center gap-1">
                    <span>🕹️</span> Transmission
                  </div>
                  <div className="text-sm sm:text-base font-bold text-white">{raffle.specs.transmission.title}</div>
                  <div className="text-[11px] sm:text-xs text-on-surface-variant">{raffle.specs.transmission.subtitle}</div>
                </div>

                <div className="p-4 bg-surface-container border border-outline-variant/30 rounded-2xl space-y-1">
                  <div className="text-[10px] sm:text-xs text-on-surface-variant uppercase font-semibold flex items-center gap-1">
                    <span>🎨</span> Exterior
                  </div>
                  <div className="text-sm sm:text-base font-bold text-white">{raffle.specs.exterior.title}</div>
                  <div className="text-[11px] sm:text-xs text-on-surface-variant">{raffle.specs.exterior.subtitle}</div>
                </div>

                <div className="p-4 bg-surface-container border border-outline-variant/30 rounded-2xl space-y-1">
                  <div className="text-[10px] sm:text-xs text-on-surface-variant uppercase font-semibold flex items-center gap-1">
                    <span>💺</span> Interior
                  </div>
                  <div className="text-sm sm:text-base font-bold text-white">{raffle.specs.interior.title}</div>
                  <div className="text-[11px] sm:text-xs text-on-surface-variant">{raffle.specs.interior.subtitle}</div>
                </div>
              </div>

              {/* Physical Escrow Inspection Certified */}
              <div className="p-4 sm:p-5 bg-surface-container border border-outline-variant/30 rounded-2xl flex items-start gap-3.5 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/30">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div className="space-y-1">
                  <h3 className="text-xs sm:text-sm font-black text-white">Physical Escrow Inspection Certified</h3>
                  <p className="text-[11px] sm:text-xs text-on-surface-variant leading-relaxed">
                    Asset chassis <strong className="text-on-surface font-mono">{raffle.escrowChassis}</strong> is safeguarded at Bole Sub-City Transport Warehouse, Addis Ababa. Inspected and sealed under supervision of the Ethiopian National Lottery Administration.
                  </p>
                </div>
              </div>
            </div>

            {/* 5. "Choose Your Lucky Numbers" Interactive Ticket Picker */}
            <div id="choose-number" className="space-y-4 scroll-mt-24">
              <div className="space-y-1">
                <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                  <span>🔢</span>
                  <span>Choose Your Lucky Numbers</span>
                </h2>
                <p className="text-xs sm:text-sm text-on-surface-variant">
                  Pick your preferred digits or select quick lucky bundles.
                </p>
              </div>

              {/* Fast Bundles (Auto-Pick) */}
              <div className="space-y-2">
                <div className="text-[10px] sm:text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                  FAST BUNDLES (AUTO-PICK)
                </div>

                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {[
                    { qty: 1, label: '1 Ticket', price: 500 },
                    { qty: 3, label: '3 Tickets', price: 1500, popular: true },
                    { qty: 6, label: '6 Tickets', price: 2900 },
                    { qty: 10, label: '10 Tickets', price: 4700 },
                  ].map((bundle) => {
                    const isActive = selectedTickets.length === bundle.qty;
                    return (
                      <button
                        key={bundle.qty}
                        type="button"
                        onClick={() => handleAutoPickBundle(bundle.qty)}
                        className={`relative p-2.5 sm:p-3.5 rounded-2xl border text-center transition-all ${
                          isActive
                            ? 'bg-primary text-on-primary border-primary-container font-black shadow-lg shadow-primary/20 scale-[0.98]'
                            : 'bg-surface-container border-outline-variant/30 text-on-surface hover:border-outline-variant hover:bg-surface-container-high'
                        }`}
                      >
                        {bundle.popular && (
                          <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-primary text-on-primary text-[8px] sm:text-[9px] font-black rounded uppercase shadow-sm">
                            POPULAR
                          </span>
                        )}
                        <div className="text-xs sm:text-sm font-bold">{bundle.label}</div>
                        <div className={`text-[10px] sm:text-xs font-mono mt-0.5 ${isActive ? 'text-on-primary' : 'text-on-surface-variant'}`}>
                          {formatETB(bundle.price)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Search & Randomize Tools */}
              <div className="flex items-center gap-2 sm:gap-3 pt-1">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Find numbers (e.g. 0042)..."
                    value={searchNumber}
                    onChange={(e) => setSearchNumber(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:border-primary font-mono"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleAutoPickBundle(selectedTickets.length || 3)}
                  className="px-4 py-2.5 sm:py-3 bg-surface-container border border-outline-variant/30 hover:bg-surface-container-high text-on-surface text-xs sm:text-sm font-bold rounded-xl flex items-center gap-1.5 active:scale-95 transition-all"
                >
                  <span>🎲</span>
                  <span>Randomize</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSearchNumber('')}
                  className="p-2.5 sm:p-3 bg-surface-container border border-outline-variant/30 hover:bg-surface-container-high text-on-surface-variant rounded-xl active:scale-95 transition-all"
                  aria-label="Filter"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                </button>
              </div>

              {/* Batch Range Tabs */}
              <div className="flex items-center justify-between text-xs sm:text-sm text-on-surface-variant pt-1">
                <div className="flex items-center gap-1 sm:gap-1.5 p-1 bg-surface-container rounded-xl border border-outline-variant/30 overflow-x-auto">
                  {(['001-040', '041-080', '081-120', '121-160', '161-200'] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBatchRange(b)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap transition-all ${
                        batchRange === b
                          ? 'bg-surface-container-highest text-white'
                          : 'text-on-surface-variant hover:text-white'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>

                <span className="text-xs sm:text-sm text-primary font-semibold whitespace-nowrap pl-2">
                  {selectedTickets.length} Selected
                </span>
              </div>

              {/* Responsive Ticket Grid: 5 columns on Mobile, 8 on Tablet, 10 on Desktop */}
              <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2 sm:gap-2.5 p-3.5 sm:p-4 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 max-h-72 sm:max-h-96 lg:max-h-none overflow-y-auto">
                {batchNumbers
                  .filter((t) => !searchNumber || t.number.includes(searchNumber.trim()))
                  .map((t) => {
                    const isSelected = selectedTickets.includes(t.number);
                    const isSold = t.status === 'sold';
                    const isReserved = t.status === 'reserved';

                    return (
                      <button
                        key={t.number}
                        type="button"
                        disabled={isSold || isReserved}
                        onClick={() => toggleTicket(t.number, t.status)}
                        className={`min-h-[48px] py-2.5 rounded-xl text-xs sm:text-sm font-mono font-bold transition-all flex flex-col items-center justify-center border ${
                          isSelected
                            ? 'ticket-cell-selected'
                            : isSold
                            ? 'ticket-cell-sold'
                            : isReserved
                            ? 'ticket-cell-reserved'
                            : 'ticket-cell-available'
                        }`}
                      >
                        <span>#{t.number}</span>
                        {isSelected && <span className="text-[10px] leading-none">✓</span>}
                        {isReserved && <span className="text-[9px] leading-none text-tertiary">🔒 5m</span>}
                      </button>
                    );
                  })}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-[11px] sm:text-xs text-on-surface-variant pt-1">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-surface-container-highest border border-outline-variant/40" /> Available</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-primary" /> Selected</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-tertiary" /> Reserved (On hold)</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-surface-container-lowest border border-outline-variant/60" /> Sold Out</span>
              </div>
            </div>

            {/* Mobile / Tablet Inline Cart Summary (Visible on mobile/tablet, hidden on desktop where sidebar takes over) */}
            <div className="lg:hidden">
              {renderCartSummaryCard()}
            </div>

            {/* 6. Provably Fair Draw Transparency Box */}
            <div className="p-5 sm:p-6 bg-surface-container border border-outline-variant/30 rounded-3xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-white">Provably Fair Draw Transparency</h3>
                </div>
                <span className="px-2.5 py-1 bg-primary/10 text-primary text-[10px] sm:text-xs font-bold rounded-lg border border-primary/30">
                  Pre-Committed
                </span>
              </div>

              <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                EthioLuck implements the SHA-256 commit-reveal protocol. The winner seed hash was generated before ticket sales opened and is ledger-signed on public follow. Neither participants nor operators can manipulate the winning outcome.
              </p>

              <div className="p-3.5 bg-surface-container-lowest rounded-xl border border-outline-variant/30 space-y-1 font-mono">
                <div className="flex justify-between items-center text-[10px] sm:text-xs">
                  <span className="text-on-surface-variant font-semibold">SHA-256 Public Commitment Hash</span>
                  <span className="text-tertiary font-bold flex items-center gap-1">
                    <span>🔒</span>
                    <span>Locked Pre-Draw</span>
                  </span>
                </div>
                <div className="text-[11px] sm:text-xs text-on-surface break-all select-all">
                  {raffle.commitmentHash}
                </div>
              </div>

              <a
                href="/draws/verify"
                className="text-xs sm:text-sm font-bold text-primary hover:text-primary-container inline-flex items-center gap-1 transition-colors"
              >
                <span>Learn about Draw Verification & Provable Fairness</span>
                <span>↗</span>
              </a>
            </div>

            {/* 7. Rules & Details Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-black text-white">Rules & Details</h2>
                <span className="text-[10px] sm:text-xs text-on-surface-variant/70 font-semibold">Ethiopian Regulatory Compliance</span>
              </div>

              {/* Tab buttons */}
              <div className="grid grid-cols-4 p-1 bg-surface-container rounded-xl border border-outline-variant/30 text-xs sm:text-sm">
                {[
                  { id: 'how-to-win', label: 'How to Win' },
                  { id: 'rules', label: 'Raffle Rules' },
                  { id: 'delivery', label: 'Prize Delivery' },
                  { id: '18+', label: '18+' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-2 sm:py-2.5 rounded-lg text-center font-bold transition-all ${
                      activeTab === tab.id
                        ? 'bg-surface-container-highest text-white font-black shadow'
                        : 'text-on-surface-variant hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="p-5 bg-surface-container border border-outline-variant/30 rounded-2xl text-xs sm:text-sm space-y-3 leading-relaxed text-on-surface-variant">
                {activeTab === 'how-to-win' && (
                  <div className="space-y-2.5">
                    <div className="font-bold text-white text-sm sm:text-base">3-Step Simple Entry:</div>
                    <div className="flex gap-3 items-start">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0 text-xs mt-0.5">1</span>
                      <span>Select your lucky numbers on the interactive grid above, or pick random bundles.</span>
                    </div>
                    <div className="flex gap-3 items-start">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0 text-xs mt-0.5">2</span>
                      <span>Pay instantly via Telebirr USSD/push, CBE Birr, or Debit/Credit via Chapa checkout.</span>
                    </div>
                    <div className="flex gap-3 items-start">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0 text-xs mt-0.5">3</span>
                      <span>Receive signed SMS confirmation with ticket hash immediately. Watch live Sunday draw.</span>
                    </div>
                  </div>
                )}
                {activeTab === 'rules' && (
                  <div className="space-y-2">
                    <p>• Regulated under National Lottery Administration Proclamation No. 505/2006.</p>
                    <p>• Each ticket is uniquely serialized and locked in an immutable transaction ledger.</p>
                    <p>• Draw takes place on scheduled date regardless of ticket sellout status.</p>
                  </div>
                )}
                {activeTab === 'delivery' && (
                  <div className="space-y-2">
                    <p>• Physical handover at Bole Sub-City Transport Warehouse, Addis Ababa.</p>
                    <p>• Winner identification matched against verified Ethiopian National ID (Fayda) and registered phone.</p>
                    <p>• 15% Ministry of Revenues Withholding Tax deducted pursuant to Proclamation 979/2016.</p>
                  </div>
                )}
                {activeTab === '18+' && (
                  <div className="space-y-2">
                    <p>• Strictly prohibited for persons under 18 years of age.</p>
                    <p>• Please play responsibly. Set a personal budget and stick to it.</p>
                    <p>• For voluntary self-exclusion or support, visit our <a href="/responsible" className="text-primary underline">Responsible Gaming</a> page.</p>
                  </div>
                )}
              </div>
            </div>

            {/* 8. Presentation Previewer (Dev helper matching mockup) */}
            <div className="p-3.5 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl flex items-center justify-between text-xs sm:text-sm text-on-surface-variant">
              <div className="flex items-center gap-2">
                <span>⚙️ Presentation Previewer</span>
                <span className="text-[10px] text-on-surface-variant/60 font-mono">v.Test2</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDevState('active')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    devState === 'active' ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  Active Raffle
                </button>
                <button
                  type="button"
                  onClick={() => setDevState('sold-out')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    devState === 'sold-out' ? 'bg-tertiary text-on-tertiary' : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  Sold Out State
                </button>
              </div>
            </div>

          </div>

          {/* RIGHT STICKY SIDEBAR (Visible on Desktop lg+, hidden on mobile/tablet) */}
          <div className="hidden lg:block lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-6">
            {/* 1. Ticket Velocity & Pricing Card */}
            {renderPricingCard()}

            {/* 2. Selection Summary & Cart Checkout Box */}
            {renderCartSummaryCard()}

            {/* 3. Highland Vault Trust & Compliance Card */}
            <div className="p-4 bg-surface-container border border-outline-variant/30 rounded-2xl space-y-3 text-xs text-on-surface-variant">
              <div className="font-bold text-white flex items-center gap-2">
                <span className="text-primary text-sm">🛡️</span>
                <span>Highland Vault Verified Guarantee</span>
              </div>
              <ul className="space-y-1.5 text-[11px] leading-relaxed">
                <li className="flex items-start gap-1.5">
                  <span className="text-primary font-bold">✓</span>
                  <span>Licensed under Ethiopian National Lottery Proclamation No. 505/2006</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-primary font-bold">✓</span>
                  <span>Asset stored under bonded escrow at Bole Sub-City Transport Warehouse</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-primary font-bold">✓</span>
                  <span>15% MoR Tax withholding compliant (Proclamation 979/2016)</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-primary font-bold">✓</span>
                  <span>Provably fair SHA-256 cryptographic commit-reveal protocol</span>
                </li>
              </ul>
            </div>
          </div>

        </div>

      </main>

      {/* 9. Sticky Mobile Checkout Action Bar (Mobile only, hidden on tablet md+) */}
      <div className="md:hidden fixed bottom-14 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-outline-variant/30 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-8px_20px_rgba(0,0,0,0.4)]">
        <div>
          <div className="text-xs font-black text-white font-mono tabular-nums">
            {selectedTickets.length} Tickets • <span className="text-primary">{formatETB(totalPrice)}</span>
          </div>
          <div className="text-[10px] text-on-surface-variant">Instant hold (10:00) checkout</div>
        </div>

        <button
          type="button"
          onClick={handleCheckout}
          disabled={selectedTickets.length === 0}
          className="min-h-[44px] px-5 py-2.5 bg-primary hover:bg-primary-container active:scale-95 text-on-primary font-black text-xs rounded-xl shadow-md shadow-primary/25 transition-all flex items-center gap-1.5 shrink-0"
        >
          <span>Checkout</span>
          <span>→</span>
        </button>
      </div>

      {/* 10. Fixed Mobile Bottom Navigation Bar (Mobile only, hidden on tablet md+) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-lg border-t border-outline-variant/30 px-2 py-1.5 flex items-center justify-around shadow-2xl"
      >
        <a href="/" className="flex flex-col items-center justify-center py-1 px-3 text-on-surface-variant hover:text-white text-[10px] font-semibold transition-colors">
          <span className="text-base leading-tight">🎟️</span>
          <span>Live</span>
        </a>
        <a href="#choose-number" className="flex flex-col items-center justify-center py-1 px-3 text-primary text-[10px] font-bold transition-colors">
          <span className="text-base leading-tight">🔢</span>
          <span>Pick</span>
        </a>
        <a href="/winners" className="flex flex-col items-center justify-center py-1 px-3 text-on-surface-variant hover:text-white text-[10px] font-semibold transition-colors">
          <span className="text-base leading-tight">🏆</span>
          <span>Winners</span>
        </a>
        <a href="/draws/verify" className="flex flex-col items-center justify-center py-1 px-3 text-on-surface-variant hover:text-white text-[10px] font-semibold transition-colors">
          <span className="text-base leading-tight">🛡️</span>
          <span>Verify</span>
        </a>
        <a href="/login" className="flex flex-col items-center justify-center py-1 px-3 text-on-surface-variant hover:text-white text-[10px] font-semibold transition-colors">
          <span className="text-base leading-tight">👤</span>
          <span>Account</span>
        </a>
      </nav>
    </div>
  );
}
