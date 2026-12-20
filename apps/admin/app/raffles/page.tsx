'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Plus, CheckCircle2, Play, Pause, XCircle, RefreshCw } from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../../components/AdminShell';
import {
  DataTable,
  StatusBadge,
  SearchInput,
  FilterDropdown,
  LoadingSkeleton,
  ErrorState,
  ConfirmDialog,
  Pagination,
} from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminRafflesPage() {
  const [raffles, setRaffles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('VEHICLE');
  const [ticketPrice, setTicketPrice] = useState('500');
  const [totalTickets, setTotalTickets] = useState('1000');
  const [drawDate, setDrawDate] = useState('');

  const [confirmAction, setConfirmAction] = useState<{
    raffle: any;
    action: 'approve' | 'publish' | 'pause' | 'close';
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadRaffles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/raffles');
      const list = Array.isArray(res) ? res : res?.data || res?.raffles || [];
      setRaffles(list);
    } catch (err: any) {
      setError(err?.message || 'Failed to load raffles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRaffles();
  }, [loadRaffles]);

  const filtered = useMemo(() => {
    return raffles.filter((r) => {
      const matchesSearch =
        !search.trim() ||
        r.title?.toLowerCase().includes(search.toLowerCase()) ||
        r.id?.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [raffles, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setCreating(true);
    try {
      await apiRequest('/raffles', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || title.trim(),
          category,
          ticketPrice: Number(ticketPrice),
          totalTickets: Number(totalTickets),
          drawDate: drawDate ? new Date(drawDate).toISOString() : undefined,
        }),
      });
      setShowCreate(false);
      setTitle('');
      setDescription('');
      await loadRaffles();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to create raffle.');
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    setActionLoading(true);
    try {
      await apiRequest(`/raffles/${confirmAction.raffle.id}/${confirmAction.action}`, {
        method: 'POST',
      });
      setConfirmAction(null);
      await loadRaffles();
    } catch (err: any) {
      setError(err?.message || `Failed to ${confirmAction.action} raffle.`);
      setConfirmAction(null);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminShell
      title="Raffle Management"
      description="Review, approve, publish, pause, and close raffle campaigns."
      breadcrumbs={[{ label: 'Operations' }, { label: 'Raffles' }]}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadRaffles}
            className="p-2 rounded-lg bg-admin-card border border-admin-border text-admin-muted hover:text-admin-text"
            aria-label="Refresh raffles"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-admin-accent hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Create Raffle</span>
          </button>
        </div>
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by title or ID..." />
        <FilterDropdown
          label="Filter by status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: 'All Statuses', value: 'ALL' },
            { label: 'Draft', value: 'DRAFT' },
            { label: 'Submitted', value: 'SUBMITTED' },
            { label: 'Approved', value: 'APPROVED' },
            { label: 'Active', value: 'ACTIVE' },
            { label: 'Paused', value: 'PAUSED' },
            { label: 'Sales Closed', value: 'SALES_CLOSED' },
            { label: 'Completed', value: 'COMPLETED' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadRaffles} />
      ) : (
        <div className="space-y-0">
          <DataTable
            data={paginated}
            keyExtractor={(r) => r.id}
            emptyTitle="No raffles found"
            emptyDescription="Create a new raffle or adjust your search filters."
            columns={[
              {
                key: 'title',
                header: 'Raffle',
                render: (r) => (
                  <div>
                    <div className="font-semibold text-admin-text">{r.title}</div>
                    <div className="text-[11px] text-admin-muted font-mono">{String(r.id).slice(0, 8)}...</div>
                  </div>
                ),
              },
              {
                key: 'price',
                header: 'Ticket Price',
                render: (r) => <span className="font-mono">{formatETB(r.ticketPrice ?? 0)}</span>,
              },
              {
                key: 'progress',
                header: 'Sales Progress',
                render: (r) => (
                  <span className="font-mono tabular-nums text-admin-muted">
                    {(r.soldTickets ?? 0).toLocaleString()} / {(r.totalTickets ?? 0).toLocaleString()}
                  </span>
                ),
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
                  <div className="flex items-center gap-1.5">
                    {['DRAFT', 'SUBMITTED', 'UNDER_REVIEW'].includes(r.status) && (
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ raffle: r, action: 'approve' })}
                        className="p-1.5 rounded bg-admin-accent/10 text-admin-accent hover:bg-admin-accent/20"
                        title="Approve"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {['APPROVED', 'PAUSED', 'SCHEDULED'].includes(r.status) && (
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ raffle: r, action: 'publish' })}
                        className="p-1.5 rounded bg-admin-success/10 text-admin-success hover:bg-admin-success/20"
                        title="Publish"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {r.status === 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ raffle: r, action: 'pause' })}
                        className="p-1.5 rounded bg-admin-amber/10 text-admin-amber hover:bg-admin-amber/20"
                        title="Pause"
                      >
                        <Pause className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {['ACTIVE', 'PAUSED'].includes(r.status) && (
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ raffle: r, action: 'close' })}
                        className="p-1.5 rounded bg-admin-danger/10 text-admin-danger hover:bg-admin-danger/20"
                        title="Close Sales"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ),
              },
            ]}
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}

      {/* Create Raffle Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70" onClick={() => setShowCreate(false)} />
          <div className="relative z-10 w-full max-w-lg bg-admin-card border border-admin-border rounded-xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-admin-text">Create New Raffle</h3>
            {formError && (
              <div className="p-2.5 rounded-lg bg-admin-danger/10 border border-admin-danger/30 text-xs text-admin-danger">
                {formError}
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-admin-muted mb-1">Raffle Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-admin-bg border border-admin-border rounded-lg px-3 py-2 text-xs text-admin-text"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-admin-muted mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-admin-bg border border-admin-border rounded-lg px-3 py-2 text-xs text-admin-text"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-admin-muted mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-admin-bg border border-admin-border rounded-lg px-3 py-2 text-xs text-admin-text"
                  >
                    <option value="VEHICLE">Vehicle</option>
                    <option value="TECH">Tech</option>
                    <option value="REAL_ESTATE">Real Estate</option>
                    <option value="CASH">Cash</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-admin-muted mb-1">Draw Date</label>
                  <input
                    type="datetime-local"
                    value={drawDate}
                    onChange={(e) => setDrawDate(e.target.value)}
                    className="w-full bg-admin-bg border border-admin-border rounded-lg px-3 py-2 text-xs text-admin-text"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-admin-muted mb-1">Ticket Price (ETB) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={ticketPrice}
                    onChange={(e) => setTicketPrice(e.target.value)}
                    className="w-full bg-admin-bg border border-admin-border rounded-lg px-3 py-2 text-xs text-admin-text font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-admin-muted mb-1">Total Tickets *</label>
                  <input
                    type="number"
                    required
                    min={10}
                    value={totalTickets}
                    onChange={(e) => setTotalTickets(e.target.value)}
                    className="w-full bg-admin-bg border border-admin-border rounded-lg px-3 py-2 text-xs text-admin-text font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-lg bg-admin-bg border border-admin-border text-xs text-admin-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 rounded-lg bg-admin-accent text-slate-950 text-xs font-semibold"
                >
                  {creating ? 'Creating...' : 'Create Raffle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={`Confirm ${confirmAction?.action?.toUpperCase()} Raffle`}
        description={`Are you sure you want to ${confirmAction?.action} "${confirmAction?.raffle?.title}"? This action is logged in the audit trail.`}
        confirmLabel={confirmAction?.action ? confirmAction.action.toUpperCase() : 'Confirm'}
        danger={confirmAction?.action === 'close'}
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </AdminShell>
  );
}
