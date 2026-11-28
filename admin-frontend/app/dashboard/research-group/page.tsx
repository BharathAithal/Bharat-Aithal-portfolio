'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, User } from 'lucide-react';
import {
  resolveImageUrl,
  type ResearchGroupCategory,
  type ResearchGroupMember,
} from '@portfoliobharat/util';
import { useAdmin } from '../../components/AdminContext';
import AdminModal from '../../components/AdminModal';
import ImageUploader from '../../components/ImageUploader';
import SelectDropdown, { type SelectOption } from '../../components/SelectDropdown';
import { adminApi } from '../../lib/adminApi';

const CATEGORIES: { key: ResearchGroupCategory; label: string; dotClass: string }[] = [
  { key: 'DOCTORAL', label: 'Doctoral Students', dotClass: 'bg-sky-500' },
  { key: 'POSTDOC', label: 'Postdoc Fellows', dotClass: 'bg-indigo-500' },
  { key: 'PREDOC', label: 'Predoc Fellows', dotClass: 'bg-violet-500' },
  { key: 'ALUMNI_PG', label: 'Alumni (PG)', dotClass: 'bg-amber-500' },
  { key: 'INTERN', label: 'Summer Interns', dotClass: 'bg-emerald-500' },
];

const STATUS_OPTIONS: SelectOption<string>[] = [
  { value: '', label: 'None', dotClass: 'bg-slate-300' },
  { value: 'Current', label: 'Current', dotClass: 'bg-emerald-500' },
  { value: 'Thesis Submitted', label: 'Thesis Submitted', dotClass: 'bg-amber-500' },
  { value: 'Awarded', label: 'Awarded', dotClass: 'bg-sky-500' },
];

