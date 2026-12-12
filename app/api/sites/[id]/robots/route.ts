import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { hydrateSiteFromCloud } from '@/lib/cloud-sync';
import { readEcommerceSuite } from '@/lib/ecommerce-suite';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: siteId } = await params;
    const db = getDb();
    await hydrateSiteFromCloud(db, siteId);
    const site = db.prepare('SELECT company_info_json FROM site_instances WHERE id = ?').get(siteId) as any;
    let companyInfo = {};
    try {
      if (site?.company_info_json) companyInfo = JSON.parse(site.company_info_json);
    } catch {}

    const suite = readEcommerceSuite(db, siteId, companyInfo);
    const robotsTxt =
      suite?.storeSettings?.seo?.robotsTxt ||
      'User-agent: *\nAllow: /\nDisallow: /dashboard/\nDisallow: /editor/\nDisallow: /api/';

    return new NextResponse(robotsTxt, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    });
  } catch {
    return new NextResponse('User-agent: *\nAllow: /\n', {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}
