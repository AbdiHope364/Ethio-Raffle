'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../../../components/AdminShell';
import { DataTable, LoadingSkeleton, ErrorState } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminVatReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadVat = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/ledger/admin/vat-reports');
      const list = Array.isArray(res?.data) ? res.data : res?.data?.reports || [];
      setReports(list);
    } catch (err: any) {
      setError(err?.message || 'Failed to load VAT reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVat();
  }, [loadVat]);

  return (
    <AdminShell
      title="VAT Reports (ERCA)"
      description="15% Ethiopian VAT accrual and tax ledger records."
      breadcrumbs={[{ label: 'Finance', href: '/finance' }, { label: 'VAT Reports' }]}
      actions={
        <button
          type="button"
          onClick={loadVat}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadVat} />
      ) : (
        <DataTable
          data={reports}
          keyExtractor={(r) =>
            String(r.id || r.transactionId || r.ticketId || r.createdAt || 'vat-record')
          }
          emptyTitle="No VAT records yet"
          emptyDescription="VAT ledger entries will appear once taxable transactions settle."
          columns={[
            {
              key: 'id',
              header: 'Record ID',
              render: (r) => <span className="font-mono text-admin-muted">{String(r.id).slice(0, 8)}...</span>,
            },
            {
              key: 'taxableAmount',
              header: 'Taxable Base',
              render: (r) => <span className="font-mono">{formatETB(r.taxableAmount ?? 0)}</span>,
            },
            {
              key: 'vatAmount',
              header: 'VAT (15%)',
              render: (r) => <span className="font-mono font-semibold text-admin-amber">{formatETB(r.vatAmount ?? r.taxAmount ?? 0)}</span>,
            },
          ]}
        />
      )}
    </AdminShell>
  );
}
