import type { MediaCategory } from '../types/cms';

export type ImageUsage =
  | 'hero'
  | 'portrait'
  | 'project-cover'
  | 'project-gallery'
  | 'thumbnail';

export const IMAGE_USAGE_MAX_WIDTH: Record<ImageUsage, number> = {
  hero: 1920,
  portrait: 900,
  'project-cover': 1200,
  'project-gallery': 1400,
  thumbnail: 400,
};

export const WEBP_DEFAULT_QUALITY = 0.82;

export interface OptimizationMetadata {
  originalFilename: string;
  optimizedFilename: string;
  originalSizeBytes: number;
  optimizedSizeBytes: number;
  savedBytes: number;
  savedPercent: number;
  originalWidth: number;
  originalHeight: number;
  width: number;
  height: number;
  format: 'image/webp' | 'image/avif' | 'image/jpeg' | 'image/png';
  usage: ImageUsage;
  contentHash: string;
}

export interface OptimizedImageResult {
  file: File;
  thumbnailFile?: File;
  previewDataUrl: string;
  metadata: OptimizationMetadata;
}

export function inferImageUsageFromCategory(category: MediaCategory): ImageUsage {
  switch (category) {
    case 'Profile':
      return 'portrait';
    case 'Projects':
      return 'project-cover';
    case 'Branding':
    case 'Experience':
    case 'Now':
      return 'thumbnail';
    case 'General':
    default:
      return 'project-cover';
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

/**
 * Validates actual image magic bytes to prevent spoofed file extensions/MIME types.
 */
export async function validateImageMagicBytes(
  file: File,
): Promise<{ valid: boolean; detectedMime?: string; error?: string }> {
  try {
    const headerBuf = await file.slice(0, 16).arrayBuffer();
    const bytes = new Uint8Array(headerBuf);
    if (bytes.length < 4) {
      return { valid: false, error: 'File is too small to be a valid image.' };
    }

    // JPEG: FF D8 FF
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return { valid: true, detectedMime: 'image/jpeg' };
    }

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    ) {
      return { valid: true, detectedMime: 'image/png' };
    }

    // WebP: "RIFF" .... "WEBP"
    if (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    ) {
      return { valid: true, detectedMime: 'image/webp' };
    }

    // AVIF: .... "ftypavif" or "ftypavis"
    if (
      bytes.length >= 12 &&
      bytes[4] === 0x66 &&
      bytes[5] === 0x74 &&
      bytes[6] === 0x79 &&
      bytes[7] === 0x70
    ) {
      const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
      if (brand === 'avif' || brand === 'avis') {
        return { valid: true, detectedMime: 'image/avif' };
      }
    }

    return {
      valid: false,
      error:
        'Invalid image signature. Please upload a genuine JPEG, PNG, WebP, or AVIF image.',
    };
  } catch {
    return { valid: false, error: 'Unable to read image file header.' };
  }
}

async function computeShortHash(blob: Blob): Promise<string> {
  try {
    const buffer = await blob.arrayBuffer();
    const digest = await window.crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .slice(0, 6)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return Date.now().toString(36);
  }
}

async function decodeImageSource(
  file: File | Blob,
): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      width: bitmap.width,
      height: bitmap.height,
      draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
      cleanup: () => bitmap.close(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode image.'));
      el.src = objectUrl;
    });
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

async function renderCanvasToWebp(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  width: number,
  height: number,
  quality: number,
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable in this browser.');
  }
  ctx.clearRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  draw(ctx, width, height);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode optimized WebP image.'));
        }
      },
      'image/webp',
      quality,
    );
  });
}

function toBaseFilename(name: string): string {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'image';
}

export async function optimizeImageForUpload(
  file: File,
  options?: {
    category?: MediaCategory;
    usage?: ImageUsage;
    quality?: number;
    generateThumbnail?: boolean;
    onProgress?: (stage: 'validating' | 'optimizing' | 'encoding', percent: number) => void;
  },
): Promise<OptimizedImageResult> {
  const usage =
    options?.usage ??
    inferImageUsageFromCategory(options?.category ?? 'General');
  const maxWidth = IMAGE_USAGE_MAX_WIDTH[usage];
  const quality = options?.quality ?? WEBP_DEFAULT_QUALITY;

  options?.onProgress?.('validating', 15);
  const sig = await validateImageMagicBytes(file);
  if (!sig.valid) {
    throw new Error(sig.error ?? 'Invalid image file.');
  }

  options?.onProgress?.('optimizing', 40);
  const decoded = await decodeImageSource(file);

  try {
    const origW = decoded.width;
    const origH = decoded.height;
    if (origW <= 0 || origH <= 0) {
      throw new Error('Image has invalid dimensions.');
    }

    // Never upscale small images; preserve exact aspect ratio
    const scale = origW > maxWidth ? maxWidth / origW : 1;
    const targetW = Math.max(1, Math.round(origW * scale));
    const targetH = Math.max(1, Math.round(origH * scale));

    options?.onProgress?.('encoding', 68);
    const webpBlob = await renderCanvasToWebp(
      decoded.draw,
      targetW,
      targetH,
      quality,
    );

    // If original was already WebP/AVIF, didn't need resizing, and is smaller, keep original bytes
    const alreadyModernAndUnscaled =
      (sig.detectedMime === 'image/webp' || sig.detectedMime === 'image/avif') &&
      scale === 1 &&
      file.size <= webpBlob.size;

    const finalBlob: Blob = alreadyModernAndUnscaled ? file : webpBlob;
    const finalMime = alreadyModernAndUnscaled
      ? (sig.detectedMime as OptimizationMetadata['format'])
      : 'image/webp';
    const ext = finalMime === 'image/avif' ? 'avif' : 'webp';

    const contentHash = await computeShortHash(finalBlob);
    const baseName = toBaseFilename(file.name);
    const optimizedFilename = `${baseName}-${contentHash}.${ext}`;
    const optimizedFile = new File([finalBlob], optimizedFilename, {
      type: finalMime,
      lastModified: Date.now(),
    });

    // Optional 400px thumbnail variant when primary width is substantially larger
    let thumbnailFile: File | undefined;
    if (options?.generateThumbnail && targetW > 600) {
      const thumbW = IMAGE_USAGE_MAX_WIDTH.thumbnail;
      const thumbH = Math.max(1, Math.round(origH * (thumbW / origW)));
      const thumbBlob = await renderCanvasToWebp(
        decoded.draw,
        thumbW,
        thumbH,
        0.8,
      );
      thumbnailFile = new File(
        [thumbBlob],
        `${baseName}-${contentHash}-400w.webp`,
        { type: 'image/webp', lastModified: Date.now() },
      );
    }

    const previewDataUrl = URL.createObjectURL(optimizedFile);
    const savedBytes = Math.max(0, file.size - optimizedFile.size);
    const savedPercent =
      file.size > 0 ? Math.round((savedBytes / file.size) * 100) : 0;

    options?.onProgress?.('encoding', 85);

    return {
      file: optimizedFile,
      thumbnailFile,
      previewDataUrl,
      metadata: {
        originalFilename: file.name,
        optimizedFilename,
        originalSizeBytes: file.size,
        optimizedSizeBytes: optimizedFile.size,
        savedBytes,
        savedPercent,
        originalWidth: origW,
        originalHeight: origH,
        width: targetW,
        height: targetH,
        format: finalMime,
        usage,
        contentHash,
      },
    };
  } finally {
    decoded.cleanup();
  }
}
