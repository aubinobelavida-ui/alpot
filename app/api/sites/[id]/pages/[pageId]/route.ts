import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET: Fetch page data and all its sections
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
    const page = db.prepare('SELECT * FROM site_pages WHERE id = ? AND site_id = ?').get(pageId, id) as any;
    if (!page) {
      return NextResponse.json({ error: 'Page introuvable' }, { status: 404 });
    }

    const sections = db.prepare(`
      SELECT * FROM site_sections
      WHERE page_id = ? AND site_id = ?
      ORDER BY sort_order ASC
    `).all(pageId, id) as any[];

    const formattedSections = sections.map(s => ({
      ...s,
      settings: s.settings_json ? JSON.parse(s.settings_json) : {},
      styles: s.styles_json ? JSON.parse(s.styles_json) : {}
    }));

    return NextResponse.json({
      page,
      sections: formattedSections
    }, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate'
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT: Save updated sections (order, settings, additions, deletions, styles)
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
    const { sections } = body;

    if (!Array.isArray(sections)) {
      return NextResponse.json({ error: 'Format de sections invalide' }, { status: 400 });
    }

    const db = getDb();

    // Transactional update: replace sections with the new updated state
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

      // Update site's updated_at
      db.prepare('UPDATE site_instances SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);

      db.exec('COMMIT;');

      try {
        const site = db.prepare('SELECT subdomain_slug, custom_domain FROM site_instances WHERE id = ?').get(id) as any;
        if (site) {
          revalidatePath(`/sites/${site.subdomain_slug}`);
          if (site.custom_domain) revalidatePath(`/sites/${site.custom_domain}`);
          revalidatePath(`/sites/${id}`);
        }
        revalidatePath(`/editor/${id}`);
      } catch {}

      return NextResponse.json({ success: true, count: sections.length });
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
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
    const { title, slug, is_published, is_home } = body;

    const db = getDb();

    // Check slug uniqueness if changed
    if (slug) {
      const existing = db.prepare('SELECT id FROM site_pages WHERE site_id = ? AND slug = ? AND id != ?').get(siteId, slug, pageId);
      if (existing) {
        return NextResponse.json({ error: 'Cette URL (slug) est déjà utilisée par une autre page de votre site' }, { status: 409 });
      }
    }

    db.prepare(`
      UPDATE site_pages SET
        title = COALESCE(?, title),
        slug = COALESCE(?, slug),
        is_published = COALESCE(?, is_published),
        is_home = COALESCE(?, is_home)
      WHERE id = ? AND site_id = ?
    `).run(
      title !== undefined ? title : null,
      slug !== undefined ? slug : null,
      is_published !== undefined ? (is_published ? 1 : 0) : null,
      is_home !== undefined ? (is_home ? 1 : 0) : null,
      pageId,
      siteId
    );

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
    const totalPages = db.prepare('SELECT COUNT(*) as count FROM site_pages WHERE site_id = ?').get(siteId) as any;
    if (totalPages.count <= 1) {
      return NextResponse.json({ error: 'Un site doit conserver au moins une page' }, { status: 400 });
    }

    const page = db.prepare('SELECT is_home FROM site_pages WHERE id = ? AND site_id = ?').get(pageId, siteId) as any;
    if (page?.is_home) {
      return NextResponse.json({ error: 'La page d’accueil ne peut pas être supprimée' }, { status: 400 });
    }

    db.prepare('DELETE FROM site_pages WHERE id = ? AND site_id = ?').run(pageId, siteId);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
