const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'helpot.db');
const db = new DatabaseSync(dbPath);

console.log('--- Initialisation & Synchronisation des modules Salon & HairStudio ---');

// 1. Create tables if not exist
db.exec(`
  CREATE TABLE IF NOT EXISTS site_team_members (
    id TEXT PRIMARY KEY,
    site_id TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    bio TEXT,
    avatar_url TEXT,
    specialties_json TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS site_bookings (
    id TEXT PRIMARY KEY,
    site_id TEXT NOT NULL,
    service_id TEXT,
    service_title TEXT NOT NULL,
    team_member_id TEXT,
    team_member_name TEXT,
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    booking_date TEXT NOT NULL,
    booking_time TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 45,
    total_price REAL NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'EUR',
    status TEXT NOT NULL DEFAULT 'CONFIRMED',
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS site_opening_hours (
    id TEXT PRIMARY KEY,
    site_id TEXT NOT NULL,
    day_of_week TEXT NOT NULL,
    is_open INTEGER NOT NULL DEFAULT 1,
    open_time TEXT DEFAULT '09:00',
    close_time TEXT DEFAULT '19:30',
    sort_order INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS site_gallery_items (
    id TEXT PRIMARY KEY,
    site_id TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Réalisations',
    image_url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS site_reviews (
    id TEXT PRIMARY KEY,
    site_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5,
    comment TEXT NOT NULL,
    date TEXT DEFAULT 'Récemment',
    service_name TEXT,
    is_published INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
  );
`);

try { db.exec('ALTER TABLE site_services ADD COLUMN category_name TEXT DEFAULT "Coiffure & Soin";'); } catch { }
try { db.exec('ALTER TABLE site_services ADD COLUMN duration_minutes INTEGER DEFAULT 45;'); } catch { }
try { db.exec('ALTER TABLE site_services ADD COLUMN is_featured INTEGER DEFAULT 0;'); } catch { }
try { db.exec('ALTER TABLE site_services ADD COLUMN image_url TEXT;'); } catch { }

// 2. Provision the Hair Salon site instance ("site-hairstudio-demo")
const salonSiteId = 'site-hairstudio-demo';
db.prepare(`
  INSERT OR REPLACE INTO site_instances (
    id, user_id, template_id, name, subdomain_slug, status, type,
    global_theme_json, seo_meta_json, company_info_json
  ) VALUES (
    ?, 'user-demo-1', 'tpl-luxe-barber', 'HairStudio — Salon de Coiffure & Beauté', 'hairstudio-paris', 'CONFIGURING', 'SERVICE_SHOWCASE',
    ?, ?, ?
  )
`).run(
  salonSiteId,
  JSON.stringify({
    primaryColor: '#c5a880',
    secondaryColor: '#0f172a',
    accentColor: '#d97706',
    fontFamily: 'Playfair Display',
    bodyFont: 'Inter',
    buttonStyle: 'rounded-xl',
    borderRadius: '12px',
    currency: 'EUR',
    languages: ['fr', 'en'],
    timezone: 'Europe/Paris'
  }),
  JSON.stringify({
    title: 'L’Atelier BARON — Salon de Coiffure & Barbier d’Exception à Paris',
    description: 'Prenez rendez-vous en ligne chez L’Atelier BARON. Coupes ciseaux de précision, rasage traditionnel au coupe-chou, soins capillaires et coloration sur-mesure.'
  }),
  JSON.stringify({
    phone: '01 42 68 00 00',
    email: 'contact@latelier-baron.fr',
    address: '18 Rue Royale, 75008 Paris',
    instagram: 'https://instagram.com/latelierbaron'
  })
);

