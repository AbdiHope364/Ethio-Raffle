'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { AdminShell } from '../../components/AdminShell';
import { DataTable, StatusBadge, LoadingSkeleton, ErrorState, ConfirmDialog } from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminRedemptionsPage() {
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reviewAction, setReviewAction] = useState<{ claim: any; decision: 'APPROVED' | 'REJECTED' } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadClaims = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/winner/admin/claims');
      const list = res?.data || [];
      setClaims(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load prize claims.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const handleReview = async () => {
    if (!reviewAction) return;
    setSubmitting(true);
    try {
      await apiRequest('/winner/admin/review-claim', {
        method: 'POST',
        body: JSON.stringify({
          claimId: reviewAction.claim.id,
          status: reviewAction.decision,
        }),
      });
      setReviewAction(null);
      await loadClaims();
    } catch (err: any) {
      setError(err?.message || 'Failed to review claim.');
      setReviewAction(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminShell
      title="Prize Redemptions"
      description="Review winner identity verification and authorize prize handovers."
      breadcrumbs={[{ label: 'Operations' }, { label: 'Prize Redemptions' }]}
      actions={
        <button
          type="button"
          onClick={loadClaims}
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
        <ErrorState message={error} onRetry={loadClaims} />
      ) : (
        <DataTable
          data={claims}
          keyExtractor={(c) => c.id}
          emptyTitle="No prize claims pending"
          emptyDescription="Winner redemption requests will appear here."
          columns={[
            {
              key: 'claimCode',
              header: 'Claim Code',
              render: (c) => <span className="font-mono font-semibold text-admin-text">{c.claimCode || c.id}</span>,
            },
            {
              key: 'status',
              header: 'Status',
              render: (c) => <StatusBadge status={c.status} />,
            },
            {
              key: 'createdAt',
              header: 'Submitted',
              render: (c) => (
                <span className="text-admin-muted">
                  {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                </span>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (c) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setReviewAction({ claim: c, decision: 'APPROVED' })}
                    className="p-1.5 rounded bg-admin-success/10 text-admin-success hover:bg-admin-success/20"
                    title="Approve Claim"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewAction({ claim: c, decision: 'REJECTED' })}
                    className="p-1.5 rounded bg-admin-danger/10 text-admin-danger hover:bg-admin-danger/20"
                    title="Reject Claim"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      <ConfirmDialog
        open={Boolean(reviewAction)}
        title={`${reviewAction?.decision === 'APPROVED' ? 'Approve' : 'Reject'} Prize Claim`}
        description={`Confirm ${reviewAction?.decision?.toLowerCase()} for claim ${reviewAction?.claim?.claimCode || reviewAction?.claim?.id}?`}
        confirmLabel={reviewAction?.decision === 'APPROVED' ? 'Approve' : 'Reject'}
        danger={reviewAction?.decision === 'REJECTED'}
        loading={submitting}
        onConfirm={handleReview}
        onCancel={() => setReviewAction(null)}
      />
    </AdminShell>
  );
}
