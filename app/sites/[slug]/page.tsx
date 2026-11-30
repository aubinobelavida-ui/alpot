import React from 'react';
import { getDb, syncBojejeaSalonSite, buildHairSalonPages } from '@/lib/db';
import SectionRenderer from '@/components/editor/SectionRenderer';
import Link from 'next/link';
import { Sparkles, Globe, Phone, Mail, MapPin, AlertCircle, Home, LayoutDashboard } from 'lucide-react';

export const dynamic = 'force-dynamic';

function toPlain<T>(obj: T): T {
  if (!obj) return obj;
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch {
    return obj;
  }
}

export default async function PublicPublishedSitePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ p?: string }>;
}) {
  let slug = '';
  let pageSlug: string | undefined = undefined;

  try {
    const resolvedParams = await params;
    slug = decodeURIComponent(resolvedParams?.slug || '').trim();
    const resolvedSearch = searchParams ? await searchParams : {};
    pageSlug = resolvedSearch?.p;
  } catch (err) {
    console.error('Error resolving params in PublicPublishedSitePage:', err);
  }

  let db: any = null;
  try {
    db = getDb();
  } catch (err) {
    console.error('Failed to get database connection:', err);
  }

  // 1. Find site instance by subdomain slug, custom domain, or site id (case-insensitive)
  let site: any = null;
  if (db) {
    try {
      site = db.prepare(`
        SELECT * FROM site_instances
        WHERE LOWER(subdomain_slug) = LOWER(?) 
           OR LOWER(custom_domain) = LOWER(?)
           OR id = ?
           OR (LOWER(?) LIKE '%benie%' AND (id = 'site-bojejea-baron' OR LOWER(subdomain_slug) = 'benie-coiffure'))
      `).get(slug, slug, slug, slug) as any;
    } catch (err) {
      console.error('Error querying site instance:', err);
    }

    // Resilient fallback for benie-coiffure / bojejea
    if (!site && (slug.toLowerCase().includes('benie') || slug.toLowerCase().includes('bojejea'))) {
      try {
        syncBojejeaSalonSite(db);
        site = db.prepare(`
          SELECT * FROM site_instances
          WHERE id = 'site-bojejea-baron'
             OR LOWER(subdomain_slug) = 'benie-coiffure'
             OR LOWER(subdomain_slug) = LOWER(?) 
             OR id = ?
        `).get(slug, slug) as any;
      } catch (e) {
        console.warn('syncBojejeaSalonSite fallback error:', e);
      }
    }
  }

  // Graceful screen if site does not exist
  if (!site) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Globe className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-100">Site en préparation</h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Le site <code className="text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded">{slug}</code> est en cours de configuration ou n'a pas encore été publié.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Home className="w-4 h-4" />
              <span>Accueil HELPot</span>
            </Link>
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all border border-white/10"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Espace Propriétaire</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 2. Fetch pages for this site
  let pages: any[] = [];
  if (db && site?.id) {
    try {
      pages = db.prepare(`
        SELECT * FROM site_pages
        WHERE site_id = ? AND is_published = 1
        ORDER BY sort_order ASC
      `).all(site.id) as any[];

      if (pages.length === 0) {
        pages = db.prepare(`
          SELECT * FROM site_pages
          WHERE site_id = ?
          ORDER BY sort_order ASC
        `).all(site.id) as any[];
      }
    } catch (err) {
      console.error('Error fetching site pages:', err);
    }
  }

  if (pages.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 text-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Ce site n’a pas encore été configuré</h1>
          <p className="text-slate-500 mt-2">Le propriétaire est actuellement en train de préparer ses pages.</p>
        </div>
      </div>
    );
  }

  // Determine active page
  let activePage = pages[0];
  if (pageSlug) {
    const found = pages.find((p: any) => p.slug === pageSlug);
    if (found) activePage = found;
  }

  // 3. Fetch sections for active page
  let sections: any[] = [];
  if (db && activePage?.id && site?.id) {
    try {
      sections = db.prepare(`
        SELECT * FROM site_sections
        WHERE page_id = ? AND site_id = ? AND is_hidden = 0
        ORDER BY sort_order ASC
      `).all(activePage.id, site.id) as any[];
    } catch (err) {
      console.error('Error fetching sections:', err);
    }
  }

  const safeJsonParse = (str: string | null | undefined, fallback: any = {}) => {
    if (!str) return fallback;
    try {
      return JSON.parse(str);
    } catch {
      return fallback;
    }
  };

  let formattedSections = sections.map((s: any) => ({
    ...s,
    settings: safeJsonParse(s.settings_json),
    styles: safeJsonParse(s.styles_json)
  }));

  const globalTheme = safeJsonParse(site.global_theme_json);
  const companyInfo = safeJsonParse(site.company_info_json);

  // If no sections were found in DB, generate resilient fallback sections from blueprint
  if (formattedSections.length === 0) {
    try {
      const blueprintPages = buildHairSalonPages({
        templateId: 'tpl-luxe-barber',
        brandName: companyInfo?.brandName || site.name?.split('—')[0]?.trim() || 'BENIE COIFFURE',
        primaryColor: globalTheme?.primaryColor || '#c5a880'
      });
      if (blueprintPages.length > 0 && blueprintPages[0].sections) {
        formattedSections = blueprintPages[0].sections.map((s: any, idx: number) => ({
          id: `fb-sec-${idx}`,
          type: s.type,
          name: s.name,
          settings: s.settings || {},
          styles: s.styles || {}
        }));
      }
    } catch (e) {
      console.warn('Fallback blueprint generation notice:', e);
    }
  }

  // Fetch business products, services, team, hours, gallery safely
  let products: any[] = [];
  let services: any[] = [];
  let teamMembers: any[] = [];
  let openingHours: any[] = [];
  let galleryItems: any[] = [];
  let reviews: any[] = [];

  if (db && site?.id) {
    try { products = db.prepare('SELECT * FROM site_products WHERE site_id = ?').all(site.id) as any[]; } catch { }
    try { services = db.prepare('SELECT * FROM site_services WHERE site_id = ?').all(site.id) as any[]; } catch { }
    try { teamMembers = db.prepare('SELECT * FROM site_team_members WHERE site_id = ?').all(site.id) as any[]; } catch { }
    try { openingHours = db.prepare('SELECT * FROM site_opening_hours WHERE site_id = ? ORDER BY sort_order ASC').all(site.id) as any[]; } catch { }
    try { galleryItems = db.prepare('SELECT * FROM site_gallery_items WHERE site_id = ? ORDER BY sort_order ASC').all(site.id) as any[]; } catch { }
    try { reviews = db.prepare('SELECT * FROM site_reviews WHERE site_id = ?').all(site.id) as any[]; } catch { }
  }

  // Convert all objects to 100% plain objects (strips [Object: null prototype] from SQLite to ensure React 19 RSC compatibility)
  const plainSections = toPlain(formattedSections);
  const plainTheme = toPlain(globalTheme);
  const plainSiteData = toPlain({
    products,
    services,
    teamMembers,
    openingHours,
    galleryItems,
    reviews
  });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      
      {/* Top HELPot temporary site banner */}
      <div className="bg-slate-900 text-slate-300 text-[11px] py-1 px-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Site propulsé par <strong>HELPot</strong> — Hébergé à l'adresse <code>{site.subdomain_slug}.helpot.fr</code></span>
        </div>
        <Link href="/" className="text-blue-400 hover:text-white font-semibold underline">
          Créer un site similaire
        </Link>
      </div>

      {/* Published Site Content */}
      <main className="flex-1">
        {plainSections.map((section: any) => (
          <SectionRenderer
            key={section.id}
            section={section}
            siteTheme={plainTheme}
            siteData={plainSiteData}
            isEditor={false}
          />
        ))}
      </main>

    </div>
  );
}
