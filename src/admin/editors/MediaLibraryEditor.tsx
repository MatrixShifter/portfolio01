import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Check, Loader2, RefreshCw, Sparkles, Trash2, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import {
  ALLOWED_MEDIA_ACCEPT,
  deleteMediaAsset,
  isLegacyUnoptimizedAsset,
  logContentRevision,
  migrateMediaAssetToOptimized,
  uploadMediaAsset,
  validateMediaFile,
} from '../cmsAdmin';
import { formatBytes, type OptimizationMetadata } from '../imageOptimizer';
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
  const [uploadStage, setUploadStage] = useState<string | null>(null);
  const [uploadPercent, setUploadPercent] = useState<number>(0);
  const [lastOptimization, setLastOptimization] = useState<{
    meta: OptimizationMetadata;
    previewUrl?: string;
    deduplicated?: boolean;
  } | null>(null);
  const [failedFile, setFailedFile] = useState<File | null>(null);
  const [migratingId, setMigratingId] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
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

  const processUploadFile = async (file: File) => {
    setError(null);
    setSuccess(null);
    setFailedFile(null);

    const validation = validateMediaFile(file);
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid media file.');
      return;
    }

    setUploading(true);
    setUploadStage('validating');
    setUploadPercent(10);

    const result = await uploadMediaAsset(
      file,
      uploadCategory,
      altText.trim() || file.name.replace(/\.[^.]+$/, ''),
      user?.id,
      {
        onProgress: (stage, pct) => {
          setUploadStage(stage);
          setUploadPercent(pct);
        },
      },
    );

    setUploading(false);
    setUploadStage(null);

    if (result.error || !result.asset) {
      setFailedFile(file);
      setError(result.error ?? 'Upload failed.');
      return;
    }

    if (result.optimization) {
      setLastOptimization({
        meta: result.optimization,
        previewUrl: result.previewDataUrl,
        deduplicated: result.deduplicated,
      });
    }

    setAltText('');
    if (!result.deduplicated) {
      setAssets((prev) => [result.asset!, ...prev]);
    }
    setSuccess(
      result.deduplicated
        ? `Reused existing optimized asset "${result.asset.file_name}" (duplicate prevented).`
        : result.optimization
          ? `Uploaded "${result.asset.file_name}" (${formatBytes(result.optimization.optimizedSizeBytes)}, ${result.optimization.savedPercent}% saved).`
          : `Uploaded "${result.asset.file_name}" to ${result.asset.category}.`,
    );
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processUploadFile(file);
  };

  const handleMigrateAsset = async (asset: MediaAssetRow) => {
    setError(null);
    setSuccess(null);
    setMigratingId(asset.id);
    const result = await migrateMediaAssetToOptimized(asset, user?.id);
    setMigratingId(null);

    if (result.error || !result.asset) {
      setError(result.error ?? 'Failed to optimize legacy asset.');
      return;
    }

    if (!result.deduplicated) {
      setAssets((prev) => [result.asset!, ...prev]);
    }
    setSuccess(
      result.optimization
        ? `Migrated "${asset.file_name}" → "${result.asset.file_name}" (${formatBytes(result.optimization.optimizedSizeBytes)}, ${result.optimization.savedPercent}% saved). Original preserved.`
        : `Migrated "${asset.file_name}" to optimized WebP. Original preserved.`,
    );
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
              <span>{uploading ? 'Optimizing & Uploading...' : 'Choose & Upload'}</span>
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

        {uploading && uploadStage && (
          <div className="mt-4 space-y-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <span className="capitalize">{uploadStage}...</span>
              <span>{uploadPercent}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full bg-white transition-all duration-200"
                style={{ width: `${uploadPercent}%` }}
              />
            </div>
          </div>
        )}

        {failedFile && !uploading && (
          <div className="mt-3 flex items-center justify-between rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            <span>Upload failed for "{failedFile.name}".</span>
            <button
              type="button"
              onClick={() => processUploadFile(failedFile)}
              className="inline-flex items-center gap-1 rounded bg-white px-2.5 py-1 text-[11px] font-semibold text-black hover:bg-zinc-200"
            >
              <RefreshCw size={11} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {lastOptimization && !uploading && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3 text-xs text-zinc-300">
            {lastOptimization.previewUrl && (
              <img
                src={lastOptimization.previewUrl}
                alt="Optimized preview"
                className="h-12 w-12 rounded-md border border-zinc-700 object-cover"
              />
            )}
            <div className="space-y-0.5">
              <p className="font-medium text-white">
                {lastOptimization.meta.optimizedFilename} ({lastOptimization.meta.width}×{lastOptimization.meta.height})
              </p>
              <p className="text-[11px] text-zinc-400">
                Original: {formatBytes(lastOptimization.meta.originalSizeBytes)} → Optimized:{' '}
                <span className="text-emerald-400">
                  {formatBytes(lastOptimization.meta.optimizedSizeBytes)}
                </span>{' '}
                ({lastOptimization.meta.savedPercent}% saved)
              </p>
            </div>
          </div>
        )}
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
                      {asset.category} · {formatBytes(asset.size_bytes)}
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
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                    <div className="flex items-center gap-1.5">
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
                      {isLegacyUnoptimizedAsset(asset) && (
                        <button
                          type="button"
                          onClick={() => handleMigrateAsset(asset)}
                          disabled={migratingId === asset.id}
                          title="Create an optimized WebP copy and update CMS links without deleting original"
                          className="inline-flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-1 text-[11px] font-medium text-blue-300 hover:bg-blue-500/20 disabled:opacity-50"
                        >
                          {migratingId === asset.id ? (
                            <Loader2 size={11} className="animate-spin" />
                          ) : (
                            <Sparkles size={11} />
                          )}
                          <span>Optimize</span>
                        </button>
                      )}
                    </div>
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
