import type { DatabaseSync } from 'node:sqlite';
import { getTursoClient } from './turso';

let cloudSchemaReady = false;
let lastCloudError: string | null = null;

function formatCloudError(err: any): string {
  const msg = String(err?.message || err || 'Erreur inconnue');
  if (msg.includes('401') || msg.toLowerCase().includes('unauthorized')) {
    return 'Authentification Turso refusée (HTTP 401) : vérifiez que TURSO_AUTH_TOKEN est un jeton de base de données (Database Token) valide et non expiré.';
  }
  return msg;
}

export function getCloudSyncStatus() {
  const configured = Boolean(process.env.TURSO_DATABASE_URL?.trim());
  const isVercel = Boolean(process.env.VERCEL);
  return {
    isVercel,
    configured,
    connected: configured && cloudSchemaReady && !lastCloudError,
    error: !configured && isVercel
      ? 'Base de données Turso non configurée sur Vercel (variables TURSO_DATABASE_URL et TURSO_AUTH_TOKEN manquantes).'
      : lastCloudError,
  };
}

export async function checkCloudHealth() {
  const configured = Boolean(process.env.TURSO_DATABASE_URL?.trim());
  const isVercel = Boolean(process.env.VERCEL);
  if (!configured) {
    return {
      isVercel,
      configured: false,
      connected: false,
      error: isVercel
        ? 'Variables TURSO_DATABASE_URL / TURSO_AUTH_TOKEN absentes sur Vercel'
        : null,
    };
  }
  const client = await ensureCloudSchema();
  if (!client) {
    return {
      isVercel,
      configured: true,
      connected: false,
      error: lastCloudError || 'Connexion Turso échouée',
    };
  }
  try {
    await client.execute('SELECT 1');
    lastCloudError = null;
    return { isVercel, configured: true, connected: true, error: null };
  } catch (err) {
    lastCloudError = formatCloudError(err);
    return { isVercel, configured: true, connected: false, error: lastCloudError };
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
        `CREATE INDEX IF NOT EXISTS idx_cloud_page_saves_lookup ON cloud_page_saves(site_id, page_id, created_at)`,
        `CREATE INDEX IF NOT EXISTS idx_cloud_releases_site ON cloud_publication_releases(site_id, version)`
      ], 'write');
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

    // Ensure site instance exists in local DB before applying updates
    const localSite = db.prepare('SELECT id FROM site_instances WHERE id = ?').get(siteId);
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
            INSERT INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `);
          for (const r of items) {
            stmt.run(r.id, siteId, r.author_name || '', Number(r.rating ?? 5), r.comment || '', r.date || 'Récemment', r.service_name || null, r.is_published ?? 1);
          }
        }
      }

      db.exec('COMMIT;');
      return true;
    } catch (txErr) {
      db.exec('ROLLBACK;');
      console.warn('[cloud-sync] hydrateSiteFromCloud tx error:', txErr);
      return false;
    }
  } catch (err) {
    console.warn('[cloud-sync] hydrateSiteFromCloud error:', err);
    return false;
  }
}

/**
 * Push site metadata (name, theme, companyInfo, seoMeta, status, domain) to Turso.
 */
export async function pushSiteMetaToCloud(db: DatabaseSync, siteId: string): Promise<void> {
  const client = await ensureCloudSchema();
  if (!client) return;

  try {
    const site = db.prepare('SELECT * FROM site_instances WHERE id = ?').get(siteId) as any;
    if (!site) return;

    await client.execute({
      sql: `INSERT INTO cloud_site_meta (
              site_id, subdomain_slug, custom_domain, name, status,
              global_theme_json, seo_meta_json, company_info_json, published_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(site_id) DO UPDATE SET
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
  } catch (err) {
    console.warn('[cloud-sync] pushSiteMetaToCloud error:', err);
  }
}

/**
 * Push a page and all its sections to Turso.
 */
export async function pushPageToCloud(db: DatabaseSync, siteId: string, pageId: string): Promise<void> {
  const client = await ensureCloudSchema();
  if (!client) return;

  try {
    const page = db.prepare('SELECT * FROM site_pages WHERE id = ? AND site_id = ?').get(pageId, siteId) as any;
    if (!page) return;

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
  } catch (err) {
    console.warn('[cloud-sync] pushPageToCloud error:', err);
  }
}

/**
 * Delete a page from Turso.
 */
export async function deletePageFromCloud(siteId: string, pageId: string): Promise<void> {
  const client = await ensureCloudSchema();
  if (!client) return;

  try {
    await client.execute({
      sql: 'DELETE FROM cloud_site_pages WHERE site_id = ? AND page_id = ?',
      args: [siteId, pageId]
    });
  } catch (err) {
    console.warn('[cloud-sync] deletePageFromCloud error:', err);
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
}): Promise<void> {
  const client = await ensureCloudSchema();
  if (!client) return;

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
  } catch (err) {
    console.warn('[cloud-sync] pushPageSaveToCloud error:', err);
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
}): Promise<void> {
  const client = await ensureCloudSchema();
  if (!client) return;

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
  } catch (err) {
    console.warn('[cloud-sync] pushReleaseToCloud error:', err);
  }
}

/**
 * Push business collections (services, teamMembers, galleryItems, openingHours, bookings, reviews) to Turso.
 */
export async function pushCollectionsToCloud(
  db: DatabaseSync,
  siteId: string,
  keys: Array<'services' | 'teamMembers' | 'galleryItems' | 'openingHours' | 'bookings' | 'reviews'>
): Promise<void> {
  const client = await ensureCloudSchema();
  if (!client || keys.length === 0) return;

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
  } catch (err) {
    console.warn('[cloud-sync] pushCollectionsToCloud error:', err);
  }
}
