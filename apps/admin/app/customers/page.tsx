'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminShell } from '../../components/AdminShell';
import { DataTable, ErrorState, FilterDropdown, LoadingSkeleton, Pagination, SearchInput, StatusBadge } from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminCustomersPage() {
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
      const res = await apiRequest<{ success: boolean; data: { items: any[]; totalPages: number } }>(`/admin/customers?${params}`);
      setItems(res.data.items || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err: any) {
      setError(err?.message || 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => { load(); }, [load]);

  return (
    <AdminShell
      title="Customer Management"
      description="Inspect registered customer accounts, verification statuses, and ticket activity."
      breadcrumbs={[{ label: 'People Management' }, { label: 'Customers' }]}
      actions={<button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>}
    >
      <div className="flex flex-wrap gap-2 mb-4">
        <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search name, phone, national ID..." />
        <FilterDropdown label="Account status" value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={[{ label: 'All statuses', value: '' }, { label: 'Active', value: 'ACTIVE' }, { label: 'Suspended', value: 'SUSPENDED' }]} />
      </div>
      {loading ? <LoadingSkeleton rows={6} /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="bg-admin-card border border-admin-border rounded-xl overflow-hidden">
          <DataTable
            data={items}
            keyExtractor={(row) => row.id}
            emptyTitle="No customers found"
            emptyDescription="No registered customer accounts match the current filters."
            columns={[
              { key: 'fullName', header: 'Customer', render: (row) => <div><div className="font-semibold text-admin-text">{row.fullName}</div><div className="text-[11px] text-admin-muted font-mono">{row.phone}</div></div> },
              { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
              { key: 'kycStatus', header: 'KYC', render: (row) => <StatusBadge status={row.kycStatus} /> },
              { key: 'tickets', header: 'Tickets', render: (row) => String(row._count?.tickets ?? 0) },
              { key: 'createdAt', header: 'Registered', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—' },
            ]}
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </AdminShell>
  );
}
