import { NextResponse } from 'next/server';
import { getDb, syncBojejeaSalonSite, syncBojejeaPlumberSite, syncBojejeaFahrradSite } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { hydrateUserSitesFromCloud } from '@/lib/cloud-sync';

// GET: List all sites owned by the authenticated user
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const db = getDb();

    // Auto-heal / synchronize ownership for the user
    if (user.email.toLowerCase() === 'bojejea@gmail.com') {
      syncBojejeaSalonSite(db, user.id);
      syncBojejeaPlumberSite(db, user.id);
      syncBojejeaFahrradSite(db, user.id);
    }

    await hydrateUserSitesFromCloud(db, user.id);

    let query = `
      SELECT s.*, t.name as template_name, t.thumbnail_url as template_thumbnail
      FROM site_instances s
      LEFT JOIN templates t ON s.template_id = t.id
    `;
    const params: any[] = [];

    // Normal client sees only their own sites; Admin sees all
    if (user.role !== 'ADMIN') {
      try {
        db.prepare(`
          UPDATE site_instances 
          SET user_id = ? 
          WHERE user_id IN (SELECT id FROM users WHERE LOWER(email) = LOWER(?))
             OR (LOWER(?) = 'bojejea@gmail.com' AND id IN ('site-bojejea-baron', 'site-bojejea-aquapro', 'site-bojejea-fahrrad'))
        `).run(user.id, user.email, user.email);

        db.prepare(`
          UPDATE orders 
          SET user_id = ? 
          WHERE user_id IN (SELECT id FROM users WHERE LOWER(email) = LOWER(?))
             OR (LOWER(?) = 'bojejea@gmail.com' AND id IN ('ord-bojejea-baron-paid', 'ord-bojejea-aquapro-paid', 'ord-bojejea-fahrrad-paid'))
        `).run(user.id, user.email, user.email);
      } catch {}

      query += ` WHERE (s.user_id = ? OR s.user_id IN (SELECT id FROM users WHERE LOWER(email) = LOWER(?)) OR (LOWER(?) = 'bojejea@gmail.com' AND s.id IN ('site-bojejea-baron', 'site-bojejea-aquapro', 'site-bojejea-fahrrad')))`;
      params.push(user.id, user.email, user.email);
    }

    query += ` ORDER BY s.created_at DESC`;

    const sites = db.prepare(query).all(...params) as any[];

    const formatted = sites.map(s => ({
      ...s,
      globalTheme: s.global_theme_json ? JSON.parse(s.global_theme_json) : {},
      seoMeta: s.seo_meta_json ? JSON.parse(s.seo_meta_json) : {},
      companyInfo: s.company_info_json ? JSON.parse(s.company_info_json) : {}
    }));

    // Overview statistics for dashboard
    const stats = {
      totalSites: formatted.length,
      configuring: formatted.filter(s => s.status === 'CONFIGURING' || s.status === 'DRAFT').length,
      published: formatted.filter(s => s.status === 'PUBLISHED').length,
    };

    return NextResponse.json({ sites: formatted, stats });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