export default function ResearchGroupAdminPage() {
  const { portfolio, refreshPortfolio, notify } = useAdmin();
  const [activeTab, setActiveTab] = useState<ResearchGroupCategory>('DOCTORAL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [sortOrderInput, setSortOrderInput] = useState('0');

  const [form, setForm] = useState<Omit<ResearchGroupMember, 'id'>>({
    category: 'DOCTORAL',
    name: '',
    status: 'Current',
    tenure: '',
    startYear: '',
    endYear: 'current',
    researchArea: '',
    qualification: '',
    thesisTitle: '',
    graduatingYear: '',
    currentJob: '',
    email: '',
    imageUrl: '',
    sortOrder: 0,
  });

  const members = (portfolio?.researchGroup.members || []).filter(
    (m) => m.category === activeTab
  );

  const openNew = () => {
    const nextOrder = members.length + 1;
    setEditingId(null);
    setForm({
      category: activeTab,
      name: '',
      status: activeTab === 'DOCTORAL' || activeTab === 'POSTDOC' ? 'Current' : '',
      tenure: '',
      startYear: '',
      endYear: activeTab === 'DOCTORAL' || activeTab === 'POSTDOC' ? 'current' : '',
      researchArea: '',
      qualification: '',
      thesisTitle: '',
      graduatingYear: '',
      currentJob: '',
      email: '',
      imageUrl: '',
      sortOrder: nextOrder,
    });
    setSortOrderInput(String(nextOrder));
    setModalOpen(true);
  };

  const openEdit = (m: ResearchGroupMember) => {
    setEditingId(m.id);
    setForm({
      category: m.category,
      name: m.name,
      status: m.status || '',
      tenure: m.tenure || '',
      startYear: m.startYear || '',
      endYear: m.endYear || '',
      researchArea: m.researchArea || '',
      qualification: m.qualification || '',
      thesisTitle: m.thesisTitle || '',
      graduatingYear: m.graduatingYear || '',
      currentJob: m.currentJob || '',
      email: m.email || '',
      imageUrl: m.imageUrl || '',
      sortOrder: m.sortOrder,
    });
    setSortOrderInput(String(m.sortOrder));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const parsedOrder = Number.parseInt(sortOrderInput, 10);
    const hasAcademicTimeline =
      form.category === 'DOCTORAL' || form.category === 'POSTDOC';
    try {
      const payload = {
        ...form,
        status: hasAcademicTimeline ? form.status || null : null,
        tenure: form.tenure || null,
        startYear: hasAcademicTimeline ? form.startYear || null : null,
        endYear: hasAcademicTimeline ? form.endYear || null : null,
        researchArea: form.researchArea || null,
        qualification: form.qualification || null,
        thesisTitle: form.thesisTitle || null,
        graduatingYear: hasAcademicTimeline ? form.graduatingYear || null : null,
        currentJob: form.currentJob || null,
        email: form.email || null,
        imageUrl: form.imageUrl || null,
        sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : 0,
      };
      if (editingId) {
        await adminApi.updateMember(editingId, payload);
        notify('success', 'Member updated successfully.');
      } else {
        await adminApi.createMember(payload);
        notify('success', 'Member added to research group.');
      }
      await refreshPortfolio();
      setModalOpen(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (deletingId === id) return;
    if (!window.confirm('Remove this member from the research group?')) return;
    setDeletingId(id);
    try {
      await adminApi.deleteMember(id);
      await refreshPortfolio();
      notify('success', 'Member removed.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Research Group &amp; Photos</h1>
          <p className="text-sm text-slate-600">
            Manage PhD scholars, fellows, alumni, interns, and upload member photos.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add {CATEGORIES.find((c) => c.key === activeTab)?.label}</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {CATEGORIES.map((cat) => {
          const count = (portfolio?.researchGroup.members || []).filter(
            (m) => m.category === cat.key
          ).length;
          return (
            <button
              key={cat.key}
              onClick={() => setActiveTab(cat.key)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                activeTab === cat.key
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Members Grid */}
      {members.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No members in this category yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {members.map((m) => {
            const img = resolveImageUrl(m.imageUrl);
            return (
              <div
                key={m.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 flex gap-4 items-start"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={m.name} className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-6 w-6 text-slate-400" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-sm">{m.name}</h3>
                    {m.status && (
                      <span className="rounded-full bg-sky-50 border border-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                        {m.status}
                      </span>
                    )}
                  </div>
                  {m.researchArea && (
                    <p className="mt-0.5 text-xs font-medium text-sky-700 truncate">
                      {m.researchArea}
                    </p>
                  )}
                  {m.tenure && (
                    <p className="mt-0.5 text-xs text-slate-500">{m.tenure}</p>
                  )}
                  {m.currentJob && (
                    <p className="mt-1 text-xs text-slate-600 line-clamp-1">
                      {m.currentJob}
                    </p>
                  )}

                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => openEdit(m)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit / Photo
                    </button>
                    <button
                      disabled={deletingId === m.id}
                      onClick={() => void handleDelete(m.id)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingId === m.id ? 'Removing...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        disableClose={saving}
        maxWidthClass="max-w-2xl"
        title={editingId ? 'Edit Member' : 'Add Research Group Member'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <ImageUploader
            label="Member Photo"
            value={form.imageUrl || ''}
            onChange={(val) => setForm((prev) => ({ ...prev, imageUrl: val }))}
            folder="research-group"
            helperText="Upload a profile photo for this research group member."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectDropdown
              label="Category"
              value={form.category}
              onChange={(val) =>
                setForm((prev) => {
                  const hasTimeline = val === 'DOCTORAL' || val === 'POSTDOC';
                  return {
                    ...prev,
                    category: val,
                    ...(hasTimeline
                      ? {}
                      : { status: '', graduatingYear: '', startYear: '', endYear: '' }),
                  };
                })
              }
              options={CATEGORIES.map((c) => ({
                value: c.key,
                label: c.label,
                dotClass: c.dotClass,
              }))}
            />

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            {(form.category === 'DOCTORAL' || form.category === 'POSTDOC') && (
              <>
                <SelectDropdown
                  label="Status"
                  value={form.status || ''}
                  onChange={(val) => setForm({ ...form, status: val })}
                  options={STATUS_OPTIONS}
                />
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Graduating Year</label>
                  <input
                    type="text"
                    value={form.graduatingYear || ''}
                    onChange={(e) => setForm({ ...form, graduatingYear: e.target.value })}
                    placeholder="e.g. 2025"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Start Year</label>
                  <input
                    type="text"
                    value={form.startYear || ''}
                    onChange={(e) => setForm({ ...form, startYear: e.target.value })}
                    placeholder="e.g. 2024"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">End Year (or &quot;current&quot;)</label>
                  <input
                    type="text"
                    value={form.endYear || ''}
                    onChange={(e) => setForm({ ...form, endYear: e.target.value })}
                    placeholder="current or 2025"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Tenure Display</label>
              <input
                type="text"
                value={form.tenure || ''}
                onChange={(e) => setForm({ ...form, tenure: e.target.value })}
                placeholder="e.g. Autumn 2024 –"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={form.email || ''}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Research Area</label>
              <input
                type="text"
                value={form.researchArea || ''}
                onChange={(e) => setForm({ ...form, researchArea: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Qualification</label>
              <input
                type="text"
                value={form.qualification || ''}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Thesis Title</label>
              <textarea
                rows={2}
                value={form.thesisTitle || ''}
                onChange={(e) => setForm({ ...form, thesisTitle: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Current Position / Job</label>
              <input
                type="text"
                value={form.currentJob || ''}
                onChange={(e) => setForm({ ...form, currentJob: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Sort Order</label>
              <input
                type="number"
                step={1}
                value={sortOrderInput}
                onChange={(e) => setSortOrderInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              disabled={saving}
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
