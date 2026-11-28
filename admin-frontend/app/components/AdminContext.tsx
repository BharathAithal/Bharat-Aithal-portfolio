'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import type { PortfolioBundle } from '@portfoliobharat/util';
import { ApiError, adminApi } from '../lib/adminApi';

interface ToastItem {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface AdminContextValue {
  adminEmail: string;
  authenticated: boolean;
  portfolio: PortfolioBundle | null;
  dbConfigured: boolean;
  smtpConfigured: boolean;
  loading: boolean;
  dataError: string;
  refreshPortfolio: () => Promise<void>;
  notify: (type: 'success' | 'error', message: string) => void;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);
const emptySubscribe = () => () => {};

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const router = useRouter();
  const [adminEmail, setAdminEmail] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [portfolio, setPortfolio] = useState<PortfolioBundle | null>(null);
  const [dbConfigured, setDbConfigured] = useState(false);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timerId of timers) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    const timerId = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
    timersRef.current.push(timerId);
  }, []);

  const refreshPortfolio = useCallback(async () => {
    try {
      const [bundle, health] = await Promise.all([
        adminApi.getPortfolio(),
        adminApi.getHealth(),
      ]);
      setPortfolio(bundle);
      setDbConfigured(health.dbConfigured);
      setSmtpConfigured(health.smtpConfigured);
      setDataError('');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to load portfolio data from backend.';
      setDataError(msg);
      throw err;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await adminApi.getMe();
        if (!active) return;
        if (!me.authenticated || !me.admin?.email) {
          router.replace('/login');
          return;
        }
        setAdminEmail(me.admin.email);
        setAuthenticated(true);
        try {
          await refreshPortfolio();
        } catch {
          // Keep user on dashboard with Retry banner instead of redirect loop
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          router.replace('/login');
        } else {
          setAuthenticated(false);
          router.replace('/login');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshPortfolio, router]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setAuthenticated(false);
      router.replace('/login');
    };
    window.addEventListener('admin:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('admin:unauthorized', handleUnauthorized);
    };
  }, [router]);

  const logout = useCallback(async () => {
    try {
      await adminApi.logout();
    } catch {
      // Ignore network failure during logout and exit cleanly
    } finally {
      setAuthenticated(false);
      router.replace('/login');
    }
  }, [router]);

  if (!hydrated) {
    return null;
  }

  return (
    <AdminContext.Provider
      value={{
        adminEmail,
        authenticated,
        portfolio,
        dbConfigured,
        smtpConfigured,
        loading,
        dataError,
        refreshPortfolio,
        notify,
        logout,
      }}
    >
      {children}

      {/* Floating Toasts */}
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-50 flex flex-col gap-2 sm:max-w-sm"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-lg backdrop-blur ${
              t.type === 'success'
                ? 'border-emerald-200 bg-emerald-50/95 text-emerald-900'
                : 'border-rose-200 bg-rose-50/95 text-rose-900'
            }`}
          >
            {t.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
            )}
            <p className="text-sm font-medium flex-1">{t.message}</p>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
