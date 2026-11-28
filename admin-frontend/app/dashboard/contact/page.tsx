'use client';

import { useRef, useState } from 'react';
import { Save, Plus, Trash2, Loader2 } from 'lucide-react';
import type { ContactInfo } from '@portfoliobharat/util';
import { useAdmin } from '../../components/AdminContext';
import { adminApi } from '../../lib/adminApi';

interface KeyedLink {
  _id: number;
  label: string;
  href: string;
}

interface KeyedAcademicId {
  _id: number;
  label: string;
  value: string;
}

function toEditableContact(contact: ContactInfo): Omit<ContactInfo, 'id' | 'updatedAt'> {
  return {
    heroName: contact.heroName,
    heroSubtitle: contact.heroSubtitle,
    position: contact.position,
    school: contact.school,
    address: contact.address,
    phone: contact.phone,
    email: contact.email,
    institution: contact.institution,
    officeFloor: contact.officeFloor,
    region: contact.region,
    mapEmbedUrl: contact.mapEmbedUrl,
    profileLinks: contact.profileLinks,
    academicIds: contact.academicIds,
  };
}

export default function ContactEditorPage() {
  const { portfolio, refreshPortfolio, notify } = useAdmin();
  if (!portfolio?.contact) return null;
  return (
    <ContactEditorForm
      initial={toEditableContact(portfolio.contact)}
      refreshPortfolio={refreshPortfolio}
      notify={notify}
    />
  );
}

function ContactEditorForm({
  initial,
  refreshPortfolio,
  notify,
}: {
  initial: Omit<ContactInfo, 'id' | 'updatedAt'>;
  refreshPortfolio: () => Promise<void>;
  notify: (type: 'success' | 'error', message: string) => void;
}) {
  const nextIdRef = useRef(initial.profileLinks.length + initial.academicIds.length + 1);
  const [form, setForm] = useState<Omit<ContactInfo, 'id' | 'updatedAt'>>(initial);
  const [links, setLinks] = useState<KeyedLink[]>(() =>
    initial.profileLinks.map((l, idx) => ({ _id: idx + 1, label: l.label, href: l.href }))
  );
  const [identifiers, setIdentifiers] = useState<KeyedAcademicId[]>(() =>
    initial.academicIds.map((a, idx) => ({
      _id: initial.profileLinks.length + idx + 1,
      label: a.label,
      value: a.value,
    }))
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Omit<ContactInfo, 'id' | 'updatedAt'> = {
        ...form,
        profileLinks: links.map(({ label, href }) => ({ label: label.trim(), href: href.trim() })),
        academicIds: identifiers.map(({ label, value }) => ({
          label: label.trim(),
          value: value.trim(),
        })),
      };
      await adminApi.updateContact(payload);
      await refreshPortfolio();
      notify('success', 'Contact information updated successfully.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save contact info');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Contact Information</h1>
          <p className="text-sm text-slate-600">
            Update phone number, email address, office address, office floor, map URL, and academic profiles.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60 transition cursor-pointer shrink-0"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? 'Saving...' : 'Save Contact'}</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Phone Number</label>
          <input
            type="text"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-1">Office Address</label>
          <textarea
            rows={2}
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Office Floor</label>
          <input
            type="text"
            required
            value={form.officeFloor}
            onChange={(e) => setForm({ ...form, officeFloor: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Google Maps Embed URL</label>
          <input
            type="url"
            required
            value={form.mapEmbedUrl}
            onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      {/* Academic Links */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-slate-900">Academic Profiles (Google Scholar, ResearchGate, ORCID)</h2>
          <button
            type="button"
            onClick={() => {
              const id = nextIdRef.current++;
              setLinks((prev) => [...prev, { _id: id, label: '', href: 'https://' }]);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Link
          </button>
        </div>
        {links.map((link) => (
          <div key={link._id} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto] items-center">
            <input
              type="text"
              required
              placeholder="Platform (e.g. Google Scholar)"
              value={link.label}
              onChange={(e) => {
                const val = e.target.value;
                setLinks((prev) =>
                  prev.map((item) => (item._id === link._id ? { ...item, label: val } : item))
                );
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="url"
              required
              placeholder="https://..."
              value={link.href}
              onChange={(e) => {
                const val = e.target.value;
                setLinks((prev) =>
                  prev.map((item) => (item._id === link._id ? { ...item, href: val } : item))
                );
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              aria-label="Remove profile link"
              onClick={() => setLinks((prev) => prev.filter((item) => item._id !== link._id))}
              className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Academic IDs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-slate-900">Academic Identifiers (Researcher ID / Scopus ID)</h2>
          <button
            type="button"
            onClick={() => {
              const id = nextIdRef.current++;
              setIdentifiers((prev) => [...prev, { _id: id, label: '', value: '' }]);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Identifier
          </button>
        </div>
        {identifiers.map((item) => (
          <div key={item._id} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] items-center">
            <input
              type="text"
              required
              placeholder="ID Name (e.g. Scopus ID)"
              value={item.label}
              onChange={(e) => {
                const val = e.target.value;
                setIdentifiers((prev) =>
                  prev.map((row) => (row._id === item._id ? { ...row, label: val } : row))
                );
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="ID Value"
              value={item.value}
              onChange={(e) => {
                const val = e.target.value;
                setIdentifiers((prev) =>
                  prev.map((row) => (row._id === item._id ? { ...row, value: val } : row))
                );
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              aria-label="Remove academic identifier"
              onClick={() =>
                setIdentifiers((prev) => prev.filter((row) => row._id !== item._id))
              }
              className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </form>
  );
}
