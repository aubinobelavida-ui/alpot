import crypto from 'node:crypto';

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder: string;
}

export interface MediaStorageStatus {
  configured: boolean;
  provider: 'cloudinary' | 'local-fs' | 'ephemeral-warning';
  cloudName: string | null;
  isVercel: boolean;
  warning: string | null;
}

/**
 * Reads Cloudinary configuration from CLOUDINARY_URL or individual CLOUDINARY_* env vars.
 */
export function getCloudinaryConfig(): CloudinaryConfig | null {
  const folder = (process.env.CLOUDINARY_UPLOAD_FOLDER || 'helpot').trim() || 'helpot';
  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim();

  if (cloudinaryUrl) {
    try {
      const parsed = new URL(cloudinaryUrl);
      if (parsed.protocol === 'cloudinary:' && parsed.hostname && parsed.username && parsed.password) {
        return {
          cloudName: decodeURIComponent(parsed.hostname).trim(),
          apiKey: decodeURIComponent(parsed.username).trim(),
          apiSecret: decodeURIComponent(parsed.password).trim(),
          folder,
        };
      }
    } catch {
      // Fall through to individual env vars
    }
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret, folder };
  }

  return null;
}

/**
 * Returns diagnostic status for media persistence across local dev and Vercel serverless deployments.
 */
export function getMediaStorageStatus(): MediaStorageStatus {
  const isVercel = Boolean(process.env.VERCEL);
  const cfg = getCloudinaryConfig();

  if (cfg) {
    return {
      configured: true,
      provider: 'cloudinary',
      cloudName: cfg.cloudName,
      isVercel,
      warning: null,
    };
  }

  if (isVercel) {
    return {
      configured: false,
      provider: 'ephemeral-warning',
      cloudName: null,
      isVercel: true,
      warning:
        'Cloudinary non configuré sur Vercel : ajoutez CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY et CLOUDINARY_API_SECRET pour stocker les images de manière persistante.',
    };
  }

  return {
    configured: false,
    provider: 'local-fs',
    cloudName: null,
    isVercel: false,
    warning: null,
  };
}

/**
 * Signs Cloudinary upload parameters using SHA-1 as required by the Cloudinary Upload API.
 */
export function signCloudinaryParams(
  params: Record<string, string | number | undefined | null>,
  apiSecret: string
): string {
  const excluded = new Set(['file', 'signature', 'api_key', 'resource_type']);
  const toSign = Object.keys(params)
    .filter((k) => !excluded.has(k) && params[k] !== undefined && params[k] !== null && String(params[k]) !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');

  return crypto.createHash('sha1').update(`${toSign}${apiSecret}`).digest('hex');
}

/**
 * Uploads an image buffer directly to Cloudinary from the server.
 */
export async function uploadBufferToCloudinary(
  buffer: Buffer,
  filename: string,
  mimeType: string,
  customFolder?: string
): Promise<{ url: string; publicId: string; width?: number; height?: number }> {
  const cfg = getCloudinaryConfig();
  if (!cfg) {
    throw new Error('Cloudinary non configuré (CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET manquants).');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const cleanSubfolder = (customFolder || '')
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/^\/+|\/+$/g, '');
  const folder = cleanSubfolder ? `${cfg.folder}/${cleanSubfolder}` : cfg.folder;
  const signature = signCloudinaryParams({ folder, timestamp }, cfg.apiSecret);

  const safeMime = mimeType && mimeType.startsWith('image/') ? mimeType : 'image/png';
  const dataUri = `data:${safeMime};base64,${buffer.toString('base64')}`;

  const formData = new FormData();
  formData.append('file', dataUri);
  formData.append('api_key', cfg.apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('folder', folder);
  formData.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`;
  const res = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.secure_url) {
    const errMsg = json?.error?.message || `Échec upload Cloudinary (HTTP ${res.status})`;
    throw new Error(`${errMsg} (${filename})`);
  }

  return {
    url: json.secure_url,
    publicId: json.public_id,
    width: json.width,
    height: json.height,
  };
}
