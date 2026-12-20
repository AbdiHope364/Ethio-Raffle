'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '../../components/AdminShell';
import { ChartCard, ErrorState, LoadingSkeleton, StatusBadge } from '../../components/ui';
import { apiRequest } from '../../lib/api';

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    apiRequest<{ data: any[] }>('/admin/roles')
      .then((res) => setRoles(res.data || []))
      .catch((err) => setError(err?.message || 'Failed to load role configuration.'))
      .finally(() => setLoading(false));
  }, []);
  return (
    <AdminShell
      title="Roles & Permissions"
      description="Server-enforced RBAC role matrix across EthioLuck Admin Console."
      breadcrumbs={[{ label: 'Administration' }, { label: 'Roles & Permissions' }]}
    >
      {loading ? <LoadingSkeleton rows={6} /> : error ? <ErrorState message={error} /> : (
        <ChartCard title="Configured RBAC Roles" subtitle="Enforced by JwtAuthGuard and RolesGuard on the NestJS API">
          {roles.length === 0 ? (
            <p className="text-xs text-admin-muted py-4">No role records are configured in the database.</p>
          ) : (
            <div className="divide-y divide-admin-border">
              {roles.map((role) => (
                <div key={role.id} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs">
                  <StatusBadge status={role.name} />
                  <div className="sm:text-right max-w-xl">
                    {role.description && <p className="text-admin-muted">{role.description}</p>}
                    {role.permissions?.length > 0 && (
                      <p className="mt-1 text-[10px] font-mono text-admin-muted">
                        {role.permissions.map((item: any) => item.permission?.key).filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ChartCard>
      )}
    </AdminShell>
  );
}
