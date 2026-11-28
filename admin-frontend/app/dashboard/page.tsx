'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Compass,
  FolderKanban,
  Users,
  BookOpen,
  Award,
  Mic2,
  UserCircle,
  Phone,
  DatabaseZap,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { useAdmin } from '../components/AdminContext';
import { adminApi } from '../lib/adminApi';

export default function DashboardOverviewPage() {
  const { portfolio, dbConfigured, refreshPortfolio, notify } = useAdmin();
  const [seeding, setSeeding] = useState(false);

  if (!portfolio) return null;

  const stats = [
    {
      label: 'Research Areas',
      count: portfolio.researchAreas.length,
      href: '/dashboard/research-areas',
      icon: Compass,
      color: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    {
      label: 'Sponsored Projects',
      count: portfolio.projects.length,
      href: '/dashboard/projects',
      icon: FolderKanban,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    {
      label: 'Group Members & Alumni',
      count: portfolio.researchGroup.members.length,
      href: '/dashboard/research-group',
      icon: Users,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      label: 'Publications & Reports',
      count: portfolio.publications.items.length,
      href: '/dashboard/publications',
      icon: BookOpen,
      color: 'bg-violet-50 text-violet-700 border-violet-200',
    },
    {
      label: 'Awards & Activities',
      count: portfolio.professionalActivities.length,
      href: '/dashboard/activities',
      icon: Award,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      label: 'Talks & Training',
      count: portfolio.talksAndTraining.length,
      href: '/dashboard/talks',
      icon: Mic2,
      color: 'bg-rose-50 text-rose-700 border-rose-200',
    },
  ];

  const handleSeed = async (force: boolean) => {
    if (
      force &&
      !window.confirm(
        'Reset and re-seed all portfolio tables in Neon DB with the baseline data? Custom edits will be overwritten.'
      )
    ) {
      return;
    }
    setSeeding(true);
    try {
      const res = await adminApi.seedDatabase(force);
      await refreshPortfolio();
      notify(
        'success',
        res.seeded
          ? 'Neon PostgreSQL database initialized and seeded successfully.'
          : 'Database already contains data. Use Force Reseed if you want to restore defaults.'
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Seed failed');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage all portfolio sections, media assets, publications, and contact details.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void handleSeed(false)}
            disabled={seeding || !dbConfigured}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition cursor-pointer"
          >
            <DatabaseZap className="h-4 w-4 text-sky-600" />
            <span>Seed If Empty</span>
          </button>
          <button
            onClick={() => void handleSeed(true)}
            disabled={seeding || !dbConfigured}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 transition cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${seeding ? 'animate-spin' : ''}`} />
            <span>Restore Default Data</span>
          </button>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-sky-300 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl border p-2.5 ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition" />
              </div>
              <p className="mt-4 text-3xl font-black text-slate-900">
                {stat.count}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {stat.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Quick Profile & Contact Links */}
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/dashboard/profile"
          className="rounded-2xl border border-slate-200 bg-white p-6 hover:border-sky-300 hover:shadow-md transition flex items-start gap-4"
        >
          <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-sky-700">
            <UserCircle className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-slate-900">Profile Picture &amp; Hero</h3>
            <p className="mt-1 text-xs text-slate-600 leading-5">
              Update profile photo, bio, designation, focus tags, NPTEL SWAYAM link, and header logos.
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/contact"
          className="rounded-2xl border border-slate-200 bg-white p-6 hover:border-sky-300 hover:shadow-md transition flex items-start gap-4"
        >
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-emerald-700">
            <Phone className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-slate-900">Contact &amp; Academic Profiles</h3>
            <p className="mt-1 text-xs text-slate-600 leading-5">
              Edit office address, phone number, email, Google Scholar / ORCID links, and map location.
            </p>
          </div>
        </Link>
      </div>

      {/* System Status Footer */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
        <div>
          <span className="font-semibold text-slate-800">Neon PostgreSQL: </span>
          {dbConfigured ? 'Connected & Active' : 'Pending DATABASE_URL configuration'}
        </div>
        <div>
          <span className="font-semibold text-slate-800">Admin Authentication: </span>
          Password-based JWT session active
        </div>
      </div>
    </div>
  );
}
