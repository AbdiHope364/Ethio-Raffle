'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../../../components/AdminShell';
import { LoadingSkeleton, ErrorState, ChartCard } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminReconciliationPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRecon = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/ledger/admin/reconciliation');
      setData(res?.data || null);
    } catch (err: any) {
      setError(err?.message || 'Failed to load reconciliation report.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecon();
  }, [loadRecon]);

  return (
    <AdminShell
      title="Financial Reconciliation"
      description="System-wide double-entry trial balance and discrepancy check."
      breadcrumbs={[{ label: 'Finance', href: '/finance' }, { label: 'Reconciliation' }]}
      actions={
        <button
          type="button"
          onClick={loadRecon}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Run Audit</span>
        </button>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadRecon} />
      ) : (
        <ChartCard title="Trial Balance Summary" subtitle="Computed from live LedgerAccount and LedgerEntry tables">
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              {data?.isBalanced ? (
                <span className="inline-flex items-center gap-1.5 text-admin-success font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Ledger is balanced</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-admin-danger font-semibold">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Discrepancy detected</span>
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-admin-border">
              <div>
                <div className="text-admin-muted">Total Debits</div>
                <div className="font-mono font-bold text-admin-text mt-0.5">{formatETB(data?.totalDebits ?? 0)}</div>
              </div>
              <div>
                <div className="text-admin-muted">Total Credits</div>
                <div className="font-mono font-bold text-admin-text mt-0.5">{formatETB(data?.totalCredits ?? 0)}</div>
              </div>
              <div>
                <div className="text-admin-muted">Accounts Audited</div>
                <div className="font-mono font-bold text-admin-text mt-0.5">{data?.accounts?.length ?? 0}</div>
              </div>
            </div>
          </div>
        </ChartCard>
      )}
    </AdminShell>
  );
}
