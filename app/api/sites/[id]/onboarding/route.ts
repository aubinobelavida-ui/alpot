import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import { hydrateSiteFromCloud, pushSiteMetaToCloud, pushPageToCloud } from '@/lib/cloud-sync';

// POST / PUT: Save initial or updated onboarding business info and propagate to site sections
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(siteId, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé à ce site' }, { status: 403 });
    }

    const body = await request.json();
    const { 
      brandName = '', 
      logoUrl = '', 
      phone = '', 
      email = '', 
      address = '', 
      subtitle = 'Beauté & Élégance' 
    } = body;

    const db = getDb();
    await hydrateSiteFromCloud(db, siteId);
    db.exec('BEGIN TRANSACTION;');

    try {
      // 1. Fetch current site instance
      const site = db.prepare('SELECT * FROM site_instances WHERE id = ?').get(siteId) as any;
      if (!site) {
        db.exec('ROLLBACK;');
        return NextResponse.json({ error: 'Site introuvable' }, { status: 404 });
      }

      const existingCompanyInfo = site.company_info_json ? JSON.parse(site.company_info_json) : {};
      const updatedCompanyInfo = {
        ...existingCompanyInfo,
        companyName: brandName || site.name,
        brandName: brandName || site.name,
        logoUrl: logoUrl || existingCompanyInfo.logoUrl || '',
        phone: phone || existingCompanyInfo.phone || '',
        email: email || existingCompanyInfo.email || '',
        address: address || existingCompanyInfo.address || '',
        subtitle: subtitle || existingCompanyInfo.subtitle || 'Beauté & Élégance',
        onboardingCompleted: true,
        updatedAt: new Date().toISOString()
      };

      // 2. Update site_instances
      db.prepare(`
        UPDATE site_instances SET
          name = COALESCE(?, name),
          company_info_json = ?,
          status = CASE WHEN status = 'CONFIGURING' THEN 'ACTIVE' ELSE status END,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(brandName || null, JSON.stringify(updatedCompanyInfo), siteId);

      // 3. Propagate to Header sections
      const headerSections = db.prepare(`
        SELECT id, settings_json FROM site_sections 
        WHERE site_id = ? AND type = 'header'
      `).all(siteId) as any[];

      for (const hSec of headerSections) {
        const s = hSec.settings_json ? JSON.parse(hSec.settings_json) : {};
        if (brandName) s.brandName = brandName;
        if (logoUrl) s.logoUrl = logoUrl;
        if (phone) {
          s.phone = phone;
          s.topBarPhone = phone;
        }
        if (email) {
          s.email = email;
          s.topBarEmail = email;
        }
        db.prepare('UPDATE site_sections SET settings_json = ? WHERE id = ?').run(
          JSON.stringify(s),
          hSec.id
        );
      }

      // 4. Propagate to Footer sections
      const footerSections = db.prepare(`
        SELECT id, settings_json FROM site_sections 
        WHERE site_id = ? AND type = 'salon_footer'
      `).all(siteId) as any[];

      for (const fSec of footerSections) {
        const s = fSec.settings_json ? JSON.parse(fSec.settings_json) : {};
        if (brandName) s.brandName = brandName;
        if (address) s.address = address;
        if (phone) s.phone = phone;
        if (email) s.email = email;
        db.prepare('UPDATE site_sections SET settings_json = ? WHERE id = ?').run(
          JSON.stringify(s),
          fSec.id
        );
      }

      db.exec('COMMIT;');

      // Sync updated identity and pages to Turso cloud
      await pushSiteMetaToCloud(db, siteId);
      const sitePages = db.prepare('SELECT id FROM site_pages WHERE site_id = ?').all(siteId) as any[];
      for (const p of sitePages) {
        await pushPageToCloud(db, siteId, p.id);
      }

      return NextResponse.json({
        success: true,
        companyInfo: updatedCompanyInfo,
        message: 'Informations du salon enregistrées avec succès'
      });
    } catch (err: any) {
      db.exec('ROLLBACK;');
      throw err;
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  return POST(request, context);
}
