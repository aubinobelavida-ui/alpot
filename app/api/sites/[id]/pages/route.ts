import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import { hydrateSiteFromCloud, pushPageToCloud } from '@/lib/cloud-sync';

// POST: Add a new page to the site
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(siteId, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { title, slug } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Le titre de la page est requis' }, { status: 400 });
    }

    const cleanSlug = (slug || title)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const db = getDb();
    await hydrateSiteFromCloud(db, siteId);

    // Check slug uniqueness within this site
    const existing = db.prepare('SELECT id FROM site_pages WHERE site_id = ? AND slug = ?').get(siteId, cleanSlug);
    if (existing) {
      return NextResponse.json({ error: 'Une page avec cette URL (slug) existe déjà sur votre site' }, { status: 409 });
    }

    const maxOrder = db.prepare('SELECT MAX(sort_order) as max_ord FROM site_pages WHERE site_id = ?').get(siteId) as any;
    const nextOrder = (maxOrder?.max_ord ?? 0) + 1;
    const pageId = `page-${siteId}-${Date.now()}`;

    db.exec('BEGIN TRANSACTION;');
    try {
      // 1. Insert new page
      db.prepare(`
        INSERT INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published)
        VALUES (?, ?, ?, ?, 0, ?, 1)
      `).run(pageId, siteId, cleanSlug, title.trim(), nextOrder);

      // 2. Insert standard starter sections (Header, Hero, Footer)
      const site = db.prepare('SELECT name FROM site_instances WHERE id = ?').get(siteId) as any;
      const brandName = site?.name?.split('—')[0]?.trim() || 'Mon Salon';

      const starterSections = [
        {
          type: 'header',
          name: '01. En-tête & Navigation',
          settings: {
            brandName,
            navLinks: [
              { label: 'Accueil', url: '/' },
              { label: title.trim(), url: `/${cleanSlug}` },
              { label: 'Réservation', url: '/reservation' }
            ],
            ctaButtonText: 'Prendre Rendez-vous',
            ctaButtonLink: '/reservation'
          },
          styles: { bgColor: '#ffffff', textColor: '#0f172a' }
        },
        {
          type: 'hero',
          name: '02. Bannière de la Page',
          settings: {
            title: title.trim(),
            subtitle: `Bienvenue sur la page ${title.trim()} de notre salon.`,
            bgImageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=80',
            overlayOpacity: 55,
            ctaPrimaryText: 'Prendre rendez-vous',
            ctaPrimaryLink: '/reservation'
          },
          styles: { paddingTop: '80px', paddingBottom: '80px', textColor: '#ffffff' }
        },
        {
          type: 'salon_footer',
          name: '09. Pied de Page & Horaires',
          settings: {
            copyright: `© ${new Date().getFullYear()} ${brandName}. Tous droits réservés.`,
            phone: '01 42 68 00 00',
            email: 'contact@latelier-baron.fr',
            address: '18 Rue Royale, 75008 Paris'
          },
          styles: { bgColor: '#0f172a', textColor: '#94a3b8' }
        }
      ];

      const insSec = db.prepare(`
        INSERT INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
        VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
      `);

      let secOrd = 0;
      for (const s of starterSections) {
        insSec.run(
          `sec-${pageId}-${secOrd}`,
          pageId,
          siteId,
          s.type,
          s.name,
          secOrd++,
          JSON.stringify(s.settings),
          JSON.stringify(s.styles)
        );
      }

      db.exec('COMMIT;');

      await pushPageToCloud(db, siteId, pageId);

      const createdPage = db.prepare('SELECT * FROM site_pages WHERE id = ?').get(pageId);
      return NextResponse.json({ success: true, page: createdPage });
    } catch (err: any) {
      db.exec('ROLLBACK;');
      throw err;
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT: Reorder pages
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(siteId, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { pages } = body;

    if (!Array.isArray(pages)) {
      return NextResponse.json({ error: 'Format de pages invalide' }, { status: 400 });
    }

    const db = getDb();
    db.exec('BEGIN TRANSACTION;');
    try {
      const upd = db.prepare('UPDATE site_pages SET sort_order = ? WHERE id = ? AND site_id = ?');
      pages.forEach((p, index) => {
        upd.run(index, p.id, siteId);
      });
      db.exec('COMMIT;');
      return NextResponse.json({ success: true });
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
