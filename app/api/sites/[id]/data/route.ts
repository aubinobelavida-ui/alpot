import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser, verifySiteAccess } from '@/lib/auth';
import { pushCollectionsToCloud, pushEcommerceCollectionsToCloud, hydrateSiteFromCloud, withSiteWriteLock } from '@/lib/cloud-sync';
import { readEcommerceSuite, writeEcommerceCollections } from '@/lib/ecommerce-suite';

// GET: Fetch products, services, store orders and form submissions for a site
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(id, user);

    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const db = getDb();
    await hydrateSiteFromCloud(db, id);
    const products = db.prepare('SELECT * FROM site_products WHERE site_id = ? ORDER BY title ASC').all(id);
    const services = db.prepare('SELECT * FROM site_services WHERE site_id = ? ORDER BY title ASC').all(id);
    const submissions = db.prepare('SELECT * FROM site_form_submissions WHERE site_id = ? ORDER BY created_at DESC').all(id);
    const storeOrders = db.prepare('SELECT * FROM site_store_orders WHERE site_id = ? ORDER BY created_at DESC').all(id);

    return NextResponse.json({ products, services, submissions, storeOrders });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Add new product, service, or handle public storefront order / newsletter / form submission
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { entityType, data } = body;
    const db = getDb();

    // 1. Public Storefront E-Commerce Order Checkout (no dashboard auth required)
    if (entityType === 'store_order') {
      const payload = data || body;
      const items = Array.isArray(payload.items) ? payload.items : [];
      if (items.length === 0) {
        return NextResponse.json({ error: 'Votre panier est vide.' }, { status: 400 });
      }
      const customerName = String(payload.customerName || '').trim();
      const customerEmail = String(payload.customerEmail || '').trim();
      const shippingAddress = String(payload.shippingAddress || '').trim();
      if (!customerName || !customerEmail || !shippingAddress) {
        return NextResponse.json({ error: 'Veuillez renseigner vos nom, e-mail et adresse de livraison.' }, { status: 400 });
      }

      const subtotal = items.reduce(
        (sum: number, it: any) => sum + Number(it.price || 0) * Math.max(1, Number(it.quantity || 1)),
        0
      );
      const shippingCost = payload.shippingCost !== undefined ? Number(payload.shippingCost) : (subtotal >= 150 ? 0 : 29);
      const couponCode = payload.couponCode ? String(payload.couponCode).trim().toUpperCase() : null;
      const discountAmount = Math.max(0, Number(payload.discountAmount || 0));
      const totalAmount = Math.max(0, Math.round((subtotal - discountAmount + shippingCost) * 100) / 100);
      const orderId = `sord-${id}-${Date.now()}`;
      const orderNumber = `CS-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 8999))}`;

      await withSiteWriteLock(id, async () => {
        await hydrateSiteFromCloud(db, id);
        db.prepare(`
          INSERT INTO site_store_orders (
            id, site_id, order_number, customer_name, customer_email, customer_phone, shipping_address,
            items_json, subtotal, shipping_cost, total_amount, currency, payment_method, status, notes, coupon_code, discount_amount
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PAID', ?, ?, ?)
        `).run(
          orderId,
          id,
          orderNumber,
          customerName,
          customerEmail,
          String(payload.customerPhone || '').trim(),
          shippingAddress,
          JSON.stringify(items),
          Math.round(subtotal * 100) / 100,
          shippingCost,
          totalAmount,
          payload.currency || 'EUR',
          payload.paymentMethod || 'card',
          payload.notes || null,
          couponCode,
          discountAmount
        );

        // Safely decrement stock when product matches inside this isolated site
        const decStmt = db.prepare(`
          UPDATE site_products
          SET stock = MAX(0, stock - ?)
          WHERE id = ? AND site_id = ?
        `);
        for (const it of items) {
          if (it.productId) {
            decStmt.run(Math.max(1, Number(it.quantity || 1)), it.productId, id);
          }
        }

        // Update coupon usage & abandoned cart recovery status when applicable
        const touchedEcomKeys: string[] = [];
        try {
          const suite = readEcommerceSuite(db, id);
          if (couponCode) {
            const nextCoupons = suite.coupons.map((c) =>
              c.code.toUpperCase() === couponCode ? { ...c, usedCount: Number(c.usedCount || 0) + 1 } : c
            );
            writeEcommerceCollections(db, id, { coupons: nextCoupons });
            touchedEcomKeys.push('coupons');
          }
          if (payload.sessionId) {
            const sid = String(payload.sessionId);
            const hasCart = suite.abandonedCarts.some((a) => a.sessionId === sid);
            if (hasCart) {
              const nextCarts = suite.abandonedCarts.map((a) =>
                a.sessionId === sid ? { ...a, status: 'RECOVERED' as const, lastActivityAt: new Date().toISOString() } : a
              );
              writeEcommerceCollections(db, id, { abandonedCarts: nextCarts });
              touchedEcomKeys.push('abandonedCarts');
            }
          }
        } catch {}

        await pushCollectionsToCloud(db, id, ['storeOrders', 'products']);
        if (touchedEcomKeys.length > 0) {
          await pushEcommerceCollectionsToCloud(db, id, touchedEcomKeys);
        }
      });

      return NextResponse.json({
        success: true,
        orderId,
        orderNumber,
        totalAmount,
        message: 'Commande enregistrée avec succès'
      });
    }

    // 2. Public Newsletter signup (no auth required)
    if (entityType === 'newsletter') {
      const payload = data || body;
      const email = String(payload.email || '').trim();
      if (!email || !email.includes('@')) {
        return NextResponse.json({ error: 'Adresse e-mail invalide.' }, { status: 400 });
      }
      db.prepare(`
        INSERT INTO site_form_submissions (id, site_id, form_type, name, email, message, payload_json)
        VALUES (?, ?, 'newsletter', 'Abonné Newsletter', ?, 'Inscription à la newsletter boutique', ?)
      `).run(`nl-${Date.now()}`, id, email, JSON.stringify({ email }));
      return NextResponse.json({ success: true, message: 'Inscription confirmée !' });
    }

    // 3. Public contact / quote form submission (does not require auth!)
    if (entityType === 'form_submission' || body.type === 'contact_form') {
      const payload = entityType === 'form_submission' ? (data || {}) : body;
      const subId = `lead-${Date.now()}`;
      const clientName = (payload.name || '').trim() || 'Client site vitrine';
      const clientEmail = (payload.email || '').trim();
      const clientPhone = (payload.phone || '').trim() || 'Non renseigné';
      const message = (payload.message || '').trim();

      db.prepare(`
        INSERT INTO site_form_submissions (id, site_id, form_type, name, email, phone, message, payload_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        subId,
        id,
        payload.form_type || body.type || 'contact_form',
        clientName,
        clientEmail,
        clientPhone,
        message,
        JSON.stringify(payload)
      );

      // Mirror incoming quote/contact request into site_bookings so it appears live in Owner Space
      try {
        const bookingId = `bk-lead-${Date.now()}`;
        const todayIso = new Date().toISOString().slice(0, 10);
        db.prepare(`
          INSERT INTO site_bookings (
            id, site_id, service_id, service_title, team_member_id, team_member_name,
            client_name, client_email, client_phone, booking_date, booking_time, duration_minutes,
            total_price, currency, status, notes
          ) VALUES (?, ?, NULL, ?, NULL, ?, ?, ?, ?, ?, '09:00', 60, 0, 'EUR', 'PENDING', ?)
        `).run(
          bookingId,
          id,
          'Demande de devis',
          'À assigner',
          clientName,
          clientEmail,
          clientPhone,
          todayIso,
          message || 'Demande envoyée depuis le formulaire en ligne.'
        );
      } catch (bkErr) {
        console.warn('Mirror booking quote notice:', bkErr);
      }

      return NextResponse.json({ success: true, message: 'Message transmis avec succès' });
    }

    // Other entities (products, services) require ownership
    const user = await getCurrentUser();
    const hasAccess = await verifySiteAccess(id, user);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    if (entityType === 'product') {
      const prodId = `prod-${Date.now()}`;
      await withSiteWriteLock(id, async () => {
        await hydrateSiteFromCloud(db, id);
        db.prepare(`
          INSERT INTO site_products (id, site_id, title, slug, description, price, compare_price, sku, stock, images_json, category_name, is_featured)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          prodId,
          id,
          data.title,
          data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          data.description || '',
          Number(data.price || 0),
          data.compare_price != null ? Number(data.compare_price) : null,
          data.sku || '',
          Number(data.stock ?? 10),
          JSON.stringify(data.image ? [data.image] : (Array.isArray(data.images) ? data.images : [])),
          data.category_name || 'Boutique',
          data.is_featured ? 1 : 0
        );
        await pushCollectionsToCloud(db, id, ['products']);
      });
      return NextResponse.json({ success: true, productId: prodId });
    }

    if (entityType === 'service') {
      const srvId = `srv-${Date.now()}`;
      db.prepare(`
        INSERT INTO site_services (id, site_id, title, description, icon, price_starting_at, duration)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        srvId,
        id,
        data.title,
        data.description || '',
        data.icon || 'Star',
        data.price_starting_at || null,
        data.duration || ''
      );
      return NextResponse.json({ success: true, serviceId: srvId });
    }

    return NextResponse.json({ error: 'Type d’entité non supporté' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PATCH: Update store order status (Owner Space) with Turso sync
export async function PATCH(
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
    const { orderId, status } = body;
    const allowedStatuses = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!orderId || !allowedStatuses.includes(String(status))) {
      return NextResponse.json({ error: 'Paramètres de commande invalides' }, { status: 400 });
    }

    const db = getDb();
    await withSiteWriteLock(siteId, async () => {
      await hydrateSiteFromCloud(db, siteId);
      db.prepare(`
        UPDATE site_store_orders
        SET status = ?
        WHERE id = ? AND site_id = ?
      `).run(String(status), String(orderId), siteId);
      await pushCollectionsToCloud(db, siteId, ['storeOrders']);
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
