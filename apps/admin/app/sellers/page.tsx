'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { AdminShell } from '../../components/AdminShell';
import {
  DataTable,
  StatusBadge,
  SearchInput,
  FilterDropdown,
  LoadingSkeleton,
  ErrorState,
  ConfirmDialog,
} from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [verifyAction, setVerifyAction] = useState<{ seller: any; status: 'APPROVED' | 'REJECTED' } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadSellers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/seller/admin/applications');
      const list = Array.isArray(res) ? res : res?.data || [];
      setSellers(list);
    } catch (err: any) {
      setError(err?.message || 'Failed to load seller applications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSellers();
  }, [loadSellers]);

  const filtered = useMemo(() => {
    return sellers.filter((s) => {
      const matchesSearch =
        !search.trim() ||
        s.businessName?.toLowerCase().includes(search.toLowerCase()) ||
        s.tinNumber?.toLowerCase().includes(search.toLowerCase()) ||
        s.user?.phone?.includes(search.trim());
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [sellers, search, statusFilter]);

  const handleVerify = async () => {
    if (!verifyAction) return;
    setSubmitting(true);
    try {
      await apiRequest('/seller/admin/verify', {
        method: 'POST',
        body: JSON.stringify({
          sellerProfileId: verifyAction.seller.id,
          action: verifyAction.status === 'APPROVED' ? 'APPROVE' : 'REJECT',
        }),
      });
      setVerifyAction(null);
      await loadSellers();
    } catch (err: any) {
      setError(err?.message || 'Failed to update seller status.');
      setVerifyAction(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminShell
      title="Seller Management"
      description="Review seller KYC applications, TIN records, and verification statuses."
      breadcrumbs={[{ label: 'People Management' }, { label: 'Sellers' }]}
      actions={
        <button
          type="button"
          onClick={loadSellers}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search business, TIN, phone..." />
        <FilterDropdown
          label="Seller Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: 'All Statuses', value: 'ALL' },
            { label: 'Pending', value: 'PENDING' },
            { label: 'Under Review', value: 'UNDER_REVIEW' },
            { label: 'Approved', value: 'APPROVED' },
            { label: 'Rejected', value: 'REJECTED' },
            { label: 'Suspended', value: 'SUSPENDED' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadSellers} />
      ) : (
        <DataTable
          data={filtered}
          keyExtractor={(s) => s.id}
          emptyTitle="No seller applications found"
          emptyDescription="Seller onboarding applications will appear here."
          columns={[
            {
              key: 'businessName',
              header: 'Business Name',
              render: (s) => (
                <div>
                  <div className="font-semibold text-admin-text">{s.businessName || '—'}</div>
                  <div className="text-[11px] text-admin-muted">{s.user?.phone || '—'}</div>
                </div>
              ),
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
                  {s.status !== 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() => setVerifyAction({ seller: s, status: 'APPROVED' })}
                      className="p-1.5 rounded bg-admin-success/10 text-admin-success hover:bg-admin-success/20"
                      title="Approve Seller"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {s.status !== 'REJECTED' && (
                    <button
                      type="button"
                      onClick={() => setVerifyAction({ seller: s, status: 'REJECTED' })}
                      className="p-1.5 rounded bg-admin-danger/10 text-admin-danger hover:bg-admin-danger/20"
                      title="Reject Seller"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ),
            },
          ]}
        />
      )}

      <ConfirmDialog
        open={Boolean(verifyAction)}
        title={`${verifyAction?.status === 'APPROVED' ? 'Approve' : 'Reject'} Seller`}
        description={`Confirm ${verifyAction?.status?.toLowerCase()} for "${verifyAction?.seller?.businessName}"?`}
        confirmLabel={verifyAction?.status === 'APPROVED' ? 'Approve' : 'Reject'}
        danger={verifyAction?.status === 'REJECTED'}
        loading={submitting}
        onConfirm={handleVerify}
        onCancel={() => setVerifyAction(null)}
      />
    </AdminShell>
  );
}
