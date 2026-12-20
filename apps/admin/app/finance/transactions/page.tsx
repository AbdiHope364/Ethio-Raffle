'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../../../components/AdminShell';
import { DataTable, StatusBadge, LoadingSkeleton, ErrorState } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/admin/reports/payment');
      const list = res?.data?.recentPayments || res?.data?.payments || [];
      setTransactions(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load payment transactions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  return (
    <AdminShell
      title="Transactions"
      description="Payment gateway transactions across Telebirr, CBE Birr, Chapa, and BOA."
      breadcrumbs={[{ label: 'Finance', href: '/finance' }, { label: 'Transactions' }]}
      actions={
        <button
          type="button"
          onClick={loadTransactions}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadTransactions} />
      ) : (
        <DataTable
          data={transactions}
          keyExtractor={(t) => t.id || t.reference}
          emptyTitle="No transactions recorded"
          emptyDescription="Payment transactions will appear here."
          columns={[
            {
              key: 'reference',
              header: 'Reference',
              render: (t) => <span className="font-mono text-admin-text">{t.reference || t.id}</span>,
            },
            {
              key: 'provider',
              header: 'Provider',
              render: (t) => <span className="font-semibold text-admin-muted">{t.provider || '—'}</span>,
            },
            {
              key: 'amount',
              header: 'Amount',
              render: (t) => <span className="font-mono font-semibold text-admin-accent">{formatETB(t.amount ?? 0)}</span>,
            },
            {
              key: 'status',
              header: 'Status',
              render: (t) => <StatusBadge status={t.status} />,
            },
            {
              key: 'createdAt',
              header: 'Date',
              render: (t) => (
                <span className="text-admin-muted">
                  {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '—'}
                </span>
              ),
            },
          ]}
        />
      )}
    </AdminShell>
  );
}
