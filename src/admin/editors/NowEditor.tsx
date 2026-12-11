import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import {
  formatCommaList,
  logContentRevision,
  parseCommaList,
} from '../cmsAdmin';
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
import type {
  ContentStatus,
  NowActivityRow,
  NowCardRow,
  NowContentRow,
} from '../../types/cms';

export const NowEditor: React.FC = () => {
  const { user } = useAdminAuth();
  const [nowId, setNowId] = useState<string | null>(null);
  const [activities, setActivities] = useState<NowActivityRow[]>([]);
  const [cards, setCards] = useState<NowCardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingMain, setSavingMain] = useState(false);
  const [savingAct, setSavingAct] = useState(false);
  const [savingCard, setSavingCard] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'main_logo' | 'card' | null>(
    null,
  );

  const [mainForm, setMainForm] = useState({
    eyebrow: '',
    heading_prefix: '',
    heading_highlight: '',
    heading_suffix: '',
    subtitle: '',
    main_focus_badge: '',
    main_focus_title: '',
    main_focus_description: '',
    main_focus_logo_url: '',
    tagsText: '',
    main_focus_link: '',
    secondary_section_label: '',
    status: 'published' as ContentStatus,
  });

  const [editingActId, setEditingActId] = useState<string | null>(null);
  const [actForm, setActForm] = useState({
    title: '',
    description: '',
    icon_name: 'Code2',
    activity_status: 'Ongoing',
    display_order: 1,
    status: 'published' as ContentStatus,
  });

  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [cardForm, setCardForm] = useState({
    title: '',
    description: '',
    icon_name: 'Laptop',
    image_url: '',
    link_url: '',
    is_visible: true,
    display_order: 1,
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
        .from('now_content')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('now_activities')
        .select('*')
        .order('display_order', { ascending: true }),
      supabase
        .from('now_cards')
        .select('*')
        .order('display_order', { ascending: true }),
    ]).then(([nowRes, actRes, cardRes]) => {
      if (!mounted) return;
      if (nowRes.error) setError(nowRes.error.message);
      if (actRes.error) setError(actRes.error.message);
      if (cardRes.error) setError(cardRes.error.message);
      if (nowRes.data) {
        const row = nowRes.data as NowContentRow;
        setNowId(row.id);
        setMainForm({
          eyebrow: row.eyebrow,
          heading_prefix: row.heading_prefix,
          heading_highlight: row.heading_highlight,
          heading_suffix: row.heading_suffix,
          subtitle: row.subtitle,
          main_focus_badge: row.main_focus_badge,
          main_focus_title: row.main_focus_title,
          main_focus_description: row.main_focus_description,
          main_focus_logo_url: row.main_focus_logo_url ?? '',
          tagsText: formatCommaList(row.main_focus_tags),
          main_focus_link: row.main_focus_link,
          secondary_section_label: row.secondary_section_label,
          status: row.status,
        });
      }
      if (actRes.data) setActivities(actRes.data as NowActivityRow[]);
      if (cardRes.data) setCards(cardRes.data as NowCardRow[]);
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
      eyebrow: mainForm.eyebrow.trim(),
      heading_prefix: mainForm.heading_prefix.trim(),
      heading_highlight: mainForm.heading_highlight.trim(),
      heading_suffix: mainForm.heading_suffix.trim(),
      subtitle: mainForm.subtitle.trim(),
      main_focus_badge: mainForm.main_focus_badge.trim(),
      main_focus_title: mainForm.main_focus_title.trim(),
      main_focus_description: mainForm.main_focus_description.trim(),
      main_focus_logo_url: mainForm.main_focus_logo_url.trim() || null,
      main_focus_tags: parseCommaList(mainForm.tagsText),
      main_focus_link: mainForm.main_focus_link.trim() || '#projects',
      secondary_section_label: mainForm.secondary_section_label.trim(),
      status: mainForm.status,
    };

    if (!payload.main_focus_title || !payload.main_focus_description) {
      setError('Main focus title and description are required.');
      return;
    }

    setSavingMain(true);
    setError(null);
    setSuccess(null);

    try {
      const query = nowId
        ? supabase
            .from('now_content')
            .update(payload)
            .eq('id', nowId)
            .select('*')
            .single()
        : supabase.from('now_content').insert(payload).select('*').single();

      const { data, error: saveError } = await query;
      if (saveError || !data) {
        setError(saveError?.message ?? 'Failed to save Now section.');
        return;
      }

      const saved = data as NowContentRow;
      setNowId(saved.id);
      await logContentRevision(
        'now_content',
        saved.id,
        nowId ? 'update' : 'create',
        saved,
        user?.id,
      );
      setSuccess('Now section saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save Now section.');
    } finally {
      setSavingMain(false);
    }
  };

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || savingAct) return;

    const payload = {
      ...actForm,
      title: actForm.title.trim(),
      description: actForm.description.trim(),
      activity_status: actForm.activity_status.trim() || 'Ongoing',
      display_order: Number(actForm.display_order) || 1,
    };

    if (!payload.title || !payload.description) {
      setError('Activity title and description are required.');
      return;
    }

    setSavingAct(true);
    setError(null);
    setSuccess(null);

    try {
      const query = editingActId
        ? supabase
            .from('now_activities')
            .update(payload)
            .eq('id', editingActId)
            .select('*')
            .single()
        : supabase.from('now_activities').insert(payload).select('*').single();
      const { data, error: saveError } = await query;
      if (saveError || !data) {
        setError(saveError?.message ?? 'Failed to save activity.');
        return;
      }
      const saved = data as NowActivityRow;
      setActivities((prev) => {
        const next = editingActId
          ? prev.map((a) => (a.id === saved.id ? saved : a))
          : [...prev, saved];
        return [...next].sort((a, b) => a.display_order - b.display_order);
      });
      await logContentRevision(
        'now_activities',
        saved.id,
        editingActId ? 'update' : 'create',
        saved,
        user?.id,
      );
      setEditingActId(null);
      setActForm({
        title: '',
        description: '',
        icon_name: 'Code2',
        activity_status: 'Ongoing',
        display_order: activities.length + (editingActId ? 1 : 2),
        status: 'published',
      });
      setSuccess(editingActId ? 'Activity updated.' : 'Activity added.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save activity.');
    } finally {
      setSavingAct(false);
    }
  };

  const handleDeleteActivity = async (act: NowActivityRow) => {
    if (!supabase || !window.confirm(`Delete "${act.title}"?`)) return;
    const { error: delError } = await supabase
      .from('now_activities')
      .delete()
      .eq('id', act.id);
    if (delError) {
      setError(delError.message);
      return;
    }
    setActivities((prev) => prev.filter((a) => a.id !== act.id));
    if (editingActId === act.id) {
      setEditingActId(null);
      setActForm({
        title: '',
        description: '',
        icon_name: 'Code2',
        activity_status: 'Ongoing',
        display_order: Math.max(1, activities.length),
        status: 'published',
      });
    }
    await logContentRevision('now_activities', act.id, 'delete', act, user?.id);
    setSuccess(`Deleted "${act.title}".`);
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || savingCard) return;

    const payload = {
      title: cardForm.title.trim(),
      description: cardForm.description.trim(),
      icon_name: cardForm.icon_name,
      image_url: cardForm.image_url.trim() || null,
      link_url: cardForm.link_url.trim() || null,
      is_visible: cardForm.is_visible,
      display_order: Number(cardForm.display_order) || 1,
      status: cardForm.status,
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
            .from('now_cards')
            .update(payload)
            .eq('id', editingCardId)
            .select('*')
            .single()
        : supabase.from('now_cards').insert(payload).select('*').single();
      const { data, error: saveError } = await query;
      if (saveError || !data) {
        setError(saveError?.message ?? 'Failed to save card.');
        return;
      }
      const saved = data as NowCardRow;
      setCards((prev) => {
        const next = editingCardId
          ? prev.map((c) => (c.id === saved.id ? saved : c))
          : [...prev, saved];
        return [...next].sort((a, b) => a.display_order - b.display_order);
      });
      await logContentRevision(
        'now_cards',
        saved.id,
        editingCardId ? 'update' : 'create',
        saved,
        user?.id,
      );
      setEditingCardId(null);
      setCardForm({
        title: '',
        description: '',
        icon_name: 'Laptop',
        image_url: '',
        link_url: '',
        is_visible: true,
        display_order: cards.length + (editingCardId ? 1 : 2),
        status: 'published',
      });
      setSuccess(editingCardId ? 'Now card updated.' : 'Now card saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save card.');
    } finally {
      setSavingCard(false);
    }
  };

  const handleDeleteCard = async (card: NowCardRow) => {
    if (!supabase || !window.confirm(`Delete "${card.title}"?`)) return;
    const { error: delError } = await supabase
      .from('now_cards')
      .delete()
      .eq('id', card.id);
    if (delError) {
      setError(delError.message);
      return;
    }
    setCards((prev) => prev.filter((c) => c.id !== card.id));
    if (editingCardId === card.id) {
      setEditingCardId(null);
      setCardForm({
        title: '',
        description: '',
        icon_name: 'Laptop',
        image_url: '',
        link_url: '',
        is_visible: true,
        display_order: Math.max(1, cards.length),
        status: 'published',
      });
    }
    await logContentRevision('now_cards', card.id, 'delete', card, user?.id);
    setSuccess(`Deleted "${card.title}".`);
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-xs text-zinc-400">
        <Loader2 size={16} className="animate-spin" />
        <span>Loading Now content...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FeedbackBanner error={error} success={success} />

      <form onSubmit={handleSaveMain}>
        <AdminCard
          title="Main Focus & Header"
          description="Edit the Now section header and featured Main Focus card."
          actions={<SaveButton saving={savingMain} />}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Eyebrow">
              <input
                type="text"
                required
                value={mainForm.eyebrow}
                onChange={(e) =>
                  setMainForm({ ...mainForm, eyebrow: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Publish Status">
              <StatusSelect
                value={mainForm.status}
                onChange={(status) => setMainForm({ ...mainForm, status })}
              />
            </Field>
            <Field label="Heading Prefix">
              <input
                type="text"
                required
                value={mainForm.heading_prefix}
                onChange={(e) =>
                  setMainForm({ ...mainForm, heading_prefix: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Heading Highlight">
              <input
                type="text"
                required
                value={mainForm.heading_highlight}
                onChange={(e) =>
                  setMainForm({
                    ...mainForm,
                    heading_highlight: e.target.value,
                  })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Heading Suffix">
              <input
                type="text"
                required
                value={mainForm.heading_suffix}
                onChange={(e) =>
                  setMainForm({ ...mainForm, heading_suffix: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Main Focus Badge">
              <input
                type="text"
                required
                value={mainForm.main_focus_badge}
                onChange={(e) =>
                  setMainForm({ ...mainForm, main_focus_badge: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Section Subtitle">
                <input
                  type="text"
                  required
                  value={mainForm.subtitle}
                  onChange={(e) =>
                    setMainForm({ ...mainForm, subtitle: e.target.value })
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
            <Field label="Main Focus Title">
              <input
                type="text"
                required
                value={mainForm.main_focus_title}
                onChange={(e) =>
                  setMainForm({ ...mainForm, main_focus_title: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <MediaUrlField
              label="Main Focus Logo URL"
              value={mainForm.main_focus_logo_url}
              onChange={(main_focus_logo_url) =>
                setMainForm({ ...mainForm, main_focus_logo_url })
              }
              onOpenPicker={() => setPickerTarget('main_logo')}
            />
            <div className="md:col-span-2">
              <Field label="Main Focus Description">
                <textarea
                  rows={2}
                  required
                  value={mainForm.main_focus_description}
                  onChange={(e) =>
                    setMainForm({
                      ...mainForm,
                      main_focus_description: e.target.value,
                    })
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
            <Field label="Tags (comma-separated)">
              <input
                type="text"
                value={mainForm.tagsText}
                onChange={(e) =>
                  setMainForm({ ...mainForm, tagsText: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <Field label="Action Link">
              <input
                type="text"
                required
                value={mainForm.main_focus_link}
                onChange={(e) =>
                  setMainForm({ ...mainForm, main_focus_link: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Secondary Section Label">
                <input
                  type="text"
                  required
                  value={mainForm.secondary_section_label}
                  onChange={(e) =>
                    setMainForm({
                      ...mainForm,
                      secondary_section_label: e.target.value,
                    })
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
          </div>
        </AdminCard>
      </form>

      <AdminCard title="Current Activities" description="Stacked ongoing items beside Main Focus.">
        <div className="mb-4 space-y-2">
          {activities.map((act) => (
            <div
              key={act.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-2.5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">
                    #{act.display_order} {act.title}
                  </span>
                  <StatusBadge status={act.status} />
                </div>
                <p className="text-xs text-zinc-400">{act.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingActId(act.id);
                    setActForm({
                      title: act.title,
                      description: act.description,
                      icon_name: act.icon_name,
                      activity_status: act.activity_status,
                      display_order: act.display_order,
                      status: act.status,
                    });
                  }}
                  className="rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteActivity(act)}
                  className="rounded border border-red-500/20 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSaveActivity}
          className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 md:grid-cols-4"
        >
          <Field label="Title">
            <input
              type="text"
              required
              value={actForm.title}
              onChange={(e) =>
                setActForm({ ...actForm, title: e.target.value })
              }
              className={inputClassName}
            />
          </Field>
          <Field label="Icon">
            <select
              value={actForm.icon_name}
              onChange={(e) =>
                setActForm({ ...actForm, icon_name: e.target.value })
              }
              className={inputClassName}
            >
              {CMS_ICON_OPTIONS.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Activity Status">
            <input
              type="text"
              required
              value={actForm.activity_status}
              onChange={(e) =>
                setActForm({ ...actForm, activity_status: e.target.value })
              }
              className={inputClassName}
            />
          </Field>
          <Field label="Order">
            <input
              type="number"
              required
              value={actForm.display_order}
              onChange={(e) =>
                setActForm({
                  ...actForm,
                  display_order: Number(e.target.value),
                })
              }
              className={inputClassName}
            />
          </Field>
          <div className="md:col-span-3">
            <Field label="Description">
              <input
                type="text"
                required
                value={actForm.description}
                onChange={(e) =>
                  setActForm({ ...actForm, description: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={savingAct}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-60"
            >
              {savingAct ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
              <span>{savingAct ? 'Saving...' : editingActId ? 'Update' : 'Add Activity'}</span>
            </button>
          </div>
        </form>
      </AdminCard>

      <AdminCard title="Secondary Cards (Also Working On)">
        <div className="mb-4 space-y-2">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-2.5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">
                    #{card.display_order} {card.title}
                  </span>
                  <StatusBadge status={card.status} />
                </div>
                <p className="text-xs text-zinc-400">{card.description}</p>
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
                      image_url: card.image_url ?? '',
                      link_url: card.link_url ?? '',
                      is_visible: card.is_visible,
                      display_order: card.display_order,
                      status: card.status,
                    });
                  }}
                  className="rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCard(card)}
                  className="rounded border border-red-500/20 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSaveCard}
          className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 md:grid-cols-4"
        >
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
              {CMS_ICON_OPTIONS.map((i) => (
                <option key={i} value={i}>
                  {i}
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
              {savingCard ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
              <span>{savingCard ? 'Saving...' : editingCardId ? 'Update' : 'Add Card'}</span>
            </button>
          </div>
        </form>
      </AdminCard>

      <MediaPickerModal
        open={pickerTarget !== null}
        defaultCategory="Now"
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (pickerTarget === 'main_logo') {
            setMainForm((prev) => ({ ...prev, main_focus_logo_url: url }));
          } else if (pickerTarget === 'card') {
            setCardForm((prev) => ({ ...prev, image_url: url }));
          }
        }}
      />
    </div>
  );
};
