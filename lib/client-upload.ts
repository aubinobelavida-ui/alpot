'use client';

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Impossible de décoder cette image'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Downscales and compresses large raster images client-side before saving in Turso `site_media`.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1600,
  quality = 0.84
): Promise<File> {
  if (
    typeof window === 'undefined' ||
    file.type === 'image/svg+xml' ||
    file.type === 'image/gif' ||
    file.size <= 300 * 1024
  ) {
    return file;
  }

  try {
    let width = 0;
    let height = 0;
    let drawSource: CanvasImageSource;
    let bitmap: ImageBitmap | null = null;

    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
      drawSource = bitmap;
    } else {
      const img = await loadImageFromFile(file);
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
      drawSource = img;
    }

    if (!width || !height) {
      bitmap?.close?.();
      return file;
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap?.close?.();
      return file;
    }

    ctx.drawImage(drawSource, 0, 0, targetW, targetH);
    bitmap?.close?.();

    let blob = await canvasToBlob(canvas, 'image/webp', quality);
    let outExt = '.webp';
    let outMime = 'image/webp';

    if (!blob || (blob.type && blob.type !== 'image/webp')) {
      blob = await canvasToBlob(canvas, 'image/jpeg', quality);
      outExt = '.jpg';
      outMime = 'image/jpeg';
    }

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    return new File([blob], `${baseName}${outExt}`, {
      type: outMime,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

/**
 * Compresses the image and uploads it into Turso/SQLite `site_media` strictly scoped to `siteId`.
 */
export async function uploadMediaFile(
  file: File,
  options: { siteId: string }
): Promise<{ url: string; id?: string; storage: string }> {
  if (!options?.siteId) {
    throw new Error('Identifiant de site (siteId) manquant pour téléverser le média.');
  }

  const preparedFile = await compressImageFile(file);
  const formData = new FormData();
  formData.append('siteId', options.siteId);
  formData.append('file', preparedFile);

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data?.url) {
    throw new Error(data?.error || 'Échec du téléchargement de l’image');
  }

  return {
    url: data.url,
    id: data.id,
    storage: data.storage || 'turso-media',
  };
}