// 3. Provision the 4 Hair Salon Pages with the 9 blocks
const salonPages = [
  {
    slug: '',
    title: 'Accueil',
    is_home: 1,
    sections: [
      {
        type: 'header',
        name: '01. En-tête & Navigation',
        settings: {
          brandName: 'L’Atelier BARON',
          navLinks: [
            { label: 'Accueil', url: '/' },
            { label: 'Prestations & Tarifs', url: '/soins' },
            { label: 'Notre Équipe', url: '/equipe' },
            { label: 'Réservation', url: '/reservation' }
          ],
          ctaButtonText: 'Prendre Rendez-vous'
        },
        styles: { bgColor: '#ffffff', textColor: '#0f172a' }
      },
      {
        type: 'hero',
        name: '02. Hero / Grande Bannière',
        settings: {
          enableCarousel: true,
          titlePrefix: 'Révélez votre',
          titleAccent: 'beauté',
          title: 'Révélez votre beauté',
          subtitle: 'Un salon de coiffure d’exception pour sublimer votre style.',
          ctaPrimaryText: 'Prendre rendez-vous',
          ctaPrimaryLink: '/reservation',
          slide1ImageUrl: '/images/slides/slide-1.png',
          slide2TitlePrefix: 'L’Excellence du Soin',
          slide2TitleAccent: '& de l’Élégance',
          slide2Subtitle: 'Des coupes d’art, balayages lumineux et rituels personnalisés pour magnifier votre allure.',
          slide2CtaText: 'Découvrir nos rituels',
          slide2CtaLink: '#prestations',
          slide2ImageUrl: '/images/slides/slide-2.png',
          bgImageUrl: '/images/slides/slide-1.png'
        },
        styles: { paddingTop: '80px', paddingBottom: '80px', textColor: '#0f172a' }
      },
      {
        type: 'presentation',
        name: '03. Présentation du Salon',
        settings: {
          tagline: 'NOTRE MAISON & PHILOSOPHIE',
          heading: 'Un salon d’artisanat dédié à l’élégance',
          description: 'Né de la passion du geste juste et des finitions soignées, notre salon associe les techniques séculaires de barbier au savoir-faire contemporain de la haute coiffure.',
          imageUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1000&q=80'
        },
        styles: { bgColor: '#f8fafc', paddingTop: '80px', paddingBottom: '80px' }
      },
      {
        type: 'services_featured',
        name: '04. Prestations Vedettes & Tarifs',
        settings: {
          tagline: 'CARTE DES SOINS',
          heading: 'Nos Prestations Vedettes',
          description: 'Chaque prestation débute par un diagnostic morphologique et un shampoing massant relaxant.'
        },
        styles: { bgColor: '#ffffff', paddingTop: '80px', paddingBottom: '80px' }
      },
      {
        type: 'gallery',
        name: '05. Galerie Photos des Réalisations',
        settings: {
          tagline: 'AVANT / APRÈS & CRÉATIONS',
          heading: 'Nos Réalisations au Salon',
          description: 'Découvrez les coupes et métamorphoses signées par nos coiffeurs.'
        },
        styles: { bgColor: '#f8fafc', paddingTop: '80px', paddingBottom: '80px' }
      },
      {
        type: 'team',
        name: '06. Notre Équipe de Coiffeurs',
        settings: {
          tagline: 'EXPERTS PASSIONNÉS',
          heading: 'Rencontrez Nos Maîtres Artisans',
          description: 'Une équipe de coiffeurs et barbiers dévoués à la mise en valeur de votre personnalité.'
        },
        styles: { bgColor: '#ffffff', paddingTop: '80px', paddingBottom: '80px' }
      },
      {
        type: 'testimonials',
        name: '07. Témoignages & Avis Clients',
        settings: {
          tagline: 'AVIS CERTIFIÉS GOOGLE (4.9/5)',
          heading: 'Ce que nos clients fidèles disent de nous'
        },
        styles: { bgColor: '#f8fafc', paddingTop: '80px', paddingBottom: '80px' }
      },
      {
        type: 'cta_banner',
        name: '08. Appel à l’Action (Réservation)',
        settings: {
          title: 'Envie d’une coupe parfaite ou d’un rasage d’exception ?',
          subtitle: 'Choisissez votre coiffeur préféré et confirmez votre réservation en moins de 2 minutes.',
          buttonText: 'Prendre rendez-vous en ligne'
        },
        styles: { bgColor: '#18181b', textColor: '#ffffff', paddingTop: '75px', paddingBottom: '75px' }
      },
      {
        type: 'salon_footer',
        name: '09. Coordonnées & Horaires',
        settings: {
          copyright: '© 2026 L’Atelier BARON. Tous droits réservés.',
          phone: '01 42 68 00 00',
          email: 'contact@latelier-baron.fr',
          address: '18 Rue Royale, 75008 Paris'
        },
        styles: { bgColor: '#0f172a', textColor: '#94a3b8' }
      }
    ]
  },
  {
    slug: 'soins',
    title: 'Prestations & Tarifs',
    is_home: 0,
    sections: [
      {
        type: 'header',
        name: '01. En-tête & Navigation',
        settings: { brandName: 'L’Atelier BARON' },
        styles: { bgColor: '#ffffff', textColor: '#0f172a' }
      },
      {
        type: 'services_featured',
        name: 'Carte Complète des Prestations',
        settings: { tagline: 'AU MENU', heading: 'Coupe, Barbe & Rituels Botaniques' },
        styles: { bgColor: '#ffffff', paddingTop: '70px', paddingBottom: '70px' }
      },
      {
        type: 'salon_footer',
        name: '09. Coordonnées & Horaires',
        settings: { copyright: '© 2026 L’Atelier BARON. Tous droits réservés.' },
        styles: { bgColor: '#0f172a', textColor: '#94a3b8' }
      }
    ]
  },
  {
    slug: 'equipe',
    title: 'Notre Équipe',
    is_home: 0,
    sections: [
      {
        type: 'header',
        name: '01. En-tête & Navigation',
        settings: { brandName: 'L’Atelier BARON' },
        styles: { bgColor: '#ffffff', textColor: '#0f172a' }
      },
      {
        type: 'team',
        name: 'Grille des Coiffeurs & Barbiers',
        settings: { tagline: 'NOTRE ÉQUIPE', heading: 'Rencontrez Nos Maîtres Artisans' },
        styles: { bgColor: '#ffffff', paddingTop: '70px', paddingBottom: '70px' }
      },
      {
        type: 'salon_footer',
        name: '09. Coordonnées & Horaires',
        settings: { copyright: '© 2026 L’Atelier BARON. Tous droits réservés.' },
        styles: { bgColor: '#0f172a', textColor: '#94a3b8' }
      }
    ]
  },
  {
    slug: 'reservation',
    title: 'Prendre Rendez-vous',
    is_home: 0,
    sections: [
      {
        type: 'header',
        name: '01. En-tête & Navigation',
        settings: { brandName: 'L’Atelier BARON' },
        styles: { bgColor: '#ffffff', textColor: '#0f172a' }
      },
      {
        type: 'booking_engine',
        name: 'Module Interactif de Réservation (7 étapes)',
        settings: {
          heading: 'Réservez votre créneau en ligne',
          subtitle: 'Parcours en 7 étapes : prestation, coiffeur, date et créneau en direct.'
        },
        styles: { bgColor: '#f8fafc', paddingTop: '60px', paddingBottom: '80px' }
      },
      {
        type: 'salon_footer',
        name: '09. Coordonnées & Horaires',
        settings: { copyright: '© 2026 L’Atelier BARON. Tous droits réservés.' },
        styles: { bgColor: '#0f172a', textColor: '#94a3b8' }
      }
    ]
  }
];

