import type { DatabaseSync } from 'node:sqlite';
import { getTursoClient } from './turso';

let cloudSchemaReady = false;
let lastCloudError: string | null = null;

// Per-site async write mutex so concurrent API saves never collide on SQLite BEGIN TRANSACTION
const siteWriteQueues = new Map<string, Promise<unknown>>();

export async function withSiteWriteLock<T>(siteId: string, fn: () => Promise<T>): Promise<T> {
  const key = siteId || '__global__';
  const previous = siteWriteQueues.get(key) || Promise.resolve();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  siteWriteQueues.set(key, gate);
  await previous.catch(() => {});
  try {
    return await fn();
  } finally {
    release();
    if (siteWriteQueues.get(key) === gate) {
      siteWriteQueues.delete(key);
    }
  }
}

/**
 * Inspects TURSO_AUTH_TOKEN JWT claims to catch the common mistake of using a Turso Platform/Org API Token
 * instead of a Database Auth Token (`turso db tokens create <db>`).
 */
export function inspectTursoToken(): string | null {
  const token = process.env.TURSO_AUTH_TOKEN?.trim();
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const payloadStr = Buffer.from(parts[1], 'base64url').toString('utf8');
    const payload = JSON.parse(payloadStr) as Record<string, any>;
    const isPlatformToken =
      Boolean(payload.org_id || payload.jti) &&
      !payload.a &&
      !payload.id &&
      !payload.p;
    if (isPlatformToken) {
      return 'TURSO_AUTH_TOKEN est un jeton API Plateforme (org_id) et non un jeton de base de données. Créez un Database Token (turso db tokens create <db> ou Turso Dashboard → votre base → Create Token) et mettez-le dans Vercel.';
    }
  } catch {
    // Non-JWT or unreadable token — let libSQL validate it
  }
  return null;
}

function formatCloudError(err: any): string {
  const tokenHint = inspectTursoToken();
  const msg = String(err?.message || err || 'Erreur inconnue');
  if (msg.includes('401') || msg.toLowerCase().includes('unauthorized')) {
    return (
      tokenHint ||
      'Authentification Turso refusée (HTTP 401) : vérifiez que TURSO_AUTH_TOKEN est un jeton de base de données (Database Token) valide et non expiré.'
    );
  }
  return tokenHint ? `${msg} (${tokenHint})` : msg;
}

export function getCloudSyncStatus() {
  const configured = Boolean(process.env.TURSO_DATABASE_URL?.trim());
  const isVercel = Boolean(process.env.VERCEL);
  const tokenWarning = inspectTursoToken();
  const effectiveError =
    tokenWarning ||
    lastCloudError ||
    (!configured && isVercel
      ? 'Base de données Turso non configurée sur Vercel (variables TURSO_DATABASE_URL et TURSO_AUTH_TOKEN manquantes).'
      : null);

  return {
    isVercel,
    configured,
    connected: configured && cloudSchemaReady && !effectiveError,
    error: effectiveError,
    tokenWarning,
  };
}

export async function checkCloudHealth() {
  const configured = Boolean(process.env.TURSO_DATABASE_URL?.trim());
  const isVercel = Boolean(process.env.VERCEL);
  const tokenWarning = inspectTursoToken();
  if (!configured) {
    return {
      isVercel,
      configured: false,
      connected: false,
      tokenWarning: null,
      error: isVercel
        ? 'Variables TURSO_DATABASE_URL / TURSO_AUTH_TOKEN absentes sur Vercel'
        : null,
    };
  }
  if (tokenWarning) {
    lastCloudError = tokenWarning;
    return {
      isVercel,
      configured: true,
      connected: false,
      tokenWarning,
      error: tokenWarning,
    };
  }
  const client = await ensureCloudSchema();
  if (!client) {
    return {
      isVercel,
      configured: true,
      connected: false,
      tokenWarning: null,
      error: lastCloudError || 'Connexion Turso échouée',
    };
  }
  try {
    await client.execute('SELECT 1');
    lastCloudError = null;
    return { isVercel, configured: true, connected: true, tokenWarning: null, error: null };
  } catch (err) {
    lastCloudError = formatCloudError(err);
    return { isVercel, configured: true, connected: false, tokenWarning: null, error: lastCloudError };
  }
}

