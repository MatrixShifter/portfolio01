import { supabase } from '../lib/supabase';
import { invalidateCmsCache } from '../contexts/CmsDataContext';
import type { MediaAssetRow, MediaCategory } from '../types/cms';
import {
  optimizeImageForUpload,
  type ImageUsage,
  type OptimizationMetadata,
} from './imageOptimizer';

export type RevisionAction = 'create' | 'update' | 'delete' | 'publish';

export async function logContentRevision(
  tableName: string,
  recordId: string,
  action: RevisionAction,
  snapshot: unknown,
  changedBy?: string | null,
): Promise<void> {
  invalidateCmsCache();
  if (!supabase) return;
  try {
    await supabase.from('content_revisions').insert({
      table_name: tableName,
      record_id: recordId,
      action,
      snapshot,
      changed_by: changedBy ?? null,
    });
  } catch {
    // Non-fatal: audit log failure should not block content save
  }
}

export function parseCommaList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formatCommaList(items?: string[] | null): string {
  return (items ?? []).join(', ');
}

export function parseLineList(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formatLineList(items?: string[] | null): string {
  return (items ?? []).join('\n');
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const STORAGE_BUCKET = 'portfolio-media';

export const ALLOWED_MEDIA_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const;

export const ALLOWED_MEDIA_ACCEPT = ALLOWED_MEDIA_MIME_TYPES.join(',');
export const MAX_MEDIA_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (5,242,880 bytes)

export function validateMediaFile(file: File): {
  valid: boolean;
  error?: string;
} {
  if (
    !ALLOWED_MEDIA_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_MEDIA_MIME_TYPES)[number],
    )
  ) {
    return {
      valid: false,
      error:
        'Unsupported image format. Allowed formats: JPEG, PNG, WebP, and AVIF.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'Selected file is empty. Please choose a valid image.',
    };
  }

  if (file.size > MAX_MEDIA_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error:
        'Image exceeds the 5 MB maximum file size (5,242,880 bytes). Please choose a smaller file.',
    };
  }

  return { valid: true };
}

export interface UploadMediaOptions {
  usage?: ImageUsage;
  generateThumbnail?: boolean;
  onProgress?: (
    stage: 'validating' | 'optimizing' | 'encoding' | 'uploading' | 'saving' | 'done',
    percent: number,
  ) => void;
}

export interface UploadMediaResult {
  asset: MediaAssetRow | null;
  optimization?: OptimizationMetadata;
  previewDataUrl?: string;
  deduplicated?: boolean;
  error?: string;
}

export async function uploadMediaAsset(
  file: File,
  category: MediaCategory,
  altText: string,
  userId?: string | null,
  options?: UploadMediaOptions,
): Promise<UploadMediaResult> {
  const validation = validateMediaFile(file);
  if (!validation.valid) {
    return { asset: null, error: validation.error };
  }

  if (!supabase) {
    return { asset: null, error: 'Supabase client is not configured.' };
  }

  let optimizedResult;
  try {
    optimizedResult = await optimizeImageForUpload(file, {
      category,
      usage: options?.usage,
      generateThumbnail: options?.generateThumbnail,
      onProgress: (stage, pct) => options?.onProgress?.(stage, pct),
    });
  } catch (err) {
    return {
      asset: null,
      error:
        err instanceof Error
          ? err.message
          : 'Image optimization failed. Please try another file.',
    };
  }

  const optimizedFile = optimizedResult.file;
  const folder = category.toLowerCase().replace(/\s+/g, '-');
  const storagePath = `${folder}/${optimizedResult.metadata.optimizedFilename}`;

  // Avoid duplicate uploads when the exact content-hashed optimized asset already exists
  const { data: existingAsset } = await supabase
    .from('media_assets')
    .select('*')
    .eq('storage_path', storagePath)
    .maybeSingle();

  if (existingAsset) {
    options?.onProgress?.('done', 100);
    return {
      asset: existingAsset as MediaAssetRow,
      optimization: optimizedResult.metadata,
      previewDataUrl: optimizedResult.previewDataUrl,
      deduplicated: true,
    };
  }

  options?.onProgress?.('uploading', 90);

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, optimizedFile, {
      cacheControl: '31536000',
      upsert: false,
      contentType: optimizedFile.type || 'image/webp',
    });

  if (uploadError) {
    return {
      asset: null,
      optimization: optimizedResult.metadata,
      previewDataUrl: optimizedResult.previewDataUrl,
      error: uploadError.message,
    };
  }

  // Upload optional 400px thumbnail variant when generated
  if (optimizedResult.thumbnailFile) {
    const thumbPath = `${folder}/${optimizedResult.thumbnailFile.name}`;
    await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(thumbPath, optimizedResult.thumbnailFile, {
        cacheControl: '31536000',
        upsert: true,
        contentType: 'image/webp',
      });
  }

  options?.onProgress?.('saving', 96);

  const { data: urlData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(storagePath);

  const publicUrl = urlData.publicUrl;

  const { data: inserted, error: dbError } = await supabase
    .from('media_assets')
    .insert({
      file_name: optimizedFile.name,
      storage_path: storagePath,
      public_url: publicUrl,
      category,
      alt_text: altText.trim() || file.name.replace(/\.[^.]+$/, ''),
      mime_type: optimizedFile.type || 'image/webp',
      size_bytes: optimizedFile.size,
      uploaded_by: userId ?? null,
    })
    .select('*')
    .single();

  if (dbError || !inserted) {
    // Clean up orphaned storage object if DB insert failed
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    return {
      asset: null,
      optimization: optimizedResult.metadata,
      previewDataUrl: optimizedResult.previewDataUrl,
      error: dbError?.message ?? 'Failed to save media metadata.',
    };
  }

  await logContentRevision(
    'media_assets',
    inserted.id,
    'create',
    {
      ...inserted,
      optimization: optimizedResult.metadata,
    },
    userId,
  );

  options?.onProgress?.('done', 100);

  return {
    asset: inserted as MediaAssetRow,
    optimization: optimizedResult.metadata,
    previewDataUrl: optimizedResult.previewDataUrl,
    deduplicated: false,
  };
}

