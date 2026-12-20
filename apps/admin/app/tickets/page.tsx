'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminShell } from '../../components/AdminShell';
import {
  DataTable,
  StatusBadge,
  SearchInput,
  FilterDropdown,
  LoadingSkeleton,
  ErrorState,
} from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminTicketsPage() {
  const [raffles, setRaffles] = useState<any[]>([]);
  const [selectedRaffleId, setSelectedRaffleId] = useState<string>('');
  const [pool, setPool] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const loadRaffles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/raffles');
      const list = Array.isArray(res) ? res : res?.data || res?.raffles || [];
      setRaffles(list);
      if (list.length > 0 && !selectedRaffleId) {
        setSelectedRaffleId(list[0].id);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load raffles.');
    } finally {
      setLoading(false);
    }
  }, [selectedRaffleId]);

  const loadPool = useCallback(async (raffleId: string) => {
    if (!raffleId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>(`/tickets/pool/${raffleId}?offset=1&limit=100`);
      setPool(res?.data?.pool || []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load ticket pool.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRaffles();
  }, [loadRaffles]);

  useEffect(() => {
    if (selectedRaffleId) {
      loadPool(selectedRaffleId);
    }
  }, [selectedRaffleId, loadPool]);

  const filtered = useMemo(() => {
    return pool.filter((t) => {
      const matchesSearch = !search.trim() || String(t.ticketNumber).includes(search.trim());
      const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [pool, search, statusFilter]);

  return (
    <AdminShell
      title="Ticket Management"
      description="Inspect serialized ticket pools, reservations, and sold ticket statuses."
      breadcrumbs={[{ label: 'Operations' }, { label: 'Tickets' }]}
      actions={
        <button
          type="button"
          onClick={() => selectedRaffleId && loadPool(selectedRaffleId)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-admin-card border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select Raffle"
            value={selectedRaffleId}
            onChange={(e) => setSelectedRaffleId(e.target.value)}
            className="bg-admin-bg border border-admin-border rounded-lg px-3 py-2 text-xs text-admin-text focus:outline-none focus:border-admin-accent"
          >
            {raffles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
          <SearchInput value={search} onChange={setSearch} placeholder="Search ticket #..." />
        </div>

        <FilterDropdown
          label="Ticket Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: 'All Statuses', value: 'ALL' },
            { label: 'Available', value: 'AVAILABLE' },
            { label: 'Reserved', value: 'RESERVED' },
            { label: 'Sold', value: 'SOLD' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadPool(selectedRaffleId)} />
      ) : (
        <DataTable
          data={filtered}
          keyExtractor={(t) => t.ticketNumber}
          emptyTitle="No tickets found"
          emptyDescription="Select a raffle or adjust your filters."
          columns={[
            {
              key: 'ticketNumber',
              header: 'Ticket Number',
              render: (t) => <span className="font-mono font-semibold text-admin-text">#{t.ticketNumber}</span>,
            },
            {
              key: 'status',
              header: 'Status',
              render: (t) => <StatusBadge status={t.status} />,
            },
            {
              key: 'expiresInSeconds',
              header: 'Hold TTL',
              render: (t) => (
                <span className="font-mono text-admin-muted">
                  {t.expiresInSeconds ? `${t.expiresInSeconds}s` : '—'}
                </span>
              ),
            },
          ]}
        />
      )}
    </AdminShell>
  );
}
