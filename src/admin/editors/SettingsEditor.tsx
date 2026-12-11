import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { logContentRevision } from '../cmsAdmin';
import {
  AdminCard,
  FeedbackBanner,
  Field,
  MediaUrlField,
  SaveButton,
  inputClassName,
} from '../components/AdminUi';
import { MediaPickerModal } from '../components/MediaPickerModal';
import type { SiteSettingsRow } from '../../types/cms';

type PickerField = 'logo_url' | 'favicon_url' | 'og_image_url' | null;

export const SettingsEditor: React.FC = () => {
  const { user } = useAdminAuth();
  const [rowId, setRowId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<PickerField>(null);

  const [form, setForm] = useState({
    site_title: '',
    site_description: '',
    logo_text: '',
    brand_name: '',
    logo_url: '',
    favicon_url: '',
    seo_title: '',
    seo_description: '',
    og_image_url: '',
    github_url: '',
    github_display: '',
    linkedin_url: '',
    linkedin_display: '',
    leetcode_url: '',
    leetcode_display: '',
    email: '',
    location: '',
    availability_status: '',
    footer_text: '',
    copyright_year: new Date().getFullYear(),
  });

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let mounted = true;
    supabase
      .from('site_settings')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data, error: fetchError }) => {
        if (!mounted) return;
        if (fetchError) {
          setError(fetchError.message);
        } else if (data) {
          const row = data as SiteSettingsRow;
          setRowId(row.id);
          setForm({
            site_title: row.site_title,
            site_description: row.site_description,
            logo_text: row.logo_text,
            brand_name: row.brand_name,
            logo_url: row.logo_url ?? '',
            favicon_url: row.favicon_url ?? '',
            seo_title: row.seo_title,
            seo_description: row.seo_description,
            og_image_url: row.og_image_url ?? '',
            github_url: row.github_url,
            github_display: row.github_display,
            linkedin_url: row.linkedin_url,
            linkedin_display: row.linkedin_display,
            leetcode_url: row.leetcode_url,
            leetcode_display: row.leetcode_display,
            email: row.email,
            location: row.location,
            availability_status: row.availability_status,
            footer_text: row.footer_text,
            copyright_year: row.copyright_year,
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
      ...form,
      site_title: form.site_title.trim(),
      site_description: form.site_description.trim(),
      logo_text: form.logo_text.trim() || 'V.',
      brand_name: form.brand_name.trim() || 'Vinoth V',
      seo_title: form.seo_title.trim(),
      seo_description: form.seo_description.trim(),
      logo_url: form.logo_url.trim() || null,
      favicon_url: form.favicon_url.trim() || null,
      og_image_url: form.og_image_url.trim() || null,
      email: form.email.trim(),
      location: form.location.trim(),
      copyright_year: Number(form.copyright_year) || new Date().getFullYear(),
    };

    if (!payload.site_title || !payload.email) {
      setError('Site title and email are required.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const query = rowId
        ? supabase
            .from('site_settings')
            .update(payload)
            .eq('id', rowId)
            .select('*')
            .single()
        : supabase.from('site_settings').insert(payload).select('*').single();

      const { data, error: saveError } = await query;
      if (saveError || !data) {
        setError(saveError?.message ?? 'Failed to save Website Settings.');
        return;
      }

      const saved = data as SiteSettingsRow;
      setRowId(saved.id);
      await logContentRevision(
        'site_settings',
        saved.id,
        rowId ? 'update' : 'create',
        saved,
        user?.id,
      );
      setSuccess('Website settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save Website Settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-xs text-zinc-400">
        <Loader2 size={16} className="animate-spin" />
        <span>Loading website settings...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <FeedbackBanner error={error} success={success} />

      <AdminCard
        title="Brand, SEO & Social Links"
        description="Global site metadata, navbar branding, social links, contact info, and footer."
        actions={<SaveButton saving={saving} />}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Brand Name">
            <input
              type="text"
              required
              value={form.brand_name}
              onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
              className={inputClassName}
            />
          </Field>

          <Field label="Monogram / Logo Text">
            <input
              type="text"
              required
              value={form.logo_text}
              onChange={(e) => setForm({ ...form, logo_text: e.target.value })}
              className={inputClassName}
            />
          </Field>

          <Field label="Site Title">
            <input
              type="text"
              required
              value={form.site_title}
              onChange={(e) => setForm({ ...form, site_title: e.target.value })}
              className={inputClassName}
            />
          </Field>

          <Field label="SEO Title">
            <input
              type="text"
              required
              value={form.seo_title}
              onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
              className={inputClassName}
            />
          </Field>

          <div className="md:col-span-2">
            <Field label="Site Description">
              <textarea
                rows={2}
                required
                value={form.site_description}
                onChange={(e) =>
                  setForm({ ...form, site_description: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
          </div>

          <div className="md:col-span-2">
            <Field label="SEO Meta Description">
              <textarea
                rows={2}
                required
                value={form.seo_description}
                onChange={(e) =>
                  setForm({ ...form, seo_description: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
          </div>

          <MediaUrlField
            label="Logo Image URL (Optional)"
            value={form.logo_url}
            onChange={(logo_url) => setForm({ ...form, logo_url })}
            onOpenPicker={() => setPickerTarget('logo_url')}
          />

          <MediaUrlField
            label="OG Image URL (Optional)"
            value={form.og_image_url}
            onChange={(og_image_url) => setForm({ ...form, og_image_url })}
            onOpenPicker={() => setPickerTarget('og_image_url')}
          />

          <Field label="Contact Email">
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClassName}
            />
          </Field>

          <Field label="Location">
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={inputClassName}
            />
          </Field>

          <Field label="GitHub URL">
            <input
              type="url"
              required
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
              className={inputClassName}
            />
          </Field>

          <Field label="GitHub Display Label">
            <input
              type="text"
              required
              value={form.github_display}
              onChange={(e) =>
                setForm({ ...form, github_display: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="LinkedIn URL">
            <input
              type="url"
              required
              value={form.linkedin_url}
              onChange={(e) =>
                setForm({ ...form, linkedin_url: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="LinkedIn Display Label">
            <input
              type="text"
              required
              value={form.linkedin_display}
              onChange={(e) =>
                setForm({ ...form, linkedin_display: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="LeetCode URL">
            <input
              type="url"
              required
              value={form.leetcode_url}
              onChange={(e) =>
                setForm({ ...form, leetcode_url: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="LeetCode Display Label">
            <input
              type="text"
              required
              value={form.leetcode_display}
              onChange={(e) =>
                setForm({ ...form, leetcode_display: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Availability Status">
            <input
              type="text"
              required
              value={form.availability_status}
              onChange={(e) =>
                setForm({ ...form, availability_status: e.target.value })
              }
              className={inputClassName}
            />
          </Field>

          <Field label="Copyright Year">
            <input
              type="number"
              required
              value={form.copyright_year}
              onChange={(e) =>
                setForm({
                  ...form,
                  copyright_year: Number(e.target.value),
                })
              }
              className={inputClassName}
            />
          </Field>

          <div className="md:col-span-2">
            <Field label="Footer Text">
              <input
                type="text"
                required
                value={form.footer_text}
                onChange={(e) =>
                  setForm({ ...form, footer_text: e.target.value })
                }
                className={inputClassName}
              />
            </Field>
          </div>
        </div>
      </AdminCard>

      <MediaPickerModal
        open={pickerTarget !== null}
        defaultCategory="Branding"
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (pickerTarget) {
            setForm((prev) => ({ ...prev, [pickerTarget]: url }));
          }
        }}
      />
    </form>
  );
};
