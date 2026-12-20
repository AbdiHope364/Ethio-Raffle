'use client';

import React from 'react';
import {
  AlertTriangle,
  Inbox,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

// ==========================================
// 1. STAT CARD
// ==========================================
interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: string;
  accent?: 'emerald' | 'amber' | 'danger' | 'neutral';
}

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  accent = 'neutral',
}: StatCardProps) {
  const accentStyles = {
    emerald: 'text-admin-accent bg-admin-accent/10 border-admin-accent/25',
    amber: 'text-admin-amber bg-admin-amber/10 border-admin-amber/25',
    danger: 'text-admin-danger bg-admin-danger/10 border-admin-danger/25',
    neutral: 'text-admin-text bg-admin-elevated border-admin-border',
  }[accent];

  return (
    <div className="bg-admin-card border border-admin-border rounded-xl p-4 flex items-start justify-between gap-3">
      <div className="space-y-1 min-w-0">
        <div className="text-xs font-medium text-admin-muted truncate">{label}</div>
        <div className="text-xl sm:text-2xl font-bold text-admin-text font-mono tabular-nums truncate">
          {value}
        </div>
        {trend && <div className="text-[11px] text-admin-muted">{trend}</div>}
      </div>
      <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${accentStyles}`}>
        <Icon className="w-4 h-4" />
      </div>
    </div>
  );
}

// ==========================================
// 2. STATUS BADGE
// ==========================================
export function StatusBadge({ status }: { status: string }) {
  const normalized = (status || 'UNKNOWN').toUpperCase();
  let cls = 'bg-admin-elevated text-admin-muted border-admin-border';

  if (['ACTIVE', 'APPROVED', 'VERIFIED', 'SUCCESSFUL', 'PAID_OUT', 'COMPLETED', 'EXECUTED'].includes(normalized)) {
    cls = 'bg-admin-success/10 text-admin-success border-admin-success/30';
  } else if (['PENDING', 'UNDER_REVIEW', 'SUBMITTED', 'SCHEDULED', 'COMMITTED', 'PROCESSING', 'PENDING_VERIFICATION'].includes(normalized)) {
    cls = 'bg-admin-amber/10 text-admin-amber border-admin-amber/30';
  } else if (['REJECTED', 'SUSPENDED', 'FAILED', 'CANCELLED', 'VOIDED', 'EXPIRED'].includes(normalized)) {
    cls = 'bg-admin-danger/10 text-admin-danger border-admin-danger/30';
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold uppercase tracking-wide ${cls}`}>
      {normalized.replace(/_/g, ' ')}
    </span>
  );
}

// ==========================================
// 3. LOADING / EMPTY / ERROR STATES
// ==========================================
export function LoadingSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-admin-card border border-admin-border rounded-xl p-4 space-y-3 animate-pulse">
      <div className="h-4 bg-admin-elevated rounded w-1/4" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 bg-admin-elevated/60 rounded" />
      ))}
    </div>
  );
}

export function EmptyState({
  title = 'No records found',
  description = 'There is no data matching your current view.',
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-admin-card border border-admin-border rounded-xl p-10 text-center space-y-3">
      <div className="w-10 h-10 rounded-lg bg-admin-elevated border border-admin-border flex items-center justify-center mx-auto text-admin-muted">
        <Inbox className="w-5 h-5" />
      </div>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-admin-text">{title}</h3>
        <p className="text-xs text-admin-muted max-w-md mx-auto">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="bg-admin-danger/10 border border-admin-danger/30 rounded-xl p-6 text-center space-y-3">
      <AlertTriangle className="w-6 h-6 text-admin-danger mx-auto" />
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-admin-text">Unable to load data</h3>
        <p className="text-xs text-admin-danger">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-admin-card border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}

// ==========================================
// 4. SEARCH & FILTER & PAGINATION
// ==========================================
export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search className="w-3.5 h-3.5 text-admin-muted absolute left-3 top-1/2 -translate-y-1/2" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full sm:w-64 bg-admin-bg border border-admin-border rounded-lg pl-8 pr-3 py-2 text-xs text-admin-text placeholder:text-admin-muted/60 focus:outline-none focus:border-admin-accent"
      />
    </div>
  );
}

export function FilterDropdown({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { label: string; value: string }[];
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-admin-bg border border-admin-border rounded-lg px-3 py-2 text-xs text-admin-text focus:outline-none focus:border-admin-accent"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-admin-border text-xs text-admin-muted">
      <span>
        Page <strong className="text-admin-text">{page}</strong> of{' '}
        <strong className="text-admin-text">{totalPages}</strong>
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="p-1.5 rounded-md bg-admin-bg border border-admin-border disabled:opacity-40 hover:border-admin-accent"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="p-1.5 rounded-md bg-admin-bg border border-admin-border disabled:opacity-40 hover:border-admin-accent"
          aria-label="Next page"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ==========================================
// 5. DATA TABLE
// ==========================================
export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  emptyTitle,
  emptyDescription,
}: {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="bg-admin-card border border-admin-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-admin-border bg-admin-sidebar/60 text-[11px] font-semibold uppercase tracking-wider text-admin-muted">
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 whitespace-nowrap ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/70 text-xs">
            {data.map((row) => (
              <tr key={keyExtractor(row)} className="hover:bg-admin-elevated/40 transition-colors">
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 ${col.className || ''}`}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==========================================
// 6. CONFIRM DIALOG
// ==========================================
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70" onClick={onCancel} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md bg-admin-card border border-admin-border rounded-xl p-6 space-y-4 shadow-2xl">
        <h3 className="text-base font-bold text-admin-text">{title}</h3>
        <p className="text-xs text-admin-muted leading-relaxed">{description}</p>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2 rounded-lg bg-admin-bg border border-admin-border text-xs font-medium text-admin-text hover:bg-admin-elevated"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              danger
                ? 'bg-admin-danger hover:bg-red-600 text-white'
                : 'bg-admin-accent hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 7. CHART CARD
// ==========================================
export function ChartCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-admin-card border border-admin-border rounded-xl p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-admin-text">{title}</h3>
          {subtitle && <p className="text-xs text-admin-muted mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div>{children}</div>
    </div>
  );
}
