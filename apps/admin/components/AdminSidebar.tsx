'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Ticket,
  Dices,
  Trophy,
  Gift,
  Users,
  Store,
  UserCheck,
  Wallet,
  ArrowLeftRight,
  BookOpen,
  Banknote,
  Briefcase,
  Receipt,
  Scale,
  ShieldCheck,
  Flag,
  AlertTriangle,
  FileText,
  Lock,
  UserCog,
  KeyRound,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Bell,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: string[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Raffles', href: '/raffles', icon: Gift },
      { label: 'Draw Management', href: '/draws', icon: Dices, roles: ['SUPER_ADMIN', 'ADMIN', 'DRAW_ADMIN'] },
      { label: 'Tickets', href: '/tickets', icon: Ticket },
      { label: 'Winners', href: '/winners', icon: Trophy },
      { label: 'Prize Redemptions', href: '/redemptions', icon: Gift },
    ],
  },
  {
    title: 'People Management',
    items: [
      { label: 'Customers', href: '/customers', icon: Users },
      { label: 'Sellers', href: '/sellers', icon: Store },
      { label: 'Agents', href: '/agents', icon: UserCheck },
    ],
  },
  {
    title: 'Finance',
    items: [
      { label: 'Financial Overview', href: '/finance', icon: Wallet, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'AUDITOR'] },
      { label: 'Transactions', href: '/finance/transactions', icon: ArrowLeftRight, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'AUDITOR'] },
      { label: 'Accounting Ledger', href: '/finance/ledger', icon: BookOpen, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'AUDITOR'] },
      { label: 'Seller Payouts', href: '/finance/payouts', icon: Banknote, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN'] },
      { label: 'Agent Wallets', href: '/finance/agent-wallets', icon: Briefcase, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN'] },
      { label: 'VAT Reports', href: '/finance/vat', icon: Receipt, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'AUDITOR'] },
      { label: 'Reconciliation', href: '/finance/reconciliation', icon: Scale, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'AUDITOR'] },
    ],
  },
  {
    title: 'Governance & Security',
    items: [
      { label: 'Governance Overview', href: '/governance', icon: ShieldCheck },
      { label: 'KYC Verification', href: '/governance/kyc', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'ADMIN', 'KYC_ADMIN', 'COMPLIANCE_ADMIN'] },
      { label: 'Moderation', href: '/governance/moderation', icon: Flag, roles: ['SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_ADMIN'] },
      { label: 'Risk Management', href: '/governance/risk', icon: AlertTriangle, roles: ['SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_ADMIN', 'AUDITOR'] },
      { label: 'Audit Logs', href: '/governance/audit-logs', icon: FileText, roles: ['SUPER_ADMIN', 'ADMIN', 'AUDITOR', 'COMPLIANCE_ADMIN'] },
      { label: 'Privacy Requests', href: '/governance/privacy', icon: Lock, roles: ['SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_ADMIN'] },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Team Management', href: '/team', icon: UserCog, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { label: 'Roles & Permissions', href: '/roles', icon: KeyRound, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { label: 'Notifications', href: '/notifications', icon: Bell, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'KYC_ADMIN', 'DRAW_ADMIN'] },
      { label: 'System Settings', href: '/settings', icon: Settings, roles: ['SUPER_ADMIN', 'ADMIN'] },
    ],
  },
];

interface AdminSidebarProps {
  userRole?: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  userRole,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (title: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const canAccess = (item: NavItem) => {
    if (!item.roles || item.roles.length === 0) return true;
    if (!userRole) return false;
    return item.roles.includes(userRole);
  };

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full bg-admin-sidebar border-r border-admin-border select-none">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-admin-border shrink-0">
        <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-admin-accent/15 border border-admin-accent/40 flex items-center justify-center text-admin-accent font-bold text-sm shrink-0">
            E
          </div>
          {(!collapsed || isMobile) && (
            <div className="truncate">
              <div className="text-sm font-bold text-admin-text leading-tight">EthioLuck</div>
              <div className="text-[10px] font-semibold text-admin-accent uppercase tracking-wider">
                Admin Console
              </div>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-md text-admin-muted hover:text-admin-text hover:bg-admin-card"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1.5 rounded-md text-admin-muted hover:text-admin-text hover:bg-admin-card transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5">
        {ADMIN_NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(canAccess);
          if (visibleItems.length === 0) return null;
          const isGroupCollapsed = collapsedGroups[group.title];

          return (
            <div key={group.title} className="space-y-1">
              {(!collapsed || isMobile) && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.title)}
                  className="w-full px-2.5 py-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-admin-muted hover:text-admin-text"
                >
                  <span>{group.title}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isGroupCollapsed ? '-rotate-90' : ''
                    }`}
                  />
                </button>
              )}

              {(!isGroupCollapsed || (collapsed && !isMobile)) && (
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.href === '/'
                        ? pathname === '/'
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={isMobile ? onCloseMobile : undefined}
                        title={collapsed && !isMobile ? item.label : undefined}
                        className={`flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-admin-accent/15 text-admin-accent border border-admin-accent/30'
                            : 'text-admin-muted hover:text-admin-text hover:bg-admin-card border border-transparent'
                        } ${collapsed && !isMobile ? 'justify-center' : ''}`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block fixed top-0 left-0 bottom-0 z-30 transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
