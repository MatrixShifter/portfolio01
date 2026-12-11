import { supabase } from '../lib/supabase';
import type { MediaAssetRow, MediaCategory } from '../types/cms';

export type RevisionAction = 'create' | 'update' | 'delete' | 'publish';

export async function logContentRevision(
  tableName: string,
  recordId: string,
  action: RevisionAction,
  snapshot: unknown,
  changedBy?: string | null,
): Promise<void> {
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

export async function uploadMediaAsset(
  file: File,
  category: MediaCategory,
  altText: string,
  userId?: string | null,
): Promise<{ asset: MediaAssetRow | null; error?: string }> {
  const validation = validateMediaFile(file);
  if (!validation.valid) {
    return { asset: null, error: validation.error };
  }

  if (!supabase) {
    return { asset: null, error: 'Supabase client is not configured.' };
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
  const folder = category.toLowerCase().replace(/\s+/g, '-');
  const storagePath = `${folder}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    return { asset: null, error: uploadError.message };
  }

  const { data: urlData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(storagePath);

  const publicUrl = urlData.publicUrl;

  const { data: inserted, error: dbError } = await supabase
    .from('media_assets')
    .insert({
      file_name: file.name,
      storage_path: storagePath,
      public_url: publicUrl,
      category,
      alt_text: altText.trim() || file.name,
      mime_type: file.type || 'application/octet-stream',
      size_bytes: file.size,
      uploaded_by: userId ?? null,
    })
    .select('*')
    .single();

  if (dbError || !inserted) {
    // Clean up orphaned storage object if DB insert failed
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    return {
      asset: null,
      error: dbError?.message ?? 'Failed to save media metadata.',
    };
  }

  await logContentRevision(
    'media_assets',
    inserted.id,
    'create',
    inserted,
    userId,
  );

  return { asset: inserted as MediaAssetRow };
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
