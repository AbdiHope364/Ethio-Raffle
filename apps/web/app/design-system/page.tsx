'use client';

import React, { useState } from 'react';
import {
  Header,
  Button,
  TicketCell,
  RaffleProgressBar,
  RaffleCard,
  PhoneInput,
  QuickPurchaseDrawer,
  TicketStatus,
} from '@ethioluck/ui';
import { formatETB } from '@ethioluck/utils';

export default function DesignSystemShowcasePage() {
  // Ticket Cell interactive test state
  const [ticketStates, setTicketStates] = useState<Record<string, TicketStatus>>({
    '0041': 'available',
    '0042': 'selected',
    '0043': 'available',
    '0055': 'reserved',
    '0072': 'sold',
  });

  // Progress Bar interactive slider
  const [progressVal, setProgressVal] = useState<number>(76);

  // Phone input state
  const [phoneVal, setPhoneVal] = useState<string>('911234567');

  // Quick Purchase Drawer state
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerQty, setDrawerQty] = useState<number>(3);

  const toggleTicket = (num: string) => {
    setTicketStates((prev) => {
      const current = prev[num];
      if (current === 'sold' || current === 'reserved') return prev;
      return {
        ...prev,
        [num]: current === 'selected' ? 'available' : 'selected',
      };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface pb-16">
      {/* Header */}
      <Header
        appName="EthioLuck"
        subtitle="Highland Vault Design System Showcase"
        activeRoute="/design-system"
      />

      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-8 space-y-12">
        
        {/* Design System Overview Hero */}
        <section className="space-y-3 border-b border-outline-variant/30 pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
            <span>⚡</span>
            <span>Design System v2.0 • Highland Vault</span>
          </div>

          <h1 className="text-display-lg-mobile sm:text-display-lg font-black tracking-tight text-white leading-tight">
            Highland Vault
          </h1>

          <p className="text-on-surface-variant text-sm sm:text-base max-w-3xl leading-relaxed">
            Institutional-grade design language for Ethiopia&apos;s premier digital raffle marketplace. Combines <strong>Dark-Mode Modern Precision</strong> with <strong>Subtle Luminescence</strong>, high-contrast OLED surfaces, geometric Plus Jakarta Sans typography, and tactile ticket interaction matrices.
          </p>
        </section>

        {/* 1. COLOR TOKENS & SWATCHES */}
        <section className="space-y-5">
          <div>
            <h2 className="text-headline-md font-bold text-white">1. Color Palette Tokens</h2>
            <p className="text-xs text-on-surface-variant">Calibrated for deep dark-mode OLED clarity and unambiguous state recognition</p>
          </div>

          {/* Surfaces */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Surface Layering Architecture</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { name: 'Canvas Base', hex: '#0c1324', class: 'bg-surface border-white/10' },
                { name: 'Container Lowest', hex: '#070d1f', class: 'bg-surface-container-lowest border-white/5' },
                { name: 'Container Low', hex: '#151b2d', class: 'bg-surface-container-low border-white/10' },
                { name: 'Container', hex: '#191f31', class: 'bg-surface-container border-white/10' },
                { name: 'Container High', hex: '#23293c', class: 'bg-surface-container-high border-white/15' },
                { name: 'Container Highest', hex: '#2e3447', class: 'bg-surface-container-highest border-white/20' },
              ].map((c) => (
                <div key={c.name} className={`p-4 rounded-xl border flex flex-col justify-between h-24 ${c.class}`}>
                  <span className="text-[11px] font-bold text-white truncate">{c.name}</span>
                  <span className="text-[10px] font-mono text-on-surface-variant">{c.hex}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Brand Emeralds & Prize Golds */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Brand Accents & Luminescence</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {[
                { name: 'Primary (M3)', hex: '#68dba9', bg: 'bg-primary text-slate-950 font-bold' },
                { name: 'Brand Emerald 600', hex: '#059669', bg: 'bg-[#059669] text-white font-bold' },
                { name: 'Deep Emerald 900', hex: '#064e3b', bg: 'bg-[#064e3b] text-white' },
                { name: 'Prize Gold (Tertiary)', hex: '#ffb95f', bg: 'bg-tertiary text-slate-950 font-bold' },
                { name: 'Amber 500 (VIP)', hex: '#f59e0b', bg: 'bg-prize-500 text-slate-950 font-bold' },
                { name: 'Amber 600', hex: '#d97706', bg: 'bg-prize-600 text-white font-bold' },
              ].map((c) => (
                <div key={c.name} className={`p-4 rounded-xl border border-white/10 flex flex-col justify-between h-24 ${c.bg}`}>
                  <span className="text-[11px] font-bold truncate">{c.name}</span>
                  <span className="text-[10px] font-mono opacity-80">{c.hex}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. TYPOGRAPHY SCALES & TABULAR NUMERICS */}
        <section className="space-y-5">
          <div>
            <h2 className="text-headline-md font-bold text-white">2. Typography & Tabular Figures</h2>
            <p className="text-xs text-on-surface-variant">Plus Jakarta Sans across all hierarchies with tabular lining figures for numbers</p>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/30 rounded-2xl p-6 space-y-6">
            <div className="border-b border-outline-variant/20 pb-4">
              <span className="text-[10px] font-mono text-primary font-bold uppercase">display-lg (3.5rem / 56px - 800)</span>
              <div className="text-display-lg-mobile sm:text-display-lg font-black text-white leading-none mt-1">
                2,500,000 ETB
              </div>
            </div>

            <div className="border-b border-outline-variant/20 pb-4">
              <span className="text-[10px] font-mono text-primary font-bold uppercase">headline-xl (2.25rem / 36px - 700)</span>
              <div className="text-headline-xl font-bold text-white mt-1">
                Toyota Land Cruiser 300
              </div>
            </div>

            <div className="border-b border-outline-variant/20 pb-4">
              <span className="text-[10px] font-mono text-primary font-bold uppercase">headline-md (1.5rem / 24px - 700)</span>
              <div className="text-headline-md font-bold text-white mt-1">
                Provably Fair Draw Architecture
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono text-primary font-bold uppercase">body-md (1rem / 16px - 400)</span>
              <p className="text-body-md text-on-surface-variant mt-1 leading-relaxed max-w-2xl">
                Every raffle utilizes cryptographic commit-reveal hashing. Ticket pools are sealed under supervision of the Ethiopian National Lottery Administration (NLA Proclamation 505/2006).
              </p>
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE TICKET SELECTOR */}
        <section className="space-y-5">
          <div>
            <h2 className="text-headline-md font-bold text-white">3. Interactive Ticket Selector</h2>
            <p className="text-xs text-on-surface-variant">48px &times; 48px tactile touch targets with four distinct visual states</p>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/30 rounded-2xl p-6 space-y-4">
            <div className="text-xs text-on-surface-variant">
              Click on available tickets below to test the spring selection animation:
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {Object.entries(ticketStates).map(([num, status]) => (
                <div key={num} className="text-center space-y-1">
                  <TicketCell
                    number={num}
                    status={status}
                    onClick={toggleTicket}
                  />
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">
                    {status}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 text-[11px] text-on-surface-variant border-t border-outline-variant/20">
              States: <strong>Available</strong> (Slate 800) • <strong>Selected</strong> (Emerald 600 + Glow) • <strong>Reserved</strong> (Amber 500 dashed + Lock) • <strong>Sold</strong> (45° Diagonal Strikethrough)
            </div>
          </div>
        </section>

        {/* 4. BUTTONS & CTAs */}
        <section className="space-y-5">
          <div>
            <h2 className="text-headline-md font-bold text-white">4. Buttons & CTAs</h2>
            <p className="text-xs text-on-surface-variant">Luminescent glows and purpose-calibrated action hierarchies</p>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/30 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">
                Primary Action (Emerald Glow)
              </Button>

              <Button variant="secondary">
                Secondary (Slate Outline)
              </Button>

              <Button variant="vip">
                Prize VIP CTA (Amber Gradient)
              </Button>

              <Button variant="ethiopian">
                Ethiopian Tricolor Accent
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button variant="primary" size="sm">Small (sm)</Button>
              <Button variant="primary" size="md">Medium (md)</Button>
              <Button variant="primary" size="lg">Large (lg)</Button>
            </div>
          </div>
        </section>

        {/* 5. RAFFLE PROGRESS TRACKER */}
        <section className="space-y-5">
          <div>
            <h2 className="text-headline-md font-bold text-white">5. Raffle Progress Tracker</h2>
            <p className="text-xs text-on-surface-variant">6px rounded track with automatic amber transition when capacity &gt; 85%</p>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/30 rounded-2xl p-6 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-bold">Interactive Capacity Slider:</span>
                <span className="font-mono font-bold text-primary">{progressVal}% Sold</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={progressVal}
                onChange={(e) => setProgressVal(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
            </div>

            <div className="pt-2">
              <RaffleProgressBar
                sold={Math.round((progressVal / 100) * 5000)}
                total={5000}
              />
            </div>

            <p className="text-[11px] text-on-surface-variant">
              Notice: Drag the slider above 85% to see the progress bar shift automatically from Emerald to Amber 500, signalling imminent draw closure.
            </p>
          </div>
        </section>

        {/* 6. RAFFLE ITEM CARD */}
        <section className="space-y-5">
          <div>
            <h2 className="text-headline-md font-bold text-white">6. Raffle Item Card</h2>
            <p className="text-xs text-on-surface-variant">16:9 media window, floating status badges, countdown timer pill, and 24px rounded corners</p>
          </div>

          <div className="max-w-md">
            <RaffleCard
              id="lc300"
              title="Toyota Land Cruiser 300"
              subtitle="GR Sport Edition — Land Cruiser 2024"
              price={500}
              sold={3840}
              total={5000}
              image="/raffle_car_mockup.jpg"
              badgeCategory="AUTOMOTIVE"
              badgeStatus="Active Raffle"
              countdownText="Closes in 4d 18h"
              isVip={true}
              onSelect={(id) => alert(`Selected Raffle: ${id}`)}
              onViewDetails={(id) => alert(`Viewing details for: ${id}`)}
            />
          </div>
        </section>

        {/* 7. PHONE INPUT FIELD */}
        <section className="space-y-5">
          <div>
            <h2 className="text-headline-md font-bold text-white">7. Ethiopian Phone Input</h2>
            <p className="text-xs text-on-surface-variant">48px height with hardcoded +251 flag selector prefix container</p>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/30 rounded-2xl p-6 max-w-md space-y-3">
            <PhoneInput
              label="Customer Phone Number"
              required
              value={phoneVal}
              onChange={setPhoneVal}
              placeholder="911 234 567"
            />
            <div className="text-[11px] text-on-surface-variant font-mono">
              Value formatted: +251 {phoneVal}
            </div>
          </div>
        </section>

        {/* 8. QUICK PURCHASE DRAWER (MOBILE) */}
        <section className="space-y-5">
          <div>
            <h2 className="text-headline-md font-bold text-white">8. Quick Purchase Drawer (Mobile)</h2>
            <p className="text-xs text-on-surface-variant">Fixed bottom sheet over high-blur Slate 950 overlay with increment chips</p>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/30 rounded-2xl p-6 space-y-3">
            <Button
              variant="vip"
              onClick={() => setDrawerOpen(true)}
            >
              Open Mobile Quick Purchase Drawer
            </Button>

            <QuickPurchaseDrawer
              isOpen={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              raffleTitle="Toyota Land Cruiser 300"
              unitPrice={500}
              availableTickets={1160}
              quantity={drawerQty}
              onQuantityChange={setDrawerQty}
              onCheckout={() => {
                alert(`Proceeding to checkout with ${drawerQty} tickets (${formatETB(drawerQty * 500)})`);
                setDrawerOpen(false);
              }}
            />
          </div>
        </section>

      </main>
    </div>
  );
}
