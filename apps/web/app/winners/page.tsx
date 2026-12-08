'use client';

import React, { useState } from 'react';
import { Header, Button } from '@ethioluck/ui';
import { formatETB } from '@ethioluck/utils';

interface WinnerRecord {
  id: string;
  raffleTitle: string;
  prize: string;
  prizeValue: number;
  winnerName: string;
  maskedPhone: string;
  location: string;
  winningTicket: string;
  drawDate: string;
  drawHash: string;
  category: 'Vehicles' | 'Cash Pools' | 'Electronics' | 'Smartphones';
  status: 'Delivered' | 'Claimed' | 'Verification Completed';
}

const WINNERS_DATA: WinnerRecord[] = [
  {
    id: 'WIN-2026-089',
    raffleTitle: 'Toyota Land Cruiser 300 GR Sport',
    prize: 'Brand New 2024 Toyota Land Cruiser 300 GR Sport',
    prizeValue: 18500000,
    winnerName: 'Abebe Kebede',
    maskedPhone: '+251 91 1*** 428',
    location: 'Bole, Addis Ababa',
    winningTicket: '#0042',
    drawDate: 'December 31, 2026',
    drawHash: 'c9f8021c252ef7a29a0088921bf1283c7402a71d798a004efbe885408e019f2a',
    category: 'Vehicles',
    status: 'Delivered',
  },
  {
    id: 'WIN-2026-088',
    raffleTitle: 'Suzuki Dzire 2024 GLX Sedan',
    prize: 'Automatic Transmission Sedan • Zero Mileage',
    prizeValue: 3200000,
    winnerName: 'Tigist Hailemariam',
    maskedPhone: '+251 92 4*** 294',
    location: 'Hawassa, Sidama',
    winningTicket: '#0086',
    drawDate: 'September 27, 2026',
    drawHash: '4a6b29d914e30018f972b9a7ec1d8032ba8e268f7004fce511d7fbeea4182903',
    category: 'Vehicles',
    status: 'Delivered',
  },
  {
    id: 'WIN-2026-087',
    raffleTitle: 'iPhone 16 Pro Max 1TB (Titanium)',
    prize: 'Apple iPhone 16 Pro Max 1TB Desert Titanium',
    prizeValue: 245000,
    winnerName: 'Dawit Mengistu',
    maskedPhone: '+251 94 0*** 819',
    location: 'Adama, Oromia',
    winningTicket: '#0145',
    drawDate: 'August 15, 2026',
    drawHash: '8b7f20e8832a89001bca00192418eefc32900fae12089cf129984eef010248a1',
    category: 'Smartphones',
    status: 'Delivered',
  },
  {
    id: 'WIN-2026-086',
    raffleTitle: 'Apple MacBook Pro M3 Max 16-inch',
    prize: 'MacBook Pro 16" M3 Max 36GB / 1TB Space Black',
    prizeValue: 380000,
    winnerName: 'Henok Girma',
    maskedPhone: '+251 93 1*** 104',
    location: 'Bahir Dar, Amhara',
    winningTicket: '#0019',
    drawDate: 'July 10, 2026',
    drawHash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    category: 'Electronics',
    status: 'Claimed',
  },
  {
    id: 'WIN-2026-085',
    raffleTitle: '500,000 ETB Instant Bank Cash Prize',
    prize: '500,000 ETB Direct Bank Account Wire Payout',
    prizeValue: 500000,
    winnerName: 'Sara Tesfaye',
    maskedPhone: '+251 91 5*** 045',
    location: 'Dire Dawa',
    winningTicket: '#0320',
    drawDate: 'June 22, 2026',
    drawHash: '3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    category: 'Cash Pools',
    status: 'Delivered',
  },
  {
    id: 'WIN-2026-084',
    raffleTitle: 'Toyota Corolla Cross Hybrid 2024',
    prize: '2024 Toyota Corolla Cross 1.8L Hybrid SUV',
    prizeValue: 5800000,
    winnerName: 'Yonas Wolde',
    maskedPhone: '+251 91 1*** 312',
    location: 'Kazanchis, Addis Ababa',
    winningTicket: '#0912',
    drawDate: 'May 5, 2026',
    drawHash: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
    category: 'Vehicles',
    status: 'Delivered',
  },
];

