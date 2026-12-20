'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminShell } from '../../components/AdminShell';
import { DataTable, ErrorState, LoadingSkeleton, Pagination, SearchInput, StatusBadge } from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminTeamPage() {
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
      const res = await apiRequest<{ data: { items: any[]; totalPages: number } }>(`/admin/team?${params}`);
      setItems(res.data.items || []); setTotalPages(res.data.totalPages || 1);
    } catch (err: any) { setError(err?.message || 'Failed to load administrator accounts.'); }
    finally { setLoading(false); }
  }, [page, search]);
  useEffect(() => { load(); }, [load]);
  return (
    <AdminShell title="Team Management" description="Manage internal administrator accounts, roles, and account statuses." breadcrumbs={[{ label: 'Administration' }, { label: 'Team Management' }]}
      actions={<button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>}
    >
      <div className="mb-4"><SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search administrator name or phone..." /></div>
      {loading ? <LoadingSkeleton rows={6} /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="bg-admin-card border border-admin-border rounded-xl overflow-hidden">
          <DataTable data={items} keyExtractor={(row) => row.id} emptyTitle="No administrators found" emptyDescription="No internal administrator accounts match the current filters." columns={[
            { key: 'name', header: 'Administrator', render: (row) => <div><div className="font-semibold text-admin-text">{row.fullName}</div><div className="text-[11px] text-admin-muted font-mono">{row.phone}</div></div> },
            { key: 'role', header: 'Role', render: (row) => <StatusBadge status={row.role} /> },
            { key: 'status', header: 'Account', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'createdAt', header: 'Created', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—' },
          ]} />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </AdminShell>
  );
}
