import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Check, Loader2, Trash2, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import {
  ALLOWED_MEDIA_ACCEPT,
  deleteMediaAsset,
  logContentRevision,
  uploadMediaAsset,
  validateMediaFile,
} from '../cmsAdmin';
import {
  AdminCard,
  FeedbackBanner,
  Field,
  inputClassName,
} from '../components/AdminUi';
import type { MediaAssetRow, MediaCategory } from '../../types/cms';

const CATEGORIES: MediaCategory[] = [
  'Profile',
  'Projects',
  'Experience',
  'Now',
  'Branding',
  'General',
];

export const MediaLibraryEditor: React.FC = () => {
  const { user } = useAdminAuth();
  const [assets, setAssets] = useState<MediaAssetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<MediaCategory | 'All'>(
    'All',
  );
  const [uploadCategory, setUploadCategory] =
    useState<MediaCategory>('Projects');
  const [altText, setAltText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from('media_assets')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setAssets((data as MediaAssetRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccess(null);

    const validation = validateMediaFile(file);
    if (!validation.valid) {
      e.target.value = '';
      setError(validation.error ?? 'Invalid media file.');
      return;
    }

    setUploading(true);

    const { asset, error: upErr } = await uploadMediaAsset(
      file,
      uploadCategory,
      altText.trim() || file.name.replace(/\.[^.]+$/, ''),
      user?.id,
    );

    setUploading(false);
    e.target.value = '';

    if (upErr || !asset) {
      setError(upErr ?? 'Upload failed.');
      return;
    }

    setAltText('');
    setAssets((prev) => [asset, ...prev]);
    setSuccess(`Uploaded "${asset.file_name}" to ${asset.category}.`);
  };

  const handleCopy = async (asset: MediaAssetRow) => {
    await navigator.clipboard.writeText(asset.public_url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleUpdateAlt = async (asset: MediaAssetRow, nextAlt: string) => {
    if (!supabase) return;
    const { error: upErr } = await supabase
      .from('media_assets')
      .update({ alt_text: nextAlt })
      .eq('id', asset.id);

    if (upErr) {
      setError(upErr.message);
      return;
    }

    setAssets((prev) =>
      prev.map((a) => (a.id === asset.id ? { ...a, alt_text: nextAlt } : a)),
    );
    await logContentRevision(
      'media_assets',
      asset.id,
      'update',
      { ...asset, alt_text: nextAlt },
      user?.id,
    );
    setSuccess('Alt text updated.');
  };

  const handleDelete = async (asset: MediaAssetRow) => {
    if (!window.confirm(`Delete "${asset.file_name}"?`)) return;
    setError(null);
    setSuccess(null);
    const res = await deleteMediaAsset(asset, user?.id);
    if (!res.ok) {
      setError(res.error ?? 'Unable to delete media asset.');
      return;
    }
    setAssets((prev) => prev.filter((a) => a.id !== asset.id));
    setSuccess(`Deleted "${asset.file_name}".`);
  };

  const filtered =
    categoryFilter === 'All'
      ? assets
      : assets.filter((a) => a.category === categoryFilter);

  return (
    <div className="space-y-6">
      <FeedbackBanner error={error} success={success} />

      <AdminCard
        title="Upload Media"
        description="Upload images to Supabase Storage (portfolio-media) and register them in the Media Library."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Category">
            <select
              value={uploadCategory}
              onChange={(e) =>
                setUploadCategory(e.target.value as MediaCategory)
              }
              className={inputClassName}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Alt Text (optional)">
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Descriptive alt text"
              className={inputClassName}
            />
          </Field>

          <Field label="Image File">
            <label className="flex h-[38px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-4 text-xs font-semibold text-black transition-colors hover:bg-zinc-200">
              {uploading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Upload size={14} />
              )}
              <span>{uploading ? 'Uploading...' : 'Choose & Upload'}</span>
              <input
                type="file"
                accept={ALLOWED_MEDIA_ACCEPT}
                onChange={handleUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </Field>
        </div>
      </AdminCard>

      <AdminCard
        title="Media Assets"
        description="Referenced media assets are protected from accidental deletion by RLS."
        actions={
          <div className="flex flex-wrap gap-1.5">
            {(['All', ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'bg-white text-black'
                    : 'bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        }
      >
        {loading ? (
          <div className="flex items-center justify-center py-12 text-xs text-zinc-400">
            <Loader2 size={16} className="mr-2 animate-spin" />
            Loading media library...
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-xs text-zinc-500">
            No media assets found in this category.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((asset) => (
              <div
                key={asset.id}
                className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50"
              >
                <div className="aspect-video w-full overflow-hidden bg-zinc-950">
                  <img
                    src={asset.public_url}
                    alt={asset.alt_text}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2.5 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-white">
                      {asset.file_name}
                    </p>
                    <span className="shrink-0 rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300">
                      {asset.category}
                    </span>
                  </div>
                  <input
                    type="text"
                    defaultValue={asset.alt_text}
                    onBlur={(e) => {
                      if (e.target.value !== asset.alt_text) {
                        handleUpdateAlt(asset, e.target.value);
                      }
                    }}
                    placeholder="Alt text"
                    className="w-full rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-300 focus:border-zinc-600 focus:outline-none"
                  />
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(asset)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:bg-zinc-800"
                    >
                      {copiedId === asset.id ? (
                        <Check size={12} className="text-emerald-400" />
                      ) : (
                        <Copy size={12} />
                      )}
                      <span>{copiedId === asset.id ? 'Copied' : 'Copy URL'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(asset)}
                      className="inline-flex items-center gap-1 rounded-md border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[11px] font-medium text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 size={12} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
};
