'use client';

import { useRef, useState } from 'react';
import { Save, Plus, Trash2, Loader2 } from 'lucide-react';
import type { SiteProfile } from '@portfoliobharat/util';
import { useAdmin } from '../../components/AdminContext';
import ImageUploader from '../../components/ImageUploader';
import SelectDropdown, { type SelectOption } from '../../components/SelectDropdown';
import { adminApi } from '../../lib/adminApi';

const TAG_COLOR_OPTIONS: Array<
  SelectOption<string> & { dot: string; pill: string }
> = [
  {
    value: 'sky',
    label: 'Sky Blue',
    dotClass: 'bg-sky-500',
    dot: 'bg-sky-500',
    pill: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    value: 'blue',
    label: 'Ocean Blue',
    dotClass: 'bg-blue-500',
    dot: 'bg-blue-500',
    pill: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    value: 'cyan',
    label: 'Cyan',
    dotClass: 'bg-cyan-500',
    dot: 'bg-cyan-500',
    pill: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  },
  {
    value: 'violet',
    label: 'Violet',
    dotClass: 'bg-violet-500',
    dot: 'bg-violet-500',
    pill: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  {
    value: 'amber',
    label: 'Amber',
    dotClass: 'bg-amber-500',
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    value: 'rose',
    label: 'Rose',
    dotClass: 'bg-rose-500',
    dot: 'bg-rose-500',
    pill: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  {
    value: 'emerald',
    label: 'Emerald',
    dotClass: 'bg-emerald-500',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

interface FocusTagItem {
  _id: number;
  label: string;
  color: string;
}

function toEditableProfile(profile: SiteProfile): Omit<SiteProfile, 'id' | 'updatedAt'> {
  return {
    name: profile.name,
    shortName: profile.shortName,
    designation: profile.designation,
    department: profile.department,
    institution: profile.institution,
    groupName: profile.groupName,
    badges: profile.badges,
    focusTags: profile.focusTags,
    bio: profile.bio,
    profileImage: profile.profileImage,
    nptelCourseUrl: profile.nptelCourseUrl,
    nptelCourseLabel: profile.nptelCourseLabel,
    iitkgpLogoUrl: profile.iitkgpLogoUrl,
    eurgLogoUrl: profile.eurgLogoUrl,
  };
}

export default function ProfileEditorPage() {
  const { portfolio, refreshPortfolio, notify } = useAdmin();
  if (!portfolio?.profile) return null;
  return (
    <ProfileEditorForm
      initial={toEditableProfile(portfolio.profile)}
      refreshPortfolio={refreshPortfolio}
      notify={notify}
    />
  );
}

function ProfileEditorForm({
  initial,
  refreshPortfolio,
  notify,
}: {
  initial: Omit<SiteProfile, 'id' | 'updatedAt'>;
  refreshPortfolio: () => Promise<void>;
  notify: (type: 'success' | 'error', message: string) => void;
}) {
  const nextIdRef = useRef(initial.focusTags.length + 1);
  const [form, setForm] = useState<Omit<SiteProfile, 'id' | 'updatedAt'>>(initial);
  const [badgesInput, setBadgesInput] = useState(() => initial.badges.join(', '));
  const [focusTagItems, setFocusTagItems] = useState<FocusTagItem[]>(() =>
    initial.focusTags.map((t, idx) => ({ _id: idx + 1, label: t.label, color: t.color }))
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.profileImage.trim() || !form.iitkgpLogoUrl.trim() || !form.eurgLogoUrl.trim()) {
      notify('error', 'Profile picture, IIT Kharagpur logo, and EURG logo are required.');
      return;
    }

    const cleanedTags = focusTagItems
      .map((t) => ({ label: t.label.trim(), color: t.color }))
      .filter((t) => t.label.length > 0);

    const payload: Omit<SiteProfile, 'id' | 'updatedAt'> = {
      ...form,
      badges: badgesInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      focusTags: cleanedTags,
    };

    setSaving(true);
    try {
      await adminApi.updateProfile(payload);
      await refreshPortfolio();
      notify('success', 'Profile and hero details saved successfully.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Profile &amp; Hero Settings</h1>
          <p className="text-sm text-slate-600">
            Update profile picture, home page bio, badges, and research tags.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60 transition cursor-pointer shrink-0"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
        <ImageUploader
          label="Professor Profile Picture (Home Page)"
          value={form.profileImage}
          onChange={(val) => setForm((prev) => ({ ...prev, profileImage: val }))}
          folder="profile"
          helperText="Upload a high-resolution portrait image."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Full Display Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Navbar Wordmark</label>
            <input
              type="text"
              required
              value={form.shortName}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Designation</label>
            <input
              type="text"
              required
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Institution</label>
            <input
              type="text"
              required
              value={form.institution}
              onChange={(e) => setForm({ ...form, institution: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 mb-1">Department / School</label>
            <input
              type="text"
              required
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 mb-1">Research Group Subtitle</label>
            <input
              type="text"
              required
              value={form.groupName}
              onChange={(e) => setForm({ ...form, groupName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 mb-1">Hero Bio Paragraph</label>
            <textarea
              rows={3}
              required
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Affiliation Badges & Focus Tags */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Affiliation Pill Badges (comma separated)
          </label>
          <input
            type="text"
            value={badgesInput}
            onChange={(e) => setBadgesInput(e.target.value)}
            placeholder="IIT Kharagpur, IISc Alumnus, EURG Lab"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Research Focus Tags
              </label>
              <p className="text-xs text-slate-500">
                Edit tag labels and pick the pill badge color shown on the Home page.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const nextId = nextIdRef.current++;
                setFocusTagItems((prev) => [
                  ...prev,
                  { _id: nextId, label: 'New Focus Tag', color: 'sky' },
                ]);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Tag
            </button>
          </div>

          <div className="space-y-2.5">
            {focusTagItems.map((tag) => {
              const colorMeta =
                TAG_COLOR_OPTIONS.find((c) => c.value === tag.color) ||
                TAG_COLOR_OPTIONS[0];
              return (
                <div
                  key={tag._id}
                  className="flex flex-col sm:flex-row sm:items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5"
                >
                  <div className="flex flex-1 items-center gap-2.5 min-w-0">
                    <span
                      className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold shrink-0 ${colorMeta.pill}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${colorMeta.dot}`} />
                      Preview
                    </span>
                    <input
                      type="text"
                      required
                      value={tag.label}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFocusTagItems((prev) =>
                          prev.map((item) =>
                            item._id === tag._id ? { ...item, label: val } : item
                          )
                        );
                      }}
                      placeholder="Tag label"
                      className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2">
                    <SelectDropdown
                      className="w-44 shrink-0"
                      value={tag.color}
                      onChange={(nextColor) => {
                        setFocusTagItems((prev) =>
                          prev.map((item) =>
                            item._id === tag._id ? { ...item, color: nextColor } : item
                          )
                        );
                      }}
                      options={TAG_COLOR_OPTIONS}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setFocusTagItems((prev) =>
                          prev.filter((item) => item._id !== tag._id)
                        )
                      }
                      className="rounded-xl border border-transparent p-2 text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition cursor-pointer"
                      aria-label="Remove tag"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* NPTEL & Header Logos */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">NPTEL Button Label</label>
            <input
              type="text"
              required
              value={form.nptelCourseLabel}
              onChange={(e) => setForm({ ...form, nptelCourseLabel: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">NPTEL Course URL</label>
            <input
              type="url"
              required
              value={form.nptelCourseUrl}
              onChange={(e) => setForm({ ...form, nptelCourseUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <ImageUploader
            label="IIT Kharagpur Header Logo"
            value={form.iitkgpLogoUrl}
            onChange={(val) => setForm((prev) => ({ ...prev, iitkgpLogoUrl: val }))}
            folder="logos"
          />
          <ImageUploader
            label="EURG Lab Header Logo"
            value={form.eurgLogoUrl}
            onChange={(val) => setForm((prev) => ({ ...prev, eurgLogoUrl: val }))}
            folder="logos"
          />
        </div>
      </div>
    </form>
  );
}
