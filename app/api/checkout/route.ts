import { NextResponse } from 'next/server';
import { getDb, getDemoProductsForTemplate, getDemoServicesForTemplate } from '@/lib/db';
import { getCurrentUser, hashPassword, signToken } from '@/lib/auth';
import { pushSiteMetaToCloud, pushPageToCloud, pushCollectionsToCloud } from '@/lib/cloud-sync';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, promoCode, userCredentials, siteCustomNames } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Le panier est vide' }, { status: 400 });
    }

    const db = getDb();
    let user = await getCurrentUser();
    const cookieStore = await cookies();

    // If user is not logged in, auto-create account or login with provided credentials
    if (!user) {
      if (!userCredentials?.email || !userCredentials?.password || !userCredentials?.fullName) {
        return NextResponse.json({
          error: 'Veuillez vous connecter ou renseigner vos coordonnées pour finaliser l’achat'
        }, { status: 401 });
      }

      const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(userCredentials.email.toLowerCase().trim()) as any;
      if (existingUser) {
        // Log in the existing user
        user = {
          id: existingUser.id,
          email: existingUser.email,
          fullName: existingUser.full_name,
          role: existingUser.role
        };
      } else {
        // Auto-create new client account
        const newUserId = `user-${Date.now()}`;
        db.prepare(`
          INSERT INTO users (id, email, password_hash, full_name, role)
          VALUES (?, ?, ?, ?, 'CLIENT')
        `).run(
          newUserId,
          userCredentials.email.toLowerCase().trim(),
          hashPassword(userCredentials.password),
          userCredentials.fullName
        );

        user = {
          id: newUserId,
          email: userCredentials.email.toLowerCase().trim(),
          fullName: userCredentials.fullName,
          role: 'CLIENT'
        };
      }

      // Set cookie session
      const token = signToken(user);
      cookieStore.set('helpot_session', token, {
        httpOnly: true,
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7
      });
    }

    // Calculate total amount with templates from DB
    let subtotal = 0;
    const templateRows: any[] = [];
    for (const item of items) {
      const tpl = db.prepare('SELECT * FROM templates WHERE id = ?').get(item.templateId) as any;
      if (tpl) {
        subtotal += tpl.price;
        templateRows.push(tpl);
      }
    }

    let discount = 0;
    if (promoCode?.toUpperCase() === 'WELCOME10') discount = subtotal * 0.10;
    if (promoCode?.toUpperCase() === 'HELPOT20') discount = subtotal * 0.20;
    const totalAmount = Math.max(0, subtotal - discount);

    // Create Order
    const orderId = `ord-${Date.now()}`;
    const paymentIntentId = `pi_mock_${Math.random().toString(36).substring(2, 12)}`;

    db.prepare(`
      INSERT INTO orders (id, user_id, total_amount, currency, status, payment_gateway, payment_intent_id, promo_code)
      VALUES (?, ?, ?, 'EUR', 'PAID', 'stripe_mock', ?, ?)
    `).run(orderId, user.id, totalAmount, paymentIntentId, promoCode || null);

    // Deep-clone and provision independent site instance for each purchased template
    const createdSites: any[] = [];

    for (const tpl of templateRows) {
      const orderItemId = `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      db.prepare(`
        INSERT INTO order_items (id, order_id, template_id, unit_price)
        VALUES (?, ?, ?, ?)
      `).run(orderItemId, orderId, tpl.id, tpl.price);

      // Unique site instance
      const siteId = `site-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const customName = siteCustomNames?.[tpl.id] || tpl.name.split('—')[0].trim() || 'Mon Nouveau Site';
      const cleanSlug = customName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const uniqueSubdomain = `${cleanSlug}-${Math.floor(100 + Math.random() * 900)}`;

      const defaultThemeJson = tpl.id === 'tpl-aqua-pro-plombier'
        ? JSON.stringify({
            primaryColor: '#008bd2',
            secondaryColor: '#052c52',
            accentColor: '#f29100',
            buttonColor: '#f29100',
            buttonTextColor: '#ffffff',
            fontFamily: 'Montserrat',
            bodyFont: 'Inter',
            borderRadius: '12px',
            currency: 'EUR',
            dashboardLayout: 'studio'
          })
        : tpl.id === 'tpl-fahrrad-franke'
          ? JSON.stringify({
              primaryColor: '#F28611',
              secondaryColor: '#0B131E',
              accentColor: '#F59E0B',
              buttonColor: '#F28611',
              buttonTextColor: '#ffffff',
              fontFamily: 'Montserrat',
              bodyFont: 'Inter',
              borderRadius: '12px',
              currency: 'EUR',
              dashboardLayout: 'studio'
            })
          : JSON.stringify({ primaryColor: '#2563eb', secondaryColor: '#0f172a', font: 'Inter', radius: '8px' });

      const defaultCompanyJson = tpl.id === 'tpl-aqua-pro-plombier'
        ? JSON.stringify({
            companyName: customName,
            brandName: customName,
            subtitle: 'PLOMBERIE & CHAUFFAGE',
            email: user.email,
            phone: '06 12 34 56 78',
            address: '12 Rue des Artisans, 75000 Paris'
          })
        : tpl.id === 'tpl-fahrrad-franke'
          ? JSON.stringify({
              companyName: customName,
              brandName: customName,
              subtitle: 'E-BIKES & CYCLES PREMIUM',
              email: user.email,
              phone: '+33 1 84 60 22 90',
              address: '48 Avenue de la République, 75011 Paris',
              logoUrl: '/images/fahrrad/cycle-store-logo.svg'
            })
          : JSON.stringify({ companyName: customName, email: user.email, phone: '' });

      db.prepare(`
        INSERT INTO site_instances (
          id, user_id, template_id, order_item_id, name, subdomain_slug,
          status, type, global_theme_json, seo_meta_json, company_info_json
        ) VALUES (?, ?, ?, ?, ?, ?, 'CONFIGURING', ?, ?, ?, ?)
      `).run(
        siteId,
        user.id,
        tpl.id,
        orderItemId,
        customName,
        uniqueSubdomain,
        tpl.type,
        defaultThemeJson,
        JSON.stringify({ title: `${customName} — Site Officiel`, description: tpl.headline || '' }),
        defaultCompanyJson
      );

      // Deep clone blueprint pages & sections
      const blueprintPages = db.prepare('SELECT * FROM template_blueprint_pages WHERE template_id = ? ORDER BY sort_order ASC').all(tpl.id) as any[];
      const createdPageIds: string[] = [];

      let pIdx = 0;
      for (const bp of blueprintPages) {
        const pageId = `page-${siteId}-${bp.slug || 'home'}`;
        createdPageIds.push(pageId);
        db.prepare(`
          INSERT INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published)
          VALUES (?, ?, ?, ?, ?, ?, 1)
        `).run(pageId, siteId, bp.slug, bp.title, bp.is_home, pIdx++);

        // Clone sections
        const sections = JSON.parse(bp.sections_json || '[]');
        let sIdx = 0;
        for (const s of sections) {
          db.prepare(`
            INSERT INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            `sec-${pageId}-${sIdx}`,
            pageId,
            siteId,
            s.type,
            s.name,
            sIdx,
            0,
            JSON.stringify(s.settings || {}),
            JSON.stringify(s.styles || {})
          );
          sIdx++;
        }
      }

      // Provision sample business data tailored to the template theme
      const demoProds = getDemoProductsForTemplate(tpl.id);
      const demoSrvs = getDemoServicesForTemplate(tpl.id);

      if (tpl.type === 'ECOMMERCE' || tpl.type === 'HYBRID') {
        const insertProd = db.prepare(`
          INSERT INTO site_products (id, site_id, title, slug, description, price, compare_price, sku, stock, is_featured, images_json, category_name)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        for (const p of demoProds) {
          insertProd.run(
            `prod-${siteId}-${p.slug || Math.random().toString(36).substring(2, 6)}`,
            siteId,
            p.title,
            p.slug,
            p.description,
            p.price,
            p.compare_price ?? null,
            p.sku || '',
            p.stock ?? 10,
            p.is_featured ?? 1,
            JSON.stringify([p.image]),
            p.category_name
          );
        }
      } else {
        const insertSrv = db.prepare(`
          INSERT INTO site_services (id, site_id, title, description, icon, price_starting_at, duration, category_name, duration_minutes, is_featured, image_url)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        for (const s of demoSrvs) {
          insertSrv.run(
            `srv-${siteId}-${Math.random().toString(36).substring(2, 6)}`,
            siteId,
            s.title,
            s.description,
            s.icon,
            s.price_starting_at,
            s.duration,
            s.category_name || 'Prestation',
            s.duration_minutes || 60,
            s.is_featured ?? 1,
            s.image_url || ''
          );
        }

        if (tpl.id === 'tpl-aqua-pro-plombier') {
          db.prepare(`
            INSERT OR IGNORE INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published)
            VALUES
            (?, ?, 'Sophie Martin', 5, 'Intervention rapide et travail impeccable. Je recommande vivement !', 'Il y a 2 jours', 'Dépannage plomberie', 1),
            (?, ?, 'Thomas Dubois', 5, 'Très professionnel, prix raisonnable et conseils au top.', 'Il y a 1 semaine', 'Installation sanitaire', 1),
            (?, ?, 'Isabelle Bernard', 5, 'Un vrai professionnel, à l’écoute et très efficace.', 'Il y a 2 semaines', 'Chauffe-eau', 1)
          `).run(`rev-${siteId}-1`, siteId, `rev-${siteId}-2`, siteId, `rev-${siteId}-3`, siteId);

          db.prepare(`
            INSERT OR IGNORE INTO site_gallery_items (id, site_id, title, category, image_url, sort_order)
            VALUES
            (?, ?, 'Rénovation salle de bain contemporaine', 'Sanitaire', '/images/plombier/about-bathroom.png', 1),
            (?, ?, 'Remplacement robinetterie chrome', 'Dépannage', '/images/plombier/hero-faucet.png', 2),
            (?, ?, 'Installation chauffe-eau haute capacité', 'Chauffe-eau', '/images/plombier/service-chauffe-eau.png', 3),
            (?, ?, 'Pose radiateur colonne basse consommation', 'Chauffage', '/images/plombier/service-chauffage.png', 4)
          `).run(`gal-${siteId}-1`, siteId, `gal-${siteId}-2`, siteId, `gal-${siteId}-3`, siteId, `gal-${siteId}-4`, siteId);

          db.prepare(`
            INSERT OR IGNORE INTO site_team_members (id, site_id, name, role, bio, avatar_url, specialties_json, is_active, sort_order)
            VALUES
            (?, ?, 'Marc Lefèvre', 'Plombier-Chauffagiste Senior', 'Dépannage urgence, recherche de fuite et chauffe-eau.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80', '["Dépannage urgence", "Recherche de fuite", "Chauffe-eau"]', 1, 1),
            (?, ?, 'Karim Benali', 'Spécialiste Sanitaire & Rénovation', 'Salles de bain contemporaines, robinetterie et sanitaires.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80', '["Salles de bain", "Robinetterie", "Douches"]', 1, 2),
            (?, ?, 'Lucas Morel', 'Technicien Chauffage & PAC', 'Radiateurs, chaudières et entretien annuel.', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80', '["Radiateurs", "Chaudières", "Entretien"]', 1, 3)
          `).run(`team-${siteId}-1`, siteId, `team-${siteId}-2`, siteId, `team-${siteId}-3`, siteId);
        }
      }

      // Sync newly provisioned site, pages, and initial collections to Turso cloud
      await pushSiteMetaToCloud(db, siteId);
      for (const pid of createdPageIds) {
        await pushPageToCloud(db, siteId, pid);
      }
      await pushCollectionsToCloud(db, siteId, ['services', 'teamMembers', 'galleryItems', 'reviews', 'products']);

      createdSites.push({
        siteId,
        name: customName,
        subdomain: uniqueSubdomain,
        templateName: tpl.name
      });
    }

    return NextResponse.json({
      success: true,
      orderId,
      totalAmount,
      createdSites,
      message: 'Achat validé avec succès. Vos espaces de travail sont prêts !'
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
