'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Menu,
  Search,
  Bell,
  LogOut,
  User,
  ChevronRight,
  Settings,
} from 'lucide-react';
import { useAdminAuth } from '../lib/auth-context';

interface AdminHeaderProps {
  title: string;
  breadcrumbs?: { label: string; href?: string }[];
  onOpenMobileMenu: () => void;
}

export function AdminHeader({ title, breadcrumbs = [], onOpenMobileMenu }: AdminHeaderProps) {
  const { user, logout } = useAdminAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const initials = (user?.name || user?.phone || 'A')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 h-16 bg-admin-sidebar/95 backdrop-blur border-b border-admin-border px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu + Page Title & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-admin-muted hover:text-admin-text hover:bg-admin-card"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          {breadcrumbs.length > 0 && (
            <div className="flex items-center gap-1 text-[11px] text-admin-muted truncate">
              <Link href="/" className="hover:text-admin-text">
                Admin
              </Link>
              {breadcrumbs.map((b, idx) => (
                <React.Fragment key={idx}>
                  <ChevronRight className="w-3 h-3 shrink-0" />
                  {b.href ? (
                    <Link href={b.href} className="hover:text-admin-text truncate">
                      {b.label}
                    </Link>
                  ) : (
                    <span className="text-admin-text truncate">{b.label}</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
          <h1 className="text-sm sm:text-base font-bold text-admin-text truncate">{title}</h1>
        </div>
      </div>

      {/* Right: Search, Notifications, Profile Menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global Search */}
        <div className="hidden md:flex items-center relative">
          <Search className="w-3.5 h-3.5 text-admin-muted absolute left-3" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search raffles, tickets, IDs..."
            className="w-56 lg:w-64 bg-admin-bg border border-admin-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-admin-text placeholder:text-admin-muted/60 focus:outline-none focus:border-admin-accent"
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            className="p-2 rounded-lg bg-admin-card border border-admin-border text-admin-muted hover:text-admin-text relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 bg-admin-card border border-admin-border rounded-xl shadow-xl p-3 space-y-2 z-40">
              <div className="flex items-center justify-between pb-2 border-b border-admin-border">
                <span className="text-xs font-semibold text-admin-text">Notifications</span>
                <Link
                  href="/notifications"
                  onClick={() => setShowNotifications(false)}
                  className="text-[11px] text-admin-accent hover:underline"
                >
                  View all
                </Link>
              </div>
              <p className="text-xs text-admin-muted py-3 text-center">
                No unread system notifications.
              </p>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-lg bg-admin-card border border-admin-border hover:border-admin-accent/40 transition-colors"
          >
            <div className="w-7 h-7 rounded-md bg-admin-accent/15 text-admin-accent font-bold text-xs flex items-center justify-center">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-admin-text leading-tight">
                {user?.name || user?.phone || 'Administrator'}
              </div>
              <div className="text-[10px] font-medium text-admin-accent uppercase tracking-wide">
                {user?.role || 'ADMIN'}
              </div>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-admin-card border border-admin-border rounded-xl shadow-xl py-1.5 z-40">
              <div className="px-3 py-2 border-b border-admin-border">
                <div className="text-xs font-semibold text-admin-text truncate">
                  {user?.name || 'Administrator'}
                </div>
                <div className="text-[11px] text-admin-muted truncate">{user?.phone}</div>
              </div>
              <Link
                href="/settings"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs text-admin-muted hover:text-admin-text hover:bg-admin-elevated"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Settings &amp; Security</span>
              </Link>
              <Link
                href="/settings"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs text-admin-muted hover:text-admin-text hover:bg-admin-elevated"
              >
                <User className="w-3.5 h-3.5" />
                <span>Profile</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-admin-danger hover:bg-admin-danger/10"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
