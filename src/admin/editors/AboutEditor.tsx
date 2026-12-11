import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import {
  ALLOWED_MEDIA_ACCEPT,
  logContentRevision,
  uploadMediaAsset,
  validateMediaFile,
} from '../cmsAdmin';
import { formatBytes } from '../imageOptimizer';
import { CMS_ICON_OPTIONS } from '../../utils/cmsIcons';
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
import type { AboutCardRow, AboutContentRow, ContentStatus } from '../../types/cms';

const EMPTY_CARD: Omit<AboutCardRow, 'id' | 'created_at' | 'updated_at'> = {
  title: '',
  description: '',
  icon_name: 'Code2',
  display_order: 1,
  is_visible: true,
  status: 'published',
};

export const AboutEditor: React.FC = () => {
  const { user } = useAdminAuth();
  const [aboutId, setAboutId] = useState<string | null>(null);
  const [cards, setCards] = useState<AboutCardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingMain, setSavingMain] = useState(false);
  const [savingCard, setSavingCard] = useState(false);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [cardForm, setCardForm] = useState(EMPTY_CARD);

  const [form, setForm] = useState({
    eyebrow: '',
    heading_prefix: '',
    heading_highlight: '',
    name: '',
    intro_text: '',
    biography: '',
    portrait_url: '',
    portrait_alt: '',
    portrait_position: 'object-top',
    status_badge_label: '',
    status_badge_subtext: '',
    info_education_title: '',
    info_education_subtitle: '',
    info_builder_title: '',
    info_builder_subtitle: '',
    info_goal_title: '',
    info_goal_subtitle: '',
    status: 'published' as ContentStatus,
  });

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let mounted = true;
    Promise.all([
      supabase
        .from('about_content')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('about_cards')
        .select('*')
        .order('display_order', { ascending: true }),
    ]).then(([aboutRes, cardsRes]) => {
      if (!mounted) return;
      if (aboutRes.error) setError(aboutRes.error.message);
      if (cardsRes.error) setError(cardsRes.error.message);
      if (aboutRes.data) {
        const row = aboutRes.data as AboutContentRow;
        setAboutId(row.id);
        setForm({
          eyebrow: row.eyebrow,
          heading_prefix: row.heading_prefix,
          heading_highlight: row.heading_highlight,
          name: row.name,
          intro_text: row.intro_text,
          biography: row.biography ?? '',
          portrait_url: row.portrait_url ?? '',
          portrait_alt: row.portrait_alt,
          portrait_position: row.portrait_position,
          status_badge_label: row.status_badge_label,
          status_badge_subtext: row.status_badge_subtext,
          info_education_title: row.info_education_title,
          info_education_subtitle: row.info_education_subtitle,
          info_builder_title: row.info_builder_title,
          info_builder_subtitle: row.info_builder_subtitle,
          info_goal_title: row.info_goal_title,
          info_goal_subtitle: row.info_goal_subtitle,
          status: row.status,
        });
      }
      if (cardsRes.data) {
        setCards(cardsRes.data as AboutCardRow[]);
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveMain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || savingMain) return;

    const payload = {
      ...form,
      eyebrow: form.eyebrow.trim(),
      heading_prefix: form.heading_prefix.trim(),
      heading_highlight: form.heading_highlight.trim(),
      name: form.name.trim(),
      intro_text: form.intro_text.trim(),
      biography: form.biography.trim() || null,
      portrait_url: form.portrait_url.trim() || null,
    };

    if (!payload.name || !payload.intro_text) {
      setError('Name and intro text are required.');
      return;
    }

    setSavingMain(true);
    setError(null);
    setSuccess(null);

    try {
      const query = aboutId
        ? supabase
            .from('about_content')
            .update(payload)
            .eq('id', aboutId)
            .select('*')
            .single()
        : supabase.from('about_content').insert(payload).select('*').single();

      const { data, error: saveError } = await query;

      if (saveError || !data) {
        setError(saveError?.message ?? 'Failed to save About content.');
        return;
      }

      const saved = data as AboutContentRow;
      setAboutId(saved.id);
      await logContentRevision(
        'about_content',
        saved.id,
        aboutId ? 'update' : 'create',
        saved,
        user?.id,
      );
      setSuccess('About section saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save About content.');
    } finally {
      setSavingMain(false);
    }
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || savingCard) return;

    const payload = {
      ...cardForm,
      title: cardForm.title.trim(),
      description: cardForm.description.trim(),
      display_order: Number(cardForm.display_order) || 1,
    };

    if (!payload.title || !payload.description) {
      setError('Card title and description are required.');
      return;
    }

    setSavingCard(true);
    setError(null);
    setSuccess(null);

    try {
      const query = editingCardId
        ? supabase
            .from('about_cards')
            .update(payload)
            .eq('id', editingCardId)
            .select('*')
            .single()
        : supabase.from('about_cards').insert(payload).select('*').single();

      const { data, error: saveError } = await query;

      if (saveError || !data) {
        setError(saveError?.message ?? 'Failed to save About card.');
        return;
      }

      const saved = data as AboutCardRow;
      setCards((prev) => {
        const next = editingCardId
          ? prev.map((c) => (c.id === saved.id ? saved : c))
          : [...prev, saved];
        return [...next].sort((a, b) => a.display_order - b.display_order);
      });
      await logContentRevision(
        'about_cards',
        saved.id,
        editingCardId ? 'update' : 'create',
        saved,
        user?.id,
      );
      setEditingCardId(null);
      setCardForm({ ...EMPTY_CARD, display_order: cards.length + (editingCardId ? 1 : 2) });
      setSuccess(editingCardId ? 'About card updated.' : 'About card added.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save About card.');
    } finally {
      setSavingCard(false);
    }
  };

  const handleDeleteCard = async (card: AboutCardRow) => {
    if (!supabase || !window.confirm(`Delete "${card.title}"?`)) return;
    const { error: delError } = await supabase
      .from('about_cards')
      .delete()
      .eq('id', card.id);
    if (delError) {
      setError(delError.message);
      return;
    }
    setCards((prev) => prev.filter((c) => c.id !== card.id));
    if (editingCardId === card.id) {
      setEditingCardId(null);
      setCardForm({ ...EMPTY_CARD, display_order: Math.max(1, cards.length) });
    }
    await logContentRevision('about_cards', card.id, 'delete', card, user?.id);
    setSuccess(`Deleted "${card.title}".`);
  };

  const handlePortraitUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccess(null);

    const validation = validateMediaFile(file);
    if (!validation.valid) {
      e.target.value = '';
      setError(validation.error ?? 'Invalid portrait image.');
      return;
    }

    setUploadingPortrait(true);
    const { asset, optimization, deduplicated, error: upErr } = await uploadMediaAsset(
      file,
      'Profile',
      form.portrait_alt.trim() || `${form.name || 'Profile'} portrait`,
      user?.id,
      { usage: 'portrait' },
    );
    setUploadingPortrait(false);
    e.target.value = '';

    if (upErr || !asset) {
      setError(upErr ?? 'Failed to upload portrait.');
      return;
    }

    setForm((prev) => ({
      ...prev,
      portrait_url: asset.public_url,
      portrait_alt: prev.portrait_alt.trim() || asset.alt_text,
    }));
    setSuccess(
      optimization
        ? `Portrait optimized (${formatBytes(optimization.optimizedSizeBytes)}, ${optimization.savedPercent}% saved${deduplicated ? ', reused existing asset' : ''}). Click "Save Changes" to publish it to the About section.`
        : 'Portrait uploaded to Profile media. Click "Save Changes" to publish it to the About section.',
    );
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-xs text-zinc-400">
        <Loader2 size={16} className="animate-spin" />
        <span>Loading About content...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FeedbackBanner error={error} success={success} />

      <form onSubmit={handleSaveMain}>
        <AdminCard
          title="About Content & Portrait"
          description="Manage your bio, portrait image, status badge, and 3-column info strip."
          actions={<SaveButton saving={savingMain} />}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Eyebrow">
              <input
                type="text"
                required
                value={form.eyebrow}
                onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
                className={inputClassName}
              />
            </Field>
            <Field label="Publish Status">
              <StatusSelect
                value={form.status}
                onChange={(status) => setForm({ ...form, status })}
              />
            </Field>
            <Field label="Heading Prefix">
              <input
                type="text"
                required
                value={form.heading_prefix}
                onChange={(e) =>
                  setForm({ ...form, heading_prefix: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Heading Highlight">
              <input
                type="text"
                required
                value={form.heading_highlight}
                onChange={(e) =>
                  setForm({ ...form, heading_highlight: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Full Name">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClassName}
              />
            </Field>
            <div className="space-y-3 md:col-span-2">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <MediaUrlField
                    label="Portrait Image URL"
                    value={form.portrait_url}
                    onChange={(portrait_url) =>
                      setForm({ ...form, portrait_url })
                    }
                    onOpenPicker={() => setPickerOpen(true)}
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800">
                      {uploadingPortrait ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Upload size={13} />
                      )}
                      <span>
                        {uploadingPortrait
                          ? 'Uploading...'
                          : 'Upload New Portrait'}
                      </span>
                      <input
                        type="file"
                        accept={ALLOWED_MEDIA_ACCEPT}
                        onChange={handlePortraitUpload}
                        disabled={uploadingPortrait}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[11px] text-zinc-500">
                      JPEG, PNG, WebP or AVIF up to 5 MB
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
                    {form.portrait_url ? (
                      <img
                        src={form.portrait_url}
                        alt={form.portrait_alt || form.name}
                        className={`h-full w-full object-cover ${form.portrait_position || 'object-top'}`}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-zinc-500">
                        Placeholder
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 text-xs">
                    <p className="font-medium text-zinc-200">
                      Portrait Preview
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      {form.portrait_url === '/assets/about/portrait.jpg' ||
                      !form.portrait_url
                        ? 'Public site displays the fallback silhouette until a real portrait is uploaded and saved.'
                        : 'Crop focus and image will update on the public About section after saving as Published.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <Field label="Portrait Alt Text">
              <input
                type="text"
                required
                value={form.portrait_alt}
                onChange={(e) =>
                  setForm({ ...form, portrait_alt: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Portrait Crop Position">
              <select
                value={form.portrait_position}
                onChange={(e) =>
                  setForm({ ...form, portrait_position: e.target.value })
                }
                className={inputClassName}
              >
                <option value="object-top">Top</option>
                <option value="object-center">Center</option>
                <option value="object-bottom">Bottom</option>
              </select>
            </Field>
            <div className="md:col-span-2">
              <Field label="Introduction Text">
                <textarea
                  rows={3}
                  required
                  value={form.intro_text}
                  onChange={(e) =>
                    setForm({ ...form, intro_text: e.target.value })
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Extended Biography (Optional)">
                <textarea
                  rows={2}
                  value={form.biography}
                  onChange={(e) =>
                    setForm({ ...form, biography: e.target.value })
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
            <Field label="Status Badge Label">
              <input
                type="text"
                required
                value={form.status_badge_label}
                onChange={(e) =>
                  setForm({ ...form, status_badge_label: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Status Badge Subtext">
              <input
                type="text"
                required
                value={form.status_badge_subtext}
                onChange={(e) =>
                  setForm({ ...form, status_badge_subtext: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Education Title">
              <input
                type="text"
                required
                value={form.info_education_title}
                onChange={(e) =>
                  setForm({ ...form, info_education_title: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Education Subtitle">
              <input
                type="text"
                required
                value={form.info_education_subtitle}
                onChange={(e) =>
                  setForm({ ...form, info_education_subtitle: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Builder Title">
              <input
                type="text"
                required
                value={form.info_builder_title}
                onChange={(e) =>
                  setForm({ ...form, info_builder_title: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Builder Subtitle">
              <input
                type="text"
                required
                value={form.info_builder_subtitle}
                onChange={(e) =>
                  setForm({ ...form, info_builder_subtitle: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Goal Title">
              <input
                type="text"
                required
                value={form.info_goal_title}
                onChange={(e) =>
                  setForm({ ...form, info_goal_title: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Goal Subtitle">
              <input
                type="text"
                required
                value={form.info_goal_subtitle}
                onChange={(e) =>
                  setForm({ ...form, info_goal_subtitle: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
          </div>
        </AdminCard>
      </form>

      <AdminCard
        title="About Feature Cards"
        description="Manage the 2x2 capability cards displayed in the About section."
      >
        <div className="mb-6 space-y-2">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">
                    #{card.display_order} {card.title}
                  </span>
                  <StatusBadge status={card.status} />
                  {!card.is_visible && (
                    <span className="text-[11px] text-zinc-500">Hidden</span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-zinc-400">
                  {card.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCardId(card.id);
                    setCardForm({
                      title: card.title,
                      description: card.description,
                      icon_name: card.icon_name,
                      display_order: card.display_order,
                      is_visible: card.is_visible,
                      status: card.status,
                    });
                  }}
                  className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCard(card)}
                  className="rounded-md border border-red-500/20 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20"
                  aria-label={`Delete ${card.title}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSaveCard}
          className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/30 p-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              {editingCardId ? 'Edit Feature Card' : 'Add Feature Card'}
            </h3>
            {editingCardId && (
              <button
                type="button"
                onClick={() => {
                  setEditingCardId(null);
                  setCardForm({ ...EMPTY_CARD, display_order: cards.length + 1 });
                }}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Cancel Edit
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <Field label="Title">
              <input
                type="text"
                required
                value={cardForm.title}
                onChange={(e) =>
                  setCardForm({ ...cardForm, title: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Icon">
              <select
                value={cardForm.icon_name}
                onChange={(e) =>
                  setCardForm({ ...cardForm, icon_name: e.target.value })
                }
                className={inputClassName}
              >
                {CMS_ICON_OPTIONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Order">
              <input
                type="number"
                required
                value={cardForm.display_order}
                onChange={(e) =>
                  setCardForm({
                    ...cardForm,
                    display_order: Number(e.target.value),
                  })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Status">
              <StatusSelect
                value={cardForm.status}
                onChange={(status) => setCardForm({ ...cardForm, status })}
              />
            </Field>
            <div className="md:col-span-3">
              <Field label="Description">
                <input
                  type="text"
                  required
                  value={cardForm.description}
                  onChange={(e) =>
                    setCardForm({ ...cardForm, description: e.target.value })
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
            <div className="flex items-end gap-3">
              <label className="flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={cardForm.is_visible}
                  onChange={(e) =>
                    setCardForm({ ...cardForm, is_visible: e.target.checked })
                  }
                />
                Visible
              </label>
              <button
                type="submit"
                disabled={savingCard}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-60"
              >
                <Plus size={13} />
                <span>{editingCardId ? 'Update' : 'Add Card'}</span>
              </button>
            </div>
          </div>
        </form>
      </AdminCard>

      <MediaPickerModal
        open={pickerOpen}
        defaultCategory="Profile"
        onClose={() => setPickerOpen(false)}
        onSelect={(url, asset) =>
          setForm((prev) => ({
            ...prev,
            portrait_url: url,
            portrait_alt: prev.portrait_alt.trim() || asset.alt_text,
          }))
        }
      />
    </div>
  );
};
