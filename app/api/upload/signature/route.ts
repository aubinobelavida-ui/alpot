import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import {
  getCloudinaryConfig,
  getMediaStorageStatus,
  signCloudinaryParams,
} from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

/**
 * Generates a short-lived signed Cloudinary upload payload for direct client uploads.
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentification requise' }, { status: 401 });
    }

    const cfg = getCloudinaryConfig();
    if (!cfg) {
      return NextResponse.json({
        configured: false,
        storage: getMediaStorageStatus(),
      });
    }

    let requestedFolder = '';
    try {
      const body = await request.json();
      if (body?.folder) {
        requestedFolder = String(body.folder)
          .replace(/[^a-zA-Z0-9/_-]/g, '')
          .replace(/^\/+|\/+$/g, '');
      }
    } catch {
      // Optional JSON body
    }

    const folder = requestedFolder ? `${cfg.folder}/${requestedFolder}` : cfg.folder;
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signCloudinaryParams({ folder, timestamp }, cfg.apiSecret);

    return NextResponse.json({
      configured: true,
      cloudName: cfg.cloudName,
      apiKey: cfg.apiKey,
      folder,
      timestamp,
      signature,
      uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Erreur lors de la préparation de l’upload' },
      { status: 500 }
    );
  }
}
