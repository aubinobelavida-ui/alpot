import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import {
  hydrateSiteFromCloud,
  pushCollectionsToCloud,
  pushEcommerceCollectionsToCloud,
  pushPageToCloud,
  deletePageFromCloud,
  pushSiteMetaToCloud,
  withSiteWriteLock
} from '@/lib/cloud-sync';
import {
  readEcommerceSuite,
  writeEcommerceCollections,
  type EcommerceSuiteData
} from '@/lib/ecommerce-suite';

export const dynamic = 'force-dynamic';

function revalidateSitePaths(db: any, siteId: string) {
  try {
    const site = db
      .prepare('SELECT subdomain_slug, custom_domain FROM site_instances WHERE id = ?')
      .get(siteId) as { subdomain_slug?: string; custom_domain?: string } | undefined;
    if (site?.subdomain_slug) revalidatePath(`/sites/${site.subdomain_slug}`);
    if (site?.custom_domain) revalidatePath(`/sites/${site.custom_domain}`);
    revalidatePath(`/sites/${siteId}`);
  } catch {
    // ignore revalidate errors
  }
}

function getSiteCompanyInfo(db: any, siteId: string) {
  const row = db
    .prepare('SELECT company_info_json, global_theme_json, seo_meta_json FROM site_instances WHERE id = ?')
    .get(siteId) as any;
  let companyInfo = {};
  try {
    if (row?.company_info_json) companyInfo = JSON.parse(row.company_info_json);
  } catch {}
  return { row, companyInfo };
}

