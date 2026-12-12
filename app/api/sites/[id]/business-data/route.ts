import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import {
  hydrateSiteFromCloud,
  pushSiteMetaToCloud,
  pushCollectionsToCloud,
  getCloudSyncStatus,
  withSiteWriteLock,
} from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';

// PUT: Bulk or targeted update of salon business data (services, team, hours, identity)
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
    const {
      name,
      services,
      teamMembers,
      openingHours,
      galleryItems,
      products,
      globalTheme,
      companyInfo,
      seoMeta,
    } = body;

    const db = getDb();

    await withSiteWriteLock(siteId, async () => {
      await hydrateSiteFromCloud(db, siteId);

      const updatedCollections: Array<'services' | 'teamMembers' | 'galleryItems' | 'openingHours' | 'products'> = [];

      db.exec('BEGIN TRANSACTION;');

      try {
        // 1. Update Global Theme & Identity if provided
        if (globalTheme || companyInfo || seoMeta || name) {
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
            globalTheme ? JSON.stringify(globalTheme) : null,
            companyInfo ? JSON.stringify(companyInfo) : null,
            seoMeta ? JSON.stringify(seoMeta) : null,
            siteId
          );
        }

        // 2. Replace Services if provided (preserving image_url!)
        if (Array.isArray(services)) {
          db.prepare('DELETE FROM site_services WHERE site_id = ?').run(siteId);
          const insSrv = db.prepare(`
            INSERT INTO site_services (id, site_id, title, description, icon, price_starting_at, duration, category_name, duration_minutes, is_featured, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          for (const s of services) {
            insSrv.run(
              s.id || `srv-${siteId}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
              siteId,
              s.title,
              s.description || '',
              s.icon || 'Scissors',
              Number(s.price_starting_at || s.price || 0),
              s.duration || '45 min',
              s.category_name || 'Coiffure & Soin',
              Number(s.duration_minutes || 45),
              s.is_featured ? 1 : 0,
              s.image_url || s.imageUrl || null
            );
          }
          updatedCollections.push('services');
        }

        // 3. Replace Team Members if provided
        if (Array.isArray(teamMembers)) {
          db.prepare('DELETE FROM site_team_members WHERE site_id = ?').run(siteId);
          const insTeam = db.prepare(`
            INSERT INTO site_team_members (id, site_id, name, role, bio, avatar_url, specialties_json, is_active, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          let tOrd = 0;
          for (const tm of teamMembers) {
            insTeam.run(
              tm.id || `team-${siteId}-${Date.now()}-${tOrd}`,
              siteId,
              tm.name,
              tm.role || 'Coiffeur & Visagiste',
              tm.bio || '',
              tm.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80',
              JSON.stringify(Array.isArray(tm.specialties) ? tm.specialties : []),
              tm.is_active ? 1 : 0,
              tOrd++
            );
          }
          updatedCollections.push('teamMembers');
        }

        // 4. Update Opening Hours if provided
        if (Array.isArray(openingHours)) {
          db.prepare('DELETE FROM site_opening_hours WHERE site_id = ?').run(siteId);
          const insHour = db.prepare(`
            INSERT INTO site_opening_hours (id, site_id, day_of_week, is_open, open_time, close_time, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `);
          let hOrd = 0;
          for (const h of openingHours) {
            insHour.run(
              `hour-${siteId}-${h.day_of_week}`,
              siteId,
              h.day_of_week,
              h.is_open ? 1 : 0,
              h.open_time || '09:00',
              h.close_time || '19:30',
              hOrd++
            );
          }
          updatedCollections.push('openingHours');
        }

        // 5. Update Gallery Items if provided
        if (Array.isArray(galleryItems)) {
          db.prepare('DELETE FROM site_gallery_items WHERE site_id = ?').run(siteId);
          const insGallery = db.prepare(`
            INSERT INTO site_gallery_items (id, site_id, title, category, image_url, sort_order)
            VALUES (?, ?, ?, ?, ?, ?)
          `);
          let gOrd = 0;
          for (const g of galleryItems) {
            const imgUrl = g.image_url || g.imageUrl;
            if (!imgUrl) continue;
            insGallery.run(
              g.id || `gallery-${siteId}-${Date.now()}-${gOrd}`,
              siteId,
              g.title || 'Réalisation Coiffure',
              g.category || 'Réalisations',
              imgUrl,
              gOrd++
            );
          }
          updatedCollections.push('galleryItems');
        }

        // 6. Replace E-Commerce Products if provided (strictly isolated per site_id)
        if (Array.isArray(products)) {
          db.prepare('DELETE FROM site_products WHERE site_id = ?').run(siteId);
          const insProd = db.prepare(`
            INSERT INTO site_products (
              id, site_id, title, slug, description, price, compare_price, sku, stock, images_json, category_name, is_featured, brand_name, tags_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          let pOrd = 0;
          const usedSlugs = new Set<string>();
          for (const p of products) {
            const titleVal = (p.title || 'Produit').trim();
            const rawSlugBase = ((p.slug && p.slug.trim()) || titleVal)
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)+/g, '') || `produit-${pOrd + 1}`;
            let slugVal = rawSlugBase;
            let sIdx = 2;
            while (usedSlugs.has(slugVal)) {
              slugVal = `${rawSlugBase}-${sIdx++}`;
            }
            usedSlugs.add(slugVal);
            const imagesArr = Array.isArray(p.images)
              ? p.images
              : typeof p.images_json === 'string'
                ? (() => {
                    try {
                      return JSON.parse(p.images_json);
                    } catch {
                      return [];
                    }
                  })()
                : p.image || p.image_url
                  ? [p.image || p.image_url]
                  : [];
            const tagsArr = Array.isArray(p.tags)
              ? p.tags
              : typeof p.tags_json === 'string'
                ? (() => {
                    try {
                      return JSON.parse(p.tags_json);
                    } catch {
                      return [];
                    }
                  })()
                : [];
            insProd.run(
              p.id || `prod-${siteId}-${Date.now()}-${pOrd++}`,
              siteId,
              titleVal,
              slugVal,
              p.description || '',
              Number(p.price ?? 0),
              p.compare_price != null && p.compare_price !== '' ? Number(p.compare_price) : null,
              p.sku || '',
              Number(p.stock ?? 10),
              JSON.stringify(imagesArr),
              p.category_name || 'E-Bikes',
              p.is_featured ? 1 : 0,
              p.brand_name || '',
              JSON.stringify(tagsArr)
            );
          }
          updatedCollections.push('products');
        }

        db.exec('COMMIT;');
      } catch (err: any) {
        db.exec('ROLLBACK;');
        throw err;
      }

      // Sync to Turso cloud
      if (globalTheme || companyInfo || seoMeta || name) {
        await pushSiteMetaToCloud(db, siteId);
      }
      if (updatedCollections.length > 0) {
        await pushCollectionsToCloud(db, siteId, updatedCollections);
      }

      try {
        const site = db.prepare('SELECT subdomain_slug, custom_domain, template_id FROM site_instances WHERE id = ?').get(siteId) as any;
        if (site) {
          revalidatePath(`/sites/${site.subdomain_slug}`);
          if (site.custom_domain) revalidatePath(`/sites/${site.custom_domain}`);
          revalidatePath(`/sites/${siteId}`);
          if (site.template_id) {
            revalidatePath(`/preview/${site.template_id}`);
            revalidatePath(`/templates/${site.template_id}`);
          }
        }
        revalidatePath('/sites/[slug]', 'page');
        revalidatePath(`/editor/${siteId}`);
        revalidatePath(`/dashboard/sites/${siteId}`);
      } catch {}
    });

    return NextResponse.json({
      success: true,
      message: 'Données métier enregistrées avec succès',
      cloudSync: getCloudSyncStatus(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
