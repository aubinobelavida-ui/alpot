
import React from 'react';
import type { Metadata } from 'next';
import { getDb, syncBojejeaSalonSite, syncBojejeaPlumberSite, syncBojejeaFahrradSite, buildHairSalonPages, buildPlumberArtisanPages } from '@/lib/db';
import { buildFahrradEcommercePages } from '@/lib/fahrrad-catalog';
import { hydrateSiteFromCloud } from '@/lib/cloud-sync';
import SectionRenderer from '@/components/editor/SectionRenderer';
import StorefrontCartShell from '@/components/ecommerce/StorefrontCartShell';
import { readEcommerceSuite } from '@/lib/ecommerce-suite';
import Link from 'next/link';
import { Sparkles, Globe, Phone, Mail, MapPin, AlertCircle, Home, LayoutDashboard } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ p?: string }>;
}): Promise<Metadata> {
  try {
    const resolvedParams = await params;
    const resolvedSearch = searchParams ? await searchParams : {};
    const slug = decodeURIComponent(resolvedParams?.slug || '').trim();
    const pageSlug = resolvedSearch?.p;
    const db = getDb();
    let site = db.prepare(`
      SELECT * FROM site_instances
      WHERE LOWER(subdomain_slug) = LOWER(?)
         OR LOWER(custom_domain) = LOWER(?)
         OR id = ?
         OR (LOWER(?) LIKE '%benie%' AND (id = 'site-bojejea-baron' OR LOWER(subdomain_slug) = 'benie-coiffure'))
    `).get(slug, slug, slug, slug) as any;

    if (site?.id) {
      await hydrateSiteFromCloud(db, site.id);
      const refreshed = db.prepare('SELECT * FROM site_instances WHERE id = ?').get(site.id) as any;
      if (refreshed) site = refreshed;
    }

    if (!site) {
      return {
        title: 'Site en préparation — HELPot',
        icons: { icon: '/favicon-salon.svg', apple: '/favicon-salon.svg' },
      };
    }

    const companyInfo = site.company_info_json ? JSON.parse(site.company_info_json) : {};
    const seoMeta = site.seo_meta_json ? JSON.parse(site.seo_meta_json) : {};
    const brand = companyInfo.brandName || companyInfo.companyName || site.name?.split('—')[0]?.trim() || 'Salon de Coiffure';

    let pageMeta: any = null;
    try {
      if (pageSlug) {
        pageMeta = db.prepare('SELECT title, seo_title, seo_description FROM site_pages WHERE site_id = ? AND slug = ? LIMIT 1').get(site.id, pageSlug);
      } else {
        pageMeta = db.prepare('SELECT title, seo_title, seo_description FROM site_pages WHERE site_id = ? ORDER BY is_home DESC, sort_order ASC LIMIT 1').get(site.id);
      }
    } catch { }

    let suiteSeo: any = {};
    if (site.type === 'ECOMMERCE' || site.template_id === 'tpl-fahrrad-franke') {
      try {
        const suite = readEcommerceSuite(db, site.id, companyInfo);
        suiteSeo = suite?.storeSettings?.seo || {};
      } catch {}
    }

    const title = (pageMeta?.seo_title && pageMeta.seo_title.trim())
      ? pageMeta.seo_title
      : (pageSlug && pageMeta?.title
        ? `${pageMeta.title} — ${brand}`
        : (suiteSeo.metaTitle || seoMeta.title || `${brand}${companyInfo.subtitle ? ` — ${companyInfo.subtitle}` : ''}`));
    const description = (pageMeta?.seo_description && pageMeta.seo_description.trim())
      ? pageMeta.seo_description
      : (suiteSeo.metaDescription || seoMeta.description || `Boutique en ligne ${brand}.`);
    const favicon = (companyInfo.faviconUrl && companyInfo.faviconUrl.trim())
      ? companyInfo.faviconUrl
      : ((companyInfo.logoUrl && companyInfo.logoUrl.trim()) ? companyInfo.logoUrl : '/favicon-salon.svg');

    const ogTitle = suiteSeo.ogTitle || title;
    const ogDescription = suiteSeo.ogDescription || description;
    const ogImage = suiteSeo.ogImage || '/images/fahrrad/slide-1.png';

    return {
      title,
      description,
      keywords: suiteSeo.keywords ? String(suiteSeo.keywords).split(',').map((s: string) => s.trim()).filter(Boolean) : undefined,
      alternates: suiteSeo.canonicalUrl ? { canonical: suiteSeo.canonicalUrl } : undefined,
      robots: suiteSeo.robotsIndex === false ? { index: false, follow: false } : { index: true, follow: true },
      openGraph: {
        title: ogTitle,
        description: ogDescription,
        type: 'website',
        images: ogImage ? [{ url: ogImage }] : undefined
      },
      twitter: {
        card: suiteSeo.twitterCard === 'summary' ? 'summary' : 'summary_large_image',
        title: ogTitle,
        description: ogDescription,
        images: ogImage ? [ogImage] : undefined
      },
      icons: {
        icon: favicon,
        shortcut: favicon,
        apple: favicon,
      },
    };
  } catch {
    return {
      title: 'Salon de Coiffure',
      icons: { icon: '/favicon-salon.svg', apple: '/favicon-salon.svg' },
    };
  }
}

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
  searchParams: Promise<{ p?: string; draft?: string; product?: string }>;
}) {
  let slug = '';
  let pageSlug: string | undefined = undefined;
  let productSlug: string | undefined = undefined;
  let isDraftPreview = false;

  try {
    const resolvedParams = await params;
    slug = decodeURIComponent(resolvedParams?.slug || '').trim();
    const resolvedSearch = searchParams ? await searchParams : {};
    pageSlug = resolvedSearch?.p;
    productSlug = resolvedSearch?.product;
    isDraftPreview = resolvedSearch?.draft === '1';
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

    if (!site && (slug.toLowerCase().includes('aqua') || slug.toLowerCase().includes('plombier'))) {
      try {
        syncBojejeaPlumberSite(db);
        site = db.prepare(`
          SELECT * FROM site_instances
          WHERE id = 'site-bojejea-aquapro'
             OR LOWER(subdomain_slug) = 'aqua-pro-plomberie'
             OR LOWER(subdomain_slug) = LOWER(?)
             OR id = ?
        `).get(slug, slug) as any;
      } catch (e) {
        console.warn('syncBojejeaPlumberSite fallback error:', e);
      }
    }

    if (!site && (slug.toLowerCase().includes('cycle') || slug.toLowerCase().includes('fahrrad') || slug.toLowerCase().includes('franke'))) {
      try {
        syncBojejeaFahrradSite(db);
        site = db.prepare(`
          SELECT * FROM site_instances
          WHERE id = 'site-bojejea-fahrrad'
             OR LOWER(subdomain_slug) = 'cycle-store'
             OR LOWER(subdomain_slug) = 'fahrrad-franke'
             OR LOWER(subdomain_slug) = LOWER(?)
             OR id = ?
        `).get(slug, slug) as any;
      } catch (e) {
        console.warn('syncBojejeaFahrradSite fallback error:', e);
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

  // Hydrate latest published & saved cloud state from Turso (critical for Vercel serverless persistence)
  if (db && site?.id) {
    try {
      await hydrateSiteFromCloud(db, site.id);
      const refreshedSite = db.prepare('SELECT * FROM site_instances WHERE id = ?').get(site.id) as any;
      if (refreshedSite) site = refreshedSite;
    } catch (err) {
      console.warn('Notice hydrating site from cloud:', err);
    }
  }

  const safeJsonParse = (str: any, fallback: any = {}) => {
    if (!str) return fallback;
    if (typeof str === 'object') return str;
    try {
      return JSON.parse(str);
    } catch {
      return fallback;
    }
  };

  // 2. Fetch published immutable release snapshot first (contains true published state)
  let publishedSnapshot: any = null;
  if (db && site?.id) {
    try {
      const rel = db.prepare(`
        SELECT snapshot_json, version, published_at
        FROM publication_releases
        WHERE site_id = ?
        ORDER BY version DESC, published_at DESC
        LIMIT 1
      `).get(site.id) as any;
      if (rel?.snapshot_json) {
        publishedSnapshot = safeJsonParse(rel.snapshot_json, null);
      }
    } catch (err) {
      console.warn('Notice reading publication_releases:', err);
    }
  }

  // 3. Resolve pages, sections, theme, and business catalog
  let pages: any[] = [];
  let formattedSections: any[] = [];
  let globalTheme = safeJsonParse(site.global_theme_json);
  let companyInfo = safeJsonParse(site.company_info_json);

  let products: any[] = [];
  let services: any[] = [];
  let teamMembers: any[] = [];
  let openingHours: any[] = [];
  let galleryItems: any[] = [];
  let reviews: any[] = [];
  let bookings: any[] = [];

  // Fetch live business elements from DB
  if (db && site?.id) {
    try { products = db.prepare('SELECT * FROM site_products WHERE site_id = ?').all(site.id) as any[]; } catch { }
    try { services = db.prepare('SELECT * FROM site_services WHERE site_id = ?').all(site.id) as any[]; } catch { }
    try { teamMembers = db.prepare('SELECT * FROM site_team_members WHERE site_id = ?').all(site.id) as any[]; } catch { }
    try { openingHours = db.prepare('SELECT * FROM site_opening_hours WHERE site_id = ? ORDER BY sort_order ASC').all(site.id) as any[]; } catch { }
    try { galleryItems = db.prepare('SELECT * FROM site_gallery_items WHERE site_id = ? ORDER BY sort_order ASC').all(site.id) as any[]; } catch { }
    try { reviews = db.prepare('SELECT * FROM site_reviews WHERE site_id = ?').all(site.id) as any[]; } catch { }
    try { bookings = db.prepare('SELECT id, team_member_id, team_member_name, booking_date, booking_time, duration_minutes, status FROM site_bookings WHERE site_id = ? AND status != "CANCELLED"').all(site.id) as any[]; } catch { }
  }

  // Always read live pages & sections first so editor saves and banner updates are visible immediately;
  // fall back to published release snapshot only when live DB sections do not exist yet.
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

  if (pages.length > 0) {
    const activePage = pageSlug
      ? pages.find((p: any) => p.slug === pageSlug) || pages[0]
      : (pages.find((p: any) => p.is_home) || pages[0]);

    if (db && activePage?.id && site?.id) {
      try {
        const rawSections = db.prepare(`
          SELECT * FROM site_sections
          WHERE page_id = ? AND site_id = ? AND is_hidden = 0
          ORDER BY sort_order ASC
        `).all(activePage.id, site.id) as any[];

        formattedSections = rawSections.map((s: any) => ({
          ...s,
          settings: safeJsonParse(s.settings_json),
          styles: safeJsonParse(s.styles_json)
        }));
      } catch (err) {
        console.error('Error fetching sections:', err);
      }
    }
  }

  if (formattedSections.length === 0 && !isDraftPreview && publishedSnapshot && Array.isArray(publishedSnapshot.pages) && publishedSnapshot.pages.length > 0) {
    pages = publishedSnapshot.pages;

    const activePage = pageSlug
      ? pages.find((p: any) => p.slug === pageSlug) || pages[0]
      : (pages.find((p: any) => p.is_home) || pages[0]);

    if (activePage?.sections && Array.isArray(activePage.sections)) {
      formattedSections = activePage.sections
        .filter((s: any) => !s.is_hidden)
        .map((s: any) => ({
          ...s,
          settings: s.settings && typeof s.settings === 'object' ? s.settings : safeJsonParse(s.settings_json),
          styles: s.styles && typeof s.styles === 'object' ? s.styles : safeJsonParse(s.styles_json)
        }));
    }
  }

  // Merge published snapshot theme/company & collections only as base behind live DB edits
  if (publishedSnapshot) {
    if (publishedSnapshot.siteInfo?.globalTheme) {
      globalTheme = { ...publishedSnapshot.siteInfo.globalTheme, ...globalTheme };
    }
    if (publishedSnapshot.siteInfo?.companyInfo) {
      companyInfo = { ...publishedSnapshot.siteInfo.companyInfo, ...companyInfo };
    }
    if (products.length === 0 && Array.isArray(publishedSnapshot.products) && publishedSnapshot.products.length > 0) {
      products = publishedSnapshot.products;
    }
    if (services.length === 0 && Array.isArray(publishedSnapshot.services) && publishedSnapshot.services.length > 0) {
      services = publishedSnapshot.services;
    }
    if (teamMembers.length === 0 && Array.isArray(publishedSnapshot.teamMembers) && publishedSnapshot.teamMembers.length > 0) {
      teamMembers = publishedSnapshot.teamMembers;
    }
    if (galleryItems.length === 0 && Array.isArray(publishedSnapshot.galleryItems) && publishedSnapshot.galleryItems.length > 0) {
      galleryItems = publishedSnapshot.galleryItems;
    }
    if (openingHours.length === 0 && Array.isArray(publishedSnapshot.openingHours) && publishedSnapshot.openingHours.length > 0) {
      openingHours = publishedSnapshot.openingHours;
    }
    if (reviews.length === 0 && Array.isArray(publishedSnapshot.reviews) && publishedSnapshot.reviews.length > 0) {
      reviews = publishedSnapshot.reviews;
    }
  }

  // Resilient fallback if neither snapshot nor DB sections exist yet
  if (formattedSections.length === 0) {
    try {
      const isPlumberSite = site?.template_id === 'tpl-aqua-pro-plombier';
      const isFahrradSite = site?.template_id === 'tpl-fahrrad-franke';
      const blueprintPages = isFahrradSite
        ? buildFahrradEcommercePages({
          brandName: companyInfo?.brandName || site.name?.split('—')[0]?.trim() || 'CYCLE STORE',
          subtitle: companyInfo?.subtitle || 'E-BIKES & CYCLES PREMIUM',
          phone: companyInfo?.phone || '+33 1 84 60 22 90',
          email: companyInfo?.email || 'contact@cyclestore.fr',
          address: companyInfo?.address || '48 Avenue de la République, 75011 Paris'
        })
        : isPlumberSite
          ? buildPlumberArtisanPages({
            templateId: 'tpl-aqua-pro-plombier',
            brandName: companyInfo?.brandName || site.name?.split('—')[0]?.trim() || 'AQUA PRO',
            subtitle: companyInfo?.subtitle || 'PLOMBERIE & CHAUFFAGE',
            phone: companyInfo?.phone || '06 12 34 56 78',
            email: companyInfo?.email || 'contact@aquapro.fr',
            address: companyInfo?.address || '12 Rue des Artisans, 75000 Paris',
            primaryColor: globalTheme?.primaryColor || '#008bd2'
          })
          : buildHairSalonPages({
            templateId: site?.template_id || 'tpl-luxe-barber',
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

  if (pages.length === 0) {
    pages = [{ id: 'home', title: 'Accueil', slug: '', is_home: 1 }];
  }

  const isEcommerceSite = site.template_id === 'tpl-fahrrad-franke' || site.type === 'ECOMMERCE';
  let ecommerceSuite: any = null;
  if (isEcommerceSite && db) {
    try {
      ecommerceSuite = readEcommerceSuite(db, site.id, companyInfo);
    } catch {}
  }

  // Convert all objects to 100% plain objects (strips [Object: null prototype] from SQLite to ensure React 19 RSC compatibility)
  const plainSections = toPlain(formattedSections);
  const plainTheme = toPlain(globalTheme);
  const plainStoreConfig = toPlain(
    ecommerceSuite
      ? {
          freeShippingThreshold: ecommerceSuite.storeSettings?.freeShippingThreshold ?? 150,
          minOrderAmount: ecommerceSuite.storeSettings?.minOrderAmount ?? 0,
          shippingMethods: ecommerceSuite.shippingMethods || [],
          chatEnabled: ecommerceSuite.storeSettings?.chatEnabled !== false,
          chatWelcomeMessage: ecommerceSuite.storeSettings?.chatWelcomeMessage,
          chatAgentName: ecommerceSuite.storeSettings?.chatAgentName,
          brandName: companyInfo?.brandName || 'CYCLE STORE',
          language: ecommerceSuite.storeSettings?.language || 'fr',
          currencyPosition: ecommerceSuite.storeSettings?.currencyPosition || 'after'
        }
      : undefined
  );
  const plainSiteData = toPlain({
    siteId: site.id,
    templateId: site.template_id,
    subdomain: site.subdomain_slug,
    activeProductSlug: productSlug || '',
    companyInfo,
    pages: pages.map((p: any) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      is_home: p.is_home
    })),
    products,
    services,
    teamMembers,
    openingHours,
    galleryItems,
    reviews,
    bookings,
    blogPosts: (ecommerceSuite?.blogPosts || []).filter((b: any) => b.status === 'PUBLISHED'),
    brands: ecommerceSuite?.brands || [],
    tags: ecommerceSuite?.tags || []
  });

  return (
    <div className="min-h-screen flex flex-col bg-white">

      {/* Top HELPot temporary site banner */}
      <div className="bg-slate-900 text-slate-300 text-[11px] py-1 px-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isDraftPreview ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
          {isDraftPreview ? (
            <span>
              <strong className="text-amber-300">Aperçu brouillon</strong> — Vous visualisez vos dernières modifications enregistrées avant publication.
            </span>
          ) : (
            <span>Site propulsé par <strong>HELPot</strong> — Hébergé à l'adresse <code>{site.subdomain_slug}.helpot.fr</code></span>
          )}
        </div>
        {isDraftPreview ? (
          <Link href={`/editor/${site.id}`} className="text-amber-300 hover:text-white font-semibold underline">
            Retour à l’éditeur
          </Link>
        ) : (
          <Link href="/" className="text-blue-400 hover:text-white font-semibold underline">
            Créer un site similaire
          </Link>
        )}
      </div>

      {/* Published Site Content */}
      <main className="flex-1">
        {isEcommerceSite ? (
          <StorefrontCartShell
            siteId={site.id}
            currency={ecommerceSuite?.storeSettings?.currency || plainTheme?.currency || 'EUR'}
            storeConfig={plainStoreConfig}
            isEditor={false}
          >
            {plainSections.map((section: any) => (
              <SectionRenderer
                key={section.id}
                section={section}
                siteTheme={plainTheme}
                siteData={plainSiteData}
                isEditor={false}
              />
            ))}
          </StorefrontCartShell>
        ) : (
          plainSections.map((section: any) => (
            <SectionRenderer
              key={section.id}
              section={section}
              siteTheme={plainTheme}
              siteData={plainSiteData}
              isEditor={false}
            />
          ))
        )}
      </main>

    </div>
  );
}
