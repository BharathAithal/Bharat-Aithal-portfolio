'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  UserCircle,
  Phone,
  Compass,
  FolderKanban,
  Users,
  BookOpen,
  Award,
  Mic2,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Database,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { AdminProvider, useAdmin } from '../components/AdminContext';

const navLinks = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/profile', label: 'Profile & Hero', icon: UserCircle },
  { href: '/dashboard/contact', label: 'Contact Info', icon: Phone },
  { href: '/dashboard/research-areas', label: 'Research Areas', icon: Compass },
  { href: '/dashboard/projects', label: 'Projects', icon: FolderKanban },
  { href: '/dashboard/research-group', label: 'Research Group', icon: Users },
  { href: '/dashboard/publications', label: 'Publications & Covers', icon: BookOpen },
  { href: '/dashboard/activities', label: 'Awards & Activities', icon: Award },
  { href: '/dashboard/talks', label: 'Talks & Training', icon: Mic2 },
];

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    adminEmail,
    authenticated,
    dbConfigured,
    loading,
    dataError,
    refreshPortfolio,
    logout,
  } = useAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const mainSiteUrl =
    process.env.NEXT_PUBLIC_MAIN_SITE_URL || 'http://localhost:3000';

  useEffect(() => {
    if (!sidebarOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sidebarOpen]);

  if (loading || !authenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
        <p className="text-sm font-medium text-slate-600">
          Loading Admin Portal...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-68 shrink-0 border-r border-slate-200 bg-white flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-700">
              EURG Admin
            </p>
            <h2 className="text-base font-black tracking-tight text-slate-900">
              Bharath H Aithal
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-sky-50 text-sky-700 font-semibold shadow-2xs border border-sky-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs">
            <Database
              className={`h-3.5 w-3.5 ${
                dbConfigured ? 'text-emerald-600' : 'text-amber-600'
              }`}
            />
            <span className="font-medium text-slate-600">
              {dbConfigured ? 'Neon DB Connected' : 'Neon DB Not Configured'}
            </span>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Signed in as
            </p>
            <p className="text-xs font-semibold text-slate-800 truncate">
              {adminEmail}
            </p>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col lg:pl-68">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/85 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-slate-700">
              {navLinks.find((l) => l.href === pathname)?.label || 'Dashboard'}
            </span>
          </div>

          <a
            href={mainSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 transition"
          >
            <span>View Live Portfolio</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {dataError && (
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-900">
              <div>
                <p className="font-bold">Could not load latest portfolio data</p>
                <p className="mt-0.5 text-xs">{dataError}</p>
              </div>
              <button
                type="button"
                onClick={() => void refreshPortfolio().catch(() => {})}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}
          {!dbConfigured && !dataError && (
            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
              <p className="font-bold">Neon PostgreSQL Database Not Connected</p>
              <p className="mt-1 text-xs leading-5">
                Currently previewing fallback data. Configure{' '}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  DATABASE_URL
                </code>{' '}
                with your Neon DB connection string in{' '}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  backend/.env
                </code>{' '}
                to enable live persistent writes and image uploads.
              </p>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminProvider>
      <DashboardShell>{children}</DashboardShell>
    </AdminProvider>
  );
}
