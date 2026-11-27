'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import type { ActivityCategory, ProfessionalActivity } from '@portfoliobharat/util';
import { useAdmin } from '../../components/AdminContext';
import AdminModal from '../../components/AdminModal';
import SelectDropdown from '../../components/SelectDropdown';
import { adminApi } from '../../lib/adminApi';

const CATEGORIES: { key: ActivityCategory; label: string; dotClass: string }[] = [
  { key: 'AWARD', label: 'Awards & Recognitions', dotClass: 'bg-amber-500' },
  { key: 'MEMBERSHIP', label: 'Memberships', dotClass: 'bg-sky-500' },
  { key: 'COURSE', label: 'Coordinated Courses', dotClass: 'bg-emerald-500' },
  { key: 'EDITORIAL', label: 'Editorial Boards', dotClass: 'bg-violet-500' },
];

export default function ActivitiesAdminPage() {
  const { portfolio, refreshPortfolio, notify } = useAdmin();
  const [activeTab, setActiveTab] = useState<ActivityCategory>('AWARD');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [sortOrderInput, setSortOrderInput] = useState('0');

  const [form, setForm] = useState<Omit<ProfessionalActivity, 'id'>>({
    category: 'AWARD',
    title: '',
    subtitle: '',
    date: '',
    sortOrder: 0,
  });

  const items = (portfolio?.professionalActivities || []).filter(
    (a) => a.category === activeTab
  );

  const openNew = () => {
    const nextOrder = items.length + 1;
    setEditingId(null);
    setForm({
      category: activeTab,
      title: '',
      subtitle: '',
      date: '',
      sortOrder: nextOrder,
    });
    setSortOrderInput(String(nextOrder));
    setModalOpen(true);
  };

  const openEdit = (item: ProfessionalActivity) => {
    setEditingId(item.id);
    setForm({
      category: item.category,
      title: item.title,
      subtitle: item.subtitle || '',
      date: item.date || '',
      sortOrder: item.sortOrder,
    });
    setSortOrderInput(String(item.sortOrder));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const parsedOrder = Number.parseInt(sortOrderInput, 10);
    try {
      const payload = {
        ...form,
        subtitle: form.subtitle || null,
        date: form.date || null,
        sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : 0,
      };
      if (editingId) {
        await adminApi.updateActivity(editingId, payload);
        notify('success', 'Entry updated.');
      } else {
        await adminApi.createActivity(payload);
        notify('success', 'Entry added.');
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
    if (!window.confirm('Delete this activity entry?')) return;
    setDeletingId(id);
    try {
      await adminApi.deleteActivity(id);
      await refreshPortfolio();
      notify('success', 'Entry deleted.');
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
          <h1 className="text-2xl font-black text-slate-900">Awards &amp; Professional Activities</h1>
          <p className="text-sm text-slate-600">
            Manage awards, society memberships, coordinated courses, and editorial boards.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Entry</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {CATEGORIES.map((cat) => {
          const count = (portfolio?.professionalActivities || []).filter(
            (a) => a.category === cat.key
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

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No entries in this category yet. Click &ldquo;Add Entry&rdquo; to create one.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-700">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {item.date && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {item.date}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-bold text-slate-900 text-sm">{item.title}</h3>
                {item.subtitle && (
                  <p className="mt-0.5 text-xs text-slate-600">{item.subtitle}</p>
                )}
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  disabled={deletingId === item.id}
                  onClick={() => void handleDelete(item.id)}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deletingId === item.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        disableClose={saving}
        maxWidthClass="max-w-lg"
        title={editingId ? 'Edit Activity' : 'Add Activity'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <SelectDropdown
            label="Category"
            value={form.category}
            onChange={(val) => setForm({ ...form, category: val })}
            options={CATEGORIES.map((c) => ({
              value: c.key,
              label: c.label,
              dotClass: c.dotClass,
            }))}
          />
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {form.category === 'MEMBERSHIP'
                ? 'Organization'
                : form.category === 'EDITORIAL'
                ? 'Journal & Role'
                : 'Title'}
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {form.category === 'MEMBERSHIP'
                ? 'Membership Role'
                : form.category === 'COURSE'
                ? 'Term / Credits Detail'
                : 'Subtitle / Role (Optional)'}
            </label>
            <input
              type="text"
              value={form.subtitle || ''}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Date (Optional)</label>
              <input
                type="text"
                value={form.date || ''}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                placeholder="e.g. August 2022"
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
