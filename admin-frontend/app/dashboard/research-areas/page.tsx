'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import type { ResearchArea } from '@portfoliobharat/util';
import { useAdmin } from '../../components/AdminContext';
import AdminModal from '../../components/AdminModal';
import ImageUploader from '../../components/ImageUploader';
import { adminApi } from '../../lib/adminApi';

const EMPTY_FORM: Omit<ResearchArea, 'id'> = {
  title: '',
  description: '',
  tags: [],
  imageUrl: '',
  marqueeRow: 1,
  sortOrder: 0,
};

export default function ResearchAreasAdminPage() {
  const { portfolio, refreshPortfolio, notify } = useAdmin();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<ResearchArea, 'id'>>(EMPTY_FORM);
  const [tagsInput, setTagsInput] = useState('');
  const [sortOrderInput, setSortOrderInput] = useState('0');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const items = portfolio?.researchAreas || [];

  const openNew = () => {
    const nextOrder = items.length + 1;
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: nextOrder });
    setSortOrderInput(String(nextOrder));
    setTagsInput('');
    setModalOpen(true);
  };

  const openEdit = (item: ResearchArea) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      tags: item.tags,
      imageUrl: item.imageUrl || '',
      marqueeRow: item.marqueeRow,
      sortOrder: item.sortOrder,
    });
    setSortOrderInput(String(item.sortOrder));
    setTagsInput(item.tags.join(', '));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const parsedOrder = Number.parseInt(sortOrderInput, 10);
    const payload = {
      ...form,
      tags: tagsInput.split(',').map((s) => s.trim()).filter(Boolean),
      imageUrl: form.imageUrl || null,
      sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : 0,
    };
    try {
      if (editingId) {
        await adminApi.updateResearchArea(editingId, payload);
        notify('success', 'Research area updated.');
      } else {
        await adminApi.createResearchArea(payload);
        notify('success', 'Research area added.');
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
    if (!window.confirm('Delete this research area?')) return;
    setDeletingId(id);
    try {
      await adminApi.deleteResearchArea(id);
      await refreshPortfolio();
      notify('success', 'Research area deleted.');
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
          <h1 className="text-2xl font-black text-slate-900">Research Areas</h1>
          <p className="text-sm text-slate-600">
            Manage research domains, descriptions, priority sort order, and keywords.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Research Area</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No research areas yet. Click &ldquo;Add Research Area&rdquo; to create one.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-bold text-slate-900">{item.title}</h3>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    Priority #{item.sortOrder}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.tags.map((t, tagIdx) => (
                    <span
                      key={`${t}-${tagIdx}`}
                      className="rounded-md bg-sky-50 border border-sky-100 px-2 py-0.5 text-[11px] font-medium text-sky-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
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
        title={editingId ? 'Edit Research Area' : 'New Research Area'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Tags (comma separated)</label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Data Mining, Big Data, Urban Analytics"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Priority / Sort Order
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={sortOrderInput}
              onChange={(e) => setSortOrderInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <p className="mt-1 text-xs text-slate-500">
              Lower numbers appear first (e.g., 0 or 1 = highest priority).
            </p>
          </div>
          <ImageUploader
            label="Optional Thumbnail Image"
            value={form.imageUrl || ''}
            onChange={(val) => setForm((prev) => ({ ...prev, imageUrl: val }))}
            folder="research-area"
          />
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
