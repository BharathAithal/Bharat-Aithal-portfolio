'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import type { Project } from '@portfoliobharat/util';
import { useAdmin } from '../../components/AdminContext';
import AdminModal from '../../components/AdminModal';
import ImageUploader from '../../components/ImageUploader';
import { adminApi } from '../../lib/adminApi';

const EMPTY_FORM: Omit<Project, 'id'> = {
  title: '',
  agency: '',
  years: '',
  description: '',
  imageUrl: '',
  status: '',
  sortOrder: 0,
};

export default function ProjectsAdminPage() {
  const { portfolio, refreshPortfolio, notify } = useAdmin();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<Project, 'id'>>(EMPTY_FORM);
  const [sortOrderInput, setSortOrderInput] = useState('0');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const items = portfolio?.projects || [];

  const openNew = () => {
    const nextOrder = items.length + 1;
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: nextOrder });
    setSortOrderInput(String(nextOrder));
    setModalOpen(true);
  };

  const openEdit = (item: Project) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      agency: item.agency,
      years: item.years || '',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      status: item.status || '',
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
        description: form.description || null,
        imageUrl: form.imageUrl || null,
        status: form.status || null,
        sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : 0,
      };
      if (editingId) {
        await adminApi.updateProject(editingId, payload);
        notify('success', 'Project updated.');
      } else {
        await adminApi.createProject(payload);
        notify('success', 'Project added.');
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
    if (!window.confirm('Delete this project?')) return;
    setDeletingId(id);
    try {
      await adminApi.deleteProject(id);
      await refreshPortfolio();
      notify('success', 'Project deleted.');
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
          <h1 className="text-2xl font-black text-slate-900">Sponsored Projects</h1>
          <p className="text-sm text-slate-600">
            Add, edit, or remove funded urban, climate, and geospatial projects.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No projects yet. Click &ldquo;Add Project&rdquo; to create one.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-700">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {item.years && (
                    <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                      {item.years}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-bold text-slate-900 text-sm sm:text-base">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {item.agency}
                </p>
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
        title={editingId ? 'Edit Project' : 'New Project'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Project Title</label>
            <textarea
              rows={2}
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Funding Agency / Sponsor</label>
            <input
              type="text"
              required
              value={form.agency}
              onChange={(e) => setForm({ ...form, agency: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Duration / Years</label>
              <input
                type="text"
                value={form.years}
                onChange={(e) => setForm({ ...form, years: e.target.value })}
                placeholder="e.g. 2024–2027"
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
          <ImageUploader
            label="Project Image (Optional)"
            value={form.imageUrl || ''}
            onChange={(val) => setForm((prev) => ({ ...prev, imageUrl: val }))}
            folder="projects"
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
