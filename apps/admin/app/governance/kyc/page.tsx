'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { AdminShell } from '../../../components/AdminShell';
import { DataTable, StatusBadge, LoadingSkeleton, ErrorState, ConfirmDialog } from '../../../components/ui';
import { apiRequest } from '../../../lib/api';

export default function AdminKycPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [action, setAction] = useState<{ seller: any; status: 'APPROVED' | 'REJECTED' } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadApps = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/seller/admin/applications');
      const list = Array.isArray(res) ? res : res?.data || [];
      setApps(list.filter((s: any) => ['PENDING', 'UNDER_REVIEW'].includes(s.status)));
    } catch (err: any) {
      setError(err?.message || 'Failed to load KYC queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const handleConfirm = async () => {
    if (!action) return;
    setSubmitting(true);
    try {
      await apiRequest('/seller/admin/verify', {
        method: 'POST',
        body: JSON.stringify({ sellerId: action.seller.id, status: action.status }),
      });
      setAction(null);
      await loadApps();
    } catch (err: any) {
      setError(err?.message || 'Failed to verify KYC.');
      setAction(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminShell
      title="KYC Verification"
      description="Pending seller identity, TIN, and business license verifications."
      breadcrumbs={[{ label: 'Governance & Security' }, { label: 'KYC Verification' }]}
      actions={
        <button
          type="button"
          onClick={loadApps}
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
        <ErrorState message={error} onRetry={loadApps} />
      ) : (
        <DataTable
          data={apps}
          keyExtractor={(s) => s.id}
          emptyTitle="KYC queue is clear"
          emptyDescription="No pending seller KYC applications require review."
          columns={[
            {
              key: 'businessName',
              header: 'Business',
              render: (s) => <span className="font-semibold text-admin-text">{s.businessName || '—'}</span>,
            },
            {
              key: 'tin',
              header: 'TIN',
              render: (s) => <span className="font-mono text-admin-muted">{s.tinNumber || '—'}</span>,
            },
            {
              key: 'status',
              header: 'Status',
              render: (s) => <StatusBadge status={s.status} />,
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (s) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAction({ seller: s, status: 'APPROVED' })}
                    className="p-1.5 rounded bg-admin-success/10 text-admin-success hover:bg-admin-success/20"
                    title="Approve KYC"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAction({ seller: s, status: 'REJECTED' })}
                    className="p-1.5 rounded bg-admin-danger/10 text-admin-danger hover:bg-admin-danger/20"
                    title="Reject KYC"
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
        open={Boolean(action)}
        title={`${action?.status === 'APPROVED' ? 'Approve' : 'Reject'} Seller KYC`}
        description={`Confirm ${action?.status?.toLowerCase()} for "${action?.seller?.businessName}"?`}
        confirmLabel={action?.status === 'APPROVED' ? 'Approve' : 'Reject'}
        danger={action?.status === 'REJECTED'}
        loading={submitting}
        onConfirm={handleConfirm}
        onCancel={() => setAction(null)}
      />
    </AdminShell>
  );
}
