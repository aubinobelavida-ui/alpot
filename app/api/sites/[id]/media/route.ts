import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import {
  listSiteMediaFromCloud,
  deleteMediaFromCloud,
  getCloudSyncStatus,
} from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';

/**
 * GET: Returns exclusively the private media library belonging to `siteId`.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(siteId, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé à ce site' }, { status: 403 });
    }

    const db = getDb();
    const site = db.prepare('SELECT template_id FROM site_instances WHERE id = ?').get(siteId) as
      | { template_id: string }
      | undefined;
    const rows = await listSiteMediaFromCloud(db, siteId);

    return NextResponse.json(
      {
        siteId,
        templateId: site?.template_id || null,
        media: rows.map((r) => ({
          ...r,
          url: `/api/media/${r.id}`,
        })),
        cloudSync: getCloudSyncStatus(),
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Erreur médiathèque' }, { status: 500 });
  }
}

/**
 * DELETE: Removes a media asset strictly owned by `siteId`.
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(siteId, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé à ce site' }, { status: 403 });
    }

    const url = new URL(request.url);
    let mediaId = url.searchParams.get('mediaId') || '';
    if (!mediaId) {
      try {
        const body = await request.json();
        mediaId = String(body?.mediaId || '').trim();
      } catch {}
    }

    if (!mediaId) {
      return NextResponse.json({ error: 'Identifiant média (mediaId) requis' }, { status: 400 });
    }

    const db = getDb();
    db.prepare('DELETE FROM site_media WHERE id = ? AND site_id = ?').run(mediaId, siteId);
    const cloudOk = await deleteMediaFromCloud(siteId, mediaId);

    return NextResponse.json({
      success: cloudOk,
      mediaId,
      cloudSync: getCloudSyncStatus(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Erreur suppression média' }, { status: 500 });
  }
}