export default function WinnersPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCertificate, setActiveCertificate] = useState<WinnerRecord | null>(null);

  const categories = ['ALL', 'Vehicles', 'Cash Pools', 'Smartphones', 'Electronics'];

  const filteredWinners = WINNERS_DATA.filter((winner) => {
    const matchesCat = selectedCategory === 'ALL' || winner.category === selectedCategory;
    const matchesSearch =
      winner.raffleTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      winner.winnerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      winner.winningTicket.includes(searchQuery) ||
      winner.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* Highland Vault Common Header */}
      <Header activeRoute="/winners" appName="EthioLuck" />

      {/* Main Content */}
      <main className="flex-1 w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-8 sm:py-12 space-y-10">
        
        {/* Hero Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
            Public Prize Handover Directory
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight">
            Certified Winners Gallery
          </h1>

          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            Real people, certified draws, and verified payouts across Ethiopia. Every single prize claimed is publicly documented with its official cryptographic certificate and tax compliance receipt.
          </p>
        </div>

        {/* Aggregate Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-surface-container border border-outline-variant/30 p-4 sm:p-5 rounded-2xl shadow-elevation-1 text-center">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">Prizes Awarded</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-primary tabular-nums">{formatETB(28675000)}</span>
          </div>
          <div className="bg-surface-container border border-outline-variant/30 p-4 sm:p-5 rounded-2xl shadow-elevation-1 text-center">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">Total Winners</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-on-surface tabular-nums">2,840</span>
          </div>
          <div className="bg-surface-container border border-outline-variant/30 p-4 sm:p-5 rounded-2xl shadow-elevation-1 text-center">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">Vehicles Delivered</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-tertiary tabular-nums">18 Cars</span>
          </div>
          <div className="bg-surface-container border border-outline-variant/30 p-4 sm:p-5 rounded-2xl shadow-elevation-1 text-center">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">Tax Remitted to MoR</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-secondary tabular-nums">{formatETB(4301250)}</span>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface-container p-4 rounded-2xl border border-outline-variant/30 shadow-elevation-1">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-primary text-surface font-extrabold shadow-glow-emerald'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {cat === 'ALL' ? 'All Prizes' : cat}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search winner or ticket #..."
              className="w-full pl-9 pr-4 py-2 bg-surface-container-low border border-outline-variant/30 rounded-xl text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
            />
            <svg
              className="w-4 h-4 text-on-surface-variant absolute left-3 top-2.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Winners Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWinners.map((winner) => (
            <div
              key={winner.id}
              className="bg-surface-container border border-outline-variant/30 rounded-2xl p-5 sm:p-6 flex flex-col justify-between hover:border-primary/40 hover:shadow-elevation-2 transition-all group"
            >
              <div className="space-y-4">
                {/* Card Top: Category and Ticket Badge */}
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-surface-container-low text-on-surface-variant border border-outline-variant/20">
                    {winner.category}
                  </span>
                  <div className="flex items-center gap-1.5 font-mono text-xs font-black text-tertiary bg-tertiary/10 px-2.5 py-0.5 rounded-lg border border-tertiary/20 tabular-nums">
                    <span>Ticket</span>
                    <span>{winner.winningTicket}</span>
                  </div>
                </div>

                {/* Raffle & Prize Title */}
                <div>
                  <h3 className="font-extrabold text-base text-on-surface group-hover:text-primary transition-colors">
                    {winner.raffleTitle}
                  </h3>
                  <div className="text-xs text-on-surface-variant mt-1 line-clamp-1">
                    {winner.prize}
                  </div>
                  <div className="text-base font-extrabold text-primary mt-1 font-mono tabular-nums">
                    {formatETB(winner.prizeValue)}
                  </div>
                </div>

                {/* Winner Details Box */}
                <div className="p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/20 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Winner:</span>
                    <strong className="text-on-surface font-bold">{winner.winnerName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Contact:</span>
                    <span className="font-mono text-on-surface-variant tabular-nums">{winner.maskedPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">City / Region:</span>
                    <span className="text-on-surface">{winner.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Draw Date:</span>
                    <span className="text-on-surface-variant">{winner.drawDate}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer: Action button */}
              <div className="pt-4 border-t border-outline-variant/20 mt-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-primary">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span>{winner.status}</span>
                </div>

                <Button
                  variant="secondary"
                  onClick={() => setActiveCertificate(winner)}
                  className="px-3 py-1.5 text-xs font-bold flex items-center gap-1.5"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Certificate</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Official Certificate Modal */}
      {activeCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-container-lowest/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container border border-outline-variant/30 rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-elevation-3 relative space-y-6">
            
            {/* Modal Close Button */}
            <button
              type="button"
              onClick={() => setActiveCertificate(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-surface-container-high hover:bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-on-surface"
            >
              ✕
            </button>

            {/* Certificate Border Container */}
            <div className="border-2 border-primary/40 rounded-xl p-6 bg-surface-container-low space-y-5 text-center relative">
              
              {/* Header Badge */}
              <div className="space-y-1">
                <span className="text-xs font-extrabold uppercase tracking-wider text-primary">EthioLuck Verification</span>
                <span className="text-[10px] uppercase tracking-widest font-bold text-tertiary block pt-1">
                  National Lottery Proclamation 505/2006 Compliant
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight">
                  Official Certificate of Award
                </h3>
              </div>

              <p className="text-xs text-on-surface-variant">
                This certifies that the ticket below was selected as the verified winner through EthioLuck&apos;s cryptographic HMAC draw protocol.
              </p>

              {/* Award Details */}
              <div className="bg-surface-container border border-outline-variant/30 rounded-xl p-4 text-xs space-y-2 text-left">
                <div className="flex justify-between border-b border-outline-variant/20 pb-1.5">
                  <span className="text-on-surface-variant font-semibold">Prize Award:</span>
                  <strong className="text-on-surface">{activeCertificate.prize}</strong>
                </div>
                <div className="flex justify-between border-b border-outline-variant/20 pb-1.5">
                  <span className="text-on-surface-variant font-semibold">Winning Ticket:</span>
                  <strong className="text-tertiary font-mono text-sm tabular-nums">{activeCertificate.winningTicket}</strong>
                </div>
                <div className="flex justify-between border-b border-outline-variant/20 pb-1.5">
                  <span className="text-on-surface-variant font-semibold">Winner:</span>
                  <strong className="text-on-surface">{activeCertificate.winnerName} ({activeCertificate.location})</strong>
                </div>
                <div className="flex justify-between border-b border-outline-variant/20 pb-1.5">
                  <span className="text-on-surface-variant font-semibold">Phone:</span>
                  <span className="font-mono text-on-surface tabular-nums">{activeCertificate.maskedPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant font-semibold">Certified Draw Date:</span>
                  <span className="text-on-surface">{activeCertificate.drawDate}</span>
                </div>
              </div>

              {/* Tax & Hash Stamp */}
              <div className="space-y-1 text-left text-[10px] font-mono bg-surface-container-high p-3 rounded-xl border border-outline-variant/30 break-all text-on-surface-variant">
                <div>Audit Hash: <span className="text-primary">{activeCertificate.drawHash}</span></div>
                <div className="text-on-surface pt-0.5 font-bold">MoR 15% Statutory Withholding Tax: Cleared & Remitted</div>
              </div>

              {/* Stamp Seal */}
              <div className="flex items-center justify-center gap-2 text-primary text-xs font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                <span>OFFICIAL VERIFIED CLAIM • CERTIFICATE #{activeCertificate.id}</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setActiveCertificate(null)}
                className="px-4 py-2.5 text-xs font-bold"
              >
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => window.print()}
                className="px-5 py-2.5 text-xs font-extrabold shadow-glow-emerald flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Print Certificate</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-outline-variant/20 bg-surface-container-low py-8 text-xs text-on-surface-variant">
        <div className="w-full px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="font-extrabold text-sm text-on-surface">EthioLuck Winners Directory</div>
          <div>© 2026 EthioLuck. All winner payouts audited under Ethiopian National Lottery Proclamation 505/2006.</div>
        </div>
      </footer>
    </div>
  );
}
