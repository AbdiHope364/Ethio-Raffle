'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Dices, ShieldCheck, Camera, Play, RefreshCw } from 'lucide-react';
import { AdminShell } from '../../components/AdminShell';
import {
  DataTable,
  StatusBadge,
  LoadingSkeleton,
  ErrorState,
  ConfirmDialog,
} from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminDrawsPage() {
  const [draws, setDraws] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmOp, setConfirmOp] = useState<{
    drawId: string;
    op: 'snapshot' | 'execute';
  } | null>(null);
  const [opLoading, setOpLoading] = useState(false);

  const loadDraws = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<any>('/admin/reports/draw');
      const list = res?.data?.draws || res?.data || [];
      setDraws(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load draw records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDraws();
  }, [loadDraws]);

  const handleConfirmOp = async () => {
    if (!confirmOp) return;
    setOpLoading(true);
    try {
      await apiRequest(`/draws/${confirmOp.drawId}/${confirmOp.op}`, {
        method: 'POST',
      });
      setConfirmOp(null);
      await loadDraws();
    } catch (err: any) {
      setError(err?.message || `Failed to ${confirmOp.op} draw.`);
      setConfirmOp(null);
    } finally {
      setOpLoading(false);
    }
  };

  return (
    <AdminShell
      title="Draw Management"
      description="Cryptographic SHA-256 commit-reveal draw preparation, Merkle snapshots, and execution."
      breadcrumbs={[{ label: 'Operations' }, { label: 'Draw Management' }]}
      actions={
        <button
          type="button"
          onClick={loadDraws}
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
        <ErrorState message={error} onRetry={loadDraws} />
      ) : (
        <DataTable
          data={draws}
          keyExtractor={(d) => d.id}
          emptyTitle="No draws scheduled"
          emptyDescription="Draws will appear here once commitments are created for closed raffles."
          columns={[
            {
              key: 'id',
              header: 'Draw ID',
              render: (d) => <span className="font-mono text-admin-muted">{String(d.id).slice(0, 8)}...</span>,
            },
            {
              key: 'raffle',
              header: 'Raffle',
              render: (d) => <span className="font-medium text-admin-text">{d.raffle?.title || d.raffleId}</span>,
            },
            {
              key: 'commitment',
              header: 'SHA-256 Commitment',
              render: (d) => (
                <span className="font-mono text-[11px] text-admin-muted">
                  {d.commitment?.secretSeedHash
                    ? `${d.commitment.secretSeedHash.slice(0, 16)}...`
                    : 'Pending'}
                </span>
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: (d) => <StatusBadge status={d.status} />,
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (d) => (
                <div className="flex items-center gap-1.5">
                  {d.status === 'SCHEDULED' && (
                    <button
                      type="button"
                      onClick={() => setConfirmOp({ drawId: d.id, op: 'snapshot' })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-admin-amber/10 text-admin-amber text-[11px] font-semibold"
                    >
                      <Camera className="w-3 h-3" />
                      <span>Snapshot</span>
                    </button>
                  )}
                  {d.status === 'COMMITTED' && (
                    <button
                      type="button"
                      onClick={() => setConfirmOp({ drawId: d.id, op: 'execute' })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-admin-accent/15 text-admin-accent text-[11px] font-semibold"
                    >
                      <Play className="w-3 h-3" />
                      <span>Execute Draw</span>
                    </button>
                  )}
                  {d.status === 'EXECUTED' && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-admin-success font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>
              ),
            },
          ]}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmOp)}
        title={confirmOp?.op === 'execute' ? 'Execute Provably Fair Draw' : 'Generate Ticket Snapshot'}
        description={
          confirmOp?.op === 'execute'
            ? 'This will reveal the pre-committed seed, compute the winning ticket(s) via the Draw Engine, and lock winners in the database. This action cannot be undone.'
            : 'This will build the Merkle tree root of all eligible sold tickets.'
        }
        confirmLabel={confirmOp?.op === 'execute' ? 'Execute Draw' : 'Take Snapshot'}
        loading={opLoading}
        onConfirm={handleConfirmOp}
        onCancel={() => setConfirmOp(null)}
      />
    </AdminShell>
  );
}
