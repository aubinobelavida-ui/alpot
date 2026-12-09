import { NextResponse } from 'next/server';
import path from 'node:path';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import {
  pushMediaToCloud,
  getCloudSyncStatus,
  withSiteWriteLock,
} from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';

const MAX_MEDIA_BYTES = 2 * 1024 * 1024; // 2 Mo max par média (les images sont compressées côté client en WebP)

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/avif',
]);

function resolveMimeType(file: File): string {
  const declared = (file.type || '').toLowerCase().trim();
  if (declared && ALLOWED_MIME_TYPES.has(declared)) {
    return declared === 'image/jpg' ? 'image/jpeg' : declared;
  }
  const ext = path.extname(file.name || '').toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.avif') return 'image/avif';
  return declared || 'application/octet-stream';
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentification requise pour téléverser un média' }, { status: 401 });
    }

    const formData = await request.formData();
    const siteId = String(formData.get('siteId') || '').trim();

    if (!siteId) {
      return NextResponse.json(
        { error: 'Identifiant de site (siteId) requis pour isoler vos médias.' },
        { status: 400 }
      );
    }

    const hasAccess = await verifySiteAccess(siteId, user);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé à ce site' }, { status: 403 });
    }

    // Collect single 'file' or multiple 'files' entries
    const singleFile = formData.get('file') as File | null;
    const allFiles = formData.getAll('files') as File[];
    const repeatedFiles = formData.getAll('file') as File[];

    let fileList: File[] = [];
    if (allFiles.length > 0 && allFiles[0] instanceof File) {
      fileList = allFiles;
    } else if (repeatedFiles.length > 0 && repeatedFiles[0] instanceof File) {
      fileList = repeatedFiles;
    } else if (singleFile instanceof File) {
      fileList = [singleFile];
    }

    if (fileList.length === 0) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 });
    }

    const db = getDb();
    const tursoConfigured = Boolean(process.env.TURSO_DATABASE_URL?.trim());
    const isVercel = Boolean(process.env.VERCEL);

    const prepared: Array<{
      id: string;
      filename: string;
      mimeType: string;
      sizeBytes: number;
      dataBase64: string;
      createdAt: string;
    }> = [];

    for (const file of fileList) {
      const mimeType = resolveMimeType(file);
      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        return NextResponse.json(
          { error: `Format de fichier non supporté (${mimeType}). Utilisez PNG, JPG, WebP, GIF, AVIF ou SVG.` },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      if (buffer.length > MAX_MEDIA_BYTES) {
        return NextResponse.json(
          { error: `L’image « ${file.name} » dépasse 2 Mo après compression. Veuillez utiliser une image plus légère.` },
          { status: 413 }
        );
      }

      const safeFilename = (file.name || 'media.webp').replace(/[^\w.\-\s()]/g, '_').slice(0, 120);
      const id = `med-${siteId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      prepared.push({
        id,
        filename: safeFilename,
        mimeType,
        sizeBytes: buffer.length,
        dataBase64: buffer.toString('base64'),
        createdAt: new Date().toISOString(),
      });
    }

    const result = await withSiteWriteLock(siteId, async () => {
      const createdIds: string[] = [];
      const processedUrls: string[] = [];

      const ins = db.prepare(`
        INSERT INTO site_media (id, site_id, user_id, filename, mime_type, size_bytes, data_base64, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const item of prepared) {
        ins.run(
          item.id,
          siteId,
          user.id,
          item.filename,
          item.mimeType,
          item.sizeBytes,
          item.dataBase64,
          item.createdAt
        );

        const cloudOk = await pushMediaToCloud({
          id: item.id,
          site_id: siteId,
          user_id: user.id,
          filename: item.filename,
          mime_type: item.mimeType,
          size_bytes: item.sizeBytes,
          data_base64: item.dataBase64,
          created_at: item.createdAt,
        });

        if ((tursoConfigured || isVercel) && !cloudOk) {
          try {
            db.prepare('DELETE FROM site_media WHERE id = ? AND site_id = ?').run(item.id, siteId);
          } catch {}
          return {
            errorStatus: 502,
            errorMessage:
              getCloudSyncStatus().error ||
              'Échec de l’enregistrement du média dans Turso. Vérifiez TURSO_DATABASE_URL et TURSO_AUTH_TOKEN.',
          };
        }

        createdIds.push(item.id);
        processedUrls.push(`/api/media/${item.id}`);
      }

      return { createdIds, processedUrls };
    });

    if ('errorStatus' in result) {
      return NextResponse.json(
        { error: result.errorMessage, cloudSync: getCloudSyncStatus() },
        { status: result.errorStatus }
      );
    }

    const cloudSync = getCloudSyncStatus();
    return NextResponse.json({
      success: true,
      id: result.createdIds[0],
      ids: result.createdIds,
      url: result.processedUrls[0],
      urls: result.processedUrls,
      count: result.processedUrls.length,
      storage: cloudSync.connected ? 'turso-media' : 'sqlite-media',
      cloudSync,
    });
  } catch (error: any) {
    console.error('Upload handler error:', error);
    return NextResponse.json({ error: error?.message || 'Échec de l’importation' }, { status: 500 });
  }
}
