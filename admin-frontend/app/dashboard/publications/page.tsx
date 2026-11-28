'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, Search, Image as ImageIcon, X } from 'lucide-react';
import {
  resolveImageUrl,
  sanitizeCitationHtml,
  type Publication,
  type PublicationCategory,
  type PublicationCover,
} from '@portfoliobharat/util';
import { useAdmin } from '../../components/AdminContext';
import AdminModal from '../../components/AdminModal';
import ImageUploader from '../../components/ImageUploader';
import SelectDropdown from '../../components/SelectDropdown';
import { adminApi } from '../../lib/adminApi';

const CATEGORIES: { key: PublicationCategory | 'COVERS'; label: string; dotClass?: string }[] = [
  { key: 'PEER_REVIEWED', label: 'Journal Papers', dotClass: 'bg-sky-500' },
  { key: 'CONFERENCE', label: 'Conference Proceedings', dotClass: 'bg-indigo-500' },
  { key: 'BOOK', label: 'Books', dotClass: 'bg-emerald-500' },
  { key: 'EDITED_BOOK', label: 'Edited Books', dotClass: 'bg-teal-500' },
  { key: 'BOOK_CHAPTER', label: 'Book Chapters', dotClass: 'bg-amber-500' },
  { key: 'TECHNICAL_REPORT', label: 'Technical Reports', dotClass: 'bg-slate-500' },
  { key: 'COVERS', label: 'Cover Images Gallery' },
];

