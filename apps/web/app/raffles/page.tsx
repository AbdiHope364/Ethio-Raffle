
'use client';

import Link from 'next/link';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Header } from '@raffle/ui';
import { formatETB } from '@raffle/utils';

type Raffle = {
  id: string;
  title: string;
  description: string;
  category: string;
  prizeName: string;
  prizeImage: string;
  ticketPrice: number;
  totalTickets: number;
  soldTickets: number;
  status: string;
  drawDate: string;
};

export default function RafflesPage() {
  const [raffles, setRaffles] = useState<Raffle[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categoryRef = useRef<HTMLDivElement>(null);

  // Load raffles using the selected search and category.
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();

    if (category !== 'ALL') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());

    setLoading(true);
    setError('');

    fetch(`/api/raffles${params.size ? `?${params}` : ''}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Unable to load raffles.');
        }

        return response.json();
      })
      .then((data) => {
        setRaffles(data.raffles || []);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [category, search]);

  // Get available categories from the loaded raffles.
  const categories = useMemo(
    () => [
      'ALL',
      ...Array.from(
        new Set(raffles.map((raffle) => raffle.category).filter(Boolean)),
      ),
    ],
    [raffles],
  );

  // Close the category dropdown when clicking outside it.
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        categoryRef.current &&
        !categoryRef.current.contains(event.target as Node)
      ) {
        setCategoryOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900">
      <Header activeRoute="/raffles" appName="EthioLuck" />

      <main className="mx-auto w-full px-3 py-8 sm:px-5 sm:py-10 md:px-8 lg:px-10 xl:px-14 2xl:px-20">

        {/* Centered Page Heading */}
        <div className="relative flex min-w-0 flex-col items-center gap-3 text-center sm:gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 sm:text-sm">
              Raffle marketplace
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
              Explore raffles
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Find your favorite prizes and choose your tickets.
            </p>
          </div>

          <p className="text-sm font-medium text-slate-500 sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2">
            {raffles.length} raffles available
          </p>
        </div>

        {/* Search and Category Filters */}
        <div className="mt-7 w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
          <div className="grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(220px,280px)]">

            {/* Search Box */}
            <div className="relative flex h-14 w-full min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition-all focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10">
              <span
                aria-hidden="true"
                className="shrink-0 text-lg text-emerald-600"
              >
                🔍
              </span>

              <label
                htmlFor="raffle-search"
                className="sr-only"
              >
                Search raffles
              </label>

              <input
                id="raffle-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search raffles or prizes..."
                aria-label="Search raffles or prizes"
                className="h-full w-full min-w-0 bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
              />
            </div>

            {/* Category Box */}
            <div ref={categoryRef} className="relative w-full min-w-0">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={categoryOpen}
                onClick={() => setCategoryOpen((previous) => !previous)}
                className={`flex h-14 w-full min-w-0 items-center justify-between gap-3 rounded-xl border px-4 text-left transition-all outline-none ${
                  categoryOpen
                    ? 'border-emerald-500 bg-white ring-4 ring-emerald-500/10'
                    : 'border-slate-200 bg-slate-50 hover:border-emerald-400'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-lg text-emerald-600"
                  >
                    ☷
                  </span>

                  <span className="whitespace-nowrap text-sm font-semibold text-slate-700">
                    {category === 'ALL'
                      ? 'Filter by category'
                      : category}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className={`shrink-0 text-sm text-emerald-600 transition-transform ${
                    categoryOpen ? 'rotate-180' : ''
                  }`}
                >
                  ▼
                </span>
              </button>

              {/* Custom Category Dropdown */}
              {categoryOpen && (
                <div
                  role="listbox"
                  aria-label="Choose a raffle category"
                  className="absolute left-0 right-0 top-full z-50 mt-2 max-h-56 w-full overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                >
                  {categories.map((item) => {
                    const selected = category === item;
                    const label = item === 'ALL' ? 'All categories' : item;

                    return (
                      <button
                        key={item}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setCategory(item);
                          setCategoryOpen(false);
                        }}
                        className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                          selected
                            ? 'bg-emerald-50 font-bold text-emerald-700'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="min-w-0 break-words">
                          {label}
                        </span>

                        {selected && (
                          <span className="shrink-0 text-emerald-600">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-7 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-[390px] animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-7 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : raffles.length === 0 ? (
          /* Empty State */
          <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-8 text-center sm:p-12">
            <h2 className="text-lg font-bold text-slate-800">
              No raffles found
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Try another search or select a different category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('ALL');
              }}
              className="mt-5 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              Clear filters
            </button>
          </div>
        ) : (
          /* Raffle Cards */
          <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-7 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {raffles.map((raffle) => {
              const sold = Math.max(0, raffle.soldTickets || 0);
              const total = Math.max(0, raffle.totalTickets || 0);

              const progress =
                total > 0
                  ? Math.min(100, Math.round((sold / total) * 100))
                  : 0;

              const isDrawn =
                raffle.status?.toUpperCase() === 'DRAWN';

              const isSoldOut = total > 0 && sold >= total;

              return (
                <article
                  key={raffle.id}
                  className="group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Prize Image */}
                  <div className="relative h-48 overflow-hidden bg-slate-100 sm:h-56">
                    {raffle.prizeImage ? (
                      <img
                        src={raffle.prizeImage}
                        alt={raffle.prizeName}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-slate-400">
                        No prize image
                      </div>
                    )}

                    {/* Category Badge */}
                    <span className="absolute left-3 top-3 max-w-[65%] truncate rounded-lg bg-slate-950/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
                      {raffle.category}
                    </span>

                    {/* Ticket Price Badge */}
                    <span className="absolute right-3 top-3 max-w-[45%] truncate rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 shadow-sm">
                      {formatETB(raffle.ticketPrice)}
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="min-w-0 p-4 sm:p-5">
                    <h2 className="line-clamp-2 min-h-12 break-words text-lg font-extrabold leading-6 text-slate-950">
                      {raffle.title}
                    </h2>

                    <p className="mt-1 truncate text-sm text-slate-500">
                      {raffle.prizeName}
                    </p>

                    {/* Ticket Progress */}
                    <div className="mt-5 flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="truncate text-slate-700">
                        {sold.toLocaleString()} sold
                      </span>

                      <span className="shrink-0 text-slate-500">
                        {total.toLocaleString()} tickets
                      </span>
                    </div>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <p className="mt-2 text-right text-xs font-medium text-slate-400">
                      {progress}% sold
                    </p>

                    {/* Card Actions */}
                    <div className="mt-5 grid grid-cols-2 gap-2 sm:gap-3">
                      <Link
                        href={`/raffles/${raffle.id}`}
                        className="flex min-w-0 items-center justify-center rounded-xl border border-slate-300 px-2 py-3 text-center text-xs font-bold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700 sm:px-3 sm:text-sm"
                      >
                        Details
                      </Link>

                      {isDrawn || isSoldOut ? (
                        <span className="flex min-w-0 items-center justify-center rounded-xl bg-slate-100 px-2 py-3 text-center text-xs font-bold text-slate-500 sm:text-sm">
                          {isDrawn ? 'Completed' : 'Sold out'}
                        </span>
                      ) : (
                        <Link
                          href={`/raffles/${raffle.id}`}
                          className="flex min-w-0 items-center justify-center rounded-xl bg-emerald-600 px-2 py-3 text-center text-xs font-bold text-white transition hover:bg-emerald-700 sm:px-3 sm:text-sm"
                        >
                          Buy Tickets
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
