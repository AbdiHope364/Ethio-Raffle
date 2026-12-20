'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../../../components/AdminShell';
import { DataTable, LoadingSkeleton, ErrorState } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminLedgerPage() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLedger = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/ledger/admin/reconciliation');
      const list = res?.data?.accounts || [];
      setAccounts(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load accounting ledger.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLedger();
  }, [loadLedger]);

  return (
    <AdminShell
      title="Accounting Ledger"
      description="Double-entry ledger accounts and live balances."
      breadcrumbs={[{ label: 'Finance', href: '/finance' }, { label: 'Accounting Ledger' }]}
      actions={
        <button
          type="button"
          onClick={loadLedger}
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
        <ErrorState message={error} onRetry={loadLedger} />
      ) : (
        <DataTable
          data={accounts}
          keyExtractor={(a) => a.id}
          emptyTitle="No ledger accounts found"
          emptyDescription="Ledger accounts will appear once financial entries are posted."
          columns={[
            {
              key: 'name',
              header: 'Account Name',
              render: (a) => <span className="font-semibold text-admin-text">{a.name}</span>,
            },
            {
              key: 'type',
              header: 'Account Type',
              render: (a) => <span className="font-mono text-admin-muted">{a.accountType}</span>,
            },
            {
              key: 'balance',
              header: 'Balance',
              render: (a) => <span className="font-mono font-semibold text-admin-accent">{formatETB(a.balance ?? 0)}</span>,
            },
          ]}
        />
      )}
    </AdminShell>
  );
}
