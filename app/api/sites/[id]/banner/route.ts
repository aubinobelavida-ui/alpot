import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';

// POST / PUT: Update the Hero Banner photo directly from the Client Dashboard
export async function POST(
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

    const body = await request.json();
    const { bannerImageUrl } = body;

    if (!bannerImageUrl) {
      return NextResponse.json({ error: 'Aucune URL d’image fournie' }, { status: 400 });
    }

    const db = getDb();
    
    // Find hero sections belonging to this site
    const heroSections = db.prepare(`
      SELECT id, settings_json FROM site_sections 
      WHERE site_id = ? AND type = 'hero'
    `).all(siteId) as any[];

    if (heroSections.length === 0) {
      return NextResponse.json({ error: 'Section Hero introuvable pour ce site' }, { status: 404 });
    }

    for (const hSec of heroSections) {
      const s = hSec.settings_json ? JSON.parse(hSec.settings_json) : {};
      s.slide1ImageUrl = bannerImageUrl;
      s.bgImageUrl = bannerImageUrl;
      db.prepare('UPDATE site_sections SET settings_json = ? WHERE id = ?').run(
        JSON.stringify(s),
        hSec.id
      );
    }

    return NextResponse.json({
      success: true,
      bannerImageUrl,
      message: 'Photo de bannière mise à jour avec succès'
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  return POST(request, context);
}
