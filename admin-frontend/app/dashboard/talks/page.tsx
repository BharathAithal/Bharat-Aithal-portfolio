'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import type { TalkActivity, TalkCategory } from '@portfoliobharat/util';
import { useAdmin } from '../../components/AdminContext';
import AdminModal from '../../components/AdminModal';
import SelectDropdown from '../../components/SelectDropdown';
import { adminApi } from '../../lib/adminApi';

const CATEGORIES: { key: TalkCategory; label: string; dotClass: string }[] = [
  { key: 'CONFERENCE_ROLE', label: 'Keynotes & Chaired', dotClass: 'bg-sky-500' },
  { key: 'INVITED_LECTURE', label: 'Invited Lectures', dotClass: 'bg-indigo-500' },
  { key: 'COURSE_CONDUCTED', label: 'Courses Conducted', dotClass: 'bg-emerald-500' },
  { key: 'HANDS_ON_WORKSHOP', label: 'Hands-on Workshops', dotClass: 'bg-teal-500' },
  { key: 'POPULAR_TALK', label: 'Popular Talks', dotClass: 'bg-amber-500' },
  { key: 'POPULAR_ARTICLE', label: 'Popular Articles', dotClass: 'bg-rose-500' },
  { key: 'ORGANIZED_CONFERENCE', label: 'Conferences Organized', dotClass: 'bg-violet-500' },
];

export default function TalksAdminPage() {
  const { portfolio, refreshPortfolio, notify } = useAdmin();
  const [activeTab, setActiveTab] = useState<TalkCategory>('CONFERENCE_ROLE');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [sortOrderInput, setSortOrderInput] = useState('0');

  const [form, setForm] = useState<Omit<TalkActivity, 'id'>>({
    category: 'CONFERENCE_ROLE',
    title: '',
    context: '',
    date: '',
    role: '',
    sortOrder: 0,
  });

  const items = (portfolio?.talksAndTraining || []).filter(
    (t) => t.category === activeTab
  );

  const openNew = () => {
    const nextOrder = items.length + 1;
    setEditingId(null);
    setForm({
      category: activeTab,
      title: '',
      context: '',
      date: '',
      role: '',
      sortOrder: nextOrder,
    });
    setSortOrderInput(String(nextOrder));
    setModalOpen(true);
  };

  const openEdit = (item: TalkActivity) => {
    setEditingId(item.id);
    setForm({
      category: item.category,
      title: item.title,
      context: item.context || '',
      date: item.date || '',
      role: item.role || '',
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
        context: form.context || null,
        date: form.date || null,
        role: form.role || null,
        sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : 0,
      };
      if (editingId) {
        await adminApi.updateTalk(editingId, payload);
        notify('success', 'Talk / training entry updated.');
      } else {
        await adminApi.createTalk(payload);
        notify('success', 'Talk / training entry added.');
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
    if (!window.confirm('Delete this entry?')) return;
    setDeletingId(id);
    try {
      await adminApi.deleteTalk(id);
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
          <h1 className="text-2xl font-black text-slate-900">Talks &amp; Training Programs</h1>
          <p className="text-sm text-slate-600">
            Manage keynote addresses, invited lectures, workshops, courses, and organized conferences.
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
          const count = (portfolio?.talksAndTraining || []).filter(
            (t) => t.category === cat.key
          ).length;
          return (
            <button
              key={cat.key}
              onClick={() => setActiveTab(cat.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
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
              className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-sky-700">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {item.role && (
                    <span className="rounded-full bg-sky-50 border border-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                      {item.role}
                    </span>
                  )}
                  {item.date && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {item.date}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-bold text-slate-900 text-sm">{item.title}</h3>
                {item.context && (
                  <p className="mt-1 text-xs text-slate-600">{item.context}</p>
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
        title={editingId ? 'Edit Talk / Training' : 'Add Talk / Training'}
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
            <label className="block text-sm font-semibold text-slate-700 mb-1">Title / Citation</label>
            <textarea
              rows={2}
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Venue / Organizer / Context</label>
            <textarea
              rows={2}
              value={form.context || ''}
              onChange={(e) => setForm({ ...form, context: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="text"
                value={form.date || ''}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                placeholder="e.g. April 2025"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Role Badge (Optional)</label>
              <input
                type="text"
                value={form.role || ''}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="Keynote Address"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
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