async function ensureCloudSchema() {
  const client = getTursoClient();
  if (!client) return null;

  if (!cloudSchemaReady) {
    try {
      await client.batch([
        `CREATE TABLE IF NOT EXISTS cloud_site_meta (
          site_id TEXT PRIMARY KEY,
          user_id TEXT,
          template_id TEXT,
          type TEXT,
          subdomain_slug TEXT,
          custom_domain TEXT,
          name TEXT,
          status TEXT,
          global_theme_json TEXT,
          seo_meta_json TEXT,
          company_info_json TEXT,
          published_at TEXT,
          updated_at TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS cloud_site_pages (
          site_id TEXT NOT NULL,
          page_id TEXT NOT NULL,
          slug TEXT NOT NULL,
          title TEXT NOT NULL,
          is_home INTEGER NOT NULL DEFAULT 0,
          seo_title TEXT,
          seo_description TEXT,
          sort_order INTEGER NOT NULL DEFAULT 0,
          is_published INTEGER NOT NULL DEFAULT 1,
          sections_json TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          PRIMARY KEY (site_id, page_id)
        )`,
        `CREATE TABLE IF NOT EXISTS cloud_page_saves (
          id TEXT PRIMARY KEY,
          site_id TEXT NOT NULL,
          page_id TEXT NOT NULL,
          label TEXT NOT NULL,
          sections_json TEXT NOT NULL,
          global_theme_json TEXT,
          created_at TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS cloud_publication_releases (
          id TEXT PRIMARY KEY,
          site_id TEXT NOT NULL,
          version INTEGER NOT NULL,
          snapshot_json TEXT NOT NULL,
          published_at TEXT NOT NULL,
          note TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS cloud_site_collections (
          site_id TEXT NOT NULL,
          collection_key TEXT NOT NULL,
          data_json TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          PRIMARY KEY (site_id, collection_key)
        )`,
        `CREATE TABLE IF NOT EXISTS cloud_site_media (
          id TEXT PRIMARY KEY,
          site_id TEXT NOT NULL,
          user_id TEXT,
          filename TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          size_bytes INTEGER NOT NULL DEFAULT 0,
          data_base64 TEXT NOT NULL,
          created_at TEXT NOT NULL
        )`,
        `CREATE INDEX IF NOT EXISTS idx_cloud_page_saves_lookup ON cloud_page_saves(site_id, page_id, created_at)`,
        `CREATE INDEX IF NOT EXISTS idx_cloud_releases_site ON cloud_publication_releases(site_id, version)`,
        `CREATE INDEX IF NOT EXISTS idx_cloud_site_media_site ON cloud_site_media(site_id, created_at)`
      ], 'write');
      try { await client.execute('ALTER TABLE cloud_site_meta ADD COLUMN user_id TEXT'); } catch {}
      try { await client.execute('ALTER TABLE cloud_site_meta ADD COLUMN template_id TEXT'); } catch {}
      try { await client.execute('ALTER TABLE cloud_site_meta ADD COLUMN type TEXT'); } catch {}
      try { await client.execute('ALTER TABLE cloud_site_pages ADD COLUMN seo_title TEXT'); } catch {}
      try { await client.execute('ALTER TABLE cloud_site_pages ADD COLUMN seo_description TEXT'); } catch {}
      cloudSchemaReady = true;
      lastCloudError = null;
    } catch (err) {
      lastCloudError = formatCloudError(err);
      console.warn('[cloud-sync] ensureCloudSchema error:', lastCloudError);
      return null;
    }
  }

  return client;
}

