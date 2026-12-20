'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminShell } from '../../../components/AdminShell';
import { DataTable, ErrorState, LoadingSkeleton, Pagination, SearchInput, StatusBadge } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminAuditLogsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (action) params.set('action', action);
      const res = await apiRequest<{ data: { items: any[]; totalPages: number } }>(`/admin/audit-logs?${params}`);
      setItems(res.data.items || []); setTotalPages(res.data.totalPages || 1);
    } catch (err: any) { setError(err?.message || 'Failed to load audit logs.'); }
    finally { setLoading(false); }
  }, [action, page]);
  useEffect(() => { load(); }, [load]);
  return (
    <AdminShell title="Audit Logs" description="Read-only immutable trail of administrative and financial events." breadcrumbs={[{ label: 'Governance & Security' }, { label: 'Audit Logs' }]}
      actions={<button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>}
    >
      <div className="mb-4"><SearchInput value={action} onChange={(value) => { setAction(value); setPage(1); }} placeholder="Filter by action..." /></div>
      {loading ? <LoadingSkeleton rows={6} /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="bg-admin-card border border-admin-border rounded-xl overflow-hidden">
          <DataTable data={items} keyExtractor={(row) => row.id} emptyTitle="No audit events" emptyDescription="Administrative events will appear here when the backend records them." columns={[
            { key: 'action', header: 'Action', render: (row) => <span className="font-mono text-xs text-admin-text">{row.action}</span> },
            { key: 'entity', header: 'Entity', render: (row) => <StatusBadge status={row.entityType} /> },
            { key: 'entityId', header: 'Reference', render: (row) => <span className="font-mono text-[11px] text-admin-muted">{row.entityId ? String(row.entityId).slice(0, 12) : '—'}</span> },
            { key: 'createdAt', header: 'Timestamp', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleString() : '—' },
          ]} />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </AdminShell>
  );
}
