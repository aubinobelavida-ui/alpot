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
    const { title, slug, duplicateFromPageId } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Le titre de la page est requis' }, { status: 400 });
    }

    const cleanSlug = (slug || title)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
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

      // 2. Build sections: duplicate existing page OR clone global header/footer + companyInfo
      const insSec = db.prepare(`
        INSERT INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      let sourceSections: any[] = [];
      if (duplicateFromPageId) {
        sourceSections = db.prepare(`
          SELECT type, name, sort_order, is_hidden, settings_json, styles_json
          FROM site_sections
          WHERE page_id = ? AND site_id = ?
          ORDER BY sort_order ASC
        `).all(duplicateFromPageId, siteId) as any[];
      }

      if (sourceSections.length > 0) {
        let secOrd = 0;
        for (const s of sourceSections) {
          insSec.run(
            `sec-${pageId}-${secOrd}`,
            pageId,
            siteId,
            s.type,
            s.name,
            secOrd++,
            s.is_hidden ? 1 : 0,
            s.settings_json || '{}',
            s.styles_json || '{}'
          );
        }
      } else {
        const site = db.prepare('SELECT name, company_info_json FROM site_instances WHERE id = ?').get(siteId) as any;
        let companyInfo: any = {};
        try { companyInfo = site?.company_info_json ? JSON.parse(site.company_info_json) : {}; } catch {}
        const brandName = companyInfo.brandName || companyInfo.companyName || site?.name?.split('—')[0]?.trim() || 'Mon Salon';

        // Clone existing Header & Footer from the Home page so menu links, logo, and legal links stay globally consistent
        const homePage = db.prepare('SELECT id FROM site_pages WHERE site_id = ? ORDER BY is_home DESC, sort_order ASC LIMIT 1').get(siteId) as any;
        let existingHeader: any = null;
        let existingFooter: any = null;
        if (homePage?.id) {
          existingHeader = db.prepare("SELECT type, name, settings_json, styles_json FROM site_sections WHERE page_id = ? AND site_id = ? AND type = 'header' LIMIT 1").get(homePage.id, siteId) as any;
          existingFooter = db.prepare("SELECT type, name, settings_json, styles_json FROM site_sections WHERE page_id = ? AND site_id = ? AND type IN ('salon_footer', 'footer') LIMIT 1").get(homePage.id, siteId) as any;
        }

        const headerSection = existingHeader
          ? {
              type: existingHeader.type,
              name: existingHeader.name || '01. En-tête & Navigation',
              settings: existingHeader.settings_json ? JSON.parse(existingHeader.settings_json) : {},
              styles: existingHeader.styles_json ? JSON.parse(existingHeader.styles_json) : {}
            }
          : {
              type: 'header',
              name: '01. En-tête & Navigation',
              settings: {
                brandName,
                subtitle: companyInfo.subtitle || '',
                phone: companyInfo.phone || '',
                email: companyInfo.email || '',
                logoUrl: companyInfo.logoUrl || '',
                navLinks: [
                  { label: 'Accueil', url: '/' },
                  { label: title.trim(), url: `/${cleanSlug}` },
                  { label: 'Réservation', url: '/reservation' }
                ],
                ctaButtonText: 'Prendre Rendez-vous',
                ctaButtonLink: '/reservation'
              },
              styles: { bgColor: '#ffffff', textColor: '#0f172a' }
            };

        const footerSection = existingFooter
          ? {
              type: existingFooter.type,
              name: existingFooter.name || '09. Pied de Page & Horaires',
              settings: existingFooter.settings_json ? JSON.parse(existingFooter.settings_json) : {},
              styles: existingFooter.styles_json ? JSON.parse(existingFooter.styles_json) : {}
            }
          : {
              type: 'salon_footer',
              name: '09. Pied de Page & Horaires',
              settings: {
                brandName,
                subtitle: companyInfo.subtitle || '',
                logoUrl: companyInfo.logoUrl || '',
                copyright: `© ${new Date().getFullYear()} ${brandName}. Tous droits réservés.`,
                phone: companyInfo.phone || '',
                email: companyInfo.email || '',
                address: companyInfo.address || ''
              },
              styles: { bgColor: '#121214', textColor: '#94a3b8' }
            };

        const starterSections = [
          headerSection,
          {
            type: 'hero_simple',
            name: '02. Bannière de la Page',
            settings: {
              tagline: brandName.toUpperCase(),
              title: title.trim(),
              subtitle: `Découvrez ${title.trim()} chez ${brandName}.`,
              bgImageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=80',
              overlayOpacity: 55,
              ctaPrimaryText: 'Prendre rendez-vous',
              ctaPrimaryLink: '/reservation',
              alignment: 'center'
            },
            styles: { paddingTop: '80px', paddingBottom: '80px', textColor: '#ffffff' }
          },
          footerSection
        ];

        let secOrd = 0;
        for (const s of starterSections) {
          insSec.run(
            `sec-${pageId}-${secOrd}`,
            pageId,
            siteId,
            s.type,
            s.name,
            secOrd++,
            0,
            JSON.stringify(s.settings),
            JSON.stringify(s.styles)
          );
        }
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
    await hydrateSiteFromCloud(db, siteId);
    db.exec('BEGIN TRANSACTION;');
    try {
      const upd = db.prepare('UPDATE site_pages SET sort_order = ? WHERE id = ? AND site_id = ?');
      pages.forEach((p, index) => {
        upd.run(index, p.id, siteId);
      });
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }

    for (const p of pages) {
      if (p?.id) {
        try { await pushPageToCloud(db, siteId, p.id); } catch {}
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
