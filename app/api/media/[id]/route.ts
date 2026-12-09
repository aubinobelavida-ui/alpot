import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { fetchMediaFromCloud } from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';

/**
 * Serves a persisted image from SQLite/Turso `site_media` with long-lived CDN Edge caching.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return new NextResponse('Not found', { status: 404 });
    }

    const db = getDb();
    let row = db
      .prepare('SELECT id, site_id, filename, mime_type, size_bytes, data_base64 FROM site_media WHERE id = ? LIMIT 1')
      .get(id) as any;

    if (!row) {
      row = await fetchMediaFromCloud(db, id);
    }

    if (!row || !row.data_base64) {
      return new NextResponse('Not found', { status: 404 });
    }

    const buffer = Buffer.from(String(row.data_base64), 'base64');
    const mimeType = String(row.mime_type || 'application/octet-stream');

    const headers: Record<string, string> = {
      'Content-Type': mimeType,
      'Content-Length': String(buffer.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    };

    if (mimeType.toLowerCase().includes('svg')) {
      headers['Content-Security-Policy'] = "default-src 'none'; sandbox";
    }

    return new NextResponse(buffer, { status: 200, headers });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Erreur lecture média' }, { status: 500 });
  }
}
