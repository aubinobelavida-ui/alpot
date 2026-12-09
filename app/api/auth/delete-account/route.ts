import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { deleteAllSiteDataFromCloud } from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Session non authentifiée' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { confirmation } = body;

    if (confirmation !== 'SUPPRIMER') {
      return NextResponse.json(
        { error: 'Confirmation invalide. Vous devez saisir « SUPPRIMER » pour valider la demande.' },
        { status: 400 }
      );
    }

    const db = getDb();

    // Start transaction to erase all user data according to GDPR Art. 17
    db.exec('BEGIN TRANSACTION;');

    try {
      // 1. Identify all sites owned by this user
      const ownedSites = db.prepare(`
        SELECT id FROM site_instances 
        WHERE user_id = ? 
           OR LOWER(user_id) IN (SELECT LOWER(id) FROM users WHERE LOWER(email) = LOWER(?))
           OR (? = 'bojejea@gmail.com' AND id IN ('site-bojejea-baron', 'site-bojejea-aquapro'))
      `).all(user.id, user.email, user.email.toLowerCase()) as { id: string }[];

      const siteIds = ownedSites.map(s => s.id);

      for (const siteId of siteIds) {
        // Delete child tables for each site (including compartmentalized media)
        db.prepare('DELETE FROM site_media WHERE site_id = ?').run(siteId);
        db.prepare('DELETE FROM site_bookings WHERE site_id = ?').run(siteId);
        db.prepare('DELETE FROM site_services WHERE site_id = ?').run(siteId);
        db.prepare('DELETE FROM site_team_members WHERE site_id = ?').run(siteId);
        db.prepare('DELETE FROM site_gallery_items WHERE site_id = ?').run(siteId);
        db.prepare('DELETE FROM site_reviews WHERE site_id = ?').run(siteId);
        db.prepare('DELETE FROM site_opening_hours WHERE site_id = ?').run(siteId);
        db.prepare('DELETE FROM site_sections WHERE site_id = ?').run(siteId);
        db.prepare('DELETE FROM site_pages WHERE site_id = ?').run(siteId);
        db.prepare('DELETE FROM site_instances WHERE id = ?').run(siteId);
      }

      // 2. Delete user's orders & order items
      const userOrders = db.prepare('SELECT id FROM orders WHERE user_id = ?').all(user.id) as { id: string }[];
      for (const ord of userOrders) {
        db.prepare('DELETE FROM order_items WHERE order_id = ?').run(ord.id);
        db.prepare('DELETE FROM orders WHERE id = ?').run(ord.id);
      }

      // 3. Delete the user account record
      db.prepare('DELETE FROM users WHERE id = ? OR LOWER(email) = LOWER(?)').run(user.id, user.email);

      db.exec('COMMIT;');

      // 4. Purge cloud tables (including cloud_site_media) on Turso
      for (const siteId of siteIds) {
        await deleteAllSiteDataFromCloud(siteId);
      }

      // 5. Clear authentication session cookie
      const cookieStore = await cookies();
      cookieStore.delete('helpot_session');

      return NextResponse.json({
        success: true,
        message: 'Votre compte et l’ensemble de vos données associées ont été définitivement effacés conformément au RGPD.'
      });
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  } catch (error: any) {
    console.error('GDPR account deletion error:', error);
    return NextResponse.json({ error: error.message || 'Erreur lors de la suppression' }, { status: 500 });
  }
}