export async function GET(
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

    const db = getDb();
    await hydrateSiteFromCloud(db, siteId);
    const { companyInfo } = getSiteCompanyInfo(db, siteId);
    const suite = readEcommerceSuite(db, siteId, companyInfo);
    const reviews = db.prepare('SELECT * FROM site_reviews WHERE site_id = ?').all(siteId);
    const pages = db
      .prepare('SELECT * FROM site_pages WHERE site_id = ? ORDER BY sort_order ASC')
      .all(siteId)
      .map((p: any) => {
        const secs = db
          .prepare('SELECT * FROM site_sections WHERE page_id = ? AND site_id = ? ORDER BY sort_order ASC')
          .all(p.id, siteId);
        return { ...p, sections: secs };
      });

    return NextResponse.json({ ...suite, reviews, pages });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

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

    const body = (await request.json()) as Partial<EcommerceSuiteData> & {
      companyInfo?: any;
    };
    const db = getDb();

    let updatedSuite: EcommerceSuiteData | null = null;

    await withSiteWriteLock(siteId, async () => {
      await hydrateSiteFromCloud(db, siteId);
      const updatedKeys = writeEcommerceCollections(db, siteId, body);

      if (body.storeSettings || body.companyInfo) {
        const { row, companyInfo } = getSiteCompanyInfo(db, siteId);
        let globalTheme: any = {};
        let seoMeta: any = {};
        try {
          if (row?.global_theme_json) globalTheme = JSON.parse(row.global_theme_json);
          if (row?.seo_meta_json) seoMeta = JSON.parse(row.seo_meta_json);
        } catch {}

        if (body.storeSettings) {
          globalTheme = {
            ...globalTheme,
            currency: body.storeSettings.currency || globalTheme.currency || 'EUR',
            languages: body.storeSettings.enabledLanguages || [body.storeSettings.language || 'fr']
          };
          seoMeta = {
            ...seoMeta,
            title: body.storeSettings.seo?.metaTitle ?? seoMeta.title,
            description: body.storeSettings.seo?.metaDescription ?? seoMeta.description,
            keywords: body.storeSettings.seo?.keywords ?? seoMeta.keywords,
            canonicalUrl: body.storeSettings.seo?.canonicalUrl ?? seoMeta.canonicalUrl,
            ogTitle: body.storeSettings.seo?.ogTitle ?? seoMeta.ogTitle,
            ogDescription: body.storeSettings.seo?.ogDescription ?? seoMeta.ogDescription,
            ogImage: body.storeSettings.seo?.ogImage ?? seoMeta.ogImage,
            ogType: body.storeSettings.seo?.ogType ?? seoMeta.ogType,
            twitterCard: body.storeSettings.seo?.twitterCard ?? seoMeta.twitterCard,
            robotsIndex: body.storeSettings.seo?.robotsIndex ?? seoMeta.robotsIndex,
            robotsTxt: body.storeSettings.seo?.robotsTxt ?? seoMeta.robotsTxt
          };
        }

        const nextCompanyInfo = body.companyInfo ? { ...companyInfo, ...body.companyInfo } : companyInfo;

        db.prepare(`
          UPDATE site_instances
          SET global_theme_json = ?, seo_meta_json = ?, company_info_json = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(JSON.stringify(globalTheme), JSON.stringify(seoMeta), JSON.stringify(nextCompanyInfo), siteId);

        await pushSiteMetaToCloud(db, siteId);
      }

      if (updatedKeys.length > 0) {
        await pushEcommerceCollectionsToCloud(db, siteId, updatedKeys as string[]);
      }

      const { companyInfo } = getSiteCompanyInfo(db, siteId);
      updatedSuite = readEcommerceSuite(db, siteId, companyInfo);
    });

    revalidateSitePaths(db, siteId);
    return NextResponse.json({ success: true, suite: updatedSuite });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const body = await request.json();
    const action = String(body.action || '');
    const db = getDb();

    // =========================================================================
    // PUBLIC STOREFRONT ACTIONS (no dashboard auth, scoped strictly to siteId)
    // =========================================================================
    if (action === 'public_config') {
      await hydrateSiteFromCloud(db, siteId);
      const { companyInfo } = getSiteCompanyInfo(db, siteId);
      const suite = readEcommerceSuite(db, siteId, companyInfo);
      return NextResponse.json({
        storeSettings: suite.storeSettings,
        shippingMethods: suite.shippingMethods.filter((m) => m.isActive),
        brands: suite.brands,
        tags: suite.tags,
        blogPosts: suite.blogPosts.filter((b) => b.status === 'PUBLISHED')
      });
    }

    if (action === 'validate_coupon') {
      await hydrateSiteFromCloud(db, siteId);
      const code = String(body.code || '').trim().toUpperCase();
      const subtotal = Number(body.subtotal || 0);
      const { companyInfo } = getSiteCompanyInfo(db, siteId);
      const suite = readEcommerceSuite(db, siteId, companyInfo);
      const coupon = suite.coupons.find((c) => c.code.toUpperCase() === code);

      if (!coupon || !coupon.isActive) {
        return NextResponse.json({ valid: false, error: 'Code promo invalide ou inactif.' });
      }
      if (coupon.expiresAt && new Date(coupon.expiresAt + 'T23:59:59') < new Date()) {
        return NextResponse.json({ valid: false, error: 'Ce code promo est expiré.' });
      }
      if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
        return NextResponse.json({ valid: false, error: 'Nombre maximum d’utilisations atteint.' });
      }
      if (subtotal < Number(coupon.minOrderAmount || 0)) {
        return NextResponse.json({
          valid: false,
          error: `Montant minimum requis : ${Number(coupon.minOrderAmount).toFixed(2)} €`
        });
      }

      const rawDiscount =
        coupon.type === 'PERCENT'
          ? (subtotal * Number(coupon.value || 0)) / 100
          : Number(coupon.value || 0);
      const discountAmount = Math.min(subtotal, Math.round(rawDiscount * 100) / 100);

      return NextResponse.json({
        valid: true,
        discountAmount,
        coupon: { code: coupon.code, type: coupon.type, value: coupon.value, description: coupon.description }
      });
    }

    if (action === 'track_abandoned_cart') {
      const sessionId = String(body.sessionId || '').trim();
      const items = Array.isArray(body.items) ? body.items : [];
      if (!sessionId || items.length === 0) {
        return NextResponse.json({ success: true });
      }

      await withSiteWriteLock(siteId, async () => {
        await hydrateSiteFromCloud(db, siteId);
        const { companyInfo } = getSiteCompanyInfo(db, siteId);
        const suite = readEcommerceSuite(db, siteId, companyInfo);
        const subtotal = items.reduce(
          (sum: number, it: any) => sum + Number(it.price || 0) * Math.max(1, Number(it.quantity || 1)),
          0
        );
        const existingIdx = suite.abandonedCarts.findIndex((c) => c.sessionId === sessionId);
        const nextEntry = {
          id: existingIdx >= 0 ? suite.abandonedCarts[existingIdx].id : `abc-${Date.now()}`,
          sessionId,
          customerName: body.customerName || (existingIdx >= 0 ? suite.abandonedCarts[existingIdx].customerName : ''),
          customerEmail: body.customerEmail || (existingIdx >= 0 ? suite.abandonedCarts[existingIdx].customerEmail : ''),
          customerPhone: body.customerPhone || (existingIdx >= 0 ? suite.abandonedCarts[existingIdx].customerPhone : ''),
          items,
          subtotal: Math.round(subtotal * 100) / 100,
          status: (body.status === 'RECOVERED' ? 'RECOVERED' : existingIdx >= 0 ? suite.abandonedCarts[existingIdx].status : 'ABANDONED') as any,
          lastActivityAt: new Date().toISOString()
        };

        const nextCarts =
          existingIdx >= 0
            ? suite.abandonedCarts.map((c, idx) => (idx === existingIdx ? nextEntry : c))
            : [nextEntry, ...suite.abandonedCarts];

        writeEcommerceCollections(db, siteId, { abandonedCarts: nextCarts.slice(0, 100) });
        await pushEcommerceCollectionsToCloud(db, siteId, ['abandonedCarts']);
      });

      return NextResponse.json({ success: true });
    }

    if (action === 'chat_send_visitor') {
      const text = String(body.text || '').trim();
      if (!text) {
        return NextResponse.json({ error: 'Message vide.' }, { status: 400 });
      }
      let resultThread: any = null;

      await withSiteWriteLock(siteId, async () => {
        await hydrateSiteFromCloud(db, siteId);
        const { companyInfo } = getSiteCompanyInfo(db, siteId);
        const suite = readEcommerceSuite(db, siteId, companyInfo);
        const nowIso = new Date().toISOString();
        const visitorName = String(body.visitorName || 'Visiteur').trim();
        const visitorEmail = String(body.visitorEmail || '').trim();
        const threadId = body.threadId ? String(body.threadId) : `chat-${Date.now()}`;

        const msg = {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: 'VISITOR' as const,
          authorName: visitorName,
          text,
          createdAt: nowIso
        };

        const idx = suite.chatThreads.findIndex((t) => t.id === threadId);
        let nextThreads;
        if (idx >= 0) {
          const updated = {
            ...suite.chatThreads[idx],
            visitorName: visitorName || suite.chatThreads[idx].visitorName,
            visitorEmail: visitorEmail || suite.chatThreads[idx].visitorEmail,
            status: 'OPEN' as const,
            unreadOwner: Number(suite.chatThreads[idx].unreadOwner || 0) + 1,
            updatedAt: nowIso,
            messages: [...suite.chatThreads[idx].messages, msg]
          };
          resultThread = updated;
          nextThreads = suite.chatThreads.map((t, i) => (i === idx ? updated : t));
        } else {
          resultThread = {
            id: threadId,
            visitorName,
            visitorEmail,
            status: 'OPEN' as const,
            unreadOwner: 1,
            updatedAt: nowIso,
            messages: [msg]
          };
          nextThreads = [resultThread, ...suite.chatThreads];
        }

        writeEcommerceCollections(db, siteId, { chatThreads: nextThreads });
        await pushEcommerceCollectionsToCloud(db, siteId, ['chatThreads']);
      });

      return NextResponse.json({ success: true, thread: resultThread });
    }

    if (action === 'chat_poll_visitor') {
      const threadId = String(body.threadId || '');
      await hydrateSiteFromCloud(db, siteId);
      const { companyInfo } = getSiteCompanyInfo(db, siteId);
      const suite = readEcommerceSuite(db, siteId, companyInfo);
      const thread = suite.chatThreads.find((t) => t.id === threadId) || null;
      return NextResponse.json({ thread });
    }

    // =========================================================================
    // AUTHENTICATED OWNER ACTIONS
    // =========================================================================
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(siteId, user);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    if (action === 'upsert_legal_page') {
      const slug = String(body.slug || '')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      const title = String(body.title || '').trim();
      if (!slug || !title) {
        return NextResponse.json({ error: 'Titre et slug requis.' }, { status: 400 });
      }

      let savedPageId = '';
      await withSiteWriteLock(siteId, async () => {
        await hydrateSiteFromCloud(db, siteId);
        const existingPage = db
          .prepare('SELECT * FROM site_pages WHERE site_id = ? AND slug = ? LIMIT 1')
          .get(siteId, slug) as any;

        const pageId = existingPage?.id || `page-${siteId}-${slug}-${Date.now()}`;
        savedPageId = pageId;

        if (existingPage) {
          db.prepare(`
            UPDATE site_pages
            SET title = ?, seo_title = ?, seo_description = ?, is_published = 1
            WHERE id = ? AND site_id = ?
          `).run(title, body.seoTitle || title, body.seoDescription || '', pageId, siteId);
        } else {
          const maxOrd = (
            db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM site_pages WHERE site_id = ?').get(siteId) as any
          )?.m || 5;
          db.prepare(`
            INSERT INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published, seo_title, seo_description)
            VALUES (?, ?, ?, ?, 0, ?, 1, ?, ?)
          `).run(pageId, siteId, slug, title, Number(maxOrd) + 1, body.seoTitle || title, body.seoDescription || '');
        }

        // Reuse existing header/footer settings from Home page for visual consistency
        const homeHeader = db
          .prepare("SELECT settings_json, styles_json FROM site_sections WHERE site_id = ? AND type = 'header' LIMIT 1")
          .get(siteId) as any;
        const homeFooter = db
          .prepare("SELECT settings_json, styles_json FROM site_sections WHERE site_id = ? AND type = 'salon_footer' LIMIT 1")
          .get(siteId) as any;

        const existingLegalSec = db
          .prepare("SELECT id FROM site_sections WHERE page_id = ? AND site_id = ? AND type = 'legal_content' LIMIT 1")
          .get(pageId, siteId) as any;

        const legalSettings = JSON.stringify({
          layoutVariant: 'fahrrad',
          eyebrow: body.eyebrow || 'INFORMATIONS BOUTIQUE',
          title,
          updatedLabel: body.updatedLabel || 'Mis à jour en 2026',
          content: body.content || ''
        });
        const legalStyles = JSON.stringify({
          bgColor: '#ffffff',
          buttonColor: '#F28611',
          paddingTop: '48px',
          paddingBottom: '64px'
        });

        if (existingLegalSec) {
          db.prepare(`
            UPDATE site_sections SET name = ?, settings_json = ?, styles_json = ? WHERE id = ?
          `).run(title, legalSettings, legalStyles, existingLegalSec.id);
        } else {
          db.prepare('DELETE FROM site_sections WHERE page_id = ? AND site_id = ?').run(pageId, siteId);
          db.prepare(`
            INSERT INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
            VALUES (?, ?, ?, 'header', 'En-tête Boutique', 0, 0, ?, ?)
          `).run(
            `sec-${pageId}-0`,
            pageId,
            siteId,
            homeHeader?.settings_json || JSON.stringify({ layoutVariant: 'fahrrad' }),
            homeHeader?.styles_json || JSON.stringify({ bgColor: '#0B131E', buttonColor: '#F28611' })
          );
          db.prepare(`
            INSERT INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
            VALUES (?, ?, ?, 'legal_content', ?, 1, 0, ?, ?)
          `).run(`sec-${pageId}-1`, pageId, siteId, title, legalSettings, legalStyles);
          db.prepare(`
            INSERT INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
            VALUES (?, ?, ?, 'salon_footer', 'Pied de Page Boutique', 2, 0, ?, ?)
          `).run(
            `sec-${pageId}-2`,
            pageId,
            siteId,
            homeFooter?.settings_json || JSON.stringify({ layoutVariant: 'fahrrad' }),
            homeFooter?.styles_json || JSON.stringify({ bgColor: '#0B131E', buttonColor: '#F28611' })
          );
        }

        await pushPageToCloud(db, siteId, pageId);
      });

      revalidateSitePaths(db, siteId);
      return NextResponse.json({ success: true, pageId: savedPageId });
    }

    if (action === 'delete_page_to_trash') {
      const pageId = String(body.pageId || '');
      await withSiteWriteLock(siteId, async () => {
        await hydrateSiteFromCloud(db, siteId);
        const page = db
          .prepare('SELECT * FROM site_pages WHERE id = ? AND site_id = ?')
          .get(pageId, siteId) as any;
        if (!page || page.is_home) return;
        const secs = db
          .prepare('SELECT * FROM site_sections WHERE page_id = ? AND site_id = ? ORDER BY sort_order ASC')
          .all(pageId, siteId);

        const { companyInfo } = getSiteCompanyInfo(db, siteId);
        const suite = readEcommerceSuite(db, siteId, companyInfo);
        const trashItem = {
          id: `tr-${Date.now()}`,
          entityType: 'page' as const,
          label: `Page : ${page.title} (/${page.slug})`,
          deletedAt: new Date().toISOString(),
          payload: { page, sections: secs }
        };
        writeEcommerceCollections(db, siteId, { trash: [trashItem, ...suite.trash] });
        db.prepare('DELETE FROM site_sections WHERE page_id = ? AND site_id = ?').run(pageId, siteId);
        db.prepare('DELETE FROM site_pages WHERE id = ? AND site_id = ?').run(pageId, siteId);
        await deletePageFromCloud(siteId, pageId);
        await pushEcommerceCollectionsToCloud(db, siteId, ['trash']);
      });

      revalidateSitePaths(db, siteId);
      return NextResponse.json({ success: true });
    }

    if (
      action === 'upsert_review' ||
      action === 'toggle_review_publish' ||
      action === 'reply_review' ||
      action === 'delete_review_to_trash'
    ) {
      await withSiteWriteLock(siteId, async () => {
        await hydrateSiteFromCloud(db, siteId);
        if (action === 'upsert_review') {
          const revId = body.review?.id || `rev-${siteId}-${Date.now()}`;
          db.prepare(`
            INSERT OR REPLACE INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published, owner_reply)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            revId,
            siteId,
            body.review?.author_name || 'Client',
            Number(body.review?.rating ?? 5),
            body.review?.comment || '',
            body.review?.date || new Date().toLocaleDateString('fr-FR'),
            body.review?.service_name || '',
            body.review?.is_published ?? 1,
            body.review?.owner_reply || null
          );
        } else if (action === 'toggle_review_publish') {
          db.prepare('UPDATE site_reviews SET is_published = ? WHERE id = ? AND site_id = ?').run(
            body.isPublished ? 1 : 0,
            body.reviewId,
            siteId
          );
        } else if (action === 'reply_review') {
          db.prepare('UPDATE site_reviews SET owner_reply = ? WHERE id = ? AND site_id = ?').run(
            body.ownerReply || '',
            body.reviewId,
            siteId
          );
        } else if (action === 'delete_review_to_trash') {
          const rev = db
            .prepare('SELECT * FROM site_reviews WHERE id = ? AND site_id = ?')
            .get(body.reviewId, siteId) as any;
          if (rev) {
            const { companyInfo } = getSiteCompanyInfo(db, siteId);
            const suite = readEcommerceSuite(db, siteId, companyInfo);
            writeEcommerceCollections(db, siteId, {
              trash: [
                {
                  id: `tr-${Date.now()}`,
                  entityType: 'review',
                  label: `Avis de ${rev.author_name} (${rev.rating}/5)`,
                  deletedAt: new Date().toISOString(),
                  payload: rev
                },
                ...suite.trash
              ]
            });
            db.prepare('DELETE FROM site_reviews WHERE id = ? AND site_id = ?').run(body.reviewId, siteId);
            await pushEcommerceCollectionsToCloud(db, siteId, ['trash']);
          }
        }
        await pushCollectionsToCloud(db, siteId, ['reviews']);
      });

      revalidateSitePaths(db, siteId);
      return NextResponse.json({ success: true });
    }

    if (action === 'delete_order_to_trash') {
      await withSiteWriteLock(siteId, async () => {
        await hydrateSiteFromCloud(db, siteId);
        const ord = db
          .prepare('SELECT * FROM site_store_orders WHERE id = ? AND site_id = ?')
          .get(body.orderId, siteId) as any;
        if (ord) {
          const { companyInfo } = getSiteCompanyInfo(db, siteId);
          const suite = readEcommerceSuite(db, siteId, companyInfo);
          writeEcommerceCollections(db, siteId, {
            trash: [
              {
                id: `tr-${Date.now()}`,
                entityType: 'order',
                label: `Commande ${ord.order_number} — ${ord.customer_name}`,
                deletedAt: new Date().toISOString(),
                payload: ord
              },
              ...suite.trash
            ]
          });
          db.prepare('DELETE FROM site_store_orders WHERE id = ? AND site_id = ?').run(body.orderId, siteId);
          await pushCollectionsToCloud(db, siteId, ['storeOrders']);
          await pushEcommerceCollectionsToCloud(db, siteId, ['trash']);
        }
      });
      return NextResponse.json({ success: true });
    }

    if (action === 'restore_trash_item') {
      const trashId = String(body.trashId || '');
      await withSiteWriteLock(siteId, async () => {
        await hydrateSiteFromCloud(db, siteId);
        const { companyInfo } = getSiteCompanyInfo(db, siteId);
        const suite = readEcommerceSuite(db, siteId, companyInfo);
        const target = suite.trash.find((t) => t.id === trashId);
        if (!target) return;

        const p = target.payload;
        if (target.entityType === 'product') {
          const imgsJson =
            typeof p.images_json === 'string'
              ? p.images_json
              : JSON.stringify(Array.isArray(p.images) ? p.images : p.image ? [p.image] : []);
          const tagsJson =
            typeof p.tags_json === 'string'
              ? p.tags_json
              : JSON.stringify(Array.isArray(p.tags) ? p.tags : []);
          db.prepare(`
            INSERT OR REPLACE INTO site_products (id, site_id, title, slug, description, price, compare_price, sku, stock, images_json, category_name, is_featured, brand_name, tags_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            p.id || `prod-${siteId}-${Date.now()}`,
            siteId,
            p.title || 'Produit restauré',
            p.slug || `prod-${Date.now()}`,
            p.description || '',
            Number(p.price ?? 0),
            p.compare_price != null ? Number(p.compare_price) : null,
            p.sku || '',
            Number(p.stock ?? 5),
            imgsJson,
            p.category_name || 'E-Bikes',
            p.is_featured ? 1 : 0,
            p.brand_name || '',
            tagsJson
          );
          await pushCollectionsToCloud(db, siteId, ['products']);
        } else if (target.entityType === 'order') {
          db.prepare(`
            INSERT OR REPLACE INTO site_store_orders (
              id, site_id, order_number, customer_name, customer_email, customer_phone, shipping_address,
              items_json, subtotal, shipping_cost, total_amount, currency, payment_method, status, notes, created_at, coupon_code, discount_amount
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            p.id, siteId, p.order_number, p.customer_name, p.customer_email, p.customer_phone || '',
            p.shipping_address, p.items_json, Number(p.subtotal || 0), Number(p.shipping_cost || 0),
            Number(p.total_amount || 0), p.currency || 'EUR', p.payment_method || 'card', p.status || 'PAID',
            p.notes || null, p.created_at || new Date().toISOString(), p.coupon_code || null, Number(p.discount_amount || 0)
          );
          await pushCollectionsToCloud(db, siteId, ['storeOrders']);
        } else if (target.entityType === 'review') {
          db.prepare(`
            INSERT OR REPLACE INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published, owner_reply)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(p.id, siteId, p.author_name, p.rating, p.comment, p.date, p.service_name, p.is_published ?? 1, p.owner_reply || null);
          await pushCollectionsToCloud(db, siteId, ['reviews']);
        } else if (target.entityType === 'page' && p.page) {
          db.prepare(`
            INSERT OR REPLACE INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published, seo_title, seo_description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            p.page.id, siteId, p.page.slug, p.page.title, p.page.is_home || 0,
            p.page.sort_order || 9, p.page.is_published ?? 1, p.page.seo_title || null, p.page.seo_description || null
          );
          for (const sec of p.sections || []) {
            db.prepare(`
              INSERT OR REPLACE INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(sec.id, p.page.id, siteId, sec.type, sec.name, sec.sort_order, sec.is_hidden || 0, sec.settings_json, sec.styles_json);
          }
          await pushPageToCloud(db, siteId, p.page.id);
        } else {
          const collectionMap: Record<string, keyof EcommerceSuiteData> = {
            category: 'categories',
            brand: 'brands',
            tag: 'tags',
            invoice: 'invoices',
            coupon: 'coupons',
            blog: 'blogPosts'
          };
          const colKey = collectionMap[target.entityType];
          if (colKey && Array.isArray(suite[colKey])) {
            const arr = suite[colKey] as any[];
            const nextArr = [p, ...arr.filter((item) => item.id !== p.id)];
            writeEcommerceCollections(db, siteId, { [colKey]: nextArr } as any);
            await pushEcommerceCollectionsToCloud(db, siteId, [colKey]);
          }
        }

        const nextTrash = suite.trash.filter((t) => t.id !== trashId);
        writeEcommerceCollections(db, siteId, { trash: nextTrash });
        await pushEcommerceCollectionsToCloud(db, siteId, ['trash']);
      });

      revalidateSitePaths(db, siteId);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: `Action non reconnue : ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
