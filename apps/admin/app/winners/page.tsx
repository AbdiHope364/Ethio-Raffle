'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminShell } from '../../components/AdminShell';
import { DataTable, StatusBadge, LoadingSkeleton, ErrorState } from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminWinnersPage() {
  const [winners, setWinners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWinners = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/admin/reports/winner');
      const list = res?.data?.winners || res?.data || [];
      setWinners(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load winners.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWinners();
  }, [loadWinners]);

  return (
    <AdminShell
      title="Winners"
      description="Certified draw winners and prize tiers."
      breadcrumbs={[{ label: 'Operations' }, { label: 'Winners' }]}
      actions={
        <button
          type="button"
          onClick={loadWinners}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadWinners} />
      ) : (
        <DataTable
          data={winners}
          keyExtractor={(w) => w.id}
          emptyTitle="No winners recorded yet"
          emptyDescription="Winners will appear here after provably fair draws are executed."
          columns={[
            {
              key: 'rank',
              header: 'Rank',
              render: (w) => <span className="font-mono font-bold text-admin-amber">#{w.rank ?? 1}</span>,
            },
            {
              key: 'ticket',
              header: 'Ticket',
              render: (w) => <span className="font-mono text-admin-text">{w.ticket?.ticketNumber || w.ticketId}</span>,
            },
            {
              key: 'user',
              header: 'Winner',
              render: (w) => <span className="text-admin-text">{w.user?.name || w.user?.phone || w.userId}</span>,
            },
            {
              key: 'status',
              header: 'Claim Status',
              render: (w) => <StatusBadge status={w.claim?.status || 'UNCLAIMED'} />,
            },
          ]}
        />
      )}
    </AdminShell>
  );
}
