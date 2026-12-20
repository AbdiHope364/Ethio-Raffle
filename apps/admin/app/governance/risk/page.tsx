'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminShell } from '../../../components/AdminShell';
import { DataTable, ErrorState, LoadingSkeleton, Pagination, StatusBadge } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminRiskPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await apiRequest<{ data: { items: any[]; totalPages: number } }>(`/admin/risk-alerts?page=${page}&limit=20`);
      setItems(res.data.items || []); setTotalPages(res.data.totalPages || 1);
    } catch (err: any) { setError(err?.message || 'Failed to load risk alerts.'); }
    finally { setLoading(false); }
  }, [page]);
  useEffect(() => { load(); }, [load]);
  return (
    <AdminShell title="Risk Management" description="Monitor suspicious activity, flagged accounts, and transaction anomalies." breadcrumbs={[{ label: 'Governance & Security' }, { label: 'Risk Management' }]}
      actions={<button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>}
    >
      {loading ? <LoadingSkeleton rows={6} /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="bg-admin-card border border-admin-border rounded-xl overflow-hidden">
          <DataTable data={items} keyExtractor={(row) => row.id} emptyTitle="No risk alerts" emptyDescription="Transaction risk events will appear here when the backend detects them." columns={[
            { key: 'reason', header: 'Reason', render: (row) => <span className="font-semibold text-admin-text">{row.reasonCode}</span> },
            { key: 'level', header: 'Risk Level', render: (row) => <StatusBadge status={row.riskLevel} /> },
            { key: 'score', header: 'Score', render: (row) => String(row.riskScore ?? '—') },
            { key: 'state', header: 'Status', render: (row) => <StatusBadge status={row.isResolved ? 'RESOLVED' : 'PENDING'} /> },
            { key: 'createdAt', header: 'Detected', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleString() : '—' },
          ]} />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </AdminShell>
  );
}
