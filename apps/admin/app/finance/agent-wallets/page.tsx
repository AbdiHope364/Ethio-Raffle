'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../../../components/AdminShell';
import { DataTable, ErrorState, LoadingSkeleton, Pagination, SearchInput, StatusBadge } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminAgentWalletsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (search) params.set('search', search);
      const res = await apiRequest<{ data: { items: any[]; totalPages: number } }>(`/admin/agent-wallets?${params}`);
      setItems(res.data.items || []); setTotalPages(res.data.totalPages || 1);
    } catch (err: any) { setError(err?.message || 'Failed to load agent wallets.'); }
    finally { setLoading(false); }
  }, [page, search]);
  useEffect(() => { load(); }, [page, search]);
  return (
    <AdminShell title="Agent Wallets" description="Monitor agent float balances and POS settlement ledgers." breadcrumbs={[{ label: 'Finance', href: '/finance' }, { label: 'Agent Wallets' }]}
      actions={<button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>}
    >
      <div className="mb-4"><SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search agent name or business..." /></div>
      {loading ? <LoadingSkeleton rows={6} /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="bg-admin-card border border-admin-border rounded-xl overflow-hidden">
          <DataTable data={items} keyExtractor={(row) => row.id} emptyTitle="No agent wallets" emptyDescription="POS agent wallets will appear here." columns={[
            { key: 'agent', header: 'Agent', render: (row) => <div><div className="font-semibold text-admin-text">{row.fullName}</div><div className="text-[11px] text-admin-muted font-mono">{row.user?.phone}</div></div> },
            { key: 'float', header: 'Available Float', render: (row) => <span className="font-mono font-semibold text-admin-accent">{formatETB(row.floatBalance ?? 0)}</span> },
            { key: 'credit', header: 'Credit Limit', render: (row) => <span className="font-mono">{formatETB(row.creditLimit ?? 0)}</span> },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
          ]} />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </AdminShell>
  );
}
