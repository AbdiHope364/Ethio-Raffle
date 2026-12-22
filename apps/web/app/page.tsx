
'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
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
  drawDate: string;
  status?: string;
};

export default function HomePage() {
  const [raffles, setRaffles] = useState<Raffle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    fetch('/api/raffles')
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to load raffles.');
        return response.json();
      })
      .then((data) => setRaffles(data.raffles || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900">
      <Header activeRoute="/" appName="EthioLuck" />

      <main className="w-full">
        {/* Hero */}
        <section className="w-full px-4 py-14 sm:px-6 lg:px-10 xl:px-14 2xl:px-20 lg:py-20">
          <div className="grid w-full items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                Your chance to win starts here
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl xl:text-7xl">
                Dream big.
                <span className="block text-emerald-600">
                  Win something amazing.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                Discover exciting prizes, choose your lucky ticket numbers,
                and follow your ticket progress with EthioLuck.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/raffles"
                  className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-6 py-3.5 font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  Explore Raffles
                </Link>

                <Link
                  href="/how-it-works"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  How It Works
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-6 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Easy ticket tracking
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Choose your numbers
                </div>
              </div>
            </div>

            <div className="w-full">
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
                <img
                  src="/images/hero-raffle.jpg"
                  alt="EthioLuck featured prize"
                  className="h-72 w-full object-cover sm:h-96 lg:h-[440px]"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none';
                  }}
                />

                <div className="p-6">
                  <p className="text-sm font-semibold text-emerald-600">
                    YOUR NEXT OPPORTUNITY
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-950">
                    Find your lucky ticket
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Browse available raffles and select the ticket numbers
                    you want.
                  </p>
                  <Link
                    href="/raffles"
                    className="mt-5 inline-flex font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    View available raffles →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Raffles */}
        <section className="w-full px-4 pb-16 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
          <div className="w-full">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
                  Explore and participate
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-950">
                  Featured Raffles
                </h2>
                <p className="mt-2 text-slate-600">
                  Discover prizes and choose your lucky ticket.
                </p>
              </div>

              <Link
                href="/raffles"
                className="font-semibold text-emerald-700 hover:text-emerald-800"
              >
                View all raffles →
              </Link>
            </div>

            {loading && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-96 animate-pulse rounded-2xl bg-slate-200"
                  />
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
                {error}
              </div>
            )}

            {!loading && !error && raffles.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <h3 className="text-xl font-semibold text-slate-900">
                  No raffles available yet
                </h3>
                <p className="mt-2 text-slate-600">
                  Please check back soon for exciting prizes.
                </p>
              </div>
            )}

            {!loading && !error && raffles.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {raffles.slice(0, 8).map((raffle) => {
                  const progress =
                    raffle.totalTickets > 0
                      ? Math.min(
                          100,
                          (raffle.soldTickets / raffle.totalTickets) * 100
                        )
                      : 0;

                  const unavailable =
                    raffle.status === 'DRAWN' ||
                    raffle.soldTickets >= raffle.totalTickets;

                  return (
                    <article
                      key={raffle.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div className="relative h-52 bg-slate-100">
                        <img
                          src={raffle.prizeImage}
                          alt={raffle.prizeName}
                          className="h-full w-full object-cover"
                        />

                        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
                          {raffle.category}
                        </span>

                        <span className="absolute right-3 top-3 rounded-full bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white shadow-sm">
                          {formatETB(raffle.ticketPrice)}
                        </span>
                      </div>

                      <div className="p-5">
                        <h3 className="line-clamp-1 text-xl font-bold text-slate-950">
                          {raffle.title}
                        </h3>

                        <p className="mt-1 text-sm text-slate-600">
                          Prize: {raffle.prizeName}
                        </p>

                        <div className="mt-5">
                          <div className="mb-2 flex items-center justify-between text-sm">
                            <span className="text-slate-500">
                              Tickets sold
                            </span>
                            <span className="font-semibold text-slate-800">
                              {raffle.soldTickets.toLocaleString()} /{' '}
                              {raffle.totalTickets.toLocaleString()}
                            </span>
                          </div>

                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>

                          <p className="mt-2 text-right text-xs text-slate-500">
                            {Math.round(progress)}% sold
                          </p>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                          <Link
                            href={`/raffles/${raffle.id}`}
                            className="flex items-center justify-center rounded-xl border border-slate-300 px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            Details
                          </Link>

                          <Link
                            href={`/raffles/${raffle.id}`}
                            aria-disabled={unavailable}
                            className={`flex items-center justify-center rounded-xl px-3 py-3 text-sm font-semibold text-white transition ${
                              unavailable
                                ? 'pointer-events-none bg-slate-400'
                                : 'bg-emerald-600 hover:bg-emerald-700'
                            }`}
                          >
                            {unavailable ? 'Unavailable' : 'Buy Tickets'}
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        

<section className="w-full bg-slate-50 px-4 py-16 sm:px-6 lg:px-10">
  <div className="mx-auto w-full max-w-6xl">
    <div className="mb-10 text-center">
      <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-600">
        Simple and easy
      </p>

      <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
        How It Works
      </h2>

      <p className="mx-auto mt-3 max-w-2xl text-slate-600">
        Get your raffle ticket in three simple steps.
      </p>
    </div>

    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {/* Step 1 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-center text-xl font-bold leading-none text-emerald-700">
          1
        </div>

        <h3 className="mb-3 text-xl font-bold text-slate-900">
          Choose a raffle
        </h3>

        <p className="leading-7 text-slate-600">
          Explore available prizes and select the raffle you like.
        </p>
      </div>

      {/* Step 2 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-center text-xl font-bold leading-none text-emerald-700">
          2
        </div>

        <h3 className="mb-3 text-xl font-bold text-slate-900">
          Select ticket numbers
        </h3>

        <p className="leading-7 text-slate-600">
          Choose available ticket numbers and continue to checkout.
        </p>
      </div>

      {/* Step 3 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-center text-xl font-bold leading-none text-emerald-700">
          3
        </div>

        <h3 className="mb-3 text-xl font-bold text-slate-900">
          Track your ticket
        </h3>

        <p className="leading-7 text-slate-600">
          Keep your tracking ID and check your ticket information.
        </p>
      </div>
    </div>
  </div>
</section>



        {/* Track Ticket */}
        <section className="w-full px-4 py-14 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
          <div className="w-full rounded-3xl bg-emerald-700 px-6 py-10 text-white sm:px-10">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold">
                Already have a ticket?
              </h2>
              <p className="mt-3 text-emerald-50">
                Enter your tracking ID to check your ticket progress.
              </p>

              <form
                className="mt-6 flex flex-col gap-3 sm:flex-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  const value = trackingId.trim();
                  if (value) {
                    window.location.href = `/track?trackingId=${encodeURIComponent(value)}`;
                  }
                }}
              >
                <input
                  value={trackingId}
                  onChange={(event) => setTrackingId(event.target.value)}
                  placeholder="Enter your tracking ID"
                  className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white px-4 py-3 text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-300"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-white px-6 py-3 font-semibold text-emerald-800 transition hover:bg-emerald-50"
                >
                  Track Ticket
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
