'use client';

import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAdminAuth } from '../lib/auth-context';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

interface AdminShellProps {
  title: string;
  description?: string;
  breadcrumbs?: { label: string; href?: string }[];
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminShell({
  title,
  description,
  breadcrumbs,
  actions,
  children,
}: AdminShellProps) {
  const { user, loading } = useAdminAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-admin-bg flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-xs text-admin-muted">
          <Loader2 className="w-4 h-4 animate-spin text-admin-accent" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-admin-bg text-admin-text flex">
      <AdminSidebar
        userRole={user.role}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-16' : 'lg:pl-64'
        }`}
      >
        <AdminHeader
          title={title}
          breadcrumbs={breadcrumbs}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {(description || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {description && <p className="text-xs sm:text-sm text-admin-muted">{description}</p>}
              {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
