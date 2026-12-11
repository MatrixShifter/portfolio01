import React, { useEffect, useState } from 'react';
import { Check, Loader2, Upload, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import {
  ALLOWED_MEDIA_ACCEPT,
  uploadMediaAsset,
  validateMediaFile,
} from '../cmsAdmin';
import type { MediaAssetRow, MediaCategory } from '../../types/cms';

const CATEGORIES: MediaCategory[] = [
  'Profile',
  'Projects',
  'Experience',
  'Now',
  'Branding',
  'General',
];

interface MediaPickerModalProps {
  open: boolean;
  defaultCategory?: MediaCategory;
  onClose: () => void;
  onSelect: (publicUrl: string, asset: MediaAssetRow) => void;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  defaultCategory = 'General',
  onClose,
  onSelect,
}) => {
  const { user } = useAdminAuth();
  const [assets, setAssets] = useState<MediaAssetRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<MediaCategory | 'All'>(
    'All',
  );
  const [uploadCategory, setUploadCategory] =
    useState<MediaCategory>(defaultCategory);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !supabase) return;
    let mounted = true;
    setLoading(true);
    setError(null);

    supabase
      .from('media_assets')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (!mounted) return;
        if (fetchError) {
          setError(fetchError.message);
        } else {
          setAssets((data as MediaAssetRow[]) ?? []);
        }
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [open]);

  if (!open) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    const validation = validateMediaFile(file);
    if (!validation.valid) {
      e.target.value = '';
      setError(validation.error ?? 'Invalid media file.');
      return;
    }

    setUploading(true);

    const { asset, optimization, error: upErr } = await uploadMediaAsset(
      file,
      uploadCategory,
      file.name.replace(/\.[^.]+$/, ''),
      user?.id,
    );

    setUploading(false);
    e.target.value = '';

    if (upErr || !asset) {
      setError(upErr ?? 'Upload failed.');
      return;
    }

    if (optimization) {
      setError(null);
    }

    setAssets((prev) => [asset, ...prev.filter((a) => a.id !== asset.id)]);
    onSelect(asset.public_url, asset);
    onClose();
  };

  const filtered =
    categoryFilter === 'All'
      ? assets
      : assets.filter((a) => a.category === categoryFilter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Select or Upload Media
            </h3>
            <p className="text-xs text-zinc-400">
              Choose an existing asset or upload a new file to portfolio-media.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            aria-label="Close media picker"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-900/40 px-5 py-3">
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

          <div className="flex items-center gap-2">
            <select
              value={uploadCategory}
              onChange={(e) =>
                setUploadCategory(e.target.value as MediaCategory)
              }
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200">
              {uploading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Upload size={14} />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload'}</span>
              <input
                type="file"
                accept={ALLOWED_MEDIA_ACCEPT}
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-xs text-zinc-400">
              <Loader2 size={16} className="mr-2 animate-spin" />
              Loading media assets...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 py-12 text-center text-xs text-zinc-500">
              No media assets in this category yet. Upload one above.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset.public_url, asset);
                    onClose();
                  }}
                  className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 text-left transition-all hover:border-white/50"
                >
                  <div className="aspect-square w-full overflow-hidden bg-zinc-950">
                    <img
                      src={asset.public_url}
                      alt={asset.alt_text || asset.file_name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2">
                    <p className="truncate text-[11px] font-medium text-zinc-200">
                      {asset.file_name}
                    </p>
                    <p className="text-[10px] text-zinc-500">{asset.category}</p>
                  </div>
                  <span className="absolute right-2 top-2 hidden rounded-full bg-white p-1 text-black group-hover:flex">
                    <Check size={12} />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
