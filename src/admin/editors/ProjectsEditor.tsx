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
  slugify,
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
import type { ContentStatus, ProjectImageRow, ProjectRow } from '../../types/cms';

const EMPTY_FORM = {
  title: '',
  slug: '',
  subtitle: '',
  short_description: '',
  full_description: '',
  category: 'Products' as ProjectRow['category'],
  cover_image_url: '',
  cover_image_alt: '',
  technologiesText: '',
  featuresText: '',
  github_url: '',
  live_demo_url: '',
  case_study_url: '',
  is_featured: false,
  display_order: 1,
  status: 'published' as ContentStatus,
};

export const ProjectsEditor: React.FC = () => {
  const { user } = useAdminAuth();
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [galleryImages, setGalleryImages] = useState<ProjectImageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pickerMode, setPickerMode] = useState<'cover' | 'gallery' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [projRes, imgRes] = await Promise.all([
      supabase
        .from('projects')
        .select('*')
        .order('display_order', { ascending: true }),
      supabase
        .from('project_images')
        .select('*')
        .order('display_order', { ascending: true }),
    ]);

    if (projRes.error) setError(projRes.error.message);
    else setProjects((projRes.data as ProjectRow[]) ?? []);

    if (imgRes.error) setError(imgRes.error.message);
    else if (imgRes.data) setGalleryImages(imgRes.data as ProjectImageRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const startNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: projects.length + 1 });
  };

  const startEdit = (row: ProjectRow) => {
    setEditingId(row.id);
    setForm({
      title: row.title,
      slug: row.slug,
      subtitle: row.subtitle,
      short_description: row.short_description,
      full_description: row.full_description ?? '',
      category: row.category,
      cover_image_url: row.cover_image_url ?? '',
      cover_image_alt: row.cover_image_alt ?? '',
      technologiesText: formatCommaList(row.technologies),
      featuresText: formatLineList(row.features),
      github_url: row.github_url ?? '',
      live_demo_url: row.live_demo_url ?? '',
      case_study_url: row.case_study_url ?? '',
      is_featured: row.is_featured,
      display_order: row.display_order,
      status: row.status,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || saving) return;

    const payload = {
      title: form.title.trim(),
      slug: (form.slug.trim() || slugify(form.title)) || `project-${Date.now()}`,
      subtitle: form.subtitle.trim(),
      short_description: form.short_description.trim(),
      full_description: form.full_description.trim() || null,
      category: form.category,
      cover_image_url: form.cover_image_url.trim() || null,
      cover_image_alt: form.cover_image_alt.trim() || null,
      technologies: parseCommaList(form.technologiesText),
      features: parseLineList(form.featuresText),
      github_url: form.github_url.trim() || null,
      live_demo_url: form.live_demo_url.trim() || null,
      case_study_url: form.case_study_url.trim() || null,
      is_featured: form.is_featured,
      display_order: Number(form.display_order) || 1,
      status: form.status,
    };

    if (!payload.title || !payload.subtitle || !payload.short_description) {
      setError('Project title, subtitle, and short description are required.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const query = editingId
        ? supabase
            .from('projects')
            .update(payload)
            .eq('id', editingId)
            .select('*')
            .single()
        : supabase.from('projects').insert(payload).select('*').single();

      const { data, error: saveError } = await query;

      if (saveError || !data) {
        setError(saveError?.message ?? 'Failed to save project.');
        return;
      }

      const saved = data as ProjectRow;
      setProjects((prev) => {
        const next = editingId
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved];
        return [...next].sort((a, b) => a.display_order - b.display_order);
      });
      await logContentRevision(
        'projects',
        saved.id,
        editingId ? 'update' : 'create',
        saved,
        user?.id,
      );
      setSuccess(editingId ? 'Project updated.' : 'Project created.');
      setEditingId(saved.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: ProjectRow) => {
    if (!supabase || !window.confirm(`Delete project "${row.title}"?`)) return;
    const { error: delError } = await supabase
      .from('projects')
      .delete()
      .eq('id', row.id);
    if (delError) {
      setError(delError.message);
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== row.id));
    setGalleryImages((prev) => prev.filter((img) => img.project_id !== row.id));
    await logContentRevision('projects', row.id, 'delete', row, user?.id);
    if (editingId === row.id) startNew();
    setSuccess(`Deleted "${row.title}".`);
  };

  const handleAddGalleryImage = async (publicUrl: string, altText: string) => {
    if (!supabase || !editingId) return;
    const currentCount = galleryImages.filter(
      (g) => g.project_id === editingId,
    ).length;

    const { data, error: insError } = await supabase
      .from('project_images')
      .insert({
        project_id: editingId,
        image_url: publicUrl,
        alt_text: altText || form.title,
        display_order: currentCount + 1,
      })
      .select('*')
      .single();

    if (insError || !data) {
      setError(insError?.message ?? 'Failed to add gallery image.');
      return;
    }
    setGalleryImages((prev) => [...prev, data as ProjectImageRow]);
    await logContentRevision('project_images', data.id, 'create', data, user?.id);
    setSuccess('Added image to project gallery.');
  };

  const handleDeleteGalleryImage = async (img: ProjectImageRow) => {
    if (!supabase) return;
    const { error: delError } = await supabase
      .from('project_images')
      .delete()
      .eq('id', img.id);
    if (delError) {
      setError(delError.message);
      return;
    }
    setGalleryImages((prev) => prev.filter((g) => g.id !== img.id));
    await logContentRevision('project_images', img.id, 'delete', img, user?.id);
    setSuccess('Removed image from project gallery.');
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-xs text-zinc-400">
        <Loader2 size={16} className="animate-spin" />
        <span>Loading projects...</span>
      </div>
    );
  }

  const activeGallery = editingId
    ? galleryImages.filter((g) => g.project_id === editingId)
    : [];

  return (
    <div className="space-y-6">
      <FeedbackBanner error={error} success={success} />

      <AdminCard
        title="Projects"
        description="Manage portfolio projects, categories, cover images, and display order."
        actions={
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            <Plus size={14} />
            <span>New Project</span>
          </button>
        }
      >
        <div className="space-y-2">
          {projects.map((row) => (
            <div
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-white">
                    #{row.display_order} {row.title}
                  </span>
                  <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300">
                    {row.category}
                  </span>
                  <StatusBadge status={row.status} />
                  {row.is_featured && (
                    <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-white">
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-zinc-400">
                  {row.subtitle}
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
                  aria-label={`Delete ${row.title}`}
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
          title={editingId ? `Edit Project: ${form.title}` : 'Create Project'}
          actions={
            <SaveButton
              saving={saving}
              label={editingId ? 'Update Project' : 'Create Project'}
            />
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Title">
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title,
                    slug: editingId ? prev.slug : slugify(title),
                  }));
                }}
                className={inputClassName}
              />
            </Field>
            <Field label="Slug">
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className={inputClassName}
              />
            </Field>
            <Field label="Subtitle">
              <input
                type="text"
                required
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className={inputClassName}
              />
            </Field>
            <Field label="Category">
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as ProjectRow['category'],
                  })
                }
                className={inputClassName}
              >
                <option value="Products">Products</option>
                <option value="Client Work">Client Work</option>
                <option value="Hackathons">Hackathons</option>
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
            <MediaUrlField
              label="Cover Image URL"
              value={form.cover_image_url}
              onChange={(cover_image_url) =>
                setForm({ ...form, cover_image_url })
              }
              onOpenPicker={() => setPickerMode('cover')}
            />
            <Field label="Cover Image Alt Text">
              <input
                type="text"
                value={form.cover_image_alt}
                onChange={(e) =>
                  setForm({ ...form, cover_image_alt: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Short Description">
                <textarea
                  rows={2}
                  required
                  value={form.short_description}
                  onChange={(e) =>
                    setForm({ ...form, short_description: e.target.value })
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Full Description (Optional)">
                <textarea
                  rows={3}
                  value={form.full_description}
                  onChange={(e) =>
                    setForm({ ...form, full_description: e.target.value })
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
            <Field label="GitHub URL">
              <input
                type="url"
                value={form.github_url}
                onChange={(e) =>
                  setForm({ ...form, github_url: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Live Demo URL">
              <input
                type="url"
                value={form.live_demo_url}
                onChange={(e) =>
                  setForm({ ...form, live_demo_url: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Case Study URL">
              <input
                type="url"
                value={form.case_study_url}
                onChange={(e) =>
                  setForm({ ...form, case_study_url: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Key Features (one per line)">
                <textarea
                  rows={2}
                  value={form.featuresText}
                  onChange={(e) =>
                    setForm({ ...form, featuresText: e.target.value })
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm({ ...form, is_featured: e.target.checked })
                  }
                />
                Featured Project
              </label>
            </div>
          </div>

          {editingId && (
            <div className="mt-6 border-t border-zinc-800 pt-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Project Gallery Images ({activeGallery.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setPickerMode('gallery')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  <Plus size={13} />
                  <span>Add Gallery Image</span>
                </button>
              </div>
              {activeGallery.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {activeGallery.map((img) => (
                    <div
                      key={img.id}
                      className="group relative overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900"
                    >
                      <img
                        src={img.image_url}
                        alt={img.alt_text}
                        className="aspect-video w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteGalleryImage(img)}
                        className="absolute right-1.5 top-1.5 rounded bg-black/75 p-1 text-red-300 hover:bg-red-500/30"
                        aria-label="Remove gallery image"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </AdminCard>
      </form>

      <MediaPickerModal
        open={pickerMode !== null}
        defaultCategory="Projects"
        onClose={() => setPickerMode(null)}
        onSelect={(url, asset) => {
          if (pickerMode === 'cover') {
            setForm((prev) => ({
              ...prev,
              cover_image_url: url,
              cover_image_alt: prev.cover_image_alt || asset.alt_text,
            }));
          } else if (pickerMode === 'gallery') {
            handleAddGalleryImage(url, asset.alt_text);
          }
        }}
      />
    </div>
  );
};
