import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import {
  hydrateSiteFromCloud,
  pushPageToCloud,
  pushPageSaveToCloud,
  pushSiteMetaToCloud,
  deletePageFromCloud,
  getCloudSyncStatus,
  withSiteWriteLock,
} from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';

function formatSaves(rows: any[]) {
  return rows.map((r) => ({
    id: r.id,
    page_id: r.page_id,
    label: r.label,
    created_at: r.created_at,
    sections: r.sections_json ? JSON.parse(r.sections_json) : [],
    globalTheme: r.global_theme_json ? JSON.parse(r.global_theme_json) : null,
  }));
}

// GET: Fetch page data, all its sections, and saved checkpoints for "Dernière sauvegarde"
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; pageId: string }> }
) {
  try {
    const { id, pageId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(id, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const db = getDb();
    await hydrateSiteFromCloud(db, id);

    const page = db.prepare('SELECT * FROM site_pages WHERE id = ? AND site_id = ?').get(pageId, id) as any;
    if (!page) {
      return NextResponse.json({ error: 'Page introuvable' }, { status: 404 });
    }

    const sections = db.prepare(`
      SELECT * FROM site_sections
      WHERE page_id = ? AND site_id = ?
      ORDER BY sort_order ASC
    `).all(pageId, id) as any[];

    const formattedSections = sections.map((s) => ({
      ...s,
      settings: s.settings_json ? JSON.parse(s.settings_json) : {},
      styles: s.styles_json ? JSON.parse(s.styles_json) : {},
    }));

    // Fetch persistent save checkpoints for this page
    let saveRows = db.prepare(`
      SELECT * FROM site_page_saves
      WHERE site_id = ? AND page_id = ?
      ORDER BY created_at DESC
      LIMIT 15
    `).all(id, pageId) as any[];

    // Ensure at least 1 baseline checkpoint exists so "Dernière sauvegarde" is always available
    if (saveRows.length === 0 && formattedSections.length > 0) {
      const site = db.prepare('SELECT global_theme_json FROM site_instances WHERE id = ?').get(id) as any;
      const baselineId = `save-${pageId}-initial`;
      const createdAt = new Date().toISOString();
      const sectionsJson = JSON.stringify(formattedSections);
      try {
        db.prepare(`
          INSERT OR IGNORE INTO site_page_saves (id, site_id, page_id, label, sections_json, global_theme_json, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          baselineId,
          id,
          pageId,
          'Version initiale enregistrée',
          sectionsJson,
          site?.global_theme_json || null,
          createdAt
        );
        await pushPageSaveToCloud({
          id: baselineId,
          site_id: id,
          page_id: pageId,
          label: 'Version initiale enregistrée',
          sections_json: sectionsJson,
          global_theme_json: site?.global_theme_json || null,
          created_at: createdAt,
        });
        saveRows = db.prepare(`
          SELECT * FROM site_page_saves
          WHERE site_id = ? AND page_id = ?
          ORDER BY created_at DESC
          LIMIT 15
        `).all(id, pageId) as any[];
      } catch {
        // Non-blocking
      }
    }

    // Latest published release info for reference
    let lastPublished: any = null;
    try {
      const rel = db.prepare(`
        SELECT id, version, published_at, note
        FROM publication_releases
        WHERE site_id = ?
        ORDER BY version DESC, published_at DESC
        LIMIT 1
      `).get(id) as any;
      if (rel) {
        lastPublished = {
          id: rel.id,
          version: rel.version,
          published_at: rel.published_at,
          note: rel.note,
        };
      }
    } catch {}

    return NextResponse.json(
      {
        page,
        sections: formattedSections,
        saves: formatSaves(saveRows),
        lastPublished,
        cloudSync: getCloudSyncStatus(),
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT: Save updated sections (supports mode: 'manual' | 'autosave' | 'restore')
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; pageId: string }> }
) {
  try {
    const { id, pageId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(id, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { sections, mode = 'manual', label, globalTheme, companyInfo, seoMeta, name } = body;

    if (!Array.isArray(sections)) {
      return NextResponse.json({ error: 'Format de sections invalide' }, { status: 400 });
    }

    const db = getDb();

    const { normalizedSections, updatedSaves } = await withSiteWriteLock(id, async () => {
      // Hydrate cloud state first so we don't lose prior checkpoints on serverless cold starts
      await hydrateSiteFromCloud(db, id);

      // Capture current DB sections before overwriting (used to preserve baseline checkpoint if none exists)
      const previousRawSections = db.prepare(`
        SELECT * FROM site_sections WHERE page_id = ? AND site_id = ? ORDER BY sort_order ASC
      `).all(pageId, id) as any[];

      const normSections = sections.map((s: any, idx: number) => ({
        id: s.id || `sec-${pageId}-${Date.now()}-${idx}`,
        page_id: pageId,
        site_id: id,
        type: s.type,
        name: s.name || s.type,
        sort_order: idx,
        is_hidden: s.is_hidden ? 1 : 0,
        settings: s.settings || {},
        styles: s.styles || {},
      }));

      let createdCheckpoint: any = null;
      let baselineCheckpoint: any = null;
      let syncedSiblingPageIds: string[] = [];

      db.exec('BEGIN TRANSACTION;');

      try {
        // If saving manually and no checkpoint exists yet, store the pre-edit state first
        if (mode === 'manual' && previousRawSections.length > 0) {
          const existingSaveCount = db.prepare(`
            SELECT COUNT(*) as cnt FROM site_page_saves WHERE site_id = ? AND page_id = ?
          `).get(id, pageId) as { cnt: number };

          if (!existingSaveCount || existingSaveCount.cnt === 0) {
            const prevFormatted = previousRawSections.map((s) => ({
              ...s,
              settings: s.settings_json ? JSON.parse(s.settings_json) : {},
              styles: s.styles_json ? JSON.parse(s.styles_json) : {},
            }));
            const siteRow = db.prepare('SELECT global_theme_json FROM site_instances WHERE id = ?').get(id) as any;
            baselineCheckpoint = {
              id: `save-${pageId}-baseline-${Date.now() - 1000}`,
              site_id: id,
              page_id: pageId,
              label: 'Version précédente',
              sections_json: JSON.stringify(prevFormatted),
              global_theme_json: siteRow?.global_theme_json || null,
              created_at: new Date(Date.now() - 1000).toISOString(),
            };
            db.prepare(`
              INSERT INTO site_page_saves (id, site_id, page_id, label, sections_json, global_theme_json, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(
              baselineCheckpoint.id,
              baselineCheckpoint.site_id,
              baselineCheckpoint.page_id,
              baselineCheckpoint.label,
              baselineCheckpoint.sections_json,
              baselineCheckpoint.global_theme_json,
              baselineCheckpoint.created_at
            );
          }
        }

        // Replace active sections for this page
        db.prepare('DELETE FROM site_sections WHERE page_id = ? AND site_id = ?').run(pageId, id);

        const insSec = db.prepare(`
          INSERT INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const s of normSections) {
          insSec.run(
            s.id,
            pageId,
            id,
            s.type,
            s.name,
            s.sort_order,
            s.is_hidden,
            JSON.stringify(s.settings),
            JSON.stringify(s.styles)
          );
        }

        // Global Header & Footer propagation across all sibling pages of this site
        const headerSec = normSections.find((s: any) => s.type === 'header');
        const footerSec = normSections.find((s: any) => s.type === 'salon_footer' || s.type === 'footer');
        const siblingSet = new Set<string>();

        if (headerSec) {
          const siblingHeaders = db.prepare(
            "SELECT DISTINCT page_id FROM site_sections WHERE site_id = ? AND page_id != ? AND type = 'header'"
          ).all(id, pageId) as any[];
          if (siblingHeaders.length > 0) {
            db.prepare(
              "UPDATE site_sections SET settings_json = ?, styles_json = ? WHERE site_id = ? AND page_id != ? AND type = 'header'"
            ).run(JSON.stringify(headerSec.settings), JSON.stringify(headerSec.styles), id, pageId);
            siblingHeaders.forEach((r: any) => siblingSet.add(r.page_id));
          }
        }

        if (footerSec) {
          const siblingFooters = db.prepare(
            "SELECT DISTINCT page_id FROM site_sections WHERE site_id = ? AND page_id != ? AND type IN ('salon_footer', 'footer')"
          ).all(id, pageId) as any[];
          if (siblingFooters.length > 0) {
            db.prepare(
              "UPDATE site_sections SET settings_json = ?, styles_json = ? WHERE site_id = ? AND page_id != ? AND type IN ('salon_footer', 'footer')"
            ).run(JSON.stringify(footerSec.settings), JSON.stringify(footerSec.styles), id, pageId);
            siblingFooters.forEach((r: any) => siblingSet.add(r.page_id));
          }
        }
        syncedSiblingPageIds = Array.from(siblingSet);

        // Optionally update globalTheme / companyInfo / seoMeta / name if supplied (e.g. during manual save or restore)
        if ((globalTheme && typeof globalTheme === 'object') || companyInfo || seoMeta || name) {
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
            globalTheme && typeof globalTheme === 'object' ? JSON.stringify(globalTheme) : null,
            companyInfo ? JSON.stringify(companyInfo) : null,
            seoMeta ? JSON.stringify(seoMeta) : null,
            id
          );
        } else {
          db.prepare('UPDATE site_instances SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
        }

        // On explicit manual save, create a persistent timestamped checkpoint in site_page_saves
        if (mode === 'manual') {
          const newSectionsJson = JSON.stringify(normSections);
          const siteRow = db.prepare('SELECT global_theme_json FROM site_instances WHERE id = ?').get(id) as any;
          const latestSave = db.prepare(`
            SELECT id, sections_json, global_theme_json FROM site_page_saves
            WHERE site_id = ? AND page_id = ?
            ORDER BY created_at DESC LIMIT 1
          `).get(id, pageId) as any;

          const themeJson = globalTheme ? JSON.stringify(globalTheme) : (siteRow?.global_theme_json || null);
          const isIdentical =
            latestSave &&
            latestSave.sections_json === newSectionsJson &&
            (latestSave.global_theme_json || null) === themeJson;

          if (!isIdentical) {
            const nowIso = new Date().toISOString();
            createdCheckpoint = {
              id: `save-${pageId}-${Date.now()}`,
              site_id: id,
              page_id: pageId,
              label: label || 'Sauvegarde manuelle',
              sections_json: newSectionsJson,
              global_theme_json: themeJson,
              created_at: nowIso,
            };
            db.prepare(`
              INSERT INTO site_page_saves (id, site_id, page_id, label, sections_json, global_theme_json, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(
              createdCheckpoint.id,
              createdCheckpoint.site_id,
              createdCheckpoint.page_id,
              createdCheckpoint.label,
              createdCheckpoint.sections_json,
              createdCheckpoint.global_theme_json,
              createdCheckpoint.created_at
            );

            // Keep last 20 checkpoints per page
            db.prepare(`
              DELETE FROM site_page_saves
              WHERE site_id = ? AND page_id = ? AND id NOT IN (
                SELECT id FROM site_page_saves
                WHERE site_id = ? AND page_id = ?
                ORDER BY created_at DESC LIMIT 20
              )
            `).run(id, pageId, id, pageId);
          }
        }

        db.exec('COMMIT;');
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }

      // Sync to Turso cloud (ensures persistence across Vercel serverless containers)
      await pushPageToCloud(db, id, pageId);
      for (const siblingPageId of syncedSiblingPageIds) {
        try { await pushPageToCloud(db, id, siblingPageId); } catch {}
      }
      if (globalTheme || companyInfo || seoMeta || name) {
        await pushSiteMetaToCloud(db, id);
      }
      if (baselineCheckpoint) {
        await pushPageSaveToCloud(baselineCheckpoint);
      }
      if (createdCheckpoint) {
        await pushPageSaveToCloud(createdCheckpoint);
      }

      try {
        const site = db.prepare('SELECT subdomain_slug, custom_domain, template_id FROM site_instances WHERE id = ?').get(id) as any;
        if (site) {
          revalidatePath(`/sites/${site.subdomain_slug}`);
          if (site.custom_domain) revalidatePath(`/sites/${site.custom_domain}`);
          revalidatePath(`/sites/${id}`);
          if (site.template_id) {
            revalidatePath(`/preview/${site.template_id}`);
            revalidatePath(`/templates/${site.template_id}`);
          }
        }
        revalidatePath('/sites/[slug]', 'page');
        revalidatePath(`/editor/${id}`);
        revalidatePath(`/dashboard/sites/${id}`);
      } catch {}

      const savesRows = db.prepare(`
        SELECT * FROM site_page_saves
        WHERE site_id = ? AND page_id = ?
        ORDER BY created_at DESC
        LIMIT 15
      `).all(id, pageId) as any[];

      return { normalizedSections: normSections, updatedSaves: savesRows };
    });

    return NextResponse.json({
      success: true,
      count: normalizedSections.length,
      mode,
      saves: formatSaves(updatedSaves),
      cloudSync: getCloudSyncStatus(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PATCH: Update page title, slug, visibility
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; pageId: string }> }
) {
  try {
    const { id: siteId, pageId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(siteId, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { title, slug, is_published, is_home, seo_title, seo_description } = body;

    const db = getDb();
    await hydrateSiteFromCloud(db, siteId);

    // Normalize slug if supplied
    const normalizedSlug = slug !== undefined
      ? String(slug)
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-|-$/g, '')
      : undefined;

    // Check slug uniqueness if changed
    if (normalizedSlug !== undefined && normalizedSlug !== '') {
      const existing = db.prepare('SELECT id FROM site_pages WHERE site_id = ? AND slug = ? AND id != ?').get(siteId, normalizedSlug, pageId);
      if (existing) {
        return NextResponse.json({ error: 'Cette URL (slug) est déjà utilisée par une autre page de votre site' }, { status: 409 });
      }
    }

    const affectedPageIds = new Set<string>([pageId]);
    if (is_home) {
      const otherHomes = db.prepare('SELECT id FROM site_pages WHERE site_id = ? AND id != ? AND is_home = 1').all(siteId, pageId) as any[];
      db.prepare('UPDATE site_pages SET is_home = 0 WHERE site_id = ? AND id != ?').run(siteId, pageId);
      otherHomes.forEach((h: any) => affectedPageIds.add(h.id));
    }

    db.prepare(`
      UPDATE site_pages SET
        title = COALESCE(?, title),
        slug = COALESCE(?, slug),
        is_published = COALESCE(?, is_published),
        is_home = COALESCE(?, is_home),
        seo_title = CASE WHEN ? THEN ? ELSE seo_title END,
        seo_description = CASE WHEN ? THEN ? ELSE seo_description END
      WHERE id = ? AND site_id = ?
    `).run(
      title !== undefined ? title.trim() : null,
      normalizedSlug !== undefined ? normalizedSlug : null,
      is_published !== undefined ? (is_published ? 1 : 0) : null,
      is_home !== undefined ? (is_home ? 1 : 0) : null,
      seo_title !== undefined ? 1 : 0,
      seo_title ?? null,
      seo_description !== undefined ? 1 : 0,
      seo_description ?? null,
      pageId,
      siteId
    );

    for (const pid of affectedPageIds) {
      await pushPageToCloud(db, siteId, pid);
    }

    const updated = db.prepare('SELECT * FROM site_pages WHERE id = ?').get(pageId);
    return NextResponse.json({ success: true, page: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Delete a page and its sections
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; pageId: string }> }
) {
  try {
    const { id: siteId, pageId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(siteId, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const db = getDb();
    await hydrateSiteFromCloud(db, siteId);

    const totalPages = db.prepare('SELECT COUNT(*) as count FROM site_pages WHERE site_id = ?').get(siteId) as any;
    if (totalPages.count <= 1) {
      return NextResponse.json({ error: 'Un site doit conserver au moins une page' }, { status: 400 });
    }

    const page = db.prepare('SELECT is_home FROM site_pages WHERE id = ? AND site_id = ?').get(pageId, siteId) as any;
    if (page?.is_home) {
      return NextResponse.json({ error: 'La page d’accueil ne peut pas être supprimée' }, { status: 400 });
    }

    db.prepare('DELETE FROM site_pages WHERE id = ? AND site_id = ?').run(pageId, siteId);
    await deletePageFromCloud(siteId, pageId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
