import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import {
  hydrateSiteFromCloud,
  pushPageToCloud,
  pushPageSaveToCloud,
  pushSiteMetaToCloud,
  pushReleaseToCloud,
  getCloudSyncStatus,
} from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(id, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    // Parse optional direct payload so publish atomically persists the active editor state
    let payload: any = {};
    try {
      const text = await request.text();
      if (text && text.trim()) {
        payload = JSON.parse(text);
      }
    } catch {
      payload = {};
    }

    const db = getDb();
    await hydrateSiteFromCloud(db, id);

    // If editor supplied live sections / theme / companyInfo in the publish call, commit them atomically first
    const { pageId, sections, globalTheme, companyInfo, seoMeta, name } = payload || {};

    if (globalTheme || companyInfo || seoMeta || name) {
      db.prepare(`
        UPDATE site_instances SET
          name = COALESCE(?, name),
          global_theme_json = COALESCE(?, global_theme_json),
          company_info_json = COALESCE(?, company_info_json),
          seo_meta_json = COALESCE(?, seo_meta_json),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(
        name || null,
        globalTheme ? JSON.stringify(globalTheme) : null,
        companyInfo ? JSON.stringify(companyInfo) : null,
        seoMeta ? JSON.stringify(seoMeta) : null,
        id
      );
    }

    if (pageId && Array.isArray(sections)) {
      db.exec('BEGIN TRANSACTION;');
      try {
        db.prepare('DELETE FROM site_sections WHERE page_id = ? AND site_id = ?').run(pageId, id);
        const insSec = db.prepare(`
          INSERT INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        let order = 0;
        for (const s of sections) {
          const secId = s.id || `sec-${pageId}-${Date.now()}-${order}`;
          insSec.run(
            secId,
            pageId,
            id,
            s.type,
            s.name || s.type,
            order++,
            s.is_hidden ? 1 : 0,
            JSON.stringify(s.settings || {}),
            JSON.stringify(s.styles || {})
          );
        }
        db.exec('COMMIT;');
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }
      await pushPageToCloud(db, id, pageId);
    }

    const site = db.prepare('SELECT * FROM site_instances WHERE id = ?').get(id) as any;
    if (!site) {
      return NextResponse.json({ error: 'Site introuvable' }, { status: 404 });
    }

    // Validation checks
    const pages = db.prepare('SELECT * FROM site_pages WHERE site_id = ? ORDER BY sort_order ASC').all(id) as any[];
    if (pages.length === 0) {
      return NextResponse.json({ error: 'Le site doit comporter au moins une page pour être publié' }, { status: 400 });
    }

    // Build complete immutable release snapshot
    const pagesWithSections = pages.map((p) => {
      const pageSections = db.prepare('SELECT * FROM site_sections WHERE page_id = ? ORDER BY sort_order ASC').all(p.id) as any[];
      return {
        ...p,
        sections: pageSections.map((s) => ({
          ...s,
          settings: s.settings_json ? JSON.parse(s.settings_json) : {},
          styles: s.styles_json ? JSON.parse(s.styles_json) : {},
        })),
      };
    });

    let products: any[] = [];
    let services: any[] = [];
    let teamMembers: any[] = [];
    let galleryItems: any[] = [];
    let openingHours: any[] = [];
    let reviews: any[] = [];

    try { products = db.prepare('SELECT * FROM site_products WHERE site_id = ?').all(id) as any[]; } catch { }
    try { services = db.prepare('SELECT * FROM site_services WHERE site_id = ?').all(id) as any[]; } catch { }
    try { teamMembers = db.prepare('SELECT * FROM site_team_members WHERE site_id = ? ORDER BY sort_order ASC').all(id) as any[]; } catch { }
    try { galleryItems = db.prepare('SELECT * FROM site_gallery_items WHERE site_id = ? ORDER BY sort_order ASC').all(id) as any[]; } catch { }
    try { openingHours = db.prepare('SELECT * FROM site_opening_hours WHERE site_id = ? ORDER BY sort_order ASC').all(id) as any[]; } catch { }
    try { reviews = db.prepare('SELECT * FROM site_reviews WHERE site_id = ?').all(id) as any[]; } catch { }

    const publishedAtIso = new Date().toISOString();

    const snapshot = {
      siteInfo: {
        id: site.id,
        name: site.name,
        subdomain_slug: site.subdomain_slug,
        type: site.type,
        globalTheme: site.global_theme_json ? JSON.parse(site.global_theme_json) : {},
        seoMeta: site.seo_meta_json ? JSON.parse(site.seo_meta_json) : {},
        companyInfo: site.company_info_json ? JSON.parse(site.company_info_json) : {},
      },
      pages: pagesWithSections,
      products,
      services,
      teamMembers,
      galleryItems,
      openingHours,
      reviews,
      snapshotTimestamp: publishedAtIso,
    };

    // Determine new version number
    const lastRelease = db.prepare('SELECT MAX(version) as maxVer FROM publication_releases WHERE site_id = ?').get(id) as { maxVer: number | null };
    const nextVersion = (lastRelease?.maxVer || 0) + 1;
    const releaseId = `rel-${id}-v${nextVersion}`;
    const snapshotJson = JSON.stringify(snapshot);
    const note = `Publication v${nextVersion}`;

    db.prepare(`
      INSERT INTO publication_releases (id, site_id, version, snapshot_json, published_at, note)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(releaseId, id, nextVersion, snapshotJson, publishedAtIso, note);

    // Also record a checkpoint in site_page_saves for the active/home page so user can always restore published version
    const targetPageForSave = pagesWithSections.find((p) => p.id === pageId) || pagesWithSections.find((p) => p.is_home) || pagesWithSections[0];
    let publishedSave: any = null;
    if (targetPageForSave) {
      publishedSave = {
        id: `save-${targetPageForSave.id}-pub-v${nextVersion}-${Date.now()}`,
        site_id: id,
        page_id: targetPageForSave.id,
        label: `Version publiée v${nextVersion}`,
        sections_json: JSON.stringify(targetPageForSave.sections || []),
        global_theme_json: site.global_theme_json || null,
        created_at: publishedAtIso,
      };
      try {
        db.prepare(`
          INSERT INTO site_page_saves (id, site_id, page_id, label, sections_json, global_theme_json, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          publishedSave.id,
          publishedSave.site_id,
          publishedSave.page_id,
          publishedSave.label,
          publishedSave.sections_json,
          publishedSave.global_theme_json,
          publishedSave.created_at
        );
      } catch { }
    }

    // Update site instance status
    db.prepare(`
      UPDATE site_instances SET
        status = 'PUBLISHED',
        published_at = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(publishedAtIso, id);

    // Sync release, site metadata, and checkpoint to Turso cloud
    await pushSiteMetaToCloud(db, id);
    await pushReleaseToCloud({
      id: releaseId,
      site_id: id,
      version: nextVersion,
      snapshot_json: snapshotJson,
      published_at: publishedAtIso,
      note,
    });
    if (publishedSave) {
      await pushPageSaveToCloud(publishedSave);
    }

    // Invalidate Next.js cache for the public URLs and linked template demo
    try {
      revalidatePath(`/sites/${site.subdomain_slug}`);
      if (site.custom_domain) revalidatePath(`/sites/${site.custom_domain}`);
      revalidatePath(`/sites/${id}`);
      revalidatePath('/sites/[slug]', 'page');
      revalidatePath(`/editor/${id}`);
      revalidatePath(`/dashboard/sites/${id}`);
      if (site.template_id) {
        revalidatePath(`/preview/${site.template_id}`);
        revalidatePath(`/templates/${site.template_id}`);
      }
    } catch (e) {
      console.warn('revalidatePath notice:', e);
    }

    const publicUrl = `/sites/${site.subdomain_slug}`;

    return NextResponse.json({
      success: true,
      version: nextVersion,
      publicUrl,
      subdomain: site.subdomain_slug,
      publishedAt: publishedAtIso,
      cloudSync: getCloudSyncStatus(),
      message: 'Félicitations ! Votre site est en ligne et accessible publiquement.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
