'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { apiRequest, setStoredToken, clearStoredToken, getStoredToken, ApiError } from './api';

export interface AdminUser {
  id: string;
  phone: string;
  email?: string;
  name?: string;
  fullName?: string;
  role: string;
  isVerified: boolean;
  createdAt?: string;
}

const ALLOWED_ADMIN_ROLES = new Set([
  'SUPER_ADMIN',
  'ADMIN',
  'FINANCE_ADMIN',
  'KYC_ADMIN',
  'DRAW_ADMIN',
]);

interface AdminAuthContextType {
  user: AdminUser | null;
  loading: boolean;
  error: string | null;
  login: (phone: string, password: string, remember?: boolean) => Promise<{ mfaRequired?: boolean }>;
  verifyMfa: (code: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const normalizeAdminUser = (profile: AdminUser): AdminUser => ({
  ...profile,
  name: profile.name?.trim() || profile.fullName?.trim() || profile.phone,
});

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingMfaToken, setPendingMfaToken] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const refreshSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const profile = await apiRequest<AdminUser>('/auth/me');
      if (!profile || !ALLOWED_ADMIN_ROLES.has(profile.role)) {
        clearStoredToken();
        setUser(null);
        setError('Access denied: Administrator privileges required.');
      } else {
        setUser(normalizeAdminUser(profile));
        setError(null);
      }
    } catch (err) {
      clearStoredToken();
      setUser(null);
      if (err instanceof ApiError && err.status === 401) {
        setError('Session expired. Please sign in again.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  // Protect all non-login routes
  useEffect(() => {
    if (loading) return;
    const isLoginRoute = pathname === '/login';
    if (!user && !isLoginRoute) {
      router.replace('/login');
    } else if (user && isLoginRoute) {
      router.replace('/');
    }
  }, [user, loading, pathname, router]);

  const login = async (phone: string, password: string, remember: boolean = true) => {
    setError(null);
    const res = await apiRequest<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    });

    if (res?.mfaRequired) {
      setPendingMfaToken(res.mfaToken || null);
      return { mfaRequired: true };
    }

    if (!res?.accessToken || !res?.user) {
      throw new Error('Invalid authentication response from server.');
    }

    if (!ALLOWED_ADMIN_ROLES.has(res.user.role)) {
      throw new Error('Access denied: Your account does not have administrator privileges.');
    }

    setStoredToken(res.accessToken, remember);
    setUser(normalizeAdminUser(res.user));
    router.replace('/');
    return { mfaRequired: false };
  };

  const verifyMfa = async (code: string) => {
    if (!pendingMfaToken) {
      throw new Error('MFA session is missing or has expired. Please sign in again.');
    }

    const res = await apiRequest<any>('/auth/mfa/verify', {
      method: 'POST',
      body: JSON.stringify({ code, mfaToken: pendingMfaToken }),
    });

    if (!res?.accessToken || !res?.user) {
      throw new Error('MFA verification failed.');
    }

    if (!ALLOWED_ADMIN_ROLES.has(res.user.role)) {
      throw new Error('Access denied: Your account does not have administrator privileges.');
    }

    setStoredToken(res.accessToken, true);
    setUser(normalizeAdminUser(res.user));
    setPendingMfaToken(null);
    router.replace('/');
  };

  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Proceed with local session cleanup even if network call fails
    } finally {
      clearStoredToken();
      setUser(null);
      router.replace('/login');
    }
  };

  return (
    <AdminAuthContext.Provider
      value={{ user, loading, error, login, verifyMfa, logout, refreshSession }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
