'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Activity, LogOut } from 'lucide-react';
import { AdminShell } from '../../components/AdminShell';
import { ChartCard, StatusBadge } from '../../components/ui';
import { useAdminAuth } from '../../lib/auth-context';
import { apiRequest } from '../../lib/api';

export default function AdminSettingsPage() {
  const { user, logout } = useAdminAuth();
  const [health, setHealth] = useState<any>(null);

  useEffect(() => {
    apiRequest<any>('/health')
      .then((res) => setHealth(res))
      .catch(() => setHealth({ status: 'error', database: 'unreachable' }));
  }, []);

  return (
    <AdminShell
      title="System Settings"
      description="Administrator profile, session security, and live API health."
      breadcrumbs={[{ label: 'Administration' }, { label: 'System Settings' }]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Administrator Profile" subtitle="Current authenticated session">
          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-admin-border/60">
              <span className="text-admin-muted">Name</span>
              <span className="font-medium text-admin-text">{user?.name || '—'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-admin-border/60">
              <span className="text-admin-muted">Phone</span>
              <span className="font-mono text-admin-text">{user?.phone}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-admin-border/60">
              <span className="text-admin-muted">Role</span>
              <StatusBadge status={user?.role || 'ADMIN'} />
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-admin-danger/10 border border-admin-danger/30 text-admin-danger text-xs font-semibold hover:bg-admin-danger/20"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out of Session</span>
              </button>
            </div>
          </div>
        </ChartCard>

        <ChartCard title="System Health" subtitle="Live NestJS API & PostgreSQL status">
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-admin-border/60">
              <span className="text-admin-muted flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-admin-accent" />
                <span>API Status</span>
              </span>
              <StatusBadge status={health?.status === 'ok' ? 'ACTIVE' : 'PENDING'} />
            </div>
            <div className="flex items-center justify-between py-2 border-b border-admin-border/60">
              <span className="text-admin-muted flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-admin-accent" />
                <span>Database</span>
              </span>
              <span className="font-mono text-admin-text">{health?.database || 'checking...'}</span>
            </div>
          </div>
        </ChartCard>
      </div>
    </AdminShell>
  );
}
