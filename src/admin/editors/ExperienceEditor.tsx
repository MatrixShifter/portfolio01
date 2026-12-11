import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import {
  formatCommaList,
  formatLineList,
  logContentRevision,
  parseCommaList,
  parseLineList,
} from '../cmsAdmin';
import {
  AdminCard,
  FeedbackBanner,
  Field,
  MediaUrlField,
  SaveButton,
  StatusBadge,
  StatusSelect,
  inputClassName,
} from '../components/AdminUi';
import { MediaPickerModal } from '../components/MediaPickerModal';
import type { ContentStatus, ExperienceRow } from '../../types/cms';

type PickerTarget = 'organization_logo_url' | 'cover_image_url' | null;

const EMPTY_FORM = {
  period_label: '',
  role_title: '',
  organization: '',
  organization_logo_url: '',
  cover_image_url: '',
  employment_type: '',
  start_date: '',
  end_date: '',
  is_current: true,
  location: '',
  description: '',
  responsibilitiesText: '',
  technologiesText: '',
  icon_type: 'briefcase' as 'briefcase' | 'code' | 'education',
  external_link: '',
  display_order: 1,
  status: 'published' as ContentStatus,
};

export const ExperienceEditor: React.FC = () => {
  const { user } = useAdminAuth();
  const [items, setItems] = useState<ExperienceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadExperiences = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from('experiences')
      .select('*')
      .order('display_order', { ascending: true });
    if (fetchError) {
      setError(fetchError.message);
    } else {
      setItems((data as ExperienceRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadExperiences();
  }, [loadExperiences]);

  const startNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: items.length + 1 });
  };

  const startEdit = (row: ExperienceRow) => {
    setEditingId(row.id);
    setForm({
      period_label: row.period_label,
      role_title: row.role_title,
      organization: row.organization,
      organization_logo_url: row.organization_logo_url ?? '',
      cover_image_url: row.cover_image_url ?? '',
      employment_type: row.employment_type ?? '',
      start_date: row.start_date ?? '',
      end_date: row.end_date ?? '',
      is_current: row.is_current,
      location: row.location ?? '',
      description: row.description,
      responsibilitiesText: formatLineList(row.responsibilities),
      technologiesText: formatCommaList(row.technologies),
      icon_type: row.icon_type,
      external_link: row.external_link ?? '',
      display_order: row.display_order,
      status: row.status,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || saving) return;

    const payload = {
      period_label: form.period_label.trim(),
      role_title: form.role_title.trim(),
      organization: form.organization.trim(),
      organization_logo_url: form.organization_logo_url.trim() || null,
      cover_image_url: form.cover_image_url.trim() || null,
      employment_type: form.employment_type.trim() || null,
      start_date: form.start_date || null,
      end_date: form.is_current ? null : form.end_date || null,
      is_current: form.is_current,
      location: form.location.trim() || null,
      description: form.description.trim(),
      responsibilities: parseLineList(form.responsibilitiesText),
      technologies: parseCommaList(form.technologiesText),
      icon_type: form.icon_type,
      external_link: form.external_link.trim() || null,
      display_order: Number(form.display_order) || 1,
      status: form.status,
    };

    if (!payload.period_label || !payload.role_title || !payload.organization || !payload.description) {
      setError('Period, role title, organization, and description are required.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const query = editingId
        ? supabase
            .from('experiences')
            .update(payload)
            .eq('id', editingId)
            .select('*')
            .single()
        : supabase.from('experiences').insert(payload).select('*').single();

      const { data, error: saveError } = await query;

      if (saveError || !data) {
        setError(saveError?.message ?? 'Failed to save experience.');
        return;
      }

      const saved = data as ExperienceRow;
      setItems((prev) => {
        const next = editingId
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [...prev, saved];
        return [...next].sort((a, b) => a.display_order - b.display_order);
      });
      await logContentRevision(
        'experiences',
        saved.id,
        editingId ? 'update' : 'create',
        saved,
        user?.id,
      );
      setSuccess(editingId ? 'Experience updated.' : 'Experience created.');
      startNew();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save experience.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: ExperienceRow) => {
    if (
      !supabase ||
      !window.confirm(`Delete "${row.role_title} — ${row.organization}"?`)
    ) {
      return;
    }
    const { error: delError } = await supabase
      .from('experiences')
      .delete()
      .eq('id', row.id);
    if (delError) {
      setError(delError.message);
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== row.id));
    await logContentRevision('experiences', row.id, 'delete', row, user?.id);
    if (editingId === row.id) startNew();
    setSuccess(`Deleted "${row.role_title}".`);
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-xs text-zinc-400">
        <Loader2 size={16} className="animate-spin" />
        <span>Loading experiences...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FeedbackBanner error={error} success={success} />

      <AdminCard
        title="Experience Timeline Entries"
        description="Manage roles, organizations, dates, and timeline order."
        actions={
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            <Plus size={14} />
            <span>New Entry</span>
          </button>
        }
      >
        <div className="space-y-2">
          {items.map((row) => (
            <div
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-white">
                    #{row.display_order} {row.role_title}
                  </span>
                  <span className="text-xs text-zinc-400">
                    @ {row.organization}
                  </span>
                  <StatusBadge status={row.status} />
                </div>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  {row.period_label} · {row.icon_type}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(row)}
                  className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(row)}
                  className="rounded-md border border-red-500/20 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20"
                  aria-label={`Delete ${row.role_title}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      <form onSubmit={handleSave}>
        <AdminCard
          title={editingId ? 'Edit Experience Entry' : 'Add Experience Entry'}
          actions={<SaveButton saving={saving} label={editingId ? 'Update Entry' : 'Create Entry'} />}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Role Title">
              <input
                type="text"
                required
                value={form.role_title}
                onChange={(e) =>
                  setForm({ ...form, role_title: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Organization">
              <input
                type="text"
                required
                value={form.organization}
                onChange={(e) =>
                  setForm({ ...form, organization: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Period Label" hint="e.g. 2026 — Present">
              <input
                type="text"
                required
                value={form.period_label}
                onChange={(e) =>
                  setForm({ ...form, period_label: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Icon Type">
              <select
                value={form.icon_type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    icon_type: e.target.value as
                      | 'briefcase'
                      | 'code'
                      | 'education',
                  })
                }
                className={inputClassName}
              >
                <option value="briefcase">Briefcase</option>
                <option value="code">Code</option>
                <option value="education">Education</option>
              </select>
            </Field>
            <Field label="Display Order">
              <input
                type="number"
                required
                value={form.display_order}
                onChange={(e) =>
                  setForm({ ...form, display_order: Number(e.target.value) })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Publish Status">
              <StatusSelect
                value={form.status}
                onChange={(status) => setForm({ ...form, status })}
              />
            </Field>
            <Field label="External Link (Optional)">
              <input
                type="text"
                value={form.external_link}
                onChange={(e) =>
                  setForm({ ...form, external_link: e.target.value })
                }
                placeholder="#projects or https://..."
                className={inputClassName}
              />
            </Field>
            <Field label="Location (Optional)">
              <input
                type="text"
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <MediaUrlField
              label="Organization Logo URL (Optional)"
              value={form.organization_logo_url}
              onChange={(organization_logo_url) =>
                setForm({ ...form, organization_logo_url })
              }
              onOpenPicker={() => setPickerTarget('organization_logo_url')}
            />
            <MediaUrlField
              label="Cover Image URL (Optional)"
              value={form.cover_image_url}
              onChange={(cover_image_url) =>
                setForm({ ...form, cover_image_url })
              }
              onOpenPicker={() => setPickerTarget('cover_image_url')}
            />
            <div className="md:col-span-2">
              <Field label="Description">
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
            <Field label="Technologies (comma-separated)">
              <input
                type="text"
                value={form.technologiesText}
                onChange={(e) =>
                  setForm({ ...form, technologiesText: e.target.value })
                }
                placeholder="React, TypeScript, Supabase"
                className={inputClassName}
              />
            </Field>
            <Field label="Responsibilities (one per line)">
              <textarea
                rows={3}
                value={form.responsibilitiesText}
                onChange={(e) =>
                  setForm({ ...form, responsibilitiesText: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
          </div>
        </AdminCard>
      </form>

      <MediaPickerModal
        open={pickerTarget !== null}
        defaultCategory="Experience"
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (pickerTarget) {
            setForm((prev) => ({ ...prev, [pickerTarget]: url }));
          }
        }}
      />
    </div>
  );
};
