import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import {
  hydrateSiteFromCloud,
  pushPageToCloud,
  pushSiteMetaToCloud,
  getCloudSyncStatus,
  withSiteWriteLock,
} from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';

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
    const notFound = await withSiteWriteLock(siteId, async () => {
      await hydrateSiteFromCloud(db, siteId);

      // Find hero sections belonging to this site
      const heroSections = db.prepare(`
        SELECT id, page_id, settings_json FROM site_sections 
        WHERE site_id = ? AND type = 'hero'
      `).all(siteId) as any[];

      if (heroSections.length === 0) {
        return true;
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

      db.prepare('UPDATE site_instances SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(siteId);

      for (const pid of touchedPages) {
        await pushPageToCloud(db, siteId, pid);
      }
      await pushSiteMetaToCloud(db, siteId);

      try {
        const site = db.prepare('SELECT subdomain_slug, custom_domain, template_id FROM site_instances WHERE id = ?').get(siteId) as any;
        if (site) {
          revalidatePath(`/sites/${site.subdomain_slug}`);
          if (site.custom_domain) revalidatePath(`/sites/${site.custom_domain}`);
          revalidatePath(`/sites/${siteId}`);
          if (site.template_id) {
            revalidatePath(`/preview/${site.template_id}`);
            revalidatePath(`/templates/${site.template_id}`);
          }
        }
        revalidatePath('/sites/[slug]', 'page');
        revalidatePath(`/editor/${siteId}`);
        revalidatePath(`/dashboard/sites/${siteId}`);
      } catch {}

      return false;
    });

    if (notFound) {
      return NextResponse.json({ error: 'Section Hero introuvable pour ce site' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      bannerImageUrl,
      cloudSync: getCloudSyncStatus(),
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
