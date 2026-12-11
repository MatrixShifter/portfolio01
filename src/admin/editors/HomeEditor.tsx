import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { logContentRevision } from '../cmsAdmin';
import {
  AdminCard,
  FeedbackBanner,
  Field,
  SaveButton,
  StatusSelect,
  inputClassName,
} from '../components/AdminUi';
import type { ContentStatus, HomeContentRow } from '../../types/cms';

export const HomeEditor: React.FC = () => {
  const { user } = useAdminAuth();
  const [rowId, setRowId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({
    eyebrow: '',
    headline_prefix: '',
    headline_highlight: '',
    description: '',
    primary_cta_label: '',
    primary_cta_url: '',
    secondary_cta_label: '',
    secondary_cta_url: '',
    scroll_label: '',
    availability_label: '',
    status: 'published' as ContentStatus,
  });

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let mounted = true;
    supabase
      .from('home_content')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data, error: fetchError }) => {
        if (!mounted) return;
        if (fetchError) {
          setError(fetchError.message);
        } else if (data) {
          const row = data as HomeContentRow;
          setRowId(row.id);
          setForm({
            eyebrow: row.eyebrow,
            headline_prefix: row.headline_prefix,
            headline_highlight: row.headline_highlight,
            description: row.description,
            primary_cta_label: row.primary_cta_label,
            primary_cta_url: row.primary_cta_url,
            secondary_cta_label: row.secondary_cta_label,
            secondary_cta_url: row.secondary_cta_url,
            scroll_label: row.scroll_label,
            availability_label: row.availability_label ?? '',
            status: row.status,
          });
        }
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || saving) return;

    const payload = {
      eyebrow: form.eyebrow.trim(),
      headline_prefix: form.headline_prefix.trim(),
      headline_highlight: form.headline_highlight.trim(),
      description: form.description.trim(),
      primary_cta_label: form.primary_cta_label.trim(),
      primary_cta_url: form.primary_cta_url.trim(),
      secondary_cta_label: form.secondary_cta_label.trim(),
      secondary_cta_url: form.secondary_cta_url.trim(),
      scroll_label: form.scroll_label.trim() || 'Scroll to explore',
      availability_label: form.availability_label.trim() || null,
      status: form.status,
    };

    if (!payload.eyebrow || !payload.headline_prefix || !payload.headline_highlight || !payload.description) {
      setError('Eyebrow, headline, and description are required.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const query = rowId
        ? supabase
            .from('home_content')
            .update(payload)
            .eq('id', rowId)
            .select('*')
            .single()
        : supabase.from('home_content').insert(payload).select('*').single();

      const { data, error: saveError } = await query;
      if (saveError || !data) {
        setError(saveError?.message ?? 'Failed to save Home content.');
        return;
      }

      const saved = data as HomeContentRow;
      setRowId(saved.id);
      await logContentRevision(
        'home_content',
        saved.id,
        rowId ? 'update' : 'create',
        saved,
        user?.id,
      );
      setSuccess('Home section saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save Home content.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-xs text-zinc-400">
        <Loader2 size={16} className="animate-spin" />
        <span>Loading Home content...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <FeedbackBanner error={error} success={success} />

      <AdminCard
        title="Hero Section Content"
        description="Controls the hero headline, description, CTAs, and scroll prompt on the public home section."
        actions={<SaveButton saving={saving} />}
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

          <Field
            label="Headline Prefix"
            hint="Use line breaks for multi-line hero headline layout."
          >
            <textarea
              rows={3}
              required
              value={form.headline_prefix}
              onChange={(e) =>
                setForm({ ...form, headline_prefix: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Headline Highlight (Inverted Badge)">
            <input
              type="text"
              required
              value={form.headline_highlight}
              onChange={(e) =>
                setForm({ ...form, headline_highlight: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <div className="md:col-span-2">
            <Field label="Hero Description">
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

          <Field label="Primary CTA Label">
            <input
              type="text"
              required
              value={form.primary_cta_label}
              onChange={(e) =>
                setForm({ ...form, primary_cta_label: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Primary CTA URL">
            <input
              type="text"
              required
              value={form.primary_cta_url}
              onChange={(e) =>
                setForm({ ...form, primary_cta_url: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Secondary CTA Label">
            <input
              type="text"
              required
              value={form.secondary_cta_label}
              onChange={(e) =>
                setForm({ ...form, secondary_cta_label: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Secondary CTA URL">
            <input
              type="text"
              required
              value={form.secondary_cta_url}
              onChange={(e) =>
                setForm({ ...form, secondary_cta_url: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Scroll Indicator Label">
            <input
              type="text"
              required
              value={form.scroll_label}
              onChange={(e) =>
                setForm({ ...form, scroll_label: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Availability Label (Optional)">
            <input
              type="text"
              value={form.availability_label}
              onChange={(e) =>
                setForm({ ...form, availability_label: e.target.value })
              }
              className={inputClassName}
            />
          </Field>
        </div>
      </AdminCard>
    </form>
  );
};
