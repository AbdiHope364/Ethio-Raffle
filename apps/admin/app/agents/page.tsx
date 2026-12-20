'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../../components/AdminShell';
import { DataTable, ErrorState, FilterDropdown, LoadingSkeleton, Pagination, SearchInput, StatusBadge } from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminAgentsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      const res = await apiRequest<{ data: { items: any[]; totalPages: number } }>(`/admin/agents?${params}`);
      setItems(res.data.items || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err: any) {
      setError(err?.message || 'Failed to load agents.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => { load(); }, [load]);

  return (
    <AdminShell
      title="Agent Management"
      description="Manage licensed POS counter agents, commission rates, float balances, and sales limits."
      breadcrumbs={[{ label: 'People Management' }, { label: 'Agents' }]}
      actions={<button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>}
    >
      <div className="flex flex-wrap gap-2 mb-4">
        <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search agent name or business..." />
        <FilterDropdown label="Agent status" value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={[{ label: 'All statuses', value: '' }, { label: 'Active', value: 'ACTIVE' }, { label: 'Pending', value: 'PENDING' }, { label: 'Suspended', value: 'SUSPENDED' }, { label: 'Revoked', value: 'REVOKED' }]} />
      </div>
      {loading ? <LoadingSkeleton rows={6} /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="bg-admin-card border border-admin-border rounded-xl overflow-hidden">
          <DataTable
            data={items}
            keyExtractor={(row) => row.id}
            emptyTitle="No agents found"
            emptyDescription="No POS agents match the current filters."
            columns={[
              { key: 'fullName', header: 'Agent', render: (row) => <div><div className="font-semibold text-admin-text">{row.fullName}</div><div className="text-[11px] text-admin-muted font-mono">{row.user?.phone}</div></div> },
              { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
              { key: 'commission', header: 'Commission', render: (row) => `${row.commissionRate ?? 0}%` },
              { key: 'float', header: 'Float', render: (row) => <span className="font-mono">{formatETB(row.floatBalance ?? 0)}</span> },
              { key: 'tickets', header: 'Tickets Sold', render: (row) => String(row._count?.soldTickets ?? 0) },
            ]}
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </AdminShell>
  );
}