let pOrder = 0;
for (const p of salonPages) {
  const pageId = `page-${salonSiteId}-${p.slug || 'home'}`;
  db.prepare(`
    INSERT OR REPLACE INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `).run(pageId, salonSiteId, p.slug, p.title, p.is_home, pOrder++);

  let sOrder = 0;
  for (const s of p.sections) {
    db.prepare(`
      INSERT OR REPLACE INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
      `sec-${pageId}-${sOrder}`,
      pageId,
      salonSiteId,
      s.type,
      s.name,
      sOrder++,
      JSON.stringify(s.settings || {}),
      JSON.stringify(s.styles || {})
    );
  }
}

// 4. Seed Services
db.prepare(`
  INSERT OR REPLACE INTO site_services (id, site_id, title, description, icon, price_starting_at, duration, category_name, duration_minutes, is_featured, image_url)
  VALUES
  ('srv-baron-1', ?, 'Coupe Femme', 'Diagnostic personnalisé, shampoing relaxant, coupe ciseaux et brushing glamour.', 'Scissors', 45, '45 min', 'Femme', 45, 1, 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=600&q=80'),
  ('srv-baron-2', ?, 'Coupe Homme', 'Coupe ciseaux ou tondeuse, finition nuque au rasoir, coiffage texturé.', 'Scissors', 35, '35 min', 'Homme', 35, 1, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80'),
  ('srv-baron-3', ?, 'Coupe Enfant', 'Coupe adaptée aux plus jeunes dans un cadre doux, dynamique et rassurant.', 'Sparkles', 25, '30 min', 'Enfant', 30, 1, 'https://images.unsplash.com/photo-1543332164-6e82f355badc?auto=format&fit=crop&w=600&q=80'),
  ('srv-baron-4', ?, 'Coiffure de Mariée', 'Essai préalable, chignon d’art, tressage haute couture et pose d’ornements.', 'Award', 80, '1h 30 min', 'Mariage', 90, 1, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80'),
  ('srv-baron-5', ?, 'Coloration', 'Coloration végétale ou brillance éclatante sans ammoniaque pour des reflets riches.', 'Palette', 60, '1h 00 min', 'Couleur', 60, 1, 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=600&q=80'),
  ('srv-baron-6', ?, 'Balayage', 'Éclaircissement fondu sur-mesure pour un effet soleil naturel et lumineux.', 'Sparkles', 70, '1h 15 min', 'Éclaircissement', 75, 1, 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=600&q=80')
`).run(salonSiteId, salonSiteId, salonSiteId, salonSiteId, salonSiteId, salonSiteId);

// 5. Seed Team
db.prepare(`
  INSERT OR REPLACE INTO site_team_members (id, site_id, name, role, bio, avatar_url, specialties_json, is_active, sort_order)
  VALUES
  ('team-baron-1', ?, 'Sophie Martin', 'Coiffeuse Styliste', 'Spécialiste des coupes modernes et du coiffage structuré.', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80', '["Coupe Stylisée", "Brushing Glamour", "Diagnostic"]', 1, 1),
  ('team-baron-2', ?, 'Julien Dubois', 'Coloriste Expert', 'Maître des patines subtiles et des reflets éclatants.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80', '["Coloration", "Nuances", "Soins Profonds"]', 1, 2),
  ('team-baron-3', ?, 'Claire Bernard', 'Spécialiste Balayage', 'Experte du balayage californien et des nuances lumineuses.', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80', '["Balayage Californien", "Ombré Hair", "Éclaircissement"]', 1, 3),
  ('team-baron-4', ?, 'Thomas Petit', 'Barbier', 'Précision du rasoir traditionnel et entretien des barbes.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80', '["Taille Barbe", "Rasoir Coupe-Chou", "Dégradé Homme"]', 1, 4)
`).run(salonSiteId, salonSiteId, salonSiteId, salonSiteId);

// Seed Gallery Items
db.prepare(`
  INSERT OR REPLACE INTO site_gallery_items (id, site_id, title, category, image_url, sort_order)
  VALUES
  ('gal-baron-1', ?, 'Coupe Pixie Blonde', 'Coupe Femme', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=800&q=80', 1),
  ('gal-baron-2', ?, 'Portrait Wavy Brunette', 'Coiffage Stylé', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80', 2),
  ('gal-baron-3', ?, 'Chignon Mariée Bijou', 'Mariée Prestige', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80', 3),
  ('gal-baron-4', ?, 'Dégradé Ciseaux & Barbe', 'Coupe Homme', 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80', 4),
  ('gal-baron-5', ?, 'Ondulations Châtain Caramel', 'Coloration', 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=800&q=80', 5),
  ('gal-baron-6', ?, 'Carré Plongeant Texturé', 'Coupe Tendance', 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80', 6)
`).run(salonSiteId, salonSiteId, salonSiteId, salonSiteId, salonSiteId, salonSiteId);

// Seed Verified Reviews
db.prepare(`
  INSERT OR REPLACE INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published)
  VALUES
  ('rev-baron-1', ?, 'Marie D.', 5, 'Un salon exceptionnel ! Une équipe au top et un résultat magnifique.', 'Il y a 3 jours', 'Balayage & Coupe', 1),
  ('rev-baron-2', ?, 'Thomas R.', 5, 'Accueil chaleureux et coiffure parfaite. Je recommande vivement !', 'Il y a 1 semaine', 'Coupe Homme & Barbe', 1),
  ('rev-baron-3', ?, 'Isabelle L.', 5, 'Le meilleur salon de la ville. Merci pour votre professionnalisme.', 'Il y a 2 semaines', 'Coloration & Brushing', 1)
`).run(salonSiteId, salonSiteId, salonSiteId);

// 6. Seed Opening Hours
const salonHours = [
  { day: 'Lundi', is_open: 0, open: '', close: '', order: 1 },
  { day: 'Mardi', is_open: 1, open: '09:00', close: '19:30', order: 2 },
  { day: 'Mercredi', is_open: 1, open: '09:00', close: '19:30', order: 3 },
  { day: 'Jeudi', is_open: 1, open: '09:00', close: '20:00', order: 4 },
  { day: 'Vendredi', is_open: 1, open: '09:00', close: '20:00', order: 5 },
  { day: 'Samedi', is_open: 1, open: '08:30', close: '19:00', order: 6 },
  { day: 'Dimanche', is_open: 0, open: '', close: '', order: 7 }
];
for (const h of salonHours) {
  db.prepare(`
    INSERT OR REPLACE INTO site_opening_hours (id, site_id, day_of_week, is_open, open_time, close_time, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(`hour-${salonSiteId}-${h.day}`, salonSiteId, h.day, h.is_open, h.open, h.close, h.order);
}

// 7. Seed Booking
db.prepare(`
  INSERT OR REPLACE INTO site_bookings (
    id, site_id, service_id, service_title, team_member_id, team_member_name,
    client_name, client_email, client_phone, booking_date, booking_time, duration_minutes,
    total_price, currency, status, notes
  ) VALUES (
    'bk-demo-1', ?, 'srv-baron-1', 'Coupe Signature Ciseaux & Shampoing Massant', 'team-baron-1', 'Alexandre Vance',
    'Thomas Martin', 'demo@helpot.com', '06 12 34 56 78', '2026-11-30', '14:30', 45,
    42.00, 'EUR', 'CONFIRMED', 'Client régulier - Café noisette'
  )
`).run(salonSiteId);

// 8. Provision Paid Hair Salon Theme for bojejea@gmail.com
console.log('--- Attribution du thème Salon de Coiffure PAYÉ au compte bojejea@gmail.com ---');

const hashDemo = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'; // 'password'
const bojejeaUserId = 'user-bojejea-1';

// Create or update user bojejea@gmail.com
db.prepare(`
  INSERT OR REPLACE INTO users (id, email, password_hash, full_name, role)
  VALUES (?, 'bojejea@gmail.com', ?, 'BENIE COIFFURE', 'CLIENT')
`).run(bojejeaUserId, hashDemo);

const orderIdBojejea = 'ord-bojejea-baron-paid';
const orderItemIdBojejea = 'item-bojejea-baron-paid';
const bojejeaSiteId = 'site-bojejea-baron';

// Create Order with status PAID
db.prepare(`
  INSERT OR REPLACE INTO orders (
    id, user_id, total_amount, currency, status, payment_gateway, payment_intent_id, promo_code
  ) VALUES (
    ?, ?, 199.00, 'EUR', 'PAID', 'stripe_confirmed', 'pi_bojejea_baron_confirmed', 'OFFICIAL'
  )
`).run(orderIdBojejea, bojejeaUserId);

db.prepare(`
  INSERT OR REPLACE INTO order_items (
    id, order_id, template_id, unit_price
  ) VALUES (
    ?, ?, 'tpl-luxe-barber', 199.00
  )
`).run(orderItemIdBojejea, orderIdBojejea);

// Create Site Instance for bojejea@gmail.com
db.prepare(`
  INSERT OR REPLACE INTO site_instances (
    id, user_id, template_id, order_item_id, name, subdomain_slug, status, type,
    global_theme_json, seo_meta_json, company_info_json
  ) VALUES (
    ?, ?, 'tpl-luxe-barber', ?, 'BENIE COIFFURE — Salon de Coiffure & Barbier d’Exception', 'benie-coiffure', 'PUBLISHED', 'SERVICE_SHOWCASE',
    ?, ?, ?
  )
`).run(
  bojejeaSiteId,
  bojejeaUserId,
  orderItemIdBojejea,
  JSON.stringify({
    primaryColor: '#c5a880',
    secondaryColor: '#0f172a',
    accentColor: '#d97706',
    fontFamily: 'Playfair Display',
    bodyFont: 'Inter',
    buttonStyle: 'rounded-xl',
    borderRadius: '12px',
    currency: 'EUR',
    languages: ['fr', 'en'],
    timezone: 'Europe/Paris'
  }),
  JSON.stringify({
    title: 'L’Atelier BARON — Salon de Coiffure & Barbier d’Exception',
    description: 'Prenez rendez-vous en ligne chez L’Atelier BARON. Coupes ciseaux de précision, rasage traditionnel au coupe-chou, soins capillaires et coloration sur-mesure.'
  }),
  JSON.stringify({
    phone: '01 42 68 00 00',
    email: 'bojejea@gmail.com',
    address: '18 Rue Royale, 75008 Paris',
    instagram: 'https://instagram.com/latelierbaron'
  })
);

// Clone 4 Pages for bojejea@gmail.com
let bPageOrd = 0;
for (const p of salonPages) {
  const pageId = `page-${bojejeaSiteId}-${p.slug || 'home'}`;
  db.prepare(`
    INSERT OR REPLACE INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `).run(pageId, bojejeaSiteId, p.slug, p.title, p.is_home, bPageOrd++);

  let sOrder = 0;
  for (const s of p.sections) {
    db.prepare(`
      INSERT OR REPLACE INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
      `sec-${pageId}-${sOrder}`,
      pageId,
      bojejeaSiteId,
      s.type,
      s.name,
      sOrder++,
      JSON.stringify(s.settings || {}),
      JSON.stringify(s.styles || {})
    );
  }
}

// Seed Services for bojejea
db.prepare(`
  INSERT OR REPLACE INTO site_services (id, site_id, title, description, icon, price_starting_at, duration, category_name, duration_minutes, is_featured, image_url)
  VALUES
  ('srv-boj-1', ?, 'Coupe Femme', 'Diagnostic personnalisé, shampoing relaxant, coupe ciseaux et brushing glamour.', 'Scissors', 45, '45 min', 'Femme', 45, 1, 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=600&q=80'),
  ('srv-boj-2', ?, 'Coupe Homme', 'Coupe ciseaux ou tondeuse, finition nuque au rasoir, coiffage texturé.', 'Scissors', 35, '35 min', 'Homme', 35, 1, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80'),
  ('srv-boj-3', ?, 'Coupe Enfant', 'Coupe adaptée aux plus jeunes dans un cadre doux, dynamique et rassurant.', 'Sparkles', 25, '30 min', 'Enfant', 30, 1, 'https://images.unsplash.com/photo-1543332164-6e82f355badc?auto=format&fit=crop&w=600&q=80'),
  ('srv-boj-4', ?, 'Coiffure de Mariée', 'Essai préalable, chignon d’art, tressage haute couture et pose d’ornements.', 'Award', 80, '1h 30 min', 'Mariage', 90, 1, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80'),
  ('srv-boj-5', ?, 'Coloration', 'Coloration végétale ou brillance éclatante sans ammoniaque pour des reflets riches.', 'Palette', 60, '1h 00 min', 'Couleur', 60, 1, 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=600&q=80'),
  ('srv-boj-6', ?, 'Balayage', 'Éclaircissement fondu sur-mesure pour un effet soleil naturel et lumineux.', 'Sparkles', 70, '1h 15 min', 'Éclaircissement', 75, 1, 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=600&q=80')
`).run(bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId);

// Seed Team for bojejea
db.prepare(`
  INSERT OR REPLACE INTO site_team_members (id, site_id, name, role, bio, avatar_url, specialties_json, is_active, sort_order)
  VALUES
  ('team-boj-1', ?, 'Sophie Martin', 'Coiffeuse Styliste', 'Spécialiste des coupes modernes et du coiffage structuré.', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80', '["Coupe Stylisée", "Brushing Glamour", "Diagnostic"]', 1, 1),
  ('team-boj-2', ?, 'Julien Dubois', 'Coloriste Expert', 'Maître des patines subtiles et des reflets éclatants.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80', '["Coloration", "Nuances", "Soins Profonds"]', 1, 2),
  ('team-boj-3', ?, 'Claire Bernard', 'Spécialiste Balayage', 'Experte du balayage californien et des nuances lumineuses.', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80', '["Balayage Californien", "Ombré Hair", "Éclaircissement"]', 1, 3),
  ('team-boj-4', ?, 'Thomas Petit', 'Barbier', 'Précision du rasoir traditionnel et entretien des barbes.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80', '["Taille Barbe", "Rasoir Coupe-Chou", "Dégradé Homme"]', 1, 4)
`).run(bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId);

// Seed Gallery Items for bojejea
db.prepare(`
  INSERT OR REPLACE INTO site_gallery_items (id, site_id, title, category, image_url, sort_order)
  VALUES
  ('gal-boj-1', ?, 'Coupe Pixie Blonde', 'Coupe Femme', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=800&q=80', 1),
  ('gal-boj-2', ?, 'Portrait Wavy Brunette', 'Coiffage Stylé', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80', 2),
  ('gal-boj-3', ?, 'Chignon Mariée Bijou', 'Mariée Prestige', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80', 3),
  ('gal-boj-4', ?, 'Dégradé Ciseaux & Barbe', 'Coupe Homme', 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80', 4),
  ('gal-boj-5', ?, 'Ondulations Châtain Caramel', 'Coloration', 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=800&q=80', 5),
  ('gal-boj-6', ?, 'Carré Plongeant Texturé', 'Coupe Tendance', 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80', 6)
`).run(bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId);

// Seed Verified Reviews for bojejea
db.prepare(`
  INSERT OR REPLACE INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published)
  VALUES
  ('rev-boj-1', ?, 'Marie D.', 5, 'Un salon exceptionnel ! Une équipe au top et un résultat magnifique.', 'Il y a 3 jours', 'Balayage & Coupe', 1),
  ('rev-boj-2', ?, 'Thomas R.', 5, 'Accueil chaleureux et coiffure parfaite. Je recommande vivement !', 'Il y a 1 semaine', 'Coupe Homme & Barbe', 1),
  ('rev-boj-3', ?, 'Isabelle L.', 5, 'Le meilleur salon de la ville. Merci pour votre professionnalisme.', 'Il y a 2 semaines', 'Coloration & Brushing', 1)
`).run(bojejeaSiteId, bojejeaSiteId, bojejeaSiteId);

// Seed Opening Hours for bojejea
for (const h of salonHours) {
  db.prepare(`
    INSERT OR REPLACE INTO site_opening_hours (id, site_id, day_of_week, is_open, open_time, close_time, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(`hour-${bojejeaSiteId}-${h.day}`, bojejeaSiteId, h.day, h.is_open, h.open, h.close, h.order);
}

console.log('✓ Thème Salon de Coiffure (BARON) avec statut PAYÉ attribué avec succès à bojejea@gmail.com !');
