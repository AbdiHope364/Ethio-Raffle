'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Banknote, Receipt, Scale, RefreshCw } from 'lucide-react';
import { formatETB } from '@raffle/utils';
import { AdminShell } from '../../components/AdminShell';
import { StatCard, LoadingSkeleton, ErrorState, ChartCard } from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminFinanceOverviewPage() {
  const [stats, setStats] = useState<any>(null);
  const [reconciliation, setReconciliation] = useState<any>(null);
  const [taxConfig, setTaxConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFinance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, reconRes, taxRes] = await Promise.all([
        apiRequest<any>('/admin/dashboard-stats'),
        apiRequest<any>('/ledger/admin/reconciliation'),
        apiRequest<any>('/ledger/admin/tax-config'),
      ]);
      setStats(statsRes?.data || null);
      setReconciliation(reconRes?.data || null);
      setTaxConfig(taxRes?.data || null);
    } catch (err: any) {
      setError(err?.message || 'Failed to load financial overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFinance();
  }, [loadFinance]);

  return (
    <AdminShell
      title="Financial Overview"
      description="Gross transaction revenue, ERCA VAT accruals, and double-entry ledger health."
      breadcrumbs={[{ label: 'Finance' }, { label: 'Financial Overview' }]}
      actions={
        <button
          type="button"
          onClick={loadFinance}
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
        <ErrorState message={error} onRetry={loadFinance} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              label="Gross Transaction Revenue"
              value={formatETB(stats?.totalSales ?? 0)}
              icon={Banknote}
              accent="emerald"
            />
            <StatCard
              label="VAT Accrued (ERCA)"
              value={formatETB(stats?.applicableTax ?? 0)}
              icon={Receipt}
              accent="amber"
            />
            <StatCard
              label="Reconciliation Status"
              value={reconciliation?.isBalanced ? 'BALANCED' : 'CHECK REQUIRED'}
              icon={Scale}
              accent={reconciliation?.isBalanced ? 'emerald' : 'danger'}
            />
          </div>

          {taxConfig && (
            <ChartCard
              title="Active Tax & Platform Fee Policy"
              subtitle={taxConfig.name}
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <div className="text-admin-muted">VAT Rate</div>
                  <div className="font-mono font-bold text-admin-text mt-0.5">{taxConfig.ratePercent}%</div>
                </div>
                <div>
                  <div className="text-admin-muted">Fee Mode</div>
                  <div className="font-mono font-bold text-admin-text mt-0.5">{taxConfig.feeMode}</div>
                </div>
                <div>
                  <div className="text-admin-muted">Platform Fee</div>
                  <div className="font-mono font-bold text-admin-text mt-0.5">{taxConfig.platformFeePercent}%</div>
                </div>
                <div>
                  <div className="text-admin-muted">Prize Tax Threshold</div>
                  <div className="font-mono font-bold text-admin-text mt-0.5">{formatETB(taxConfig.thresholdAmount ?? 1000)}</div>
                </div>
              </div>
            </ChartCard>
          )}
        </div>
      )}
    </AdminShell>
  );
}
