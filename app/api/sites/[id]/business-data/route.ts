import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';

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
      services, 
      teamMembers, 
      openingHours, 
      galleryItems, 
      globalTheme, 
      companyInfo,
      seoMeta 
    } = body;

    const db = getDb();
    db.exec('BEGIN TRANSACTION;');

    try {
      // 1. Update Global Theme & Identity if provided
      if (globalTheme || companyInfo || seoMeta) {
        db.prepare(`
          UPDATE site_instances SET
            global_theme_json = COALESCE(?, global_theme_json),
            company_info_json = COALESCE(?, company_info_json),
            seo_meta_json = COALESCE(?, seo_meta_json),
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(
          globalTheme ? JSON.stringify(globalTheme) : null,
          companyInfo ? JSON.stringify(companyInfo) : null,
          seoMeta ? JSON.stringify(seoMeta) : null,
          siteId
        );
      }

      // 2. Replace Services if provided
      if (Array.isArray(services)) {
        db.prepare('DELETE FROM site_services WHERE site_id = ?').run(siteId);
        const insSrv = db.prepare(`
          INSERT INTO site_services (id, site_id, title, description, icon, price_starting_at, duration, category_name, duration_minutes, is_featured)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
            s.is_featured ? 1 : 0
          );
        }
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
      }

      db.exec('COMMIT;');

      try {
        const site = db.prepare('SELECT subdomain_slug, custom_domain FROM site_instances WHERE id = ?').get(siteId) as any;
        if (site) {
          revalidatePath(`/sites/${site.subdomain_slug}`);
          if (site.custom_domain) revalidatePath(`/sites/${site.custom_domain}`);
          revalidatePath(`/sites/${siteId}`);
        }
        revalidatePath(`/editor/${siteId}`);
        revalidatePath(`/dashboard/sites/${siteId}`);
      } catch {}

      return NextResponse.json({ success: true, message: 'Données métier enregistrées avec succès' });
    } catch (err: any) {
      db.exec('ROLLBACK;');
      throw err;
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
