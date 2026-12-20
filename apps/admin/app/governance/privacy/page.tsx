'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminShell } from '../../../components/AdminShell';
import { DataTable, ErrorState, LoadingSkeleton, Pagination, StatusBadge } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminPrivacyPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await apiRequest<{ data: { items: any[]; totalPages: number } }>(`/admin/privacy-requests?page=${page}&limit=20`);
      setItems(res.data.items || []); setTotalPages(res.data.totalPages || 1);
    } catch (err: any) { setError(err?.message || 'Failed to load privacy requests.'); }
    finally { setLoading(false); }
  }, [page]);
  useEffect(() => { load(); }, [load]);
  return (
    <AdminShell title="Privacy Requests" description="Manage customer data access, export, and deletion requests." breadcrumbs={[{ label: 'Governance & Security' }, { label: 'Privacy Requests' }]}
      actions={<button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>}
    >
      {loading ? <LoadingSkeleton rows={6} /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="bg-admin-card border border-admin-border rounded-xl overflow-hidden">
          <DataTable data={items} keyExtractor={(row) => row.id} emptyTitle="No privacy requests" emptyDescription="Data access and deletion requests will appear here." columns={[
            { key: 'type', header: 'Request', render: (row) => <span className="font-semibold text-admin-text">{row.requestType}</span> },
            { key: 'phone', header: 'Subject', render: (row) => <span className="font-mono text-[11px] text-admin-muted">{row.phoneNumber}</span> },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'submittedAt', header: 'Submitted', render: (row) => row.submittedAt ? new Date(row.submittedAt).toLocaleString() : '—' },
          ]} />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </AdminShell>
  );
}