function safeParse<T>(str: any, fallback: T): T {
  if (!str) return fallback;
  if (typeof str !== 'string') return str as T;
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

/**
 * Hydrate local SQLite from Turso cloud state for a given siteId.
 * Ensures Vercel serverless containers always read the exact latest saved & published state.
 */
export async function hydrateSiteFromCloud(db: DatabaseSync, siteId: string): Promise<boolean> {
  if (!siteId) return false;
  const client = await ensureCloudSchema();
  if (!client) return false;

  try {
    const results = await client.batch([
      {
        sql: 'SELECT * FROM cloud_site_meta WHERE site_id = ? LIMIT 1',
        args: [siteId]
      },
      {
        sql: 'SELECT * FROM cloud_site_pages WHERE site_id = ? ORDER BY sort_order ASC',
        args: [siteId]
      },
      {
        sql: 'SELECT * FROM cloud_page_saves WHERE site_id = ? ORDER BY created_at DESC LIMIT 30',
        args: [siteId]
      },
      {
        sql: 'SELECT * FROM cloud_publication_releases WHERE site_id = ? ORDER BY version DESC LIMIT 5',
        args: [siteId]
      },
      {
        sql: 'SELECT * FROM cloud_site_collections WHERE site_id = ?',
        args: [siteId]
      }
    ], 'read');

    const metaRows = results[0]?.rows || [];
    const pageRows = results[1]?.rows || [];
    const saveRows = results[2]?.rows || [];
    const releaseRows = results[3]?.rows || [];
    const collectionRows = results[4]?.rows || [];

    if (
      metaRows.length === 0 &&
      pageRows.length === 0 &&
      saveRows.length === 0 &&
      releaseRows.length === 0 &&
      collectionRows.length === 0
    ) {
      return false;
    }

    // Ensure site instance exists in local DB before applying updates (recreate from cloud metadata on serverless cold start if needed)
    let localSite = db.prepare('SELECT id FROM site_instances WHERE id = ?').get(siteId);
    if (!localSite && metaRows.length > 0) {
      const m = metaRows[0] as any;
      if (m.template_id && m.user_id) {
        const tplExists = db.prepare('SELECT id FROM templates WHERE id = ?').get(String(m.template_id));
        if (tplExists) {
          try {
            const userExists = db.prepare('SELECT id FROM users WHERE id = ?').get(String(m.user_id));
            let resolvedUserId = String(m.user_id);
            if (!userExists) {
              const fallbackUser = db.prepare('SELECT id FROM users LIMIT 1').get() as { id: string } | undefined;
              resolvedUserId = fallbackUser?.id || resolvedUserId;
              if (!fallbackUser) {
                db.prepare(`
                  INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role)
                  VALUES (?, ?, 'cloud-synced', 'Client HELPot', 'CLIENT')
                `).run(resolvedUserId, `${resolvedUserId}@helpot.local`);
              }
            }
            db.prepare(`
              INSERT OR IGNORE INTO site_instances (
                id, user_id, template_id, name, subdomain_slug, custom_domain, status, type,
                global_theme_json, seo_meta_json, company_info_json, published_at, updated_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
              siteId,
              resolvedUserId,
              String(m.template_id),
              String(m.name || 'Mon Site'),
              String(m.subdomain_slug || siteId),
              m.custom_domain ?? null,
              String(m.status || 'ACTIVE'),
              String(m.type || 'SERVICE_SHOWCASE'),
              m.global_theme_json ?? '{}',
              m.seo_meta_json ?? '{}',
              m.company_info_json ?? '{}',
              m.published_at ?? null,
              m.updated_at ?? new Date().toISOString()
            );
            localSite = db.prepare('SELECT id FROM site_instances WHERE id = ?').get(siteId);
          } catch (createErr) {
            console.warn('[cloud-sync] recreate site_instances notice:', createErr);
          }
        }
      }
    }
    if (!localSite) return false;

    db.exec('BEGIN TRANSACTION;');
    try {
      // 1. Apply site metadata
      if (metaRows.length > 0) {
        const m = metaRows[0] as any;
        db.prepare(`
          UPDATE site_instances SET
            name = COALESCE(?, name),
            subdomain_slug = COALESCE(?, subdomain_slug),
            custom_domain = ?,
            status = COALESCE(?, status),
            global_theme_json = COALESCE(?, global_theme_json),
            seo_meta_json = COALESCE(?, seo_meta_json),
            company_info_json = COALESCE(?, company_info_json),
            published_at = COALESCE(?, published_at),
            updated_at = COALESCE(?, updated_at)
          WHERE id = ?
        `).run(
          m.name ?? null,
          m.subdomain_slug ?? null,
          m.custom_domain ?? null,
          m.status ?? null,
          m.global_theme_json ?? null,
          m.seo_meta_json ?? null,
          m.company_info_json ?? null,
          m.published_at ?? null,
          m.updated_at ?? null,
          siteId
        );
      }

      // 2. Apply pages and sections
      for (const p of pageRows as any[]) {
        db.prepare(`
          INSERT INTO site_pages (id, site_id, slug, title, is_home, seo_title, seo_description, sort_order, is_published)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            slug = excluded.slug,
            title = excluded.title,
            is_home = excluded.is_home,
            seo_title = excluded.seo_title,
            seo_description = excluded.seo_description,
            sort_order = excluded.sort_order,
            is_published = excluded.is_published
        `).run(
          String(p.page_id),
          siteId,
          String(p.slug ?? ''),
          String(p.title ?? 'Page'),
          Number(p.is_home ?? 0),
          p.seo_title ?? null,
          p.seo_description ?? null,
          Number(p.sort_order ?? 0),
          Number(p.is_published ?? 1)
        );

        const sections = safeParse<any[]>(p.sections_json, []);
        if (Array.isArray(sections)) {
          db.prepare('DELETE FROM site_sections WHERE page_id = ? AND site_id = ?').run(String(p.page_id), siteId);
          const insSec = db.prepare(`
            INSERT INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          let order = 0;
          for (const s of sections) {
            insSec.run(
              s.id || `sec-${p.page_id}-${order}`,
              String(p.page_id),
              siteId,
              s.type || 'hero',
              s.name || s.type || 'Section',
              order++,
              s.is_hidden ? 1 : 0,
              s.settings && typeof s.settings === 'object' ? JSON.stringify(s.settings) : (typeof s.settings_json === 'string' ? s.settings_json : '{}'),
              s.styles && typeof s.styles === 'object' ? JSON.stringify(s.styles) : (typeof s.styles_json === 'string' ? s.styles_json : '{}')
            );
          }
        }
      }

      // 3. Apply page save checkpoints
      for (const sv of saveRows as any[]) {
        db.prepare(`
          INSERT OR REPLACE INTO site_page_saves (id, site_id, page_id, label, sections_json, global_theme_json, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          String(sv.id),
          siteId,
          String(sv.page_id),
          String(sv.label || 'Sauvegarde'),
          String(sv.sections_json),
          sv.global_theme_json ? String(sv.global_theme_json) : null,
          String(sv.created_at)
        );
      }

      // 4. Apply publication releases
      for (const rel of releaseRows as any[]) {
        db.prepare(`
          INSERT OR REPLACE INTO publication_releases (id, site_id, version, snapshot_json, published_at, note)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(
          String(rel.id),
          siteId,
          Number(rel.version || 1),
          String(rel.snapshot_json),
          String(rel.published_at),
          rel.note ? String(rel.note) : null
        );
      }

      // 5. Apply business collections
      for (const col of collectionRows as any[]) {
        const key = String(col.collection_key);
        if (key.startsWith('ecom:')) {
          const ecomKey = key.slice(5);
          db.prepare(`
            INSERT OR REPLACE INTO site_ecommerce_collections (site_id, collection_key, data_json, updated_at)
            VALUES (?, ?, ?, ?)
          `).run(siteId, ecomKey, String(col.data_json || 'null'), String(col.updated_at || new Date().toISOString()));
          continue;
        }
        const items = safeParse<any[]>(col.data_json, []);
        if (!Array.isArray(items)) continue;

        if (key === 'services') {
          db.prepare('DELETE FROM site_services WHERE site_id = ?').run(siteId);
          const stmt = db.prepare(`
            INSERT INTO site_services (id, site_id, title, description, icon, price_starting_at, duration, category_name, duration_minutes, is_featured, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          for (const s of items) {
            stmt.run(
              s.id, siteId, s.title || '', s.description || '', s.icon || 'Scissors',
              Number(s.price_starting_at ?? 0), s.duration || '45 min',
              s.category_name || 'Coiffure & Soin', Number(s.duration_minutes ?? 45),
              s.is_featured ? 1 : 0, s.image_url || null
            );
          }
        } else if (key === 'teamMembers') {
          db.prepare('DELETE FROM site_team_members WHERE site_id = ?').run(siteId);
          const stmt = db.prepare(`
            INSERT INTO site_team_members (id, site_id, name, role, bio, avatar_url, specialties_json, is_active, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          let ord = 0;
          for (const tm of items) {
            stmt.run(
              tm.id, siteId, tm.name || '', tm.role || '', tm.bio || '',
              tm.avatar_url || '',
              typeof tm.specialties_json === 'string' ? tm.specialties_json : JSON.stringify(tm.specialties || []),
              tm.is_active ? 1 : 0, tm.sort_order ?? ord++
            );
          }
        } else if (key === 'galleryItems') {
          db.prepare('DELETE FROM site_gallery_items WHERE site_id = ?').run(siteId);
          const stmt = db.prepare(`
            INSERT INTO site_gallery_items (id, site_id, title, category, image_url, sort_order)
            VALUES (?, ?, ?, ?, ?, ?)
          `);
          let ord = 0;
          for (const g of items) {
            if (!g.image_url) continue;
            stmt.run(g.id, siteId, g.title || 'Réalisation', g.category || 'Réalisations', g.image_url, g.sort_order ?? ord++);
          }
        } else if (key === 'openingHours') {
          db.prepare('DELETE FROM site_opening_hours WHERE site_id = ?').run(siteId);
          const stmt = db.prepare(`
            INSERT INTO site_opening_hours (id, site_id, day_of_week, is_open, open_time, close_time, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `);
          let ord = 0;
          for (const h of items) {
            stmt.run(h.id, siteId, h.day_of_week, h.is_open ? 1 : 0, h.open_time || '09:00', h.close_time || '19:30', h.sort_order ?? ord++);
          }
        } else if (key === 'bookings') {
          db.prepare('DELETE FROM site_bookings WHERE site_id = ?').run(siteId);
          const stmt = db.prepare(`
            INSERT INTO site_bookings (id, site_id, service_id, service_title, team_member_id, team_member_name, client_name, client_email, client_phone, booking_date, booking_time, duration_minutes, total_price, currency, status, notes, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          for (const b of items) {
            stmt.run(
              b.id, siteId, b.service_id || null, b.service_title || '',
              b.team_member_id || null, b.team_member_name || null,
              b.client_name || '', b.client_email || '', b.client_phone || '',
              b.booking_date || '', b.booking_time || '',
              Number(b.duration_minutes ?? 45), Number(b.total_price ?? 0),
              b.currency || 'EUR', b.status || 'CONFIRMED', b.notes || '',
              b.created_at || new Date().toISOString()
            );
          }
        } else if (key === 'reviews') {
          db.prepare('DELETE FROM site_reviews WHERE site_id = ?').run(siteId);
          const stmt = db.prepare(`
            INSERT INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published, owner_reply)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          for (const r of items) {
            stmt.run(r.id, siteId, r.author_name || '', Number(r.rating ?? 5), r.comment || '', r.date || 'Récemment', r.service_name || null, r.is_published ?? 1, r.owner_reply || null);
          }
        } else if (key === 'products') {
          db.prepare('DELETE FROM site_products WHERE site_id = ?').run(siteId);
          const stmt = db.prepare(`
            INSERT INTO site_products (id, site_id, title, slug, description, price, compare_price, sku, stock, images_json, category_name, is_featured, brand_name, tags_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          for (const p of items) {
            const imgsJson =
              typeof p.images_json === 'string'
                ? p.images_json
                : JSON.stringify(Array.isArray(p.images) ? p.images : (p.image ? [p.image] : []));
            const tagsJson =
              typeof p.tags_json === 'string'
                ? p.tags_json
                : JSON.stringify(Array.isArray(p.tags) ? p.tags : []);
            stmt.run(
              p.id, siteId, p.title || '', p.slug || '', p.description || '',
              Number(p.price ?? 0), p.compare_price != null ? Number(p.compare_price) : null,
              p.sku || '', Number(p.stock ?? 10), imgsJson, p.category_name || 'Boutique', p.is_featured ? 1 : 0,
              p.brand_name || '', tagsJson
            );
          }
        } else if (key === 'storeOrders') {
          db.prepare('DELETE FROM site_store_orders WHERE site_id = ?').run(siteId);
          const stmt = db.prepare(`
            INSERT INTO site_store_orders (
              id, site_id, order_number, customer_name, customer_email, customer_phone, shipping_address,
              items_json, subtotal, shipping_cost, total_amount, currency, payment_method, status, notes, created_at, coupon_code, discount_amount
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          for (const o of items) {
            stmt.run(
              o.id, siteId, o.order_number || '', o.customer_name || '', o.customer_email || '',
              o.customer_phone || '', o.shipping_address || '',
              typeof o.items_json === 'string' ? o.items_json : JSON.stringify(o.items || []),
              Number(o.subtotal ?? 0), Number(o.shipping_cost ?? 0), Number(o.total_amount ?? 0),
              o.currency || 'EUR', o.payment_method || 'card', o.status || 'PENDING',
              o.notes || null, o.created_at || new Date().toISOString(),
              o.coupon_code || null, Number(o.discount_amount ?? 0)
            );
          }
        }
      }

      db.exec('COMMIT;');
      lastCloudError = null;
      return true;
    } catch (txErr) {
      db.exec('ROLLBACK;');
      lastCloudError = formatCloudError(txErr);
      console.warn('[cloud-sync] hydrateSiteFromCloud tx error:', txErr);
      return false;
    }
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] hydrateSiteFromCloud error:', lastCloudError);
    return false;
  }
}

/**
 * Hydrate all cloud sites belonging to a user (ensures `/dashboard` and `/api/sites` always stay in sync across serverless instances).
 */
export async function hydrateUserSitesFromCloud(db: DatabaseSync, userId: string): Promise<void> {
  if (!userId) return;
  const client = await ensureCloudSchema();
  if (!client) return;

  try {
    const res = await client.execute({
      sql: 'SELECT site_id FROM cloud_site_meta WHERE user_id = ?',
      args: [userId],
    });
    const siteIds = new Set<string>((res.rows || []).map((r: any) => String(r.site_id)));
    const localRows = db.prepare('SELECT id FROM site_instances WHERE user_id = ?').all(userId) as Array<{ id: string }>;
    localRows.forEach((r) => siteIds.add(r.id));

    for (const sid of siteIds) {
      await hydrateSiteFromCloud(db, sid);
    }
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] hydrateUserSitesFromCloud error:', lastCloudError);
  }
}

/**
 * Push site metadata (name, theme, companyInfo, seoMeta, status, domain, ownership) to Turso.
 */
export async function pushSiteMetaToCloud(db: DatabaseSync, siteId: string): Promise<boolean> {
  const client = await ensureCloudSchema();
  if (!client) return false;

  try {
    const site = db.prepare('SELECT * FROM site_instances WHERE id = ?').get(siteId) as any;
    if (!site) return false;

    await client.execute({
      sql: `INSERT INTO cloud_site_meta (
              site_id, user_id, template_id, type, subdomain_slug, custom_domain, name, status,
              global_theme_json, seo_meta_json, company_info_json, published_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(site_id) DO UPDATE SET
              user_id = COALESCE(excluded.user_id, cloud_site_meta.user_id),
              template_id = COALESCE(excluded.template_id, cloud_site_meta.template_id),
              type = COALESCE(excluded.type, cloud_site_meta.type),
              subdomain_slug = excluded.subdomain_slug,
              custom_domain = excluded.custom_domain,
              name = excluded.name,
              status = excluded.status,
              global_theme_json = excluded.global_theme_json,
              seo_meta_json = excluded.seo_meta_json,
              company_info_json = excluded.company_info_json,
              published_at = excluded.published_at,
              updated_at = excluded.updated_at`,
      args: [
        site.id,
        site.user_id || null,
        site.template_id || null,
        site.type || 'SERVICE_SHOWCASE',
        site.subdomain_slug || '',
        site.custom_domain || null,
        site.name || '',
        site.status || 'ACTIVE',
        site.global_theme_json || '{}',
        site.seo_meta_json || '{}',
        site.company_info_json || '{}',
        site.published_at || null,
        new Date().toISOString()
      ]
    });
    lastCloudError = null;
    return true;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] pushSiteMetaToCloud error:', lastCloudError);
    return false;
  }
}

/**
 * Push a page and all its sections to Turso.
 */
export async function pushPageToCloud(db: DatabaseSync, siteId: string, pageId: string): Promise<boolean> {
  const client = await ensureCloudSchema();
  if (!client) return false;

  try {
    const page = db.prepare('SELECT * FROM site_pages WHERE id = ? AND site_id = ?').get(pageId, siteId) as any;
    if (!page) return false;

    const sections = db.prepare(`
      SELECT * FROM site_sections WHERE page_id = ? AND site_id = ? ORDER BY sort_order ASC
    `).all(pageId, siteId) as any[];

    const formattedSections = sections.map(s => ({
      id: s.id,
      page_id: s.page_id,
      site_id: s.site_id,
      type: s.type,
      name: s.name,
      sort_order: s.sort_order,
      is_hidden: s.is_hidden,
      settings: safeParse(s.settings_json, {}),
      styles: safeParse(s.styles_json, {})
    }));

    await client.execute({
      sql: `INSERT INTO cloud_site_pages (
              site_id, page_id, slug, title, is_home, seo_title, seo_description, sort_order, is_published, sections_json, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(site_id, page_id) DO UPDATE SET
              slug = excluded.slug,
              title = excluded.title,
              is_home = excluded.is_home,
              seo_title = excluded.seo_title,
              seo_description = excluded.seo_description,
              sort_order = excluded.sort_order,
              is_published = excluded.is_published,
              sections_json = excluded.sections_json,
              updated_at = excluded.updated_at`,
      args: [
        siteId,
        page.id,
        page.slug || '',
        page.title || 'Page',
        page.is_home ? 1 : 0,
        page.seo_title ?? null,
        page.seo_description ?? null,
        Number(page.sort_order ?? 0),
        page.is_published ? 1 : 0,
        JSON.stringify(formattedSections),
        new Date().toISOString()
      ]
    });
    lastCloudError = null;
    return true;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] pushPageToCloud error:', lastCloudError);
    return false;
  }
}

/**
 * Delete a page from Turso.
 */
export async function deletePageFromCloud(siteId: string, pageId: string): Promise<boolean> {
  const client = await ensureCloudSchema();
  if (!client) return false;

  try {
    await client.execute({
      sql: 'DELETE FROM cloud_site_pages WHERE site_id = ? AND page_id = ?',
      args: [siteId, pageId]
    });
    lastCloudError = null;
    return true;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] deletePageFromCloud error:', lastCloudError);
    return false;
  }
}

/**
 * Push a page save checkpoint to Turso (powers "Dernière sauvegarde" across sessions & serverless containers).
 */
export async function pushPageSaveToCloud(save: {
  id: string;
  site_id: string;
  page_id: string;
  label: string;
  sections_json: string;
  global_theme_json?: string | null;
  created_at: string;
}): Promise<boolean> {
  const client = await ensureCloudSchema();
  if (!client) return false;

  try {
    await client.execute({
      sql: `INSERT OR REPLACE INTO cloud_page_saves (
              id, site_id, page_id, label, sections_json, global_theme_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [
        save.id,
        save.site_id,
        save.page_id,
        save.label,
        save.sections_json,
        save.global_theme_json || null,
        save.created_at
      ]
    });

    // Keep last 20 checkpoints per page
    await client.execute({
      sql: `DELETE FROM cloud_page_saves
            WHERE site_id = ? AND page_id = ? AND id NOT IN (
              SELECT id FROM cloud_page_saves
              WHERE site_id = ? AND page_id = ?
              ORDER BY created_at DESC LIMIT 20
            )`,
      args: [save.site_id, save.page_id, save.site_id, save.page_id]
    });
    lastCloudError = null;
    return true;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] pushPageSaveToCloud error:', lastCloudError);
    return false;
  }
}

/**
 * Push a publication release snapshot to Turso.
 */
export async function pushReleaseToCloud(release: {
  id: string;
  site_id: string;
  version: number;
  snapshot_json: string;
  published_at: string;
  note?: string | null;
}): Promise<boolean> {
  const client = await ensureCloudSchema();
  if (!client) return false;

  try {
    await client.execute({
      sql: `INSERT OR REPLACE INTO cloud_publication_releases (
              id, site_id, version, snapshot_json, published_at, note
            ) VALUES (?, ?, ?, ?, ?, ?)`,
      args: [
        release.id,
        release.site_id,
        release.version,
        release.snapshot_json,
        release.published_at,
        release.note || null
      ]
    });
    lastCloudError = null;
    return true;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] pushReleaseToCloud error:', lastCloudError);
    return false;
  }
}

/**
 * Push business collections (services, teamMembers, galleryItems, openingHours, bookings, reviews) to Turso.
 */
export async function pushCollectionsToCloud(
  db: DatabaseSync,
  siteId: string,
  keys: Array<'services' | 'teamMembers' | 'galleryItems' | 'openingHours' | 'bookings' | 'reviews' | 'products' | 'storeOrders'>
): Promise<boolean> {
  const client = await ensureCloudSchema();
  if (!client || keys.length === 0) return false;

  try {
    const now = new Date().toISOString();
    const statements: Array<{ sql: string; args: any[] }> = [];

    for (const key of keys) {
      let rows: any[] = [];
      if (key === 'services') {
        rows = db.prepare('SELECT * FROM site_services WHERE site_id = ?').all(siteId) as any[];
      } else if (key === 'teamMembers') {
        rows = db.prepare('SELECT * FROM site_team_members WHERE site_id = ? ORDER BY sort_order ASC').all(siteId) as any[];
      } else if (key === 'galleryItems') {
        rows = db.prepare('SELECT * FROM site_gallery_items WHERE site_id = ? ORDER BY sort_order ASC').all(siteId) as any[];
      } else if (key === 'openingHours') {
        rows = db.prepare('SELECT * FROM site_opening_hours WHERE site_id = ? ORDER BY sort_order ASC').all(siteId) as any[];
      } else if (key === 'bookings') {
        rows = db.prepare('SELECT * FROM site_bookings WHERE site_id = ? ORDER BY booking_date DESC, booking_time DESC').all(siteId) as any[];
      } else if (key === 'reviews') {
        rows = db.prepare('SELECT * FROM site_reviews WHERE site_id = ?').all(siteId) as any[];
      } else if (key === 'products') {
        rows = db.prepare('SELECT * FROM site_products WHERE site_id = ? ORDER BY is_featured DESC, title ASC').all(siteId) as any[];
      } else if (key === 'storeOrders') {
        rows = db.prepare('SELECT * FROM site_store_orders WHERE site_id = ? ORDER BY created_at DESC').all(siteId) as any[];
      }

      statements.push({
        sql: `INSERT INTO cloud_site_collections (site_id, collection_key, data_json, updated_at)
              VALUES (?, ?, ?, ?)
              ON CONFLICT(site_id, collection_key) DO UPDATE SET
                data_json = excluded.data_json,
                updated_at = excluded.updated_at`,
        args: [siteId, key, JSON.stringify(rows), now]
      });
    }

    if (statements.length > 0) {
      await client.batch(statements, 'write');
    }
    lastCloudError = null;
    return true;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] pushCollectionsToCloud error:', lastCloudError);
    return false;
  }
}

/**
 * Push isolated modular E-Commerce collections (`site_ecommerce_collections`) to Turso `cloud_site_collections` under `ecom:<key>`.
 */
export async function pushEcommerceCollectionsToCloud(
  db: DatabaseSync,
  siteId: string,
  keys: string[]
): Promise<boolean> {
  const client = await ensureCloudSchema();
  if (!client || keys.length === 0) return false;

  try {
    const now = new Date().toISOString();
    const statements: Array<{ sql: string; args: any[] }> = [];

    for (const key of keys) {
      const row = db
        .prepare('SELECT data_json FROM site_ecommerce_collections WHERE site_id = ? AND collection_key = ?')
        .get(siteId, key) as { data_json?: string } | undefined;
      if (!row?.data_json) continue;
      statements.push({
        sql: `INSERT INTO cloud_site_collections (site_id, collection_key, data_json, updated_at)
              VALUES (?, ?, ?, ?)
              ON CONFLICT(site_id, collection_key) DO UPDATE SET
                data_json = excluded.data_json,
                updated_at = excluded.updated_at`,
        args: [siteId, `ecom:${key}`, row.data_json, now]
      });
    }

    if (statements.length > 0) {
      await client.batch(statements, 'write');
    }
    lastCloudError = null;
    return true;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] pushEcommerceCollectionsToCloud error:', lastCloudError);
    return false;
  }
}

export interface SiteMediaRecord {
  id: string;
  site_id: string;
  user_id?: string | null;
  filename: string;
  mime_type: string;
  size_bytes: number;
  data_base64: string;
  created_at: string;
}

export interface SiteMediaMetadata {
  id: string;
  site_id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

/**
 * Push a site-isolated media binary (base64) to Turso `cloud_site_media`.
 */
export async function pushMediaToCloud(media: SiteMediaRecord): Promise<boolean> {
  if (!process.env.TURSO_DATABASE_URL?.trim()) {
    return true;
  }
  const client = await ensureCloudSchema();
  if (!client) return false;

  try {
    await client.execute({
      sql: `INSERT OR REPLACE INTO cloud_site_media (
              id, site_id, user_id, filename, mime_type, size_bytes, data_base64, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        media.id,
        media.site_id,
        media.user_id || null,
        media.filename,
        media.mime_type,
        Number(media.size_bytes || 0),
        media.data_base64,
        media.created_at,
      ],
    });
    lastCloudError = null;
    return true;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] pushMediaToCloud error:', lastCloudError);
    return false;
  }
}

/**
 * Fetch a media binary from Turso `cloud_site_media` by id and cache it into local SQLite `site_media`.
 */
export async function fetchMediaFromCloud(db: DatabaseSync, mediaId: string): Promise<SiteMediaRecord | null> {
  const client = await ensureCloudSchema();
  if (!client) return null;

  try {
    const res = await client.execute({
      sql: 'SELECT * FROM cloud_site_media WHERE id = ? LIMIT 1',
      args: [mediaId],
    });
    const row = res.rows?.[0] as any;
    if (!row) return null;

    const record: SiteMediaRecord = {
      id: String(row.id),
      site_id: String(row.site_id),
      user_id: row.user_id ? String(row.user_id) : null,
      filename: String(row.filename || 'image'),
      mime_type: String(row.mime_type || 'application/octet-stream'),
      size_bytes: Number(row.size_bytes || 0),
      data_base64: String(row.data_base64 || ''),
      created_at: String(row.created_at || new Date().toISOString()),
    };

    try {
      db.prepare(`
        INSERT OR REPLACE INTO site_media (
          id, site_id, user_id, filename, mime_type, size_bytes, data_base64, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        record.id,
        record.site_id,
        record.user_id ?? null,
        record.filename,
        record.mime_type,
        record.size_bytes,
        record.data_base64,
        record.created_at
      );
    } catch {}

    lastCloudError = null;
    return record;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] fetchMediaFromCloud error:', lastCloudError);
    return null;
  }
}

/**
 * List metadata-only media records strictly scoped to a single `site_id` (no `data_base64` fetched).
 */
export async function listSiteMediaFromCloud(db: DatabaseSync, siteId: string): Promise<SiteMediaMetadata[]> {
  const byId = new Map<string, SiteMediaMetadata>();

  try {
    const localRows = db.prepare(`
      SELECT id, site_id, filename, mime_type, size_bytes, created_at
      FROM site_media
      WHERE site_id = ?
      ORDER BY created_at DESC
      LIMIT 100
    `).all(siteId) as any[];
    for (const r of localRows) {
      byId.set(String(r.id), {
        id: String(r.id),
        site_id: String(r.site_id),
        filename: String(r.filename || 'image'),
        mime_type: String(r.mime_type || 'image/webp'),
        size_bytes: Number(r.size_bytes || 0),
        created_at: String(r.created_at || ''),
      });
    }
  } catch {}

  const client = await ensureCloudSchema();
  if (client) {
    try {
      const res = await client.execute({
        sql: `SELECT id, site_id, filename, mime_type, size_bytes, created_at
              FROM cloud_site_media
              WHERE site_id = ?
              ORDER BY created_at DESC
              LIMIT 100`,
        args: [siteId],
      });
      for (const r of (res.rows || []) as any[]) {
        byId.set(String(r.id), {
          id: String(r.id),
          site_id: String(r.site_id),
          filename: String(r.filename || 'image'),
          mime_type: String(r.mime_type || 'image/webp'),
          size_bytes: Number(r.size_bytes || 0),
          created_at: String(r.created_at || ''),
        });
      }
      lastCloudError = null;
    } catch (err) {
      lastCloudError = formatCloudError(err);
      console.warn('[cloud-sync] listSiteMediaFromCloud error:', lastCloudError);
    }
  }

  return Array.from(byId.values()).sort((a, b) =>
    String(b.created_at).localeCompare(String(a.created_at))
  );
}

/**
 * Delete a single media asset from Turso strictly scoped to `site_id`.
 */
export async function deleteMediaFromCloud(siteId: string, mediaId: string): Promise<boolean> {
  if (!process.env.TURSO_DATABASE_URL?.trim()) {
    return true;
  }
  const client = await ensureCloudSchema();
  if (!client) return false;

  try {
    await client.execute({
      sql: 'DELETE FROM cloud_site_media WHERE id = ? AND site_id = ?',
      args: [mediaId, siteId],
    });
    lastCloudError = null;
    return true;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] deleteMediaFromCloud error:', lastCloudError);
    return false;
  }
}

/**
 * Permanently purge all Turso cloud data belonging to a `site_id` (GDPR Art. 17).
 */
export async function deleteAllSiteDataFromCloud(siteId: string): Promise<void> {
  if (!siteId || !process.env.TURSO_DATABASE_URL?.trim()) return;
  const client = await ensureCloudSchema();
  if (!client) return;

  try {
    await client.batch([
      { sql: 'DELETE FROM cloud_site_media WHERE site_id = ?', args: [siteId] },
      { sql: 'DELETE FROM cloud_site_collections WHERE site_id = ?', args: [siteId] },
      { sql: 'DELETE FROM cloud_page_saves WHERE site_id = ?', args: [siteId] },
      { sql: 'DELETE FROM cloud_publication_releases WHERE site_id = ?', args: [siteId] },
      { sql: 'DELETE FROM cloud_site_pages WHERE site_id = ?', args: [siteId] },
      { sql: 'DELETE FROM cloud_site_meta WHERE site_id = ?', args: [siteId] },
    ], 'write');
    lastCloudError = null;
  } catch (err) {
    lastCloudError = formatCloudError(err);
    console.warn('[cloud-sync] deleteAllSiteDataFromCloud error:', lastCloudError);
  }
}
