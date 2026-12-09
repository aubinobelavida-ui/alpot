import { NextResponse } from 'next/server';
import { getDb, getDemoProductsForTemplate, getDemoServicesForTemplate, syncBojejeaSalonSite } from '@/lib/db';
import { hydrateSiteFromCloud } from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

function safeJsonParse(value: any, fallback: any = {}) {
  if (!value) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    // Query by ID or slug
    const template = db.prepare(`
      SELECT t.*, c.name as category_name, sc.name as sub_category_name
      FROM templates t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN sub_categories sc ON t.sub_category_id = sc.id
      WHERE t.id = ? OR t.slug = ?
    `).get(id, id) as any;

    if (!template) {
      return NextResponse.json({ error: 'Template introuvable' }, { status: 404 });
    }

    // Fetch up to 10 screenshots gallery
    const screenshots = db.prepare(`
      SELECT * FROM template_screenshots
      WHERE template_id = ?
      ORDER BY sort_order ASC
    `).all(template.id) as any[];

    // Fetch blueprint pages with sections AST for live preview & deep-cloning
    const blueprintPages = db.prepare(`
      SELECT id, slug, title, is_home, sort_order, sections_json
      FROM template_blueprint_pages
      WHERE template_id = ?
      ORDER BY sort_order ASC
    `).all(template.id) as any[];

    let formattedPages = blueprintPages.map((p: any) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      is_home: p.is_home,
      sort_order: p.sort_order,
      sections: p.sections_json ? JSON.parse(p.sections_json) : []
    }));

    // Demo catalog items tailored to this template's universe
    let demoProducts = getDemoProductsForTemplate(template.id);
    let demoServices = getDemoServicesForTemplate(template.id);
    let demoTheme: any = {
      primaryColor: template.type === 'ECOMMERCE' ? '#2563eb' : '#c5a880'
    };
    let demoCompanyInfo: any = {};
    let demoTeamMembers: any[] = [];
    let demoGalleryItems: any[] = [];
    let demoReviews: any[] = [];
    let demoOpeningHours: any[] = [];
    let demoSiteId: string | null = null;
    let isLandingOnly = false;

    // For the HairStudio / Salon template, ALWAYS lock the live demo to the current canonical Landing Page
    // (hydrated from Turso/SQLite so visitors see ONLY the exact current landing page version).
    if (template.id === 'tpl-luxe-barber') {
      const canonicalSiteId = 'site-bojejea-baron';
      let canonicalSite = db.prepare('SELECT * FROM site_instances WHERE id = ?').get(canonicalSiteId) as any;
      if (!canonicalSite) {
        try {
          syncBojejeaSalonSite(db);
          canonicalSite = db.prepare('SELECT * FROM site_instances WHERE id = ?').get(canonicalSiteId) as any;
        } catch (err) {
          console.warn('Notice syncing canonical demo salon:', err);
        }
      }

      if (canonicalSite) {
        try {
          await hydrateSiteFromCloud(db, canonicalSiteId);
          const refreshed = db.prepare('SELECT * FROM site_instances WHERE id = ?').get(canonicalSiteId) as any;
          if (refreshed) canonicalSite = refreshed;
        } catch (err) {
          console.warn('Notice hydrating canonical demo salon from cloud:', err);
        }

        demoSiteId = canonicalSiteId;
        let siteTheme = safeJsonParse(canonicalSite.global_theme_json, {});
        let siteCompanyInfo = safeJsonParse(canonicalSite.company_info_json, {});

        // Load live collections from DB
        let liveProducts: any[] = [];
        let liveServices: any[] = [];
        let liveTeam: any[] = [];
        let liveGallery: any[] = [];
        let liveReviews: any[] = [];
        let liveHours: any[] = [];

        try { liveProducts = db.prepare('SELECT * FROM site_products WHERE site_id = ?').all(canonicalSiteId) as any[]; } catch { }
        try { liveServices = db.prepare('SELECT * FROM site_services WHERE site_id = ?').all(canonicalSiteId) as any[]; } catch { }
        try { liveTeam = db.prepare('SELECT * FROM site_team_members WHERE site_id = ? ORDER BY sort_order ASC').all(canonicalSiteId) as any[]; } catch { }
        try { liveGallery = db.prepare('SELECT * FROM site_gallery_items WHERE site_id = ? ORDER BY sort_order ASC').all(canonicalSiteId) as any[]; } catch { }
        try { liveReviews = db.prepare('SELECT * FROM site_reviews WHERE site_id = ?').all(canonicalSiteId) as any[]; } catch { }
        try { liveHours = db.prepare('SELECT * FROM site_opening_hours WHERE site_id = ? ORDER BY sort_order ASC').all(canonicalSiteId) as any[]; } catch { }

        // Prefer live site_pages / site_sections first so Hair Studio saves are reflected immediately;
        // fall back to published snapshot only if live sections do not exist yet.
        let landingPage: any = null;
        let publishedSnapshot: any = null;
        try {
          const dbPages = db.prepare(`
            SELECT * FROM site_pages
            WHERE site_id = ?
            ORDER BY is_home DESC, sort_order ASC
          `).all(canonicalSiteId) as any[];
          const homeDbPage = dbPages.find((p: any) => p.is_home || p.slug === '') || dbPages[0];
          if (homeDbPage) {
            const rawSections = db.prepare(`
              SELECT * FROM site_sections
              WHERE page_id = ? AND site_id = ? AND is_hidden = 0
              ORDER BY sort_order ASC
            `).all(homeDbPage.id, canonicalSiteId) as any[];

            if (rawSections.length > 0) {
              landingPage = {
                id: homeDbPage.id,
                slug: '',
                title: 'Landing Page',
                is_home: 1,
                sort_order: 0,
                sections: rawSections.map((s: any) => ({
                  ...s,
                  settings: safeJsonParse(s.settings_json),
                  styles: safeJsonParse(s.styles_json)
                }))
              };
            }
          }
        } catch { }

        try {
          const rel = db.prepare(`
            SELECT snapshot_json, version, published_at
            FROM publication_releases
            WHERE site_id = ?
            ORDER BY version DESC, published_at DESC
            LIMIT 1
          `).get(canonicalSiteId) as any;
          if (rel?.snapshot_json) {
            publishedSnapshot = safeJsonParse(rel.snapshot_json, null);
          }
        } catch { }

        if (publishedSnapshot) {
          if (!landingPage && Array.isArray(publishedSnapshot.pages) && publishedSnapshot.pages.length > 0) {
            const homeFromSnap =
              publishedSnapshot.pages.find((p: any) => p.is_home || p.slug === '') ||
              publishedSnapshot.pages[0];

            if (homeFromSnap && Array.isArray(homeFromSnap.sections) && homeFromSnap.sections.length > 0) {
              landingPage = {
                id: homeFromSnap.id || `demo-${canonicalSiteId}-home`,
                slug: '',
                title: 'Landing Page',
                is_home: 1,
                sort_order: 0,
                sections: homeFromSnap.sections
                  .filter((s: any) => !s.is_hidden)
                  .map((s: any) => ({
                    ...s,
                    settings: s.settings && typeof s.settings === 'object' ? s.settings : safeJsonParse(s.settings_json),
                    styles: s.styles && typeof s.styles === 'object' ? s.styles : safeJsonParse(s.styles_json)
                  }))
              };
            }
          }

          if (publishedSnapshot.siteInfo?.globalTheme) {
            siteTheme = { ...publishedSnapshot.siteInfo.globalTheme, ...siteTheme };
          }
          if (publishedSnapshot.siteInfo?.companyInfo) {
            siteCompanyInfo = { ...publishedSnapshot.siteInfo.companyInfo, ...siteCompanyInfo };
          }
          if (liveProducts.length === 0 && Array.isArray(publishedSnapshot.products)) liveProducts = publishedSnapshot.products;
          if (liveServices.length === 0 && Array.isArray(publishedSnapshot.services)) liveServices = publishedSnapshot.services;
          if (liveTeam.length === 0 && Array.isArray(publishedSnapshot.teamMembers)) liveTeam = publishedSnapshot.teamMembers;
          if (liveGallery.length === 0 && Array.isArray(publishedSnapshot.galleryItems)) liveGallery = publishedSnapshot.galleryItems;
          if (liveReviews.length === 0 && Array.isArray(publishedSnapshot.reviews)) liveReviews = publishedSnapshot.reviews;
          if (liveHours.length === 0 && Array.isArray(publishedSnapshot.openingHours)) liveHours = publishedSnapshot.openingHours;
        }

        if (landingPage) {
          formattedPages = [landingPage];
        } else if (formattedPages.length > 0) {
          const bpHome = formattedPages.find((p: any) => p.is_home || p.slug === '') || formattedPages[0];
          formattedPages = [{ ...bpHome, slug: '', title: 'Landing Page', is_home: 1 }];
        }

        demoTheme = { primaryColor: '#c5a880', ...siteTheme };
        demoCompanyInfo = siteCompanyInfo;
        if (liveProducts.length > 0) demoProducts = liveProducts;
        if (liveServices.length > 0) demoServices = liveServices;
        demoTeamMembers = liveTeam;
        demoGalleryItems = liveGallery;
        demoReviews = liveReviews;
        demoOpeningHours = liveHours;
        isLandingOnly = true;
      }
    }

    // For AQUA PRO — Plomberie & Chauffage, enrich live demo with AQUA PRO palette, company info, reviews & gallery across all 5 pages
    if (template.id === 'tpl-aqua-pro-plombier') {
      demoTheme = {
        primaryColor: '#008bd2',
        secondaryColor: '#052c52',
        accentColor: '#f29100',
        buttonColor: '#f29100',
        buttonTextColor: '#ffffff',
        fontFamily: 'Montserrat',
        bodyFont: 'Inter',
        borderRadius: '12px',
        currency: 'EUR'
      };
      demoCompanyInfo = {
        companyName: 'AQUA PRO',
        brandName: 'AQUA PRO',
        subtitle: 'PLOMBERIE & CHAUFFAGE',
        phone: '06 12 34 56 78',
        email: 'contact@aquapro.fr',
        address: '12 Rue des Artisans, 75000 Paris',
        facebookUrl: 'https://facebook.com',
        instagramUrl: 'https://instagram.com',
        youtubeUrl: 'https://youtube.com'
      };
      demoReviews = [
        { id: 'rev-demo-1', author_name: 'Sophie Martin', author: 'Sophie Martin', rating: 5, comment: 'Intervention rapide et travail impeccable. Je recommande vivement !', avatar_url: '/images/plombier/client-house.png', is_published: 1 },
        { id: 'rev-demo-2', author_name: 'Thomas Dubois', author: 'Thomas Dubois', rating: 5, comment: 'Très professionnel, prix raisonnable et conseils au top.', avatar_url: '/images/plombier/client-house.png', is_published: 1 },
        { id: 'rev-demo-3', author_name: 'Isabelle Bernard', author: 'Isabelle Bernard', rating: 5, comment: 'Un vrai professionnel, à l’écoute et très efficace.', avatar_url: '/images/plombier/client-house.png', is_published: 1 }
      ];
      demoGalleryItems = [
        { id: 'gal-demo-1', title: 'Rénovation salle de bain contemporaine', category: 'Sanitaire', image_url: '/images/plombier/about-bathroom.png' },
        { id: 'gal-demo-2', title: 'Remplacement robinetterie chrome', category: 'Dépannage', image_url: '/images/plombier/hero-faucet.png' },
        { id: 'gal-demo-3', title: 'Installation chauffe-eau haute capacité', category: 'Chauffe-eau', image_url: '/images/plombier/service-chauffe-eau.png' },
        { id: 'gal-demo-4', title: 'Pose radiateur colonne basse consommation', category: 'Chauffage', image_url: '/images/plombier/service-chauffage.png' }
      ];
      demoOpeningHours = [
        { day_of_week: 'Lundi', is_open: 1, open_time: '08:00', close_time: '20:00' },
        { day_of_week: 'Mardi', is_open: 1, open_time: '08:00', close_time: '20:00' },
        { day_of_week: 'Mercredi', is_open: 1, open_time: '08:00', close_time: '20:00' },
        { day_of_week: 'Jeudi', is_open: 1, open_time: '08:00', close_time: '20:00' },
        { day_of_week: 'Vendredi', is_open: 1, open_time: '08:00', close_time: '20:00' },
        { day_of_week: 'Samedi', is_open: 1, open_time: '08:00', close_time: '20:00' },
        { day_of_week: 'Dimanche', is_open: 0, open_time: '09:00', close_time: '18:00' }
      ];
      isLandingOnly = false;
    } else if (template.id === 'tpl-fahrrad-franke') {
      demoTheme = {
        primaryColor: '#F28611',
        secondaryColor: '#0B131E',
        accentColor: '#F59E0B',
        buttonColor: '#F28611',
        buttonTextColor: '#ffffff',
        fontFamily: 'Montserrat',
        bodyFont: 'Inter',
        borderRadius: '12px',
        currency: 'EUR'
      };
      demoCompanyInfo = {
        companyName: 'FAHRRAD FRANKE',
        brandName: 'FAHRRAD FRANKE',
        subtitle: 'E-BIKES & CYCLES PREMIUM',
        phone: '+33 1 84 60 22 90',
        email: 'contact@fahrrad-franke.fr',
        address: '48 Avenue de la République, 75011 Paris',
        logoUrl: '/images/fahrrad/franke-logo.png',
        facebookUrl: 'https://facebook.com',
        instagramUrl: 'https://instagram.com',
        youtubeUrl: 'https://youtube.com'
      };
      demoReviews = [
        { id: 'rev-ff-1', author_name: 'Marc-Antoine L.', role: 'Achat : KTM Macina Style 820', rating: 5, comment: 'Livré parfaitement réglé en 4 jours. Batterie 800 Wh impressionnante sur mes trajets quotidiens.', avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', is_published: 1 },
        { id: 'rev-ff-2', author_name: 'Claire V.', role: 'Achat : Cube Cargo Sport Hybrid', rating: 5, comment: 'Conseils irréprochables pour choisir notre vélo cargo familial. Les enfants adorent !', avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80', is_published: 1 },
        { id: 'rev-ff-3', author_name: 'Julien R.', role: 'Achat : KTM Macina Scarp SX', rating: 5, comment: 'Superbe VTT carbone ultra réactif en montée. Service client très disponible.', avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80', is_published: 1 }
      ];
      isLandingOnly = false;
    }

    return NextResponse.json(
      {
        template: {
          ...template,
          features: template.features_json ? JSON.parse(template.features_json) : []
        },
        screenshots,
        availablePages: formattedPages,
        isLandingOnly,
        demoSiteId,
        demoTheme,
        demoCompanyInfo,
        demoProducts,
        demoServices,
        demoTeamMembers,
        demoGalleryItems,
        demoReviews,
        demoOpeningHours
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
        }
      }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
