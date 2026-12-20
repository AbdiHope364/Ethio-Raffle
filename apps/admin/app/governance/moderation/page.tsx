'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../../../components/AdminShell';
import { DataTable, StatusBadge, LoadingSkeleton, ErrorState, ConfirmDialog } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminModerationPage() {
  const [raffles, setRaffles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [approveTarget, setApproveTarget] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadPending = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/raffles');
      const list = Array.isArray(res) ? res : res?.data || res?.raffles || [];
      setRaffles(list.filter((r: any) => ['SUBMITTED', 'UNDER_REVIEW', 'DRAFT'].includes(r.status)));
    } catch (err: any) {
      setError(err?.message || 'Failed to load moderation queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  const handleApprove = async () => {
    if (!approveTarget) return;
    setSubmitting(true);
    try {
      await apiRequest(`/raffles/${approveTarget.id}/approve`, { method: 'POST' });
      setApproveTarget(null);
      await loadPending();
    } catch (err: any) {
      setError(err?.message || 'Failed to approve raffle.');
      setApproveTarget(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminShell
      title="Raffle Moderation"
      description="Review submitted raffle campaigns before approving them for publication."
      breadcrumbs={[{ label: 'Governance & Security' }, { label: 'Moderation' }]}
      actions={
        <button
          type="button"
          onClick={loadPending}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadPending} />
      ) : (
        <DataTable
          data={raffles}
          keyExtractor={(r) => r.id}
          emptyTitle="No raffles awaiting moderation"
          emptyDescription="Submitted raffles will appear here for compliance review."
          columns={[
            {
              key: 'title',
              header: 'Raffle',
              render: (r) => <span className="font-semibold text-admin-text">{r.title}</span>,
            },
            {
              key: 'price',
              header: 'Ticket Price',
              render: (r) => <span className="font-mono">{formatETB(r.ticketPrice ?? 0)}</span>,
            },
            {
              key: 'status',
              header: 'Status',
              render: (r) => <StatusBadge status={r.status} />,
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <button
                  type="button"
                  onClick={() => setApproveTarget(r)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-admin-accent/15 text-admin-accent text-[11px] font-semibold"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Approve</span>
                </button>
              ),
            },
          ]}
        />
      )}

      <ConfirmDialog
        open={Boolean(approveTarget)}
        title="Approve Raffle"
        description={`Approve "${approveTarget?.title}" for publication?`}
        confirmLabel="Approve"
        loading={submitting}
        onConfirm={handleApprove}
        onCancel={() => setApproveTarget(null)}
      />
    </AdminShell>
  );
}