export async function deleteMediaAsset(
  asset: MediaAssetRow,
  userId?: string | null,
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase client is not configured.' };
  }

  const { error: dbError } = await supabase
    .from('media_assets')
    .delete()
    .eq('id', asset.id);

  if (dbError) {
    if (
      dbError.message.toLowerCase().includes('row-level security') ||
      dbError.code === '42501'
    ) {
      return {
        ok: false,
        error:
          'Cannot delete this media asset because it is currently referenced by published or draft content.',
      };
    }
    return { ok: false, error: dbError.message };
  }

  await supabase.storage.from(STORAGE_BUCKET).remove([asset.storage_path]);
  await logContentRevision('media_assets', asset.id, 'delete', asset, userId);

  return { ok: true };
}

export function isLegacyUnoptimizedAsset(asset: MediaAssetRow): boolean {
  const isLegacyMime =
    asset.mime_type === 'image/jpeg' || asset.mime_type === 'image/png';
  const isOversized = asset.size_bytes > 150 * 1024;
  return isLegacyMime || isOversized;
}

/**
 * Safely migrates an existing Supabase Storage media asset to an optimized WebP version:
 * 1. Downloads the existing asset from public_url.
 * 2. Optimizes and uploads the new WebP copy without deleting or overwriting the original.
 * 3. Verifies the new public_url is reachable (HTTP 2xx) before updating CMS references.
 * 4. Updates any CMS table rows referencing the old URL to the verified optimized URL.
 */
export async function migrateMediaAssetToOptimized(
  asset: MediaAssetRow,
  userId?: string | null,
): Promise<UploadMediaResult> {
  if (!supabase) {
    return { asset: null, error: 'Supabase client is not configured.' };
  }

  let blob: Blob;
  try {
    const res = await fetch(asset.public_url);
    if (!res.ok) {
      return {
        asset: null,
        error: `Failed to fetch original asset (${res.status}). Original file preserved.`,
      };
    }
    blob = await res.blob();
  } catch {
    return {
      asset: null,
      error: 'Network error fetching original asset. Original file preserved.',
    };
  }

  const originalFile = new File([blob], asset.file_name, {
    type: asset.mime_type || blob.type || 'image/jpeg',
  });

  const result = await uploadMediaAsset(
    originalFile,
    asset.category,
    asset.alt_text,
    userId,
  );

  if (result.error || !result.asset) {
    return result;
  }

  // Verify the newly uploaded optimized file is readable before updating CMS references
  try {
    const verifyRes = await fetch(result.asset.public_url, { method: 'HEAD' });
    if (!verifyRes.ok) {
      return {
        asset: null,
        error: `Optimized file verification failed (${verifyRes.status}). Original CMS references preserved.`,
      };
    }
  } catch {
    return {
      asset: null,
      error:
        'Could not verify optimized file URL. Original CMS references preserved.',
    };
  }

  const oldUrl = asset.public_url;
  const newUrl = result.asset.public_url;

  if (oldUrl !== newUrl) {
    await Promise.all([
      supabase
        .from('about_content')
        .update({ portrait_url: newUrl })
        .eq('portrait_url', oldUrl),
      supabase
        .from('projects')
        .update({ cover_image_url: newUrl })
        .eq('cover_image_url', oldUrl),
      supabase
        .from('project_images')
        .update({ image_url: newUrl })
        .eq('image_url', oldUrl),
      supabase
        .from('now_content')
        .update({ main_focus_logo_url: newUrl })
        .eq('main_focus_logo_url', oldUrl),
      supabase
        .from('now_cards')
        .update({ image_url: newUrl })
        .eq('image_url', oldUrl),
      supabase
        .from('site_settings')
        .update({ og_image_url: newUrl })
        .eq('og_image_url', oldUrl),
    ]);
  }

  return result;
}
