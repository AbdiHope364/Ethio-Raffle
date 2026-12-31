'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@raffle/ui';
import {
  Store,
  ShieldCheck,
  Clock,
  LogOut,
  Building2,
  MapPin,
  FileText,
  User,
  RefreshCw,
} from 'lucide-react';

type SellerProfile = {
  id: string;
  businessName?: string;
  prizeCategory?: string;
  companyName?: string;
  businessAddress?: string;
  city?: string;
  subcity?: string;
  tinNumber?: string;
  status?: string;
  region?: string;
  phone?: string;
  createdAt?: string;
  user?: {
    fullName?: string;
    email?: string;
    phone?: string;
    role?: string;
  };
};

export default function SellerDashboardPage() {
  const router = useRouter();
  const [seller, setSeller] = useState<SellerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/seller/me', {
        method: 'GET',
        cache: 'no-store',
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        router.replace('/seller');
        return;
      }

      if (!response.ok || !data.success || !data.seller) {
        throw new Error(data.error || 'Unable to load your seller profile.');
      }

      setSeller(data.seller);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load seller profile.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProfile();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/seller/logout', { method: 'POST' });
    } finally {
      router.replace('/seller');
      router.refresh();
    }
  };

  const status = seller?.status || 'UNKNOWN';
  const approved = status === 'APPROVED';
  const pending = status === 'PENDING';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Header activeRoute="/seller/dashboard" appName="EthioLuck" />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              SELLER PORTAL
            </p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Seller Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Manage your business account and verification information.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 sm:self-auto"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <RefreshCw className="mx-auto h-7 w-7 animate-spin text-emerald-600" />
            <p className="mt-3 text-sm text-slate-500">Loading your seller profile...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-6 dark:border-red-900 dark:bg-slate-900">
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void loadProfile()}
              className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Try Again
            </button>
          </div>
        ) : seller ? (
          <>
            <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Store className="h-7 w-7" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">
                      {seller.businessName || 'Seller Account'}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {seller.user?.fullName || 'Business representative'}
                    </p>
                  </div>
                </div>

                <div
                  className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${
                    approved
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : pending
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {approved ? (
                    <ShieldCheck className="h-4 w-4" />
                  ) : (
                    <Clock className="h-4 w-4" />
                  )}
                  {status.replaceAll('_', ' ')}
                </div>
              </div>

              {pending && (
                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                  <strong>Application under review.</strong>
                  <p className="mt-1">
                    Your seller application is awaiting administrator approval.
                    Seller portal features will become available after approval.
                  </p>
                </div>
              )}

              {approved && (
                <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
                  Your seller account is approved. You can access seller services
                  as they become available.
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <h2 className="text-lg font-bold">Business Profile</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Information associated with your seller application.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <ProfileItem
                  icon={<Building2 className="h-4 w-4" />}
                  label="Business Name"
                  value={seller.businessName}
                />
                <ProfileItem
                  icon={<FileText className="h-4 w-4" />}
                  label="Prize Category"
                  value={seller.prizeCategory}
                />
                <ProfileItem
                  icon={<Building2 className="h-4 w-4" />}
                  label="Registered Company Name"
                  value={seller.companyName}
                />
                <ProfileItem
                  icon={<MapPin className="h-4 w-4" />}
                  label="Business Address"
                  value={seller.businessAddress}
                />
                <ProfileItem
                  icon={<MapPin className="h-4 w-4" />}
                  label="City"
                  value={seller.city}
                />
                <ProfileItem
                  icon={<MapPin className="h-4 w-4" />}
                  label="Subcity"
                  value={seller.subcity}
                />
                <ProfileItem
                  icon={<User className="h-4 w-4" />}
                  label="Account Holder"
                  value={seller.user?.fullName}
                />
                <ProfileItem
                  icon={<FileText className="h-4 w-4" />}
                  label="Business TIN"
                  value={seller.tinNumber}
                />
                <ProfileItem
                  icon={<MapPin className="h-4 w-4" />}
                  label="Region"
                  value={seller.region}
                />
                <ProfileItem
                  icon={<User className="h-4 w-4" />}
                  label="Email Address"
                  value={seller.user?.email}
                />
                <ProfileItem
                  icon={<User className="h-4 w-4" />}
                  label="Phone Number"
                  value={seller.user?.phone || seller.phone}
                />
                <ProfileItem
                  icon={<ShieldCheck className="h-4 w-4" />}
                  label="Seller Status"
                  value={status.replaceAll('_', ' ')}
                />
              </div>
            </section>
          </>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No seller profile was returned for this account.
            </p>
            <Link
              href="/seller/register"
              className="mt-4 inline-block text-sm font-bold text-emerald-600"
            >
              Apply to become a seller
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

function ProfileItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-slate-400">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-semibold">
          {value || 'Not provided'}
        </p>
      </div>
    </div>
  );
}
