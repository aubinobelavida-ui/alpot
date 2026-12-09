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
 * Downscales and compresses large raster images client-side before upload to stay lightweight and fast.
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
 * Compresses the image and uploads it directly to Cloudinary (when signed upload is configured)
 * or falls back to the server `/api/upload` endpoint.
 */
export async function uploadMediaFile(
  file: File,
  options?: { folder?: string }
): Promise<{ url: string; provider: string; warning?: string }> {
  const preparedFile = await compressImageFile(file);

  // 1. Try direct browser -> Cloudinary upload via signed parameters (bypasses Vercel 4.5 MB body limit)
  try {
    const sigRes = await fetch('/api/upload/signature', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder: options?.folder || '' }),
    });

    if (sigRes.ok) {
      const sigData = await sigRes.json();
      if (sigData?.configured && sigData?.uploadUrl && sigData?.signature) {
        const cloudForm = new FormData();
        cloudForm.append('file', preparedFile);
        cloudForm.append('api_key', sigData.apiKey);
        cloudForm.append('timestamp', String(sigData.timestamp));
        cloudForm.append('folder', sigData.folder);
        cloudForm.append('signature', sigData.signature);

        const cloudRes = await fetch(sigData.uploadUrl, {
          method: 'POST',
          body: cloudForm,
        });
        const cloudJson = await cloudRes.json().catch(() => ({}));
        if (cloudRes.ok && cloudJson?.secure_url) {
          return {
            url: cloudJson.secure_url,
            provider: 'cloudinary',
          };
        }
        throw new Error(cloudJson?.error?.message || 'Échec du téléversement direct vers Cloudinary');
      }
    }
  } catch (err: any) {
    // If Cloudinary direct upload threw explicitly, rethrow unless signature simply wasn't configured
    if (err?.message && err.message.includes('Cloudinary')) {
      throw err;
    }
  }

  // 2. Fallback to server /api/upload route (handles server Cloudinary upload or local public/uploads)
  const formData = new FormData();
  formData.append('file', preparedFile);
  if (options?.folder) {
    formData.append('folder', options.folder);
  }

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
    provider: data.provider || 'local',
    warning: data.warning,
  };
}