export default function PublicationsAdminPage() {
  const { portfolio, refreshPortfolio, notify } = useAdmin();
  const [activeTab, setActiveTab] = useState<PublicationCategory | 'COVERS'>('PEER_REVIEWED');
  const [search, setSearch] = useState('');

  // Publication Modal
  const [pubModalOpen, setPubModalOpen] = useState(false);
  const [editingPubId, setEditingPubId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingPubId, setDeletingPubId] = useState<number | null>(null);
  const [yearInput, setYearInput] = useState(String(new Date().getFullYear()));
  const [pubSortOrderInput, setPubSortOrderInput] = useState('0');
  const [pubForm, setPubForm] = useState<Omit<Publication, 'id'>>({
    category: 'PEER_REVIEWED',
    authors: '',
    title: '',
    venue: '',
    publisher: '',
    institution: '',
    year: new Date().getFullYear(),
    date: '',
    location: '',
    pages: '',
    isbn: '',
    doi: '',
    impactFactor: '',
    note: '',
    fullText: '',
    imageUrl: '',
    sortOrder: 0,
  });

  // Cover Modal
  const [coverModalOpen, setCoverModalOpen] = useState(false);
  const [editingCoverId, setEditingCoverId] = useState<number | null>(null);
  const [deletingCoverId, setDeletingCoverId] = useState<number | null>(null);
  const [coverSortOrderInput, setCoverSortOrderInput] = useState('0');
  const [coverForm, setCoverForm] = useState<Omit<PublicationCover, 'id'>>({
    title: '',
    imageUrl: '',
    publicationId: null,
    sortOrder: 0,
  });

  const allItems = portfolio?.publications.items || [];
  const covers = portfolio?.publications.covers || [];

  const filteredPubs =
    activeTab === 'COVERS'
      ? []
      : allItems.filter((p) => {
          if (p.category !== activeTab) return false;
          if (!search.trim()) return true;
          const q = search.trim().toLowerCase();
          const plainFullText = (p.fullText || '').replace(/<[^>]+>/g, ' ').toLowerCase();
          return (
            plainFullText.includes(q) ||
            (p.title || '').toLowerCase().includes(q) ||
            (p.authors || '').toLowerCase().includes(q) ||
            (p.venue || '').toLowerCase().includes(q) ||
            (p.publisher || '').toLowerCase().includes(q) ||
            (p.institution || '').toLowerCase().includes(q) ||
            (p.doi || '').toLowerCase().includes(q) ||
            (p.isbn || '').toLowerCase().includes(q) ||
            (p.year !== null && p.year !== undefined && String(p.year).includes(q))
          );
        });

  const openNewPub = () => {
    const cat = activeTab === 'COVERS' ? 'PEER_REVIEWED' : activeTab;
    const categoryCount = allItems.filter((i) => i.category === cat).length;
    const currentYear = new Date().getFullYear();
    setEditingPubId(null);
    setPubForm({
      category: cat,
      authors: '',
      title: '',
      venue: '',
      publisher: '',
      institution: '',
      year: currentYear,
      date: '',
      location: '',
      pages: '',
      isbn: '',
      doi: '',
      impactFactor: '',
      note: '',
      fullText: '',
      imageUrl: '',
      sortOrder: categoryCount + 1,
    });
    setYearInput(String(currentYear));
    setPubSortOrderInput(String(categoryCount + 1));
    setPubModalOpen(true);
  };

  const openEditPub = (p: Publication) => {
    setEditingPubId(p.id);
    setPubForm({
      category: p.category,
      authors: p.authors || '',
      title: p.title || '',
      venue: p.venue || '',
      publisher: p.publisher || '',
      institution: p.institution || '',
      year: p.year ?? null,
      date: p.date || '',
      location: p.location || '',
      pages: p.pages || '',
      isbn: p.isbn || '',
      doi: p.doi || '',
      impactFactor: p.impactFactor || '',
      note: p.note || '',
      fullText: p.fullText || '',
      imageUrl: p.imageUrl || '',
      sortOrder: p.sortOrder,
    });
    setYearInput(p.year !== null && p.year !== undefined ? String(p.year) : '');
    setPubSortOrderInput(String(p.sortOrder));
    setPubModalOpen(true);
  };

  const handleSavePub = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedYear = yearInput.trim() ? Number.parseInt(yearInput.trim(), 10) : null;
    if (yearInput.trim() && (parsedYear === null || !Number.isFinite(parsedYear))) {
      notify('error', 'Year must be a valid whole number.');
      return;
    }
    const parsedOrder = Number.parseInt(pubSortOrderInput, 10);

    setSaving(true);
    try {
      const payload = {
        ...pubForm,
        authors: pubForm.authors || null,
        title: pubForm.title || null,
        venue: pubForm.venue || null,
        publisher: pubForm.publisher || null,
        institution: pubForm.institution || null,
        year: parsedYear,
        date: pubForm.date || null,
        location: pubForm.location || null,
        pages: pubForm.pages || null,
        isbn: pubForm.isbn || null,
        doi: pubForm.doi || null,
        impactFactor: pubForm.impactFactor || null,
        note: pubForm.note || null,
        fullText: pubForm.fullText || null,
        imageUrl: pubForm.imageUrl || null,
        sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : 0,
      };
      if (editingPubId) {
        await adminApi.updatePublication(editingPubId, payload);
        notify('success', 'Publication updated.');
      } else {
        await adminApi.createPublication(payload);
        notify('success', 'Publication created.');
      }
      await refreshPortfolio();
      setPubModalOpen(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePub = async (id: number) => {
    if (deletingPubId === id) return;
    if (!window.confirm('Delete this publication entry?')) return;
    setDeletingPubId(id);
    try {
      await adminApi.deletePublication(id);
      await refreshPortfolio();
      notify('success', 'Publication deleted.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingPubId(null);
    }
  };

  const openNewCover = () => {
    const nextOrder = covers.length + 1;
    setEditingCoverId(null);
    setCoverForm({
      title: `Publication Cover ${nextOrder}`,
      imageUrl: '',
      publicationId: null,
      sortOrder: nextOrder,
    });
    setCoverSortOrderInput(String(nextOrder));
    setCoverModalOpen(true);
  };

  const openEditCover = (c: PublicationCover) => {
    setEditingCoverId(c.id);
    setCoverForm({
      title: c.title || '',
      imageUrl: c.imageUrl,
      publicationId: c.publicationId ?? null,
      sortOrder: c.sortOrder,
    });
    setCoverSortOrderInput(String(c.sortOrder));
    setCoverModalOpen(true);
  };

  const handleSaveCover = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const parsedOrder = Number.parseInt(coverSortOrderInput, 10);
    try {
      const payload = {
        ...coverForm,
        title: coverForm.title || null,
        publicationId: coverForm.publicationId ?? null,
        sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : 0,
      };
      if (editingCoverId) {
        await adminApi.updatePublicationCover(editingCoverId, payload);
        notify('success', 'Cover image updated.');
      } else {
        await adminApi.createPublicationCover(payload);
        notify('success', 'Cover image added to slider.');
      }
      await refreshPortfolio();
      setCoverModalOpen(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCover = async (id: number) => {
    if (deletingCoverId === id) return;
    if (!window.confirm('Remove this cover image?')) return;
    setDeletingCoverId(id);
    try {
      await adminApi.deletePublicationCover(id);
      await refreshPortfolio();
      notify('success', 'Cover image deleted.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingCoverId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Publications &amp; Images</h1>
          <p className="text-sm text-slate-600">
            Manage papers, books, chapters, reports, and publication slider cover images.
          </p>
        </div>

        {activeTab === 'COVERS' ? (
          <button
            onClick={openNewCover}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Add Cover Image</span>
          </button>
        ) : (
          <button
            onClick={openNewPub}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Add Publication</span>
          </button>
        )}
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {CATEGORIES.map((cat) => {
          const count =
            cat.key === 'COVERS'
              ? covers.length
              : allItems.filter((i) => i.category === cat.key).length;
          return (
            <button
              key={cat.key}
              onClick={() => {
                setActiveTab(cat.key);
                setSearch('');
              }}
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

      {activeTab === 'COVERS' ? (
        covers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No cover images yet. Click &ldquo;Add Cover Image&rdquo; to upload one.
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {covers.map((c) => {
              const img = resolveImageUrl(c.imageUrl);
              return (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col"
                >
                  <div className="aspect-[3/4] bg-slate-50 flex items-center justify-center p-2">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt={c.title || 'Cover'} className="h-full w-full object-contain" />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-slate-400" />
                    )}
                  </div>
                  <div className="p-3 border-t border-slate-100 space-y-2">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {c.title || `Cover #${c.id}`}
                    </p>
                    <div className="flex justify-between">
                      <button
                        onClick={() => openEditCover(c)}
                        className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
                      >
                        Change
                      </button>
                      <button
                        disabled={deletingCoverId === c.id}
                        onClick={() => void handleDeleteCover(c.id)}
                        className="text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50 cursor-pointer"
                      >
                        {deletingCoverId === c.id ? 'Removing...' : 'Remove'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles, authors, venues, years, DOIs, ISBNs..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {filteredPubs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              {search.trim()
                ? 'No publications match your search in this category.'
                : 'No publications in this category yet. Click "Add Publication" to create one.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPubs.map((pub, idx) => (
                <div
                  key={pub.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="flex gap-3 min-w-0 flex-1">
                    <span className="text-xs font-bold text-sky-700 pt-1 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      {pub.fullText ? (
                        <div
                          className="text-xs sm:text-sm leading-relaxed text-slate-700"
                          dangerouslySetInnerHTML={{ __html: sanitizeCitationHtml(pub.fullText) }}
                        />
                      ) : (
                        <div>
                          {pub.authors && (
                            <p className="text-xs font-medium text-slate-500">{pub.authors}</p>
                          )}
                          {pub.title && (
                            <h3 className="text-sm font-bold text-slate-900 mt-0.5">{pub.title}</h3>
                          )}
                          <p className="text-xs text-slate-600 mt-0.5">
                            {[
                              pub.venue,
                              pub.publisher || pub.institution,
                              pub.year ? `(${pub.year})` : null,
                              pub.impactFactor ? `IF: ${pub.impactFactor}` : null,
                              pub.isbn ? `ISBN: ${pub.isbn}` : null,
                            ]
                              .filter(Boolean)
                              .join(' • ')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => openEditPub(pub)}
                      className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      disabled={deletingPubId === pub.id}
                      onClick={() => void handleDeletePub(pub.id)}
                      className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingPubId === pub.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Publication Modal */}
      <AdminModal
        open={pubModalOpen}
        onClose={() => setPubModalOpen(false)}
        disableClose={saving}
        maxWidthClass="max-w-2xl"
        title={editingPubId ? 'Edit Publication' : 'Add Publication'}
      >
        <form onSubmit={handleSavePub} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectDropdown
              label="Category"
              value={pubForm.category}
              onChange={(val) => setPubForm({ ...pubForm, category: val })}
              options={CATEGORIES.filter(
                (
                  c
                ): c is { key: PublicationCategory; label: string; dotClass?: string } =>
                  c.key !== 'COVERS'
              ).map((c) => ({ value: c.key, label: c.label, dotClass: c.dotClass }))}
            />
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Year</label>
              <input
                type="number"
                min={0}
                max={9999}
                step={1}
                value={yearInput}
                onChange={(e) => setYearInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Title</label>
              <input
                type="text"
                value={pubForm.title || ''}
                onChange={(e) => setPubForm({ ...pubForm, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Authors</label>
              <input
                type="text"
                value={pubForm.authors || ''}
                onChange={(e) => setPubForm({ ...pubForm, authors: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Journal / Conference / Book Title</label>
              <input
                type="text"
                value={pubForm.venue || ''}
                onChange={(e) => setPubForm({ ...pubForm, venue: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Publisher</label>
              <input
                type="text"
                value={pubForm.publisher || ''}
                onChange={(e) => setPubForm({ ...pubForm, publisher: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Institution (Reports / Affiliations)</label>
              <input
                type="text"
                value={pubForm.institution || ''}
                onChange={(e) => setPubForm({ ...pubForm, institution: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">DOI / URL</label>
              <input
                type="text"
                value={pubForm.doi || ''}
                onChange={(e) => setPubForm({ ...pubForm, doi: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Impact Factor</label>
              <input
                type="text"
                value={pubForm.impactFactor || ''}
                onChange={(e) => setPubForm({ ...pubForm, impactFactor: e.target.value })}
                placeholder="e.g. 5.4"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">ISBN</label>
              <input
                type="text"
                value={pubForm.isbn || ''}
                onChange={(e) => setPubForm({ ...pubForm, isbn: e.target.value })}
                placeholder="e.g. 978-3-032-..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Date / Month</label>
              <input
                type="text"
                value={pubForm.date || ''}
                onChange={(e) => setPubForm({ ...pubForm, date: e.target.value })}
                placeholder="e.g. April 2025"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={pubForm.location || ''}
                onChange={(e) => setPubForm({ ...pubForm, location: e.target.value })}
                placeholder="e.g. Vienna, Austria"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Pages</label>
              <input
                type="text"
                value={pubForm.pages || ''}
                onChange={(e) => setPubForm({ ...pubForm, pages: e.target.value })}
                placeholder="e.g. pp. 120–145"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Sort Order</label>
              <input
                type="number"
                step={1}
                value={pubSortOrderInput}
                onChange={(e) => setPubSortOrderInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Note / Award Badge (Optional)</label>
              <input
                type="text"
                value={pubForm.note || ''}
                onChange={(e) => setPubForm({ ...pubForm, note: e.target.value })}
                placeholder="e.g. Best Paper Award"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Full Formatted Citation HTML (Optional — overrides structured fields if provided)
              </label>
              <textarea
                rows={3}
                value={pubForm.fullText || ''}
                onChange={(e) => setPubForm({ ...pubForm, fullText: e.target.value })}
                placeholder="Optional rich citation string..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <ImageUploader
                label="Publication Cover / Thumbnail Image (Optional)"
                value={pubForm.imageUrl || ''}
                onChange={(val) => setPubForm((prev) => ({ ...prev, imageUrl: val }))}
                folder="publications"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              disabled={saving}
              onClick={() => setPubModalOpen(false)}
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

      {/* Cover Modal */}
      <AdminModal
        open={coverModalOpen}
        onClose={() => setCoverModalOpen(false)}
        disableClose={saving}
        maxWidthClass="max-w-lg"
        title={editingCoverId ? 'Edit Cover Image' : 'Add Slider Cover Image'}
      >
        <form onSubmit={handleSaveCover} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Caption / Title</label>
            <input
              type="text"
              value={coverForm.title || ''}
              onChange={(e) => setCoverForm({ ...coverForm, title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <ImageUploader
            label="Cover Image"
            value={coverForm.imageUrl}
            onChange={(val) => setCoverForm((prev) => ({ ...prev, imageUrl: val }))}
            folder="publications"
          />
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Sort Order</label>
            <input
              type="number"
              step={1}
              value={coverSortOrderInput}
              onChange={(e) => setCoverSortOrderInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              disabled={saving}
              onClick={() => setCoverModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !coverForm.imageUrl}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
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
