'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminShell } from '../../components/AdminShell';
import { DataTable, ErrorState, LoadingSkeleton, Pagination, StatusBadge } from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminNotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await apiRequest<{ data: { items: any[]; totalPages: number } }>(`/admin/notifications?page=${page}&limit=20`);
      setItems(res.data.items || []); setTotalPages(res.data.totalPages || 1);
    } catch (err: any) { setError(err?.message || 'Failed to load notifications.'); }
    finally { setLoading(false); }
  }, [page]);
  useEffect(() => { load(); }, [load]);
  return (
    <AdminShell title="Notifications" description="System alerts, pending approvals, and operational notifications." breadcrumbs={[{ label: 'Notifications' }]}
      actions={<button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>}
    >
      {loading ? <LoadingSkeleton rows={6} /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="bg-admin-card border border-admin-border rounded-xl overflow-hidden">
          <DataTable data={items} keyExtractor={(row) => row.id} emptyTitle="No notifications" emptyDescription="System and operational notifications will appear here." columns={[
            { key: 'title', header: 'Notification', render: (row) => <div><div className="font-semibold text-admin-text">{row.title}</div><div className="text-[11px] text-admin-muted">{row.message}</div></div> },
            { key: 'type', header: 'Type', render: (row) => <StatusBadge status={row.type} /> },
            { key: 'isRead', header: 'Status', render: (row) => <StatusBadge status={row.isRead ? 'READ' : 'UNREAD'} /> },
            { key: 'createdAt', header: 'Created', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleString() : '—' },
          ]} />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </AdminShell>
  );
}
