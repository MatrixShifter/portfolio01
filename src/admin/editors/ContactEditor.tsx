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
import type { ContactContentRow, ContentStatus } from '../../types/cms';

export const ContactEditor: React.FC = () => {
  const { user } = useAdminAuth();
  const [rowId, setRowId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({
    eyebrow: '',
    heading_prefix: '',
    heading_highlight: '',
    description: '',
    card1_title: '',
    card1_description: '',
    card2_title: '',
    card2_description: '',
    form_heading: '',
    submit_button_label: '',
    status: 'published' as ContentStatus,
  });

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let mounted = true;
    supabase
      .from('contact_content')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data, error: fetchError }) => {
        if (!mounted) return;
        if (fetchError) {
          setError(fetchError.message);
        } else if (data) {
          const row = data as ContactContentRow;
          setRowId(row.id);
          setForm({
            eyebrow: row.eyebrow,
            heading_prefix: row.heading_prefix,
            heading_highlight: row.heading_highlight,
            description: row.description,
            card1_title: row.card1_title,
            card1_description: row.card1_description,
            card2_title: row.card2_title,
            card2_description: row.card2_description,
            form_heading: row.form_heading,
            submit_button_label: row.submit_button_label,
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
      heading_prefix: form.heading_prefix.trim(),
      heading_highlight: form.heading_highlight.trim(),
      description: form.description.trim(),
      card1_title: form.card1_title.trim(),
      card1_description: form.card1_description.trim(),
      card2_title: form.card2_title.trim(),
      card2_description: form.card2_description.trim(),
      form_heading: form.form_heading.trim(),
      submit_button_label: form.submit_button_label.trim(),
      status: form.status,
    };

    if (!payload.eyebrow || !payload.heading_prefix || !payload.description) {
      setError('Eyebrow, heading prefix, and description are required.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const query = rowId
        ? supabase
            .from('contact_content')
            .update(payload)
            .eq('id', rowId)
            .select('*')
            .single()
        : supabase.from('contact_content').insert(payload).select('*').single();

      const { data, error: saveError } = await query;
      if (saveError || !data) {
        setError(saveError?.message ?? 'Failed to save Contact content.');
        return;
      }

      const saved = data as ContactContentRow;
      setRowId(saved.id);
      await logContentRevision(
        'contact_content',
        saved.id,
        rowId ? 'update' : 'create',
        saved,
        user?.id,
      );
      setSuccess('Contact section saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save Contact content.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-xs text-zinc-400">
        <Loader2 size={16} className="animate-spin" />
        <span>Loading Contact content...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <FeedbackBanner error={error} success={success} />

      <AdminCard
        title="Contact Section"
        description="Edit the contact section copy, highlight cards, and form labels."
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

          <div className="md:col-span-2">
            <Field label="Description">
              <textarea
                rows={2}
                required
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
          </div>

          <Field label="Card 1 Title">
            <input
              type="text"
              required
              value={form.card1_title}
              onChange={(e) =>
                setForm({ ...form, card1_title: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Card 1 Description">
            <input
              type="text"
              required
              value={form.card1_description}
              onChange={(e) =>
                setForm({ ...form, card1_description: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Card 2 Title">
            <input
              type="text"
              required
              value={form.card2_title}
              onChange={(e) =>
                setForm({ ...form, card2_title: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Card 2 Description">
            <input
              type="text"
              required
              value={form.card2_description}
              onChange={(e) =>
                setForm({ ...form, card2_description: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Form Heading">
            <input
              type="text"
              required
              value={form.form_heading}
              onChange={(e) =>
                setForm({ ...form, form_heading: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Submit Button Label">
            <input
              type="text"
              required
              value={form.submit_button_label}
              onChange={(e) =>
                setForm({ ...form, submit_button_label: e.target.value })
              }
              className={inputClassName}
            />
          </Field>
        </div>
      </AdminCard>
    </form>
  );
};
