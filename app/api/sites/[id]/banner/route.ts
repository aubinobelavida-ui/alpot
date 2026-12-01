import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import { hydrateSiteFromCloud, pushPageToCloud } from '@/lib/cloud-sync';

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
    await hydrateSiteFromCloud(db, siteId);
    
    // Find hero sections belonging to this site
    const heroSections = db.prepare(`
      SELECT id, page_id, settings_json FROM site_sections 
      WHERE site_id = ? AND type = 'hero'
    `).all(siteId) as any[];

    if (heroSections.length === 0) {
      return NextResponse.json({ error: 'Section Hero introuvable pour ce site' }, { status: 404 });
    }

    const touchedPages = new Set<string>();
    for (const hSec of heroSections) {
      const s = hSec.settings_json ? JSON.parse(hSec.settings_json) : {};
      s.slide1ImageUrl = bannerImageUrl;
      s.bgImageUrl = bannerImageUrl;
      db.prepare('UPDATE site_sections SET settings_json = ? WHERE id = ?').run(
        JSON.stringify(s),
        hSec.id
      );
      if (hSec.page_id) touchedPages.add(hSec.page_id);
    }

    for (const pid of touchedPages) {
      await pushPageToCloud(db, siteId, pid);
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
