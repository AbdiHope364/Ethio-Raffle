'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Banknote,
  Gift,
  Ticket,
  Users,
  Store,
  UserCheck,
  Clock,
  Receipt,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../components/AdminShell';
import {
  StatCard,
  ChartCard,
  DataTable,
  StatusBadge,
  LoadingSkeleton,
  ErrorState,
  EmptyState,
} from '../components/ui';
import { apiRequest } from '../lib/api';

interface DashboardStats {
  totalUsers: number;
  totalSellers: number;
  verifiedSellers: number;
  activeRaffles: number;
  ticketsSold: number;
  totalSales: number;
  platformRevenue: number | null;
  platformRevenueAvailable: boolean;
  applicableTax: number;
  pendingClaims: number;
  upcomingDraws: number;
  timestamp: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [salesReport, setSalesReport] = useState<any>(null);
  const [paymentReport, setPaymentReport] = useState<any>(null);
  const [raffleReport, setRaffleReport] = useState<any>(null);
  const [sellerApps, setSellerApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, salesRes, paymentRes, raffleRes, sellerRes] = await Promise.allSettled([
        apiRequest<{ success: boolean; data: DashboardStats }>('/admin/dashboard-stats'),
        apiRequest<{ success: boolean; data: any }>('/admin/reports/sales'),
        apiRequest<{ success: boolean; data: any }>('/admin/reports/payment'),
        apiRequest<{ success: boolean; data: any }>('/admin/reports/raffle'),
        apiRequest<{ success: boolean; data: any[] }>('/seller/admin/applications'),
      ]);

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data);
      } else {
        throw statsRes.reason;
      }

      if (salesRes.status === 'fulfilled') setSalesReport(salesRes.value.data);
      if (paymentRes.status === 'fulfilled') setPaymentReport(paymentRes.value.data);
      if (raffleRes.status === 'fulfilled') setRaffleReport(raffleRes.value.data);
      if (sellerRes.status === 'fulfilled') {
        setSellerApps(Array.isArray(sellerRes.value) ? sellerRes.value : []);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load dashboard metrics from API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const recentPurchases: any[] = salesReport?.recentPurchases || [];
const paymentBreakdown: any[] = paymentReport?.providerCounts || [];
  const raffleBreakdown: any[] = raffleReport?.raffles || [];

  return (
    <AdminShell
      title="Dashboard Overview"
      description="Real-time operational metrics, revenue, VAT reserves, and platform activity."
      actions={
        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      }
    >
      {loading && !stats ? (
        <LoadingSkeleton rows={6} />
      ) : error && !stats ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : (
        <div className="space-y-6">
          {/* Top Statistics Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Revenue (Paid)"
              value={formatETB(stats?.totalSales ?? 0)}
              icon={Banknote}
              accent="emerald"
            />
            <StatCard
              label="Total Active Raffles"
              value={stats?.activeRaffles ?? 0}
              icon={Gift}
              trend={`${stats?.upcomingDraws ?? 0} upcoming draws`}
              accent="emerald"
            />
            <StatCard
              label="Total Tickets Sold"
              value={(stats?.ticketsSold ?? 0).toLocaleString()}
              icon={Ticket}
            />
            <StatCard
              label="Registered Customers"
              value={(stats?.totalUsers ?? 0).toLocaleString()}
              icon={Users}
            />
            <StatCard
              label="Total Sellers"
              value={stats?.totalSellers ?? 0}
              icon={Store}
              trend={`${stats?.verifiedSellers ?? 0} verified`}
            />
            <StatCard
              label="Accrued VAT (ERCA)"
              value={formatETB(stats?.applicableTax ?? 0)}
              icon={Receipt}
              accent="amber"
            />
            <StatCard
              label="Pending Seller Apps"
              value={sellerApps.filter((s) => s.status === 'PENDING' || s.status === 'UNDER_REVIEW').length}
              icon={UserCheck}
              accent="amber"
            />
            <StatCard
              label="Pending Redemptions"
              value={stats?.pendingClaims ?? 0}
              icon={Clock}
              accent="amber"
            />
          </section>

          {/* Analytical Breakdown Row */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Payment Methods"
              subtitle="Volume breakdown by Ethiopian payment gateway"
              action={
                <Link href="/finance/transactions" className="text-xs text-admin-accent hover:underline inline-flex items-center gap-1">
                  <span>Transactions</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              }
            >
              {paymentBreakdown.length === 0 ? (
                <EmptyState
                  title="No payment data yet"
                  description="Payment provider breakdown will appear once transactions are recorded."
                />
              ) : (
                <div className="space-y-3">
                  {paymentBreakdown.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between text-xs py-2 border-b border-admin-border/60 last:border-0">
                      <span className="font-medium text-admin-text">{item.provider || item.name || 'Unknown'}</span>
                      <div className="text-right font-mono tabular-nums">
                        <span className="text-admin-accent font-semibold">
                           {(item._count?._all ?? item.count ?? 0).toLocaleString()} tx
                                     </span>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Raffle Performance"
              subtitle="Active, pending, and completed raffle campaigns"
              action={
                <Link href="/raffles" className="text-xs text-admin-accent hover:underline inline-flex items-center gap-1">
                  <span>Manage Raffles</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              }
            >
              {raffleBreakdown.length === 0 ? (
                <EmptyState
                  title="No raffle performance data"
                  description="Raffle metrics will appear once campaigns are created."
                />
              ) : (
                <div className="space-y-3">
                  {raffleBreakdown.slice(0, 5).map((r: any) => (
                    <div key={r.id} className="flex items-center justify-between text-xs py-2 border-b border-admin-border/60 last:border-0 gap-3">
                      <div className="min-w-0">
                        <div className="font-medium text-admin-text truncate">{r.title}</div>
                        <div className="text-[11px] text-admin-muted font-mono">
                          {(r.soldTickets ?? 0).toLocaleString()} / {(r.totalTickets ?? 0).toLocaleString()} sold
                        </div>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                  ))}
                </div>
              )}
            </ChartCard>
          </section>

          {/* Recent Activity Tables */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-admin-text">Recent Transactions</h2>
              <Link href="/finance/transactions" className="text-xs text-admin-accent hover:underline">
                View all →
              </Link>
            </div>
            <DataTable
              data={recentPurchases.slice(0, 8)}
              keyExtractor={(row: any) => String(row.id)}
              emptyTitle="No recent transactions"
              emptyDescription="Completed ticket purchases will appear here."
              columns={[
                {
                  key: 'id',
                  header: 'Order ID',
                  render: (r: any) => <span className="font-mono text-admin-muted">{String(r.id).slice(0, 8)}...</span>,
                },
                {
                  key: 'amount',
                  header: 'Amount',
                  render: (r: any) => <span className="font-mono font-semibold text-admin-accent">{formatETB(r.totalAmount ?? 0)}</span>,
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (r: any) => <StatusBadge status={r.status || 'PAID'} />,
                },
                {
                  key: 'createdAt',
                  header: 'Date',
                  render: (r: any) => (
                    <span className="text-admin-muted">
                      {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—'}
                    </span>
                  ),
                },
              ]}
            />
          </section>
        </div>
      )}
    </AdminShell>
  );
}
