'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../../../components/AdminShell';
import { DataTable, ErrorState, LoadingSkeleton, Pagination, StatusBadge } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminPayoutsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await apiRequest<{ data: { items: any[]; totalPages: number } }>(`/admin/payouts?page=${page}&limit=20`);
      setItems(res.data.items || []); setTotalPages(res.data.totalPages || 1);
    } catch (err: any) { setError(err?.message || 'Failed to load payout requests.'); }
    finally { setLoading(false); }
  }, [page]);
  useEffect(() => { load(); }, [load]);
  return (
    <AdminShell title="Seller Payouts" description="Review and authorize seller escrow cashout requests." breadcrumbs={[{ label: 'Finance', href: '/finance' }, { label: 'Seller Payouts' }]}
      actions={<button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>}
    >
      {loading ? <LoadingSkeleton rows={6} /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="bg-admin-card border border-admin-border rounded-xl overflow-hidden">
          <DataTable data={items} keyExtractor={(row) => row.id} emptyTitle="No payout requests" emptyDescription="Seller cashout requests will appear here." columns={[
            { key: 'reference', header: 'Reference', render: (row) => <span className="font-mono text-[11px] text-admin-muted">{row.id.slice(0, 12)}</span> },
            { key: 'seller', header: 'Seller', render: (row) => <div><div className="font-semibold text-admin-text">{row.seller?.businessName}</div><div className="text-[11px] text-admin-muted">{row.seller?.phone}</div></div> },
            { key: 'amount', header: 'Amount', render: (row) => <span className="font-mono font-semibold text-admin-accent">{formatETB(row.amount ?? 0)}</span> },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'createdAt', header: 'Requested', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleString() : '—' },
          ]} />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </AdminShell>
  );
}
