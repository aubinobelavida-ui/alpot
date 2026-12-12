import path from 'path';
import fs from 'fs';
import os from 'os';
// Using Node.js 22+ native SQLite DatabaseSync
import { DatabaseSync } from 'node:sqlite';
import { FAHRRAD_CURATED_PRODUCTS, CYCLE_STORE_HERO_SLIDE_2, buildFahrradEcommercePages } from './fahrrad-catalog';

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  // On Vercel / serverless environment, process.cwd() is read-only (/var/task).
  // We must fall back to os.tmpdir() (/tmp), which is the only writable directory on AWS Lambda.
  let dbDir: string;
  try {
    const localDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    // Test write permission
    const testFile = path.join(localDir, '.write-test');
    fs.writeFileSync(testFile, '');
    fs.unlinkSync(testFile);
    dbDir = localDir;
  } catch {
    // Read-only filesystem detected (Vercel / Lambda) -> fall back to /tmp
    dbDir = path.join(os.tmpdir(), 'helpot-data');
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
  }

  const dbPath = path.join(dbDir, 'helpot.db');
  const db = new DatabaseSync(dbPath);

  // Enable WAL mode & foreign keys
  try {
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');
  } catch {
    // Ignore if WAL pragma is not supported on ephemeral /tmp
  }

  try {
    initSchema(db);
    seedInitialData(db);
  } catch (err) {
    console.warn('Database initialization/seed notice:', err);
  }

  dbInstance = db;
  return dbInstance;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    -- Users & Auth
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'CLIENT', -- 'ADMIN', 'CLIENT'
      is_verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- Categories & Sub-categories
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      icon TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sub_categories (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    -- Templates Master (Catalog)
    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      headline TEXT,
      description TEXT,
      price REAL NOT NULL,
      category_id TEXT NOT NULL,
      sub_category_id TEXT,
      type TEXT NOT NULL, -- 'ECOMMERCE', 'SERVICE_SHOWCASE', 'HYBRID'
      thumbnail_url TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      features_json TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (sub_category_id) REFERENCES sub_categories(id)
    );

    -- Template Screenshots (Gallery up to 10 screenshots)
    CREATE TABLE IF NOT EXISTS template_screenshots (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      page_name TEXT NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE CASCADE
    );

    -- Template Blueprint Pages & Sections (used for deep-cloning)
    CREATE TABLE IF NOT EXISTS template_blueprint_pages (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      is_home INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      sections_json TEXT NOT NULL, -- JSON array of default sections with their widgets/settings
      FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE CASCADE
    );

    -- Orders & Order Items
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      total_amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'EUR',
      status TEXT NOT NULL DEFAULT 'PAID', -- 'PENDING', 'PAID', 'FAILED', 'REFUNDED'
      payment_gateway TEXT NOT NULL DEFAULT 'stripe_mock',
      payment_intent_id TEXT,
      promo_code TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      template_id TEXT NOT NULL,
      unit_price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (template_id) REFERENCES templates(id)
    );

    -- Site Instances (Multi-tenant purchased sites)
    CREATE TABLE IF NOT EXISTS site_instances (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      template_id TEXT NOT NULL,
      order_item_id TEXT,
      name TEXT NOT NULL,
      subdomain_slug TEXT UNIQUE NOT NULL,
      custom_domain TEXT UNIQUE,
      status TEXT NOT NULL DEFAULT 'DRAFT', -- 'DRAFT', 'CONFIGURING', 'READY_TO_PUBLISH', 'PUBLISHED', 'SUSPENDED'
      type TEXT NOT NULL, -- 'ECOMMERCE', 'SERVICE_SHOWCASE', 'HYBRID'
      global_theme_json TEXT, -- colors, fonts, radius
      seo_meta_json TEXT,
      company_info_json TEXT,
      published_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (template_id) REFERENCES templates(id)
    );

    -- Site Pages
    CREATE TABLE IF NOT EXISTS site_pages (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      is_home INTEGER NOT NULL DEFAULT 0,
      seo_title TEXT,
      seo_description TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Site Sections (The modular building blocks of a page)
    CREATE TABLE IF NOT EXISTS site_sections (
      id TEXT PRIMARY KEY,
      page_id TEXT NOT NULL,
      site_id TEXT NOT NULL,
      type TEXT NOT NULL, -- 'header', 'hero', 'products_grid', 'services_grid', 'about', 'testimonials', 'contact_form', 'footer', etc.
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_hidden INTEGER NOT NULL DEFAULT 0,
      settings_json TEXT NOT NULL, -- settings of the section and contained elements
      styles_json TEXT, -- paddings, colors, fonts, alignment
      FOREIGN KEY (page_id) REFERENCES site_pages(id) ON DELETE CASCADE,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Site Products (for e-commerce enabled sites)
    CREATE TABLE IF NOT EXISTS site_products (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      title TEXT NOT NULL,
      slug TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      compare_price REAL,
      sku TEXT,
      stock INTEGER NOT NULL DEFAULT 10,
      images_json TEXT,
      category_name TEXT,
      is_featured INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Site Services (for professional craft, salon & service sites)
    CREATE TABLE IF NOT EXISTS site_services (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      icon TEXT,
      price_starting_at REAL,
      duration TEXT,
      category_name TEXT DEFAULT 'Coiffure & Soin',
      duration_minutes INTEGER DEFAULT 45,
      is_featured INTEGER DEFAULT 0,
      image_url TEXT,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Site Team Members (Coiffeurs, barbiers, collaborateurs)
    CREATE TABLE IF NOT EXISTS site_team_members (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      bio TEXT,
      avatar_url TEXT,
      specialties_json TEXT, -- ['Coupe Ciseaux', 'Barbe Traditionnelle']
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Site Bookings (Gestion du calendrier de réservation en 7 étapes)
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
      booking_date TEXT NOT NULL, -- YYYY-MM-DD
      booking_time TEXT NOT NULL, -- HH:mm
      duration_minutes INTEGER NOT NULL DEFAULT 45,
      total_price REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'EUR',
      status TEXT NOT NULL DEFAULT 'CONFIRMED', -- 'PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Site Opening Hours (Jours et heures d'ouverture du salon)
    CREATE TABLE IF NOT EXISTS site_opening_hours (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      day_of_week TEXT NOT NULL, -- 'Lundi', 'Mardi', etc.
      is_open INTEGER NOT NULL DEFAULT 1,
      open_time TEXT DEFAULT '09:00',
      close_time TEXT DEFAULT '19:30',
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Site Gallery Items (Photos et réalisations avant/après du salon)
    CREATE TABLE IF NOT EXISTS site_gallery_items (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Réalisations',
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Site Reviews (Avis clients et notations)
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

    -- Site Blog Posts
    CREATE TABLE IF NOT EXISTS site_blog_posts (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      title TEXT NOT NULL,
      slug TEXT NOT NULL,
      content TEXT,
      excerpt TEXT,
      cover_image TEXT,
      author_name TEXT,
      published_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Site Form Submissions (Leads, contacts, quote requests)
    CREATE TABLE IF NOT EXISTS site_form_submissions (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      form_type TEXT NOT NULL DEFAULT 'contact',
      name TEXT,
      email TEXT,
      phone TEXT,
      message TEXT,
      payload_json TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Site Store Orders (E-commerce storefront customer orders isolated per site_id)
    CREATE TABLE IF NOT EXISTS site_store_orders (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      order_number TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT,
      shipping_address TEXT,
      items_json TEXT NOT NULL,
      subtotal REAL NOT NULL DEFAULT 0,
      shipping_cost REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'EUR',
      payment_method TEXT DEFAULT 'card',
      status TEXT NOT NULL DEFAULT 'PENDING',
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_site_store_orders_site ON site_store_orders(site_id, created_at DESC);

    -- Site Media Assets (Images uploadées compartimentées par site_id)
    CREATE TABLE IF NOT EXISTS site_media (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      user_id TEXT,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      data_base64 TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_site_media_site ON site_media(site_id, created_at DESC);

    -- Publication Releases (Immutable snapshots of published sites)
    CREATE TABLE IF NOT EXISTS publication_releases (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      snapshot_json TEXT NOT NULL,
      published_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      note TEXT,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Page Save Checkpoints (For reliable "Dernière sauvegarde" restore & history)
    CREATE TABLE IF NOT EXISTS site_page_saves (
      id TEXT PRIMARY KEY,
      site_id TEXT NOT NULL,
      page_id TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT 'Sauvegarde manuelle',
      sections_json TEXT NOT NULL,
      global_theme_json TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );

    -- Indexes for fast multi-tenant queries
    CREATE INDEX IF NOT EXISTS idx_site_instances_user ON site_instances(user_id);
    CREATE INDEX IF NOT EXISTS idx_site_instances_slug ON site_instances(subdomain_slug);
    CREATE INDEX IF NOT EXISTS idx_site_pages_site ON site_pages(site_id);
    CREATE INDEX IF NOT EXISTS idx_site_sections_page ON site_sections(page_id);
    CREATE INDEX IF NOT EXISTS idx_site_page_saves_page ON site_page_saves(site_id, page_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_site_products_site ON site_products(site_id);
    CREATE INDEX IF NOT EXISTS idx_site_team_site ON site_team_members(site_id);
    CREATE INDEX IF NOT EXISTS idx_site_bookings_site ON site_bookings(site_id);
    CREATE INDEX IF NOT EXISTS idx_site_hours_site ON site_opening_hours(site_id);

    -- Modular E-Commerce Suite Collections (strictly compartmentalized per site_id)
    CREATE TABLE IF NOT EXISTS site_ecommerce_collections (
      site_id TEXT NOT NULL,
      collection_key TEXT NOT NULL,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (site_id, collection_key),
      FOREIGN KEY (site_id) REFERENCES site_instances(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_site_ecom_col_site ON site_ecommerce_collections(site_id);
  `);

  // Non-destructive migrations for existing SQLite databases
  try { db.exec('ALTER TABLE site_services ADD COLUMN category_name TEXT DEFAULT "Coiffure & Soin";'); } catch { }
  try { db.exec('ALTER TABLE site_services ADD COLUMN duration_minutes INTEGER DEFAULT 45;'); } catch { }
  try { db.exec('ALTER TABLE site_services ADD COLUMN is_featured INTEGER DEFAULT 0;'); } catch { }
  try { db.exec('ALTER TABLE site_services ADD COLUMN image_url TEXT;'); } catch { }
  try { db.exec('ALTER TABLE site_products ADD COLUMN brand_name TEXT DEFAULT "";'); } catch { }
  try { db.exec('ALTER TABLE site_products ADD COLUMN tags_json TEXT DEFAULT "[]";'); } catch { }
  try { db.exec('ALTER TABLE site_reviews ADD COLUMN owner_reply TEXT;'); } catch { }
  try { db.exec('ALTER TABLE site_store_orders ADD COLUMN coupon_code TEXT;'); } catch { }
  try { db.exec('ALTER TABLE site_store_orders ADD COLUMN discount_amount REAL DEFAULT 0;'); } catch { }
}

function seedInitialData(db: DatabaseSync) {
  // 1. Seed Users (Admin & Demo client)
  // Password hashes for:
  // admin@helpot.com -> admin123456
  // demo@helpot.com -> demo123456
  const hashAdmin = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'; // 'password'
  const hashDemo = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'; // 'password'

  db.prepare(`
    INSERT OR REPLACE INTO users (id, email, password_hash, full_name, role) VALUES 
    ('user-admin-1', 'admin@helpot.com', ?, 'Administrateur HELPot', 'ADMIN'),
    ('user-demo-1', 'demo@helpot.com', ?, 'Thomas Martin', 'CLIENT'),
    ('user-bojejea-1', 'bojejea@gmail.com', ?, 'BENIE COIFFURE', 'CLIENT')
  `).run(hashAdmin, hashDemo, hashDemo);

  // Ensure full_name is synchronized for bojejea
  try {
    db.prepare("UPDATE users SET full_name = 'BENIE COIFFURE' WHERE LOWER(email) = 'bojejea@gmail.com'").run();
  } catch { }

  // 2. Seed Categories & Sub-categories
  const categories = [
    {
      id: 'metiers-artisanat',
      name: 'Métiers et artisanat',
      description: 'Sites pour artisans du bâtiment, créateurs et métiers manuels d’excellence.',
      icon: 'Hammer',
      sort_order: 1,
      subs: [
        { id: 'menuisiers', name: 'Menuisiers', slug: 'menuisiers' },
        { id: 'coiffeurs', name: 'Coiffeurs', slug: 'coiffeurs' },
        { id: 'barbiers', name: 'Barbiers', slug: 'barbiers' },
        { id: 'artisans', name: 'Artisans', slug: 'artisans' },
        { id: 'electriciens', name: 'Électriciens', slug: 'electriciens' },
        { id: 'plombiers', name: 'Plombiers', slug: 'plombiers' },
        { id: 'peintres', name: 'Peintres', slug: 'peintres' },
        { id: 'decorateurs', name: 'Décorateurs', slug: 'decorateurs' },
        { id: 'construction', name: 'Entreprises de construction', slug: 'entreprises-construction' }
      ]
    },
    {
      id: 'services-pro',
      name: 'Services professionnels',
      description: 'Vitrine haut de gamme pour cabinets juridiques, comptables et consultants.',
      icon: 'Briefcase',
      sort_order: 2,
      subs: [
        { id: 'avocats', name: 'Cabinets d’avocats', slug: 'cabinets-avocats' },
        { id: 'conseil', name: 'Cabinets de conseil', slug: 'cabinets-conseil' },
        { id: 'financement', name: 'Cabinets de financement', slug: 'cabinets-financement' },
        { id: 'consultants', name: 'Consultants indépendants', slug: 'consultants-independants' },
        { id: 'agences', name: 'Agences professionnelles', slug: 'agences-pro' },
        { id: 'experts-comptables', name: 'Experts-comptables', slug: 'experts-comptables' }
      ]
    },
    {
      id: 'beaute-bien-etre',
      name: 'Beauté et bien-être',
      description: 'Univers immersifs et apaisants pour spas, instituts et praticiens bien-être.',
      icon: 'Sparkles',
      sort_order: 3,
      subs: [
        { id: 'spas', name: 'Spas', slug: 'spas' },
        { id: 'instituts-beaute', name: 'Instituts de beauté', slug: 'instituts-beaute' },
        { id: 'massage', name: 'Salons de massage', slug: 'salons-massage' },
        { id: 'bien-etre', name: 'Centres de bien-être', slug: 'centres-bien-etre' },
        { id: 'fitness', name: 'Studios de fitness', slug: 'studios-fitness' }
      ]
    },
    {
      id: 'ecommerce',
      name: 'E-commerce',
      description: 'Boutiques en ligne optimisées pour la conversion et la vente de produits.',
      icon: 'ShoppingBag',
      sort_order: 4,
      subs: [
        { id: 'mode', name: 'Mode et vêtements', slug: 'mode-vetements' },
        { id: 'cosmetiques', name: 'Cosmétiques', slug: 'cosmetiques' },
        { id: 'electronique', name: 'Électronique', slug: 'electronique' },
        { id: 'mobilier', name: 'Mobilier et décoration', slug: 'mobilier-decoration' },
        { id: 'bijouterie', name: 'Bijouterie', slug: 'bijouterie' },
        { id: 'alimentation', name: 'Alimentation', slug: 'alimentation' },
        { id: 'accessoires', name: 'Accessoires', slug: 'accessoires' },
        { id: 'velos-mobilite', name: 'Vélos & Mobilité', slug: 'velos-mobilite' }
      ]
    },
    {
      id: 'autres-secteurs',
      name: 'Autres secteurs',
      description: 'Formations, restauration, immobilier et nouvelles activités en expansion.',
      icon: 'Layers',
      sort_order: 5,
      subs: [
        { id: 'restauration', name: 'Restauration & Cafés', slug: 'restauration' },
        { id: 'formation', name: 'Centres de formation', slug: 'formation' }
      ]
    }
  ];

  const insertCat = db.prepare('INSERT OR IGNORE INTO categories (id, name, description, icon, sort_order) VALUES (?, ?, ?, ?, ?)');
  const insertSub = db.prepare('INSERT OR IGNORE INTO sub_categories (id, category_id, name, slug) VALUES (?, ?, ?, ?)');

  for (const cat of categories) {
    insertCat.run(cat.id, cat.name, cat.description, cat.icon, cat.sort_order);
    for (const sub of cat.subs) {
      insertSub.run(sub.id, cat.id, sub.name, sub.slug);
    }
  }

  // 3. Seed Diverse Templates with full specifications
  const templates = [
    {
      id: 'tpl-woodcraft-pro',
      name: 'SYLVA — Artisanat & Bois',
      slug: 'sylva-artisanat-bois',
      headline: 'L’univers de l’ébénisterie d’art : agencements sur-mesure, cuisines nobles et mobilier contemporain.',
      description: 'Conçu sur-mesure pour les artisans menuisiers, ébénistes et décorateurs d’intérieur. Présentez vos essences nobles, vos réalisations phares, vos tarifs indicatifs et recueillez des demandes de devis qualifiées en toute simplicité.',
      price: 189.00,
      category_id: 'metiers-artisanat',
      sub_category_id: 'menuisiers',
      type: 'SERVICE_SHOWCASE',
      thumbnail_url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Section Portfolio & Zoom avant/après',
        'Formulaire de demande de devis personnalisé',
        'Présentation des matériaux et savoir-faire',
        'Avis clients & labels qualité vérifiés',
        'Optimisation SEO locale pour artisans'
      ]),
      screenshots: [
        { page_name: 'Landing Page (Accueil)', image_url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Page Réalisations / Galerie', image_url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'Fiche Réalisation Détaillée', image_url: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Page Services & Tarifs', image_url: 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=1200&q=80', sort_order: 4 },
        { page_name: 'Page Devis en Ligne', image_url: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80', sort_order: 5 },
        { page_name: 'Page À Propos & Savoir-faire', image_url: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=80', sort_order: 6 },
        { page_name: 'Page Contact & Plan d’accès', image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', sort_order: 7 },
        { page_name: 'Page Conseils / Blog Bois', image_url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80', sort_order: 8 }
      ]
    },
    {
      id: 'tpl-luxe-barber',
      name: 'HAIRSTUDIO — Salon de Coiffure',
      slug: 'hairstudio-salon-de-coiffure',
      headline: 'L’univers de la haute coiffure et de la beauté : coupes d’exception, balayages lumineux et rituels personnalisés.',
      description: 'L’élégance contemporaine au service de la beauté. Intègre la présentation de l’équipe de stylistes, la carte des prestations avec tarifs et un module complet de réservation en ligne en 7 étapes.',
      price: 199.00,
      category_id: 'metiers-artisanat',
      sub_category_id: 'barbiers',
      type: 'HYBRID',
      thumbnail_url: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Carte interactive des prestations et tarifs',
        'Module de réservation en direct en 7 étapes',
        'Présentation de l’équipe avec spécialités',
        'Galerie des réalisations avant/après',
        'Avis certifiés et horaires d’ouverture en temps réel'
      ]),
      screenshots: [
        { page_name: 'Landing Page Principale', image_url: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Menu des Prestations & Tarifs', image_url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'L’Équipe des Coiffeurs', image_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Galerie Réalisations', image_url: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=1200&q=80', sort_order: 4 },
        { page_name: 'Module Réservation 7 Étapes', image_url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1200&q=80', sort_order: 5 }
      ]
    },
    {
      id: 'tpl-aqua-pro-plombier',
      name: 'AQUA PRO — Plomberie & Chauffage',
      slug: 'aqua-pro-plomberie-chauffage',
      headline: 'L’univers de l’artisan plombier-chauffagiste : dépannage d’urgence, installation sanitaire, chauffe-eau et chauffage.',
      description: 'Site vitrine professionnel conçu pour les artisans plombiers et chauffagistes. Identité marine & azur percutante, mise en avant claire des 4 pôles d’intervention, garanties transparentes, avis clients et demande de devis en ligne.',
      price: 199.00,
      category_id: 'metiers-artisanat',
      sub_category_id: 'plombiers',
      type: 'SERVICE_SHOWCASE',
      thumbnail_url: '/images/plombier/hero-faucet.png',
      features_json: JSON.stringify([
        'Hero split marine avec vague d’eau azur et double CTA Appel / Devis',
        'Grille 4 pôles Plomberie, Sanitaire, Chauffe-eau & Chauffage',
        'Bandeau d’engagements artisan & section confiance avec check-list',
        'Avis clients vérifiés et bannière d’urgence téléphonique',
        'Site multi-pages complet éditable compartiment par compartiment'
      ]),
      screenshots: [
        { page_name: 'Landing Page Principale', image_url: '/images/plombier/hero-faucet.png', sort_order: 1 },
        { page_name: 'Dépannage & Canalisations', image_url: '/images/plombier/service-depannage.png', sort_order: 2 },
        { page_name: 'Installation Sanitaire', image_url: '/images/plombier/service-sanitaire.png', sort_order: 3 },
        { page_name: 'Chauffe-eau & Chauffage', image_url: '/images/plombier/service-chauffe-eau.png', sort_order: 4 },
        { page_name: 'Rénovation Salle de Bain', image_url: '/images/plombier/about-bathroom.png', sort_order: 5 }
      ]
    },
    {
      id: 'tpl-fahrrad-franke',
      name: 'CYCLE STORE — Boutique E-Bikes & Vélos',
      slug: 'cycle-store-boutique-ebikes',
      headline: 'Boutique e-commerce générique clé en main dédiée aux vélos électriques, VTT carbone, Gravel et vélos cargo familiaux.',
      description: 'Thème e-commerce complet personnalisable : slider héro 3 slides cinématique, barre de confiance, explorateur de catégories, catalogue filtrable, Fiche Produit complète, panier tiroir et espace propriétaire dédié.',
      price: 279.00,
      category_id: 'ecommerce',
      sub_category_id: 'velos-mobilite',
      type: 'ECOMMERCE',
      thumbnail_url: '/images/fahrrad/slide-1.png',
      features_json: JSON.stringify([
        'Slider Hero plein écran 3 slides personnalisable + typographie/couleurs',
        'Catalogue produits filtrable par catégorie avec recherche & favoris',
        'Fiche Produit complète (tailles, coloris, fiche technique & produits similaires)',
        'Panier tiroir interactif avec livraison offerte dès 150 € et tunnel de commande',
        'Gestion complète des stocks, commandes et produits dans l’Espace Propriétaire'
      ]),
      screenshots: [
        { page_name: 'Accueil & Slider 3 Slides', image_url: '/images/fahrrad/slide-1.png', sort_order: 1 },
        { page_name: 'Univers E-Bikes & Trail', image_url: CYCLE_STORE_HERO_SLIDE_2, sort_order: 2 },
        { page_name: 'Gravel & Route Carbone', image_url: '/images/fahrrad/slide-3.jpg', sort_order: 3 },
        { page_name: 'Catalogue & Fiche Produit', image_url: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1200&q=80', sort_order: 4 },
        { page_name: 'Vélos Cargo & Famille', image_url: 'https://images.unsplash.com/photo-1559348349-86f1f65817fe?auto=format&fit=crop&w=1200&q=80', sort_order: 5 }
      ]
    },
    {
      id: 'tpl-juris-lex',
      name: 'JUSTICIA — Droit & Conseil',
      slug: 'justicia-droit-conseil',
      headline: 'L’univers du conseil juridique et contentieux : rigueur, prestige et accompagnement confidentiel.',
      description: 'Une identité visuelle sobre et percutante qui inspire la plus grande confiance. Développé pour mettre en valeur les domaines d’expertise juridique, les associés, les publications légales et faciliter la prise de premier contact confidentiel.',
      price: 249.00,
      category_id: 'services-pro',
      sub_category_id: 'avocats',
      type: 'SERVICE_SHOWCASE',
      thumbnail_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Catalogue des domaines d’intervention juridique',
        'Portraits et biographies des associés',
        'Module de consultation et formulaire sécurisé',
        'Espace veille juridique & actualités doctrinales',
        'Conformité stricte déontologique et RGPD'
      ]),
      screenshots: [
        { page_name: 'Accueil Institutionnel', image_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Domaines d’Intervention', image_url: 'https://images.unsplash.com/photo-1453728013993-6d66e9c9123a?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'Fiche d’un Domaine Spécifique', image_url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Biographies des Associés', image_url: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1200&q=80', sort_order: 4 },
        { page_name: 'Blog Juridique & Veille', image_url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80', sort_order: 5 },
        { page_name: 'Demande de Rendez-vous Confidentiel', image_url: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80', sort_order: 6 }
      ]
    },
    {
      id: 'tpl-zen-spa',
      name: 'SERENA — Spa & Bien-Être',
      slug: 'serena-spa-bien-etre',
      headline: 'L’univers holistique et relaxation : soins naturels, massages du monde et rituels apaisants.',
      description: 'L’univers rêvé pour les centres de thalassothérapie, spas urbains et praticiens de massages ayurvédiques. Présentez vos soins signatures, vos cabines de relaxation et permettez à vos clients d’offrir des cartes cadeaux.',
      price: 219.00,
      category_id: 'beaute-bien-etre',
      sub_category_id: 'spas',
      type: 'HYBRID',
      thumbnail_url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Carte des rituels et forfaits bien-être',
        'Vente de bons et cartes cadeaux instantanés',
        'Boutique de cosmétiques biologiques',
        'Visite virtuelle des cabines et bains',
        'Témoignages et avis certifiés'
      ]),
      screenshots: [
        { page_name: 'Accueil Épuré & Vidéo d’ambiance', image_url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Carte des Soins & Massages', image_url: 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'Boutique Produits Botaniques', image_url: 'https://images.unsplash.com/photo-1608248597359-251d18f50428?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Générateur de Bons Cadeaux', image_url: 'https://images.unsplash.com/photo-1512290900672-1f4175514f77?auto=format&fit=crop&w=1200&q=80', sort_order: 4 },
        { page_name: 'Réservation en Ligne', image_url: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=80', sort_order: 5 }
      ]
    },
    {
      id: 'tpl-minimal-mode',
      name: 'ÉPURE — Mode & Prêt-à-Porter',
      slug: 'epure-mode-pret-a-porter',
      headline: 'L’univers de la mode contemporaine : coupes architecturales, matières durables et maroquinerie fine.',
      description: 'Une boutique e-commerce de calibre international. Parfaitement optimisée pour la mise en valeur des looks, avec gestion complète des tailles/coloris, panier tiroir rapide, paiement Stripe et gestion des collections saisonnières.',
      price: 269.00,
      category_id: 'ecommerce',
      sub_category_id: 'mode',
      type: 'ECOMMERCE',
      thumbnail_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Lookbook immersif et filtres de collection',
        'Fiche produit avec sélecteur de variantes & tailles',
        'Panier slide-over et tunnel de commande ultra-rapide',
        'Calculateur de livraison et codes promos',
        'Gestion complète des stocks et réassorts'
      ]),
      screenshots: [
        { page_name: 'Hero & Nouvelle Collection', image_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Catalogue & Grille Filtrable', image_url: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'Fiche Produit avec Zoom et Variantes', image_url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Panier Tiroir (Cart Drawer)', image_url: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=80', sort_order: 4 },
        { page_name: 'Page de Paiement Sécurisé', image_url: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200&q=80', sort_order: 5 },
        { page_name: 'Lookbook & Histoire de Marque', image_url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=80', sort_order: 6 }
      ]
    },
    {
      id: 'tpl-gourmet-bio',
      name: 'TERROIR — Gastronomie Fine',
      slug: 'terroir-gastronomie-fine',
      headline: 'L’univers des saveurs authentiques : épicerie d’exception, produits bio de nos régions et grands crus.',
      description: 'Conçu spécialement pour les producteurs locaux, épiceries fines, chocolatiers et négociants en vin. Mettez en avant l’origine géographique, les labels BIO/AOC et stimulez le panier moyen.',
      price: 239.00,
      category_id: 'ecommerce',
      sub_category_id: 'alimentation',
      type: 'ECOMMERCE',
      thumbnail_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Grille produits par terroir et appellation',
        'Vente de paniers composés & abonnements',
        'Fiches dégustation et accords mets & vins',
        'Calcul des frais d’expédition selon le poids',
        'Module de Click & Collect local'
      ]),
      screenshots: [
        { page_name: 'Vitrine Gourmande Principale', image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Rayon Vins & Spiritueux', image_url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'Fiche Dégustation d’un Cru', image_url: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Panier Gourmand & Cadeaux', image_url: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=1200&q=80', sort_order: 4 },
        { page_name: 'Frais de Port & Livraison Frais', image_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80', sort_order: 5 }
      ]
    },
    {
      id: 'tpl-shopelios-energy',
      name: 'IGNIS — Énergie & Bois',
      slug: 'ignis-energie-bois',
      headline: 'L’univers du chauffage durable : granulés de bois certifiés DINplus, bûches compressées et poêles.',
      description: 'Inspiré des plus grandes boutiques de chauffage durable. Idéal pour distributeurs de granulés, bûches compressées et poêles. Inclut le calcul de livraison par palette avec déchargement au transpalette et gestion des stocks en temps réel.',
      price: 269.00,
      category_id: 'ecommerce',
      sub_category_id: 'mobilier',
      type: 'ECOMMERCE',
      thumbnail_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Calculateur de livraison par palette et code postal',
        'Fiche technique détaillée (pouvoir calorifique, humidité, taux de cendres)',
        'Sélecteur de quantité par palette ou à la tonne',
        'Badges labels de qualité DINplus et ENplus A1',
        'Paiement en plusieurs fois et devis pro'
      ]),
      screenshots: [
        { page_name: 'Accueil Chauffage & Énergie', image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Catalogue Pellets & Granulés', image_url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'Fiche Palette DINplus', image_url: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Panier d’Achat & Livraison', image_url: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=80', sort_order: 4 },
        { page_name: 'Paiement Sécurisé', image_url: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200&q=80', sort_order: 5 }
      ]
    },
    {
      id: 'tpl-topgart-garden',
      name: 'TERRA — Espaces Verts & Outillage',
      slug: 'terra-espaces-verts-outillage',
      headline: 'L’univers de la motoculture & du plein air : outillage robuste, tondeuses autotractées et équipement pro.',
      description: 'L’univers de référence pour les revendeurs de matériel de jardinage, motoculture et entretien d’espaces verts. Présentation percutante des garanties, pièces détachées et comparateur de motorisations.',
      price: 259.00,
      category_id: 'ecommerce',
      sub_category_id: 'mobilier',
      type: 'ECOMMERCE',
      thumbnail_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Filtres par type de motorisation (thermique, batterie, électrique)',
        'Mise en avant de la garantie constructeur 2 à 5 ans',
        'Section pièces détachées et vue éclatée',
        'Conseils d’entretien et guides saisonniers',
        'Click & Collect en magasin et livraison directe'
      ]),
      screenshots: [
        { page_name: 'Vitrine Motoculture & Jardin', image_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Rayon Tondeuses & Tracteurs', image_url: 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'Fiche Tronçonneuse Pro', image_url: 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Panier Express', image_url: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=80', sort_order: 4 }
      ]
    },
    {
      id: 'tpl-lenha-design',
      name: 'NORDIC — Poêles & Design',
      slug: 'nordic-poeles-design',
      headline: 'L’univers du feu scandinave : poêles contemporains, foyers épurés et label Flamme Verte 7 étoiles.',
      description: 'Conçu avec une direction artistique minimaliste et scandinave. Met en valeur les lignes élégantes des poêles à bois et à granulés, l’écologie et l’art de vivre hygge.',
      price: 279.00,
      category_id: 'ecommerce',
      sub_category_id: 'mobilier',
      type: 'ECOMMERCE',
      thumbnail_url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Lookbook immersif et zoom matière',
        'Calculateur de puissance adaptée au volume de la pièce (m³)',
        'Labels Flamme Verte 7 étoiles et Ecodesign 2022',
        'Formulaire de demande de visite technique à domicile',
        'Catalogue d’accessoires et serviteurs design'
      ]),
      screenshots: [
        { page_name: 'Ambiance Hygge & Poêles', image_url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Collection Poêles à Granulés', image_url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'Fiche Poêle Scandinave', image_url: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Devis Pose & Installation', image_url: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80', sort_order: 4 }
      ]
    },
    {
      id: 'tpl-gamingbm-esport',
      name: 'AURA — Gaming',
      slug: 'aura-gaming',
      headline: 'L’univers gaming & esport par excellence : setups cyberpunk, hardware sur-mesure et périphériques compétitifs.',
      description: 'Une identité visuelle dark mode percutante avec néons bleus/violets. Optimisé pour la vente de tours gaming assemblées, cartes graphiques, claviers mécaniques RGB, écrans 240Hz et fauteuils gaming.',
      price: 289.00,
      category_id: 'ecommerce',
      sub_category_id: 'electronique',
      type: 'ECOMMERCE',
      thumbnail_url: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Thème sombre immersif (Dark Mode) avec accents néons',
        'Tableau d’indicateurs de FPS par jeu (Fortnite, Warzone, Cyberpunk)',
        'Fiche technique détaillée (CPU, GPU, RAM, Watercooling)',
        'Badges Garantie zéro pixel mort et composants testés',
        'Panier slide-over et configurateur interactif'
      ]),
      screenshots: [
        { page_name: 'Accueil Cyber & PC Gamer', image_url: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Rayon Tours Gamer Prêtes à Jouer', image_url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'Fiche PC Gamer RTX 4080', image_url: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Rayon Périphériques & Claviers', image_url: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=1200&q=80', sort_order: 4 },
        { page_name: 'Panier Rapide & Checkout', image_url: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=80', sort_order: 5 }
      ]
    },
    {
      id: 'tpl-hlg-appliances',
      name: 'KRONOS — Électroménager & Cuisine',
      slug: 'kronos-electromenager-cuisine',
      headline: 'L’univers de la cuisine et du confort domestique : appareils encastrables, silence et durabilité.',
      description: 'Boutique moderne et fonctionnelle axée sur la clarté et la confiance. Présentation soignée des classes énergétiques, des dimensions d’encastrement et des options d’extension de garantie.',
      price: 249.00,
      category_id: 'ecommerce',
      sub_category_id: 'electronique',
      type: 'ECOMMERCE',
      thumbnail_url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
      features_json: JSON.stringify([
        'Affichage des étiquettes énergie et indice de réparabilité',
        'Filtres par dimensions (largeur, hauteur, pose libre ou intégrable)',
        'Option reprise de l’ancien appareil et mise en service à domicile',
        'Avis clients vérifiés et comparateur de fiches techniques',
        'Livraison sur rendez-vous avec créneau de 2h'
      ]),
      screenshots: [
        { page_name: 'Accueil Électroménager & Cuisine', image_url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80', sort_order: 1 },
        { page_name: 'Rayon Fours & Cuisson', image_url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80', sort_order: 2 },
        { page_name: 'Fiche Réfrigérateur Connecté', image_url: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=1200&q=80', sort_order: 3 },
        { page_name: 'Panier & Forfait Installation', image_url: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=80', sort_order: 4 }
      ]
    }
  ];

  const insertTpl = db.prepare(`
    INSERT OR REPLACE INTO templates (id, name, slug, headline, description, price, category_id, sub_category_id, type, thumbnail_url, features_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertScr = db.prepare(`
    INSERT OR REPLACE INTO template_screenshots (id, template_id, page_name, image_url, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertBlueprint = db.prepare(`
    INSERT OR REPLACE INTO template_blueprint_pages (id, template_id, slug, title, is_home, sort_order, sections_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const t of templates) {
    insertTpl.run(t.id, t.name, t.slug, t.headline, t.description, t.price, t.category_id, t.sub_category_id, t.type, t.thumbnail_url, t.features_json);

    // Add screenshots
    let scrIdx = 1;
    for (const s of t.screenshots) {
      insertScr.run(`scr-${t.id}-${scrIdx}`, t.id, s.page_name, s.image_url, s.sort_order);
      scrIdx++;
    }

    // Default pages and sections for blueprints
    const defaultPages = getTemplateBlueprintPages(t.id, t.type, t.name);
    for (const p of defaultPages) {
      insertBlueprint.run(`bp-${t.id}-${p.slug || 'home'}`, t.id, p.slug, p.title, p.is_home, p.sort_order, JSON.stringify(p.sections));
    }
  }

  // Ensure second artisan theme site (AQUA PRO — Plomberie & Chauffage) and first e-commerce theme (FAHRRAD FRANKE) are provisioned cleanly
  syncBojejeaPlumberSite(db);
  syncBojejeaFahrradSite(db);

  // 4. Provision a Demo Site Instance for demo@helpot.com so user can immediately test!
  const demoSiteId = 'site-demo-menuiserie';
  db.prepare(`
    INSERT INTO site_instances (
      id, user_id, template_id, name, subdomain_slug, status, type,
      global_theme_json, seo_meta_json, company_info_json
    ) VALUES (
      ?, 'user-demo-1', 'tpl-woodcraft-pro', 'Atelier Dubois & Fils — Menuiserie', 'dubois-menuiserie', 'CONFIGURING', 'SERVICE_SHOWCASE',
      ?, ?, ?
    )
  `).run(
    demoSiteId,
    JSON.stringify({ primaryColor: '#b45309', secondaryColor: '#1c1917', font: 'Inter', radius: '8px' }),
    JSON.stringify({ title: 'Atelier Dubois & Fils — Menuisiers d’art à Lyon', description: 'Conception sur-mesure d’agencements bois, cuisines et mobilier haut de gamme.' }),
    JSON.stringify({ phone: '04 78 00 00 00', email: 'contact@dubois-menuiserie.fr', address: '12 Rue des Artisans, 69002 Lyon' })
  );

  // Clone pages for this demo site
  const demoBlueprint = getTemplateBlueprintPages('tpl-woodcraft-pro', 'SERVICE_SHOWCASE', 'Atelier Dubois & Fils — Menuiserie');
  let pageOrder = 0;
  for (const bpPage of demoBlueprint) {
    const pageId = `page-${demoSiteId}-${bpPage.slug || 'home'}`;
    db.prepare(`
      INSERT INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `).run(pageId, demoSiteId, bpPage.slug, bpPage.title, bpPage.is_home, pageOrder++);

    let secOrder = 0;
    for (const s of bpPage.sections) {
      db.prepare(`
        INSERT INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `sec-${pageId}-${secOrder}`,
        pageId,
        demoSiteId,
        s.type,
        s.name,
        secOrder,
        0,
        JSON.stringify(s.settings),
        JSON.stringify(s.styles)
      );
      secOrder++;
    }
  }

  // Add sample products / services
  db.prepare(`
    INSERT INTO site_services (id, site_id, title, description, icon, price_starting_at, duration)
    VALUES 
    ('srv-1', ?, 'Conception de Cuisines Sur-Mesure', 'Cuisines en chêne massif et noyer, plans de travail en granit et îlots centraux intégrés.', 'Utensils', 4500, '2 à 3 semaines'),
    ('srv-2', ?, 'Dressing & Bibliothèques Intégrées', 'Agencement optimisé du sol au plafond avec éclairages LED invisibles et ferrures amorties.', 'BookOpen', 2200, '1 semaine'),
    ('srv-3', ?, 'Escaliers Hélicoïdaux & Droits', 'Structures d’artisanat alliant métal noir et marches en bois massif verni haute résistance.', 'Layers', 3800, '2 semaines')
  `).run(demoSiteId, demoSiteId, demoSiteId);

  // 5. Provision the First Hair Salon & Barbershop site ("L'Atelier BARON") for user-demo-1
  const salonSiteId = 'site-hairstudio-demo';
  db.prepare(`
    INSERT OR REPLACE INTO site_instances (
      id, user_id, template_id, name, subdomain_slug, status, type,
      global_theme_json, seo_meta_json, company_info_json
    ) VALUES (
      ?, 'user-demo-1', 'tpl-luxe-barber', 'L’Atelier BARON — Salon de Coiffure & Barbier d’Exception', 'baron-coiffure-paris', 'CONFIGURING', 'SERVICE_SHOWCASE',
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

  // Clone Hair Salon Blueprint Pages
  const salonBlueprint = getTemplateBlueprintPages('tpl-luxe-barber', 'SERVICE_SHOWCASE', 'L’Atelier BARON');
  let sPageOrder = 0;
  for (const bpPage of salonBlueprint) {
    const pageId = `page-${salonSiteId}-${bpPage.slug || 'home'}`;
    db.prepare(`
      INSERT OR REPLACE INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `).run(pageId, salonSiteId, bpPage.slug, bpPage.title, bpPage.is_home, sPageOrder++);

    let secOrder = 0;
    for (const s of bpPage.sections) {
      db.prepare(`
        INSERT OR REPLACE INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `sec-${pageId}-${secOrder}`,
        pageId,
        salonSiteId,
        s.type,
        s.name,
        secOrder,
        0,
        JSON.stringify(s.settings),
        JSON.stringify(s.styles)
      );
      secOrder++;
    }
  }

  // Seed Hair Salon Services
  db.prepare(`
    INSERT OR REPLACE INTO site_services (id, site_id, title, description, icon, price_starting_at, duration, category_name, duration_minutes, is_featured, image_url)
    VALUES
    ('srv-baron-1', ?, 'Coupe Femme', 'Diagnostic personnalisé, shampoing relaxant, coupe ciseaux et brushing glamour.', 'Scissors', 45, '45 min', 'Femme', 45, 1, '/images/services/coupe-femme.png'),
    ('srv-baron-2', ?, 'Coupe Homme', 'Coupe ciseaux ou tondeuse, finition nuque au rasoir, coiffage texturé.', 'Scissors', 35, '35 min', 'Homme', 35, 1, '/images/services/coupe-homme.png'),
    ('srv-baron-3', ?, 'Coupe Enfant', 'Coupe adaptée aux plus jeunes dans un cadre doux, dynamique et rassurant.', 'Sparkles', 25, '30 min', 'Enfant', 30, 1, '/images/services/coupe-enfant.png'),
    ('srv-baron-4', ?, 'Coiffure de Mariée', 'Essai préalable, chignon d’art, tressage haute couture et pose d’ornements.', 'Award', 80, '1h 30 min', 'Mariage', 90, 1, '/images/services/coiffure-de-mariee.png'),
    ('srv-baron-5', ?, 'Coloration', 'Coloration végétale ou brillance éclatante sans ammoniaque pour des reflets riches.', 'Palette', 60, '1h 00 min', 'Couleur', 60, 1, '/images/services/coloration.png'),
    ('srv-baron-6', ?, 'Balayage', 'Éclaircissement fondu sur-mesure pour un effet soleil naturel et lumineux.', 'Sparkles', 70, '1h 15 min', 'Éclaircissement', 75, 1, '/images/services/balayage.png')
  `).run(salonSiteId, salonSiteId, salonSiteId, salonSiteId, salonSiteId, salonSiteId);

  // Seed Hair Salon Team Members
  db.prepare(`
    INSERT OR REPLACE INTO site_team_members (id, site_id, name, role, bio, avatar_url, specialties_json, is_active, sort_order)
    VALUES
    ('team-baron-1', ?, 'Sophie Martin', 'Coiffeuse Styliste', 'Spécialiste des coupes modernes et du coiffage structuré.', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80', '["Coupe Stylisée", "Brushing Glamour", "Diagnostic"]', 1, 1),
    ('team-baron-2', ?, 'Julien Dubois', 'Coloriste Expert', 'Maître des patines subtiles et des reflets éclatants.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80', '["Coloration", "Nuances", "Soins Profonds"]', 1, 2),
    ('team-baron-3', ?, 'Claire Bernard', 'Spécialiste Balayage', 'Experte du balayage californien et des nuances lumineuses.', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80', '["Balayage Californien", "Ombré Hair", "Éclaircissement"]', 1, 3),
    ('team-baron-4', ?, 'Thomas Petit', 'Barbier', 'Précision du rasoir traditionnel et entretien des barbes.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80', '["Taille Barbe", "Rasoir Coupe-Chou", "Dégradé Homme"]', 1, 4)
  `).run(salonSiteId, salonSiteId, salonSiteId, salonSiteId);

  // Seed Opening Hours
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

  // Seed Gallery Items
  db.prepare(`
    INSERT OR REPLACE INTO site_gallery_items (id, site_id, title, category, image_url, sort_order)
    VALUES
    ('gal-1', ?, 'Coupe Pixie Blonde', 'Coupe Femme', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=800&q=80', 1),
    ('gal-2', ?, 'Portrait Wavy Brunette', 'Coiffage Stylé', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80', 2),
    ('gal-3', ?, 'Chignon Mariée Bijou', 'Mariée Prestige', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80', 3),
    ('gal-4', ?, 'Dégradé Ciseaux & Barbe', 'Coupe Homme', 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80', 4),
    ('gal-5', ?, 'Ondulations Châtain Caramel', 'Coloration', 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=800&q=80', 5),
    ('gal-6', ?, 'Carré Plongeant Texturé', 'Coupe Tendance', 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80', 6)
  `).run(salonSiteId, salonSiteId, salonSiteId, salonSiteId, salonSiteId, salonSiteId);

  // Seed Verified Reviews
  db.prepare(`
    INSERT OR REPLACE INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published)
    VALUES
    ('rev-1', ?, 'Marie D.', 5, 'Un salon exceptionnel ! Une équipe au top et un résultat magnifique.', 'Il y a 3 jours', 'Balayage & Coupe', 1),
    ('rev-2', ?, 'Thomas R.', 5, 'Accueil chaleureux et coiffure parfaite. Je recommande vivement !', 'Il y a 1 semaine', 'Coupe Homme & Barbe', 1),
    ('rev-3', ?, 'Isabelle L.', 5, 'Le meilleur salon de la ville. Merci pour votre professionnalisme.', 'Il y a 2 semaines', 'Coloration & Brushing', 1)
  `).run(salonSiteId, salonSiteId, salonSiteId);

  // Seed a sample confirmed booking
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

  // 6. Provision Paid Hair Salon Theme for bojejea@gmail.com (BENIE COIFFURE)
  const bojejeaUserId = 'user-bojejea-1';
  const orderIdBojejea = 'ord-bojejea-baron-paid';
  const orderItemIdBojejea = 'item-bojejea-baron-paid';
  const bojejeaSiteId = 'site-bojejea-baron';

  // Order with PAID status
  db.prepare(`
    INSERT OR REPLACE INTO orders (
      id, user_id, total_amount, currency, status, payment_gateway, payment_intent_id, promo_code
    ) VALUES (
      ?, ?, 199.00, 'EUR', 'PAID', 'stripe_paid_checkout', 'pi_bojejea_baron_confirmed', 'OFFICIAL'
    )
  `).run(orderIdBojejea, bojejeaUserId);

  db.prepare(`
    INSERT OR REPLACE INTO order_items (
      id, order_id, template_id, unit_price
    ) VALUES (
      ?, ?, 'tpl-luxe-barber', 199.00
    )
  `).run(orderItemIdBojejea, orderIdBojejea);

  // Provisioned Hair Salon Site for bojejea@gmail.com (ONLY if not already existing)
  const existingBojejeaSite = db.prepare("SELECT id FROM site_instances WHERE id = ?").get(bojejeaSiteId) as any;
  if (!existingBojejeaSite) {
    db.prepare(`
      INSERT INTO site_instances (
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
        title: 'BENIE COIFFURE — Salon de Coiffure & Barbier d’Exception',
        description: 'Prenez rendez-vous en ligne chez BENIE COIFFURE. Coupes ciseaux de précision, rasage traditionnel au coupe-chou, soins capillaires et coloration sur-mesure.'
      }),
      JSON.stringify({
        companyName: 'BENIE COIFFURE',
        brandName: 'BENIE COIFFURE',
        subtitle: 'Beauté & Élégance',
        phone: '01 42 68 00 00',
        email: 'bojejea@gmail.com',
        address: '18 Rue Royale, 75008 Paris',
        instagram: 'https://instagram.com/beniecoiffure',
        onboardingCompleted: true
      })
    );
  }

  // Clone Hair Salon Blueprint Pages for bojejea@gmail.com (ONLY if no sections exist yet)
  const existingSecCount = db.prepare("SELECT count(*) as count FROM site_sections WHERE site_id = ?").get(bojejeaSiteId) as any;
  if (!existingSecCount || existingSecCount.count === 0) {
    const bojejeaBlueprint = buildHairSalonPages({
      templateId: 'tpl-luxe-barber',
      brandName: 'BENIE COIFFURE',
      subtitle: 'Beauté & Élégance',
      phone: '01 42 68 00 00',
      email: 'bojejea@gmail.com',
      address: '18 Rue Royale, 75008 Paris',
      primaryColor: '#c5a880'
    });
    let bPageOrder = 0;
    for (const bpPage of bojejeaBlueprint) {
      const pageId = `page-${bojejeaSiteId}-${bpPage.slug || 'home'}`;
      db.prepare(`
        INSERT OR IGNORE INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published)
        VALUES (?, ?, ?, ?, ?, ?, 1)
      `).run(pageId, bojejeaSiteId, bpPage.slug, bpPage.title, bpPage.is_home, bPageOrder++);

      let secOrder = 0;
      for (const s of bpPage.sections) {
        db.prepare(`
          INSERT OR IGNORE INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          `sec-${pageId}-${secOrder}`,
          pageId,
          bojejeaSiteId,
          s.type,
          s.name,
          secOrder,
          0,
          JSON.stringify(s.settings),
          JSON.stringify(s.styles)
        );
        secOrder++;
      }
    }
  }

  // Seed Hair Salon Services for bojejea (preserve user modifications)
  db.prepare(`
    INSERT OR IGNORE INTO site_services (id, site_id, title, description, icon, price_starting_at, duration, category_name, duration_minutes, is_featured, image_url)
    VALUES
    ('srv-boj-1', ?, 'Coupe Femme', 'Diagnostic personnalisé, shampoing relaxant, coupe ciseaux et brushing glamour.', 'Scissors', 45, '45 min', 'Femme', 45, 1, '/images/services/coupe-femme.png'),
    ('srv-boj-2', ?, 'Coupe Homme', 'Coupe ciseaux ou tondeuse, finition nuque au rasoir, coiffage texturé.', 'Scissors', 35, '35 min', 'Homme', 35, 1, '/images/services/coupe-homme.png'),
    ('srv-boj-3', ?, 'Coupe Enfant', 'Coupe adaptée aux plus jeunes dans un cadre doux, dynamique et rassurant.', 'Sparkles', 25, '30 min', 'Enfant', 30, 1, '/images/services/coupe-enfant.png'),
    ('srv-boj-4', ?, 'Coiffure de Mariée', 'Essai préalable, chignon d’art, tressage haute couture et pose d’ornements.', 'Award', 80, '1h 30 min', 'Mariage', 90, 1, '/images/services/coiffure-de-mariee.png'),
    ('srv-boj-5', ?, 'Coloration', 'Coloration végétale ou brillance éclatante sans ammoniaque pour des reflets riches.', 'Palette', 60, '1h 00 min', 'Couleur', 60, 1, '/images/services/coloration.png'),
    ('srv-boj-6', ?, 'Balayage', 'Éclaircissement fondu sur-mesure pour un effet soleil naturel et lumineux.', 'Sparkles', 70, '1h 15 min', 'Éclaircissement', 75, 1, '/images/services/balayage.png')
  `).run(bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId);

  // Seed Team Members for bojejea (preserve user modifications)
  db.prepare(`
    INSERT OR IGNORE INTO site_team_members (id, site_id, name, role, bio, avatar_url, specialties_json, is_active, sort_order)
    VALUES
    ('team-boj-1', ?, 'Sophie Martin', 'Coiffeuse Styliste', 'Spécialiste des coupes modernes et du coiffage structuré.', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80', '["Coupe Stylisée", "Brushing Glamour", "Diagnostic"]', 1, 1),
    ('team-boj-2', ?, 'Julien Dubois', 'Coloriste Expert', 'Maître des patines subtiles et des reflets éclatants.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80', '["Coloration", "Nuances", "Soins Profonds"]', 1, 2),
    ('team-boj-3', ?, 'Claire Bernard', 'Spécialiste Balayage', 'Experte du balayage californien et des nuances lumineuses.', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80', '["Balayage Californien", "Ombré Hair", "Éclaircissement"]', 1, 3),
    ('team-boj-4', ?, 'Thomas Petit', 'Barbier', 'Précision du rasoir traditionnel et entretien des barbes.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80', '["Taille Barbe", "Rasoir Coupe-Chou", "Dégradé Homme"]', 1, 4)
  `).run(bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId);

  // Seed Gallery Items for bojejea (preserve user modifications)
  db.prepare(`
    INSERT OR IGNORE INTO site_gallery_items (id, site_id, title, category, image_url, sort_order)
    VALUES
    ('gal-boj-1', ?, 'Coupe Pixie Blonde', 'Coupe Femme', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=800&q=80', 1),
    ('gal-boj-2', ?, 'Portrait Wavy Brunette', 'Coiffage Stylé', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80', 2),
    ('gal-boj-3', ?, 'Chignon Mariée Bijou', 'Mariée Prestige', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80', 3),
    ('gal-boj-4', ?, 'Dégradé Ciseaux & Barbe', 'Coupe Homme', 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80', 4),
    ('gal-boj-5', ?, 'Ondulations Châtain Caramel', 'Coloration', 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=800&q=80', 5),
    ('gal-boj-6', ?, 'Carré Plongeant Texturé', 'Coupe Tendance', 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80', 6)
  `).run(bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId, bojejeaSiteId);

  // Seed Verified Reviews for bojejea (preserve user modifications)
  db.prepare(`
    INSERT OR IGNORE INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published)
    VALUES
    ('rev-boj-1', ?, 'Marie D.', 5, 'Un salon exceptionnel ! Une équipe au top et un résultat magnifique.', 'Il y a 3 jours', 'Balayage & Coupe', 1),
    ('rev-boj-2', ?, 'Thomas R.', 5, 'Accueil chaleureux et coiffure parfaite. Je recommande vivement !', 'Il y a 1 semaine', 'Coupe Homme & Barbe', 1),
    ('rev-boj-3', ?, 'Isabelle L.', 5, 'Le meilleur salon de la ville. Merci pour votre professionnalisme.', 'Il y a 2 semaines', 'Coloration & Brushing', 1)
  `).run(bojejeaSiteId, bojejeaSiteId, bojejeaSiteId);

  // Seed Opening Hours for bojejea (preserve user modifications)
  for (const h of salonHours) {
    db.prepare(`
      INSERT OR IGNORE INTO site_opening_hours (id, site_id, day_of_week, is_open, open_time, close_time, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(`hour-${bojejeaSiteId}-${h.day}`, bojejeaSiteId, h.day, h.is_open, h.open, h.close, h.order);
  }

  // Seed sample Initial Bookings for bojejea (demonstrates calendar and real-time slot conflict)
  db.prepare(`
    INSERT OR IGNORE INTO site_bookings (
      id, site_id, service_id, service_title, team_member_id, team_member_name,
      client_name, client_email, client_phone, booking_date, booking_time, duration_minutes,
      total_price, currency, status, notes
    ) VALUES 
    ('bk-boj-1', ?, 'srv-boj-1', 'Coupe Femme', 'team-boj-1', 'Sophie Martin', 'Marie Dubois', 'marie.dubois@gmail.com', '01 42 68 00 00', '2026-12-01', '14:00', 45, 45.00, 'EUR', 'CONFIRMED', 'Brushing glamour'),
    ('bk-boj-2', ?, 'srv-boj-5', 'Coloration', 'team-boj-2', 'Julien Dubois', 'Claire Bernard', 'claire.b@hotmail.fr', '01 42 68 00 00', '2026-12-01', '10:30', 60, 60.00, 'EUR', 'CONFIRMED', 'Coloration sans ammoniaque')
  `).run(bojejeaSiteId, bojejeaSiteId);
}

// Resilient synchronizer to ensure BENIE COIFFURE / bojejea@gmail.com always has their hair salon site instance
export function syncBojejeaSalonSite(db: DatabaseSync, targetUserId?: string) {
  try {
    let effectiveUserId = targetUserId;
    if (!effectiveUserId) {
      const u = db.prepare("SELECT id FROM users WHERE LOWER(email) = 'bojejea@gmail.com' LIMIT 1").get() as { id: string } | undefined;
      effectiveUserId = u?.id || 'user-bojejea-1';
    }

    // Synchronize ownership on site_instances
    const compInfo = JSON.stringify({
      companyName: 'BENIE COIFFURE',
      brandName: 'BENIE COIFFURE',
      subtitle: 'Salon de Coiffure & Barbier d’Exception',
      phone: '01 42 68 00 00',
      email: 'bojejea@gmail.com',
      address: '18 Rue Royale, 75008 Paris',
      onboardingCompleted: true
    });

    db.prepare(`
      UPDATE site_instances 
      SET user_id = ?,
          name = COALESCE(NULLIF(name, ''), 'BENIE COIFFURE — Salon de Coiffure & Barbier d’Exception'),
          company_info_json = CASE
            WHEN company_info_json IS NULL OR TRIM(company_info_json) = '' OR TRIM(company_info_json) = '{}' THEN ?
            ELSE company_info_json
          END
      WHERE id = 'site-bojejea-baron'
         OR (user_id IN (SELECT id FROM users WHERE LOWER(email) = 'bojejea@gmail.com') AND template_id = 'tpl-luxe-barber')
    `).run(effectiveUserId, compInfo);

    // Synchronize order
    db.prepare(`
      UPDATE orders 
      SET user_id = ?, status = 'PAID'
      WHERE id = 'ord-bojejea-baron-paid'
         OR user_id IN (SELECT id FROM users WHERE LOWER(email) = 'bojejea@gmail.com')
    `).run(effectiveUserId);

    return true;
  } catch (err) {
    console.warn('syncBojejeaSalonSite notice:', err);
    return false;
  }
}

// Resilient non-destructive synchronizer for the AQUA PRO Plomberie & Chauffage artisan site
export function syncBojejeaPlumberSite(db: DatabaseSync, targetUserId?: string) {
  try {
    let effectiveUserId = targetUserId;
    if (!effectiveUserId) {
      const u = db.prepare("SELECT id FROM users WHERE LOWER(email) = 'bojejea@gmail.com' LIMIT 1").get() as { id: string } | undefined;
      effectiveUserId = u?.id || 'user-bojejea-1';
    }

    const orderIdAqua = 'ord-bojejea-aquapro-paid';
    const orderItemIdAqua = 'item-bojejea-aquapro-paid';
    const aquaSiteId = 'site-bojejea-aquapro';

    db.prepare(`
      INSERT OR IGNORE INTO orders (
        id, user_id, total_amount, currency, status, payment_gateway, payment_intent_id, promo_code
      ) VALUES (?, ?, 199.00, 'EUR', 'PAID', 'stripe_paid_checkout', 'pi_bojejea_aquapro_confirmed', 'OFFICIAL')
    `).run(orderIdAqua, effectiveUserId);

    db.prepare(`
      INSERT OR IGNORE INTO order_items (id, order_id, template_id, unit_price)
      VALUES (?, ?, 'tpl-aqua-pro-plombier', 199.00)
    `).run(orderItemIdAqua, orderIdAqua);

    const compInfo = JSON.stringify({
      companyName: 'AQUA PRO',
      brandName: 'AQUA PRO',
      subtitle: 'PLOMBERIE & CHAUFFAGE',
      phone: '06 12 34 56 78',
      email: 'contact@aquapro.fr',
      address: '12 Rue des Artisans, 75000 Paris',
      facebookUrl: 'https://facebook.com',
      instagramUrl: 'https://instagram.com',
      youtubeUrl: 'https://youtube.com',
      onboardingCompleted: true
    });

    const existingAqua = db.prepare("SELECT id FROM site_instances WHERE id = ?").get(aquaSiteId) as any;
    if (!existingAqua) {
      db.prepare(`
        INSERT INTO site_instances (
          id, user_id, template_id, order_item_id, name, subdomain_slug, status, type,
          global_theme_json, seo_meta_json, company_info_json
        ) VALUES (
          ?, ?, 'tpl-aqua-pro-plombier', ?, 'AQUA PRO — Plomberie & Chauffage', 'aqua-pro-plomberie', 'PUBLISHED', 'SERVICE_SHOWCASE',
          ?, ?, ?
        )
      `).run(
        aquaSiteId,
        effectiveUserId,
        orderItemIdAqua,
        JSON.stringify({
          primaryColor: '#008bd2',
          secondaryColor: '#052c52',
          accentColor: '#f29100',
          buttonColor: '#f29100',
          buttonTextColor: '#ffffff',
          fontFamily: 'Montserrat',
          bodyFont: 'Inter',
          buttonStyle: 'rounded-full',
          borderRadius: '12px',
          currency: 'EUR',
          languages: ['fr'],
          timezone: 'Europe/Paris',
          dashboardLayout: 'studio'
        }),
        JSON.stringify({
          title: 'AQUA PRO — Plomberie & Chauffage | Votre artisan plombier de confiance',
          description: 'Dépannage plomberie urgent, installation sanitaire, chauffe-eau et chauffage. Devis gratuit au 06 12 34 56 78.'
        }),
        compInfo
      );
    } else {
      db.prepare("UPDATE site_instances SET user_id = ? WHERE id = ?").run(effectiveUserId, aquaSiteId);
    }

    const existingSecCount = db.prepare("SELECT count(*) as count FROM site_sections WHERE site_id = ?").get(aquaSiteId) as any;
    if (!existingSecCount || existingSecCount.count === 0) {
      const plumberPages = buildPlumberArtisanPages({
        templateId: 'tpl-aqua-pro-plombier',
        brandName: 'AQUA PRO',
        subtitle: 'PLOMBERIE & CHAUFFAGE',
        phone: '06 12 34 56 78',
        email: 'contact@aquapro.fr',
        address: '12 Rue des Artisans, 75000 Paris',
        primaryColor: '#008bd2'
      });

      let pIdx = 0;
      for (const bpPage of plumberPages) {
        const pageId = `page-${aquaSiteId}-${bpPage.slug || 'home'}`;
        db.prepare(`
          INSERT OR IGNORE INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published)
          VALUES (?, ?, ?, ?, ?, ?, 1)
        `).run(pageId, aquaSiteId, bpPage.slug, bpPage.title, bpPage.is_home, pIdx++);

        let secOrder = 0;
        for (const s of bpPage.sections) {
          db.prepare(`
            INSERT OR IGNORE INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            `sec-${pageId}-${secOrder}`,
            pageId,
            aquaSiteId,
            s.type,
            s.name,
            secOrder,
            0,
            JSON.stringify(s.settings),
            JSON.stringify(s.styles)
          );
          secOrder++;
        }
      }
    }

    // Seed plumber services non-destructively
    const insSrv = db.prepare(`
      INSERT OR IGNORE INTO site_services (id, site_id, title, description, icon, price_starting_at, duration, category_name, duration_minutes, is_featured, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const s of getDemoServicesForTemplate('tpl-aqua-pro-plombier')) {
      insSrv.run(
        `srv-aquapro-${s.id.replace(/[^a-z0-9]/gi, '')}`,
        aquaSiteId,
        s.title,
        s.description,
        s.icon,
        s.price_starting_at,
        s.duration,
        s.category_name,
        s.duration_minutes || 60,
        s.is_featured ?? 1,
        s.image_url || ''
      );
    }

    // Seed verified reviews non-destructively
    db.prepare(`
      INSERT OR IGNORE INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published)
      VALUES
      ('rev-aquapro-1', ?, 'Sophie Martin', 5, 'Intervention rapide et travail impeccable. Je recommande vivement !', 'Il y a 2 jours', 'Dépannage plomberie', 1),
      ('rev-aquapro-2', ?, 'Thomas Dubois', 5, 'Très professionnel, prix raisonnable et conseils au top.', 'Il y a 1 semaine', 'Installation sanitaire', 1),
      ('rev-aquapro-3', ?, 'Isabelle Bernard', 5, 'Un vrai professionnel, à l’écoute et très efficace.', 'Il y a 2 semaines', 'Chauffe-eau', 1)
    `).run(aquaSiteId, aquaSiteId, aquaSiteId);

    // Seed gallery items non-destructively
    db.prepare(`
      INSERT OR IGNORE INTO site_gallery_items (id, site_id, title, category, image_url, sort_order)
      VALUES
      ('gal-aquapro-1', ?, 'Rénovation salle de bain contemporaine', 'Sanitaire', '/images/plombier/about-bathroom.png', 1),
      ('gal-aquapro-2', ?, 'Remplacement robinetterie chrome', 'Dépannage', '/images/plombier/hero-faucet.png', 2),
      ('gal-aquapro-3', ?, 'Installation chauffe-eau haute capacité', 'Chauffe-eau', '/images/plombier/service-chauffe-eau.png', 3),
      ('gal-aquapro-4', ?, 'Pose radiateur colonne basse consommation', 'Chauffage', '/images/plombier/service-chauffage.png', 4)
    `).run(aquaSiteId, aquaSiteId, aquaSiteId, aquaSiteId);

    // Seed opening hours (Lundi - Samedi 08:00 - 20:00)
    const plumberHours = [
      { day: 'Lundi', open: '08:00', close: '20:00', is_open: 1, order: 1 },
      { day: 'Mardi', open: '08:00', close: '20:00', is_open: 1, order: 2 },
      { day: 'Mercredi', open: '08:00', close: '20:00', is_open: 1, order: 3 },
      { day: 'Jeudi', open: '08:00', close: '20:00', is_open: 1, order: 4 },
      { day: 'Vendredi', open: '08:00', close: '20:00', is_open: 1, order: 5 },
      { day: 'Samedi', open: '08:00', close: '20:00', is_open: 1, order: 6 },
      { day: 'Dimanche', open: '09:00', close: '18:00', is_open: 0, order: 7 }
    ];
    for (const h of plumberHours) {
      db.prepare(`
        INSERT OR IGNORE INTO site_opening_hours (id, site_id, day_of_week, is_open, open_time, close_time, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(`hour-${aquaSiteId}-${h.day}`, aquaSiteId, h.day, h.is_open, h.open, h.close, h.order);
    }

    // Seed 3 plumber technicians non-destructively (only if site has no team members yet or by fixed IDs)
    db.prepare(`
      INSERT OR IGNORE INTO site_team_members (id, site_id, name, role, bio, avatar_url, specialties_json, is_active, sort_order)
      VALUES
      ('team-aquapro-1', ?, 'Marc Lefèvre', 'Plombier-Chauffagiste Senior', '15 ans d’expérience en dépannage d’urgence, recherche de fuite non destructive et chauffe-eau.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80', '["Dépannage urgence", "Recherche de fuite", "Chauffe-eau"]', 1, 1),
      ('team-aquapro-2', ?, 'Karim Benali', 'Spécialiste Sanitaire & Rénovation', 'Expert en création de salles de bain contemporaines, robinetterie et raccordements cuivre/PER.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80', '["Salles de bain", "Robinetterie", "Douches à l''italienne"]', 1, 2),
      ('team-aquapro-3', ?, 'Lucas Morel', 'Technicien Chauffage & PAC', 'Spécialiste entretien chaudières, désembouage, purge de radiateurs et régulation thermique.', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80', '["Radiateurs", "Chaudières", "Entretien annuel"]', 1, 3)
    `).run(aquaSiteId, aquaSiteId, aquaSiteId);

    // Seed sample interventions & quote requests non-destructively
    const now = new Date();
    const fmtDate = (offsetDays: number) => {
      const d = new Date(now);
      d.setDate(d.getDate() + offsetDays);
      return d.toISOString().slice(0, 10);
    };
    const todayDate = fmtDate(0);
    const tomorrowDate = fmtDate(1);

    db.prepare(`
      INSERT OR IGNORE INTO site_bookings (
        id, site_id, service_id, service_title, team_member_id, team_member_name,
        client_name, client_email, client_phone, booking_date, booking_time, duration_minutes,
        total_price, currency, status, notes
      ) VALUES
      ('bk-aquapro-1', ?, 'srv-aquapro-srvplumb1', 'Dépannage plomberie', 'team-aquapro-1', 'Marc Lefèvre', 'Sophie Martin', 'sophie.martin@gmail.com', '06 45 12 89 34', ?, '09:30', 60, 145.00, 'EUR', 'CONFIRMED', 'Fuite sous évier cuisine, digicode 45B'),
      ('bk-aquapro-2', ?, 'srv-aquapro-srvplumb2', 'Installation sanitaire', 'team-aquapro-2', 'Karim Benali', 'Thomas Dubois', 'thomas.dubois@outlook.fr', '06 78 21 04 56', ?, '11:30', 120, 380.00, 'EUR', 'COMPLETED', 'Pose colonne de douche thermostatique + mitigeur'),
      ('bk-aquapro-3', ?, 'srv-aquapro-srvplumb3', 'Chauffe-eau', 'team-aquapro-1', 'Marc Lefèvre', 'Isabelle Bernard', 'i.bernard@orange.fr', '06 11 98 44 20', ?, '14:30', 180, 520.00, 'EUR', 'PENDING', 'Demande de devis : remplacement ballon 200L'),
      ('bk-aquapro-4', ?, 'srv-aquapro-srvplumb4', 'Chauffage', 'team-aquapro-3', 'Lucas Morel', 'Patrick Moreau', 'p.moreau@free.fr', '06 32 54 76 90', ?, '16:00', 90, 210.00, 'EUR', 'CONFIRMED', 'Purge et équilibrage 6 radiateurs')
    `).run(
      aquaSiteId, todayDate,
      aquaSiteId, todayDate,
      aquaSiteId, todayDate,
      aquaSiteId, tomorrowDate
    );

    return true;
  } catch (err) {
    console.warn('syncBojejeaPlumberSite notice:', err);
    return false;
  }
}

export function syncBojejeaFahrradSite(db: DatabaseSync, targetUserId?: string) {
  try {
    const fahrradSiteId = 'site-bojejea-fahrrad';
    const orderIdFahrrad = 'ord-bojejea-fahrrad-paid';
    const orderItemIdFahrrad = 'item-bojejea-fahrrad-paid';

    let effectiveUserId = targetUserId;
    if (!effectiveUserId) {
      const u = db.prepare("SELECT id FROM users WHERE LOWER(email) = 'bojejea@gmail.com'").get() as { id: string } | undefined;
      if (u) {
        effectiveUserId = u.id;
      } else {
        effectiveUserId = 'user-bojejea-demo';
        const fallbackHash = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
        db.prepare(`
          INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role)
          VALUES (?, 'bojejea@gmail.com', ?, 'Cycle Store Boutique', 'CLIENT')
        `).run(effectiveUserId, fallbackHash);
      }
    }

    db.prepare(`
      INSERT OR IGNORE INTO orders (id, user_id, total_amount, currency, status, payment_gateway, payment_intent_id)
      VALUES (?, ?, 279.00, 'EUR', 'PAID', 'stripe_live', 'pi_fahrrad_franke_2026')
    `).run(orderIdFahrrad, effectiveUserId);

    db.prepare(`
      INSERT OR IGNORE INTO order_items (id, order_id, template_id, unit_price)
      VALUES (?, ?, 'tpl-fahrrad-franke', 279.00)
    `).run(orderItemIdFahrrad, orderIdFahrrad);

    const compInfo = JSON.stringify({
      companyName: 'CYCLE STORE',
      brandName: 'CYCLE STORE',
      subtitle: 'E-BIKES & CYCLES PREMIUM',
      phone: '+33 1 84 60 22 90',
      email: 'contact@cyclestore.fr',
      address: '48 Avenue de la République, 75011 Paris',
      logoUrl: '/images/fahrrad/cycle-store-logo.svg'
    });

    const seoMetaJson = JSON.stringify({
      title: 'CYCLE STORE — Boutique E-Bikes, VTT, Gravel & Cargo',
      description: 'Boutique en ligne de vélos électriques intelligents, VTT carbone et vélos cargo livrés 100 % montés et réglés.'
    });

    const existingSite = db.prepare('SELECT id, name, subdomain_slug, company_info_json FROM site_instances WHERE id = ?').get(fahrradSiteId) as any;
    const needsRebrandMigration = Boolean(
      existingSite && (
        String(existingSite.name || '').includes('FAHRRAD') ||
        String(existingSite.subdomain_slug || '') === 'fahrrad-franke' ||
        String(existingSite.company_info_json || '').includes('FAHRRAD') ||
        String(existingSite.company_info_json || '').includes('franke-logo.png')
      )
    );
    const hasRealProductLeak = Boolean(
      (db.prepare("SELECT count(*) as count FROM site_products WHERE site_id = ? AND (title LIKE '%KTM%' OR title LIKE '%Cube%' OR title LIKE '%Carqon%')").get(fahrradSiteId) as any)?.count > 0
    );

    if (!existingSite) {
      db.prepare(`
        INSERT INTO site_instances (
          id, user_id, template_id, order_item_id, name, subdomain_slug,
          status, type, global_theme_json, seo_meta_json, company_info_json
        ) VALUES (
          ?, ?, 'tpl-fahrrad-franke', ?, 'CYCLE STORE — Boutique E-Bikes & Vélos', 'cycle-store',
          'PUBLISHED', 'ECOMMERCE', ?, ?, ?
        )
      `).run(
        fahrradSiteId,
        effectiveUserId,
        orderItemIdFahrrad,
        JSON.stringify({
          primaryColor: '#F28611',
          secondaryColor: '#0B131E',
          accentColor: '#F59E0B',
          buttonColor: '#F28611',
          buttonTextColor: '#ffffff',
          fontFamily: 'Montserrat',
          bodyFont: 'Inter',
          buttonStyle: 'rounded-full',
          borderRadius: '12px',
          currency: 'EUR',
          languages: ['fr'],
          timezone: 'Europe/Paris',
          dashboardLayout: 'studio'
        }),
        seoMetaJson,
        compInfo
      );
    } else if (needsRebrandMigration) {
      db.prepare(`
        UPDATE site_instances
        SET user_id = ?, name = ?, subdomain_slug = 'cycle-store', seo_meta_json = ?, company_info_json = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(effectiveUserId, 'CYCLE STORE — Boutique E-Bikes & Vélos', seoMetaJson, compInfo, fahrradSiteId);
    } else {
      db.prepare('UPDATE site_instances SET user_id = ? WHERE id = ?').run(effectiveUserId, fahrradSiteId);
    }

    const pages = buildFahrradEcommercePages({
      brandName: 'CYCLE STORE',
      subtitle: 'E-BIKES & CYCLES PREMIUM',
      phone: '+33 1 84 60 22 90',
      email: 'contact@cyclestore.fr',
      address: '48 Avenue de la République, 75011 Paris',
      logoUrl: '/images/fahrrad/cycle-store-logo.svg'
    });

    const existingSecCount = db.prepare('SELECT count(*) as count FROM site_sections WHERE site_id = ?').get(fahrradSiteId) as any;
    if (!existingSecCount || existingSecCount.count === 0 || needsRebrandMigration) {
      if (needsRebrandMigration) {
        db.prepare('DELETE FROM site_sections WHERE site_id = ?').run(fahrradSiteId);
        db.prepare('DELETE FROM site_pages WHERE site_id = ?').run(fahrradSiteId);
      }

      let pIdx = 0;
      for (const bpPage of pages) {
        const pageId = `page-${fahrradSiteId}-${bpPage.slug || 'home'}`;
        db.prepare(`
          INSERT OR IGNORE INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published)
          VALUES (?, ?, ?, ?, ?, ?, 1)
        `).run(pageId, fahrradSiteId, bpPage.slug, bpPage.title, bpPage.is_home, pIdx++);

        let secOrder = 0;
        for (const s of bpPage.sections) {
          db.prepare(`
            INSERT OR IGNORE INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
            VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
          `).run(
            `sec-${pageId}-${secOrder}`,
            pageId,
            fahrradSiteId,
            s.type,
            s.name,
            secOrder,
            JSON.stringify(s.settings),
            JSON.stringify(s.styles)
          );
          secOrder++;
        }
      }
    } else {
      // Ensure Single Product Page and Blog Page exist even on already-migrated DBs
      for (const ensureSlug of ['produit', 'blog']) {
        const targetBp = pages.find((p) => p.slug === ensureSlug);
        const targetPageId = `page-${fahrradSiteId}-${ensureSlug}`;
        const existingTargetPage = db.prepare('SELECT id FROM site_pages WHERE id = ?').get(targetPageId);
        if (!existingTargetPage && targetBp) {
          db.prepare(`
            INSERT OR IGNORE INTO site_pages (id, site_id, slug, title, is_home, sort_order, is_published)
            VALUES (?, ?, ?, ?, 0, ?, 1)
          `).run(targetPageId, fahrradSiteId, targetBp.slug, targetBp.title, targetBp.sort_order);
          let secOrder = 0;
          for (const s of targetBp.sections) {
            db.prepare(`
              INSERT OR IGNORE INTO site_sections (id, page_id, site_id, type, name, sort_order, is_hidden, settings_json, styles_json)
              VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
            `).run(
              `sec-${targetPageId}-${secOrder}`,
              targetPageId,
              fahrradSiteId,
              s.type,
              s.name,
              secOrder,
              JSON.stringify(s.settings),
              JSON.stringify(s.styles)
            );
            secOrder++;
          }
        }
      }
    }

    const existingProdCount = db.prepare('SELECT count(*) as count FROM site_products WHERE site_id = ?').get(fahrradSiteId) as any;
    if (!existingProdCount || existingProdCount.count === 0 || hasRealProductLeak || needsRebrandMigration) {
      if (hasRealProductLeak || needsRebrandMigration) {
        db.prepare('DELETE FROM site_products WHERE site_id = ?').run(fahrradSiteId);
      }
      const insProd = db.prepare(`
        INSERT OR IGNORE INTO site_products (
          id, site_id, title, slug, description, price, compare_price, sku, stock, images_json, category_name, is_featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const p of FAHRRAD_CURATED_PRODUCTS) {
        insProd.run(
          `${p.id}-${fahrradSiteId}`,
          fahrradSiteId,
          p.title,
          p.slug,
          p.description,
          p.price,
          p.compare_price,
          p.sku,
          p.stock,
          JSON.stringify([p.image]),
          p.category_name,
          p.is_featured
        );
      }
    }

    db.prepare(`
      INSERT OR REPLACE INTO site_reviews (id, site_id, author_name, rating, comment, date, service_name, is_published)
      VALUES
      ('rev-ff-1', ?, 'Marc-Antoine L.', 5, 'Livré parfaitement réglé en 4 jours. Batterie 800 Wh impressionnante sur mes trajets quotidiens.', 'Il y a 3 jours', 'AeroGlide Touring 800', 1),
      ('rev-ff-2', ?, 'Claire V.', 5, 'Conseils irréprochables pour choisir notre vélo cargo familial. Les enfants adorent !', 'Il y a 1 semaine', 'CargoFlow Family Box', 1),
      ('rev-ff-3', ?, 'Julien R.', 5, 'Superbe VTT carbone ultra réactif en montée. Service client très disponible.', 'Il y a 2 semaines', 'TrailPeak Summit Carbon', 1)
    `).run(fahrradSiteId, fahrradSiteId, fahrradSiteId);

    const now = new Date();
    const fmtIso = (daysAgo: number) => {
      const d = new Date(now);
      d.setDate(d.getDate() - daysAgo);
      return d.toISOString();
    };

    db.prepare(`
      INSERT OR IGNORE INTO site_store_orders (
        id, site_id, order_number, customer_name, customer_email, customer_phone, shipping_address,
        items_json, subtotal, shipping_cost, total_amount, currency, payment_method, status, created_at
      ) VALUES
      ('sord-ff-1', ?, 'CS-2026-1041', 'Marc-Antoine Lefèvre', 'ma.lefevre@gmail.com', '06 42 19 88 10', '18 Rue des Lilas, 69003 Lyon', ?, 2890.00, 0, 2890.00, 'EUR', 'card', 'DELIVERED', ?),
      ('sord-ff-2', ?, 'CS-2026-1042', 'Claire Vermeulen', 'claire.vermeulen@orange.fr', '06 71 05 33 49', '9 Avenue Jean Jaurès, 33000 Bordeaux', ?, 3490.00, 0, 3490.00, 'EUR', 'paypal', 'SHIPPED', ?),
      ('sord-ff-3', ?, 'CS-2026-1043', 'Julien Roche', 'j.roche@outlook.fr', '06 89 44 21 02', '42 Boulevard Voltaire, 75011 Paris', ?, 2190.00, 0, 2190.00, 'EUR', 'card', 'PAID', ?),
      ('sord-ff-4', ?, 'CS-2026-1032', 'Sophie Delacroix', 'sophie.delacroix@gmail.com', '06 14 28 90 11', '12 Rue Nationale, 59800 Lille', ?, 1790.00, 0, 1790.00, 'EUR', 'card', 'DELIVERED', ?),
      ('sord-ff-5', ?, 'CS-2026-1033', 'Lucas Garnier', 'lucas.garnier@free.fr', '06 51 87 40 23', '24 Allées Jean Jaurès, 31000 Toulouse', ?, 2490.00, 0, 2490.00, 'EUR', 'card', 'DELIVERED', ?),
      ('sord-ff-6', ?, 'CS-2026-1034', 'Émilie Fontaine', 'emilie.fontaine@wanadoo.fr', '06 33 19 72 84', '7 Place Kléber, 67000 Strasbourg', ?, 1190.00, 0, 1190.00, 'EUR', 'paypal', 'DELIVERED', ?),
      ('sord-ff-7', ?, 'CS-2026-1035', 'Alexandre Morel', 'a.morel@sfr.fr', '06 60 55 12 39', '31 Cours Julien, 13006 Marseille', ?, 3990.00, 0, 3990.00, 'EUR', 'installments', 'DELIVERED', ?),
      ('sord-ff-8', ?, 'CS-2026-1036', 'Chloé Mercier', 'chloe.mercier@icloud.com', '06 78 90 14 66', '5 Rue Crébillon, 44000 Nantes', ?, 1450.00, 0, 1450.00, 'EUR', 'card', 'DELIVERED', ?),
      ('sord-ff-9', ?, 'CS-2026-1037', 'Bastien Laurent', 'bastien.laurent@gmail.com', '06 25 47 81 03', '19 Avenue de France, 74000 Annecy', ?, 3250.00, 0, 3250.00, 'EUR', 'bank', 'SHIPPED', ?),
      ('sord-ff-10', ?, 'CS-2026-1038', 'Camille Perrin', 'camille.perrin@laposte.net', '06 95 11 63 27', '88 Rue Garibaldi, 69006 Lyon', ?, 2790.00, 0, 2790.00, 'EUR', 'card', 'PAID', ?),
      ('sord-ff-11', ?, 'CS-2026-1039', 'Nicolas Blanchard', 'n.blanchard@gmail.com', '06 49 32 74 58', '14 Rue Saint-Rome, 31000 Toulouse', ?, 2990.00, 0, 2990.00, 'EUR', 'card', 'SHIPPED', ?),
      ('sord-ff-12', ?, 'CS-2026-1040', 'Manon Chevalier', 'manon.chevalier@outlook.fr', '06 81 20 95 14', '3 Boulevard Haussmann, 75009 Paris', ?, 1890.00, 0, 1890.00, 'EUR', 'paypal', 'PENDING', ?)
    `).run(
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-ebike-2', title: 'AeroGlide Touring 800', price: 2890.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[1].image }]),
      fmtIso(5),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-cargo-1', title: 'CargoFlow Family Box', price: 3490.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[10].image }]),
      fmtIso(2),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-ebike-1', title: 'VeloNova City Pulse 625', price: 2190.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[0].image }]),
      fmtIso(0),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-ebike-3', title: 'UrbanVolt Compact Fold', price: 1790.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[2].image }]),
      fmtIso(27),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-gravel-1', title: 'StradaX Carbon Gravel', price: 2490.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[6].image }]),
      fmtIso(24),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-city-1', title: 'NordicPath Comfort 28"', price: 1190.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[8].image }]),
      fmtIso(21),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-mtb-1', title: 'TrailPeak Summit Carbon 29"', price: 3990.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[3].image }]),
      fmtIso(18),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-city-2', title: 'MetroLine Classic Belt', price: 1450.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[9].image }]),
      fmtIso(15),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-mtb-2', title: 'RidgeLine Enduro Pro 750', price: 3250.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[4].image }]),
      fmtIso(12),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-road-1', title: 'Veloce Aero SL', price: 2790.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[7].image }]),
      fmtIso(10),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-cargo-2', title: 'CarryMax Longtail Duo', price: 2990.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[11].image }]),
      fmtIso(8),
      fahrradSiteId,
      JSON.stringify([{ productId: 'ff-prod-mtb-3', title: 'TerraForce Hardtail 27.5"', price: 1890.00, quantity: 1, image: FAHRRAD_CURATED_PRODUCTS[5].image }]),
      fmtIso(4)
    );

    return true;
  } catch (err) {
    console.warn('syncBojejeaFahrradSite notice:', err);
    return false;
  }
}

// Generate rich standard sections for blueprints (Landing + 3 Annex pages per template)
function getTemplateBlueprintPages(templateId: string, type: string, templateName: string) {
  const brandName = templateName.split('—')[0].trim();

  // 1. AURA — GAMING
  if (templateId === 'tpl-gamingbm-esport') {
    return buildUniversePages({
      templateId,
      brandName: 'AURA Gaming',
      primaryColor: '#8b5cf6',
      darkTheme: true,
      heroTitle: 'PC Gamer Cyber Titan, Setups Esport & Hardware Ultime',
      heroSubtitle: 'Machines de guerre calibrées pour la compétition. Benchmarks 48h certifiés, câblage chirurgical et fluidité absolue sans compromis.',
      heroImage: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1400&q=80',
      catalogSlug: 'boutique',
      catalogTitle: 'Rayon Esport & Hardware',
      catalogSubtitle: 'Tours assemblées avec RTX 4080, claviers opto-mécaniques RGB et écrans Fast IPS 240Hz.',
      universeTitle: 'L’Exigence Esport au service des compétiteurs',
      universeSubtitle: 'Découvrez notre atelier d’assemblage, nos protocoles thermiques et notre banc de test 48h.',
      contactTitle: 'Support Technique & Devis Setup Sur-Mesure',
      featuresTagline: 'HARDWARE SANS COMPROMIS',
      featuresHeading: 'Pourquoi les joueurs compétitifs choisissent AURA',
      featuresItems: [
        { icon: 'ShieldCheck', title: 'Banc d’Essai FurMark 48h', description: 'Chaque tour subit des tests de charge intensifs garantissant une stabilité sans faille en tournoi.' },
        { icon: 'Award', title: 'Garantie 3 ans Enlèvement', description: 'Enlèvement gratuit sur site et prise en charge rapide en cas d’incident matériel.' },
        { icon: 'Compass', title: 'Zéro Pixel Mort & Composants Neufs', description: 'Dalles calibrées d’usine et matériel scellé d’origine constructeur avec factures individuelles.' }
      ],
      testimonials: [
        { author: 'Maxime "NexZ" G.', role: 'Streamer Twitch & joueur Valorant', content: 'Le Cyber Titan ne dépasse jamais 62°C même après 10h de stream intensif en 1440p. Finition irréprochable.', rating: 5 },
        { author: 'Sébastien L.', role: 'Compétiteur Simracing', content: 'Triple écran géré avec une fluidité exceptionnelle. Le packaging avec mousse expansée à l’intérieur est très pro.', rating: 5 }
      ],
      ctaTitle: '+240 FPS Constants en 1440p Ultra sur vos jeux favoris',
      ctaSubtitle: 'Warzone, Apex Legends, Valorant, Cyberpunk 2077 : rejoignez l’élite des compétiteurs.',
      ctaButton: 'Configurer mon PC de combat',
      ctaBg: '#4c1d95'
    });
  }

  // 2. IGNIS — ÉNERGIE
  if (templateId === 'tpl-shopelios-energy') {
    return buildUniversePages({
      templateId,
      brandName: 'IGNIS Énergie',
      primaryColor: '#15803d',
      darkTheme: false,
      heroTitle: 'Granulés de Bois Certifiés DINplus & Bûches Compressées',
      heroSubtitle: 'Combustibles écologiques haute performance livrés à domicile par palette avec déchargement transpalette tout-terrain.',
      heroImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=80',
      catalogSlug: 'boutique',
      catalogTitle: 'Pellets & Granulés',
      catalogSubtitle: 'Palettes complètes et sacs individuels de granulés résineux certifiés DINplus et ENplus A1.',
      universeTitle: 'L’Énergie Bois Écologique & Responsable',
      universeSubtitle: 'Une sélection de combustibles 100% naturels issus de forêts gérées durablement sans aucun additif chimique.',
      contactTitle: 'Service Client & Commande par Palette',
      featuresTagline: 'QUALITÉ CERTIFIÉE',
      featuresHeading: 'Pourquoi choisir IGNIS pour votre chauffage',
      featuresItems: [
        { icon: 'Award', title: 'Certifications DINplus & ENplus A1', description: 'Pouvoir calorifique supérieur > 4.9 kWh/kg, humidité < 8% et taux de cendre minimal < 0.5%.' },
        { icon: 'Compass', title: 'Livraison Chariot Embarqué', description: 'Déchargement directement dans votre garage ou abri même sur pente ou terrain gravillonné.' },
        { icon: 'ShieldCheck', title: 'Tarifs Dégressifs par Volume', description: 'Remises attractives dès 2 palettes et facilités de paiement en 3x ou 4x sans frais.' }
      ],
      testimonials: [
        { author: 'Laurent B.', role: 'Foyer équipé à Chambéry', content: 'Très faible résidu de cendres et le chauffeur a déposé la palette au fond de mon garage sans effort.', rating: 5 },
        { author: 'Isabelle M.', role: 'Cliente fidèle à Annecy', content: 'Bûches compressées idéales pour la nuit. Chaleur durable et service client très professionnel.', rating: 5 }
      ],
      ctaTitle: 'Estimez vos frais de livraison par code postal',
      ctaSubtitle: 'Calcul immédiat des délais garantis et des options de déchargement sur votre propriété.',
      ctaButton: 'Calculer la livraison',
      ctaBg: '#14532d'
    });
  }

  // 3. TERRA — ESPACES VERTS
  if (templateId === 'tpl-topgart-garden') {
    return buildUniversePages({
      templateId,
      brandName: 'TERRA Espaces Verts',
      primaryColor: '#ea580c',
      darkTheme: false,
      heroTitle: 'Outillage de Jardin Professionnel & Motoculture Robuste',
      heroSubtitle: 'Tondeuses autotractées, tronçonneuses thermiques et taille-haies conçus pour résister aux travaux d’espaces verts les plus exigeants.',
      heroImage: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1400&q=80',
      catalogSlug: 'boutique',
      catalogTitle: 'Matériel Motoculture',
      catalogSubtitle: 'Tondeuses thermiques, outillage sans fil 20V et tronçonneuses prêtes à démarrer.',
      universeTitle: 'La Passion des Espaces Verts & de la Mécanique',
      universeSubtitle: 'Chaque équipement est inspecté, réglé et graissé par nos techniciens avant expédition.',
      contactTitle: 'Atelier Mécanique & Conseils d’Achat',
      featuresTagline: 'ROBUSTESSE & FIABILITÉ',
      featuresHeading: 'L’engagement qualité TERRA',
      featuresItems: [
        { icon: 'ShieldCheck', title: 'Garantie Constructeur 2 à 5 ans', description: 'Prise en charge intégrale pièces et main d’œuvre par notre réseau national d’ateliers agréés.' },
        { icon: 'Compass', title: 'Machines Réglées en Atelier', description: 'Chaque équipement est assemblé, contrôlé et démarré par nos mécaniciens avant départ.' },
        { icon: 'Award', title: 'Pièces Disponibles 10 ans', description: 'Assurez la pérennité de vos outils avec des chaînes, lames et filtres d’origine en stock permanent.' }
      ],
      testimonials: [
        { author: 'Guillaume R.', role: 'Paysagiste en Dordogne', content: 'La tronçonneuse 52cc démarre au quart de tour et délivre un couple impressionnant.', rating: 5 },
        { author: 'Alain D.', role: 'Propriétaire de grand parc', content: 'Tondeuse reçue avec l’huile moteur et guide d’utilisation clair. Mulching impeccable.', rating: 5 }
      ],
      ctaTitle: 'Besoin d’aide pour choisir votre motorisation ?',
      ctaSubtitle: 'Thermique, électrique ou batterie : nos spécialistes espaces verts vous guident selon votre terrain.',
      ctaButton: 'Consulter nos experts',
      ctaBg: '#c2410c'
    });
  }

  // 4. NORDIC — POÊLES & DESIGN
  if (templateId === 'tpl-lenha-design') {
    return buildUniversePages({
      templateId,
      brandName: 'NORDIC Poêles',
      primaryColor: '#c2410c',
      darkTheme: false,
      heroTitle: 'Poêles Scandinaves Contemporains & Foyers Haute Efficacité',
      heroSubtitle: 'Sublimez votre intérieur avec l’élégance intemporelle du design nordique, un rendement supérieur à 82% et le label Flamme Verte 7 étoiles.',
      heroImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80',
      catalogSlug: 'boutique',
      catalogTitle: 'Collection Poêles & Foyers',
      catalogSubtitle: 'Modèles à bois et granulés avec vitres panoramiques galbées et programmation Wi-Fi.',
      universeTitle: 'L’Art de Vivre Hygge & la Maîtrise du Feu',
      universeSubtitle: 'Une esthétique pure mariant fonte scandinave et acier corten pour une chaleur douce et enveloppante.',
      contactTitle: 'Demande d’Étude Thermique & Devis RGE',
      featuresTagline: 'ÉLÉGANCE NORDIQUE',
      featuresHeading: 'Performance thermique et respect de l’environnement',
      featuresItems: [
        { icon: 'Award', title: 'Label Flamme Verte 7 Étoiles', description: 'Émissions de particules quasi nulles et éligibilité immédiate aux subventions MaPrimeRénov.' },
        { icon: 'ShieldCheck', title: 'Pose Agréée RGE Qualibois', description: 'Installation conforme DTU 24.1, raccordement fumisterie et mise en service certifiée.' },
        { icon: 'Compass', title: 'Inertie Fonte & Double Combustion', description: 'Chaleur par rayonnement restituée pendant plusieurs heures après l’extinction du feu.' }
      ],
      testimonials: [
        { author: 'Benoît & Camille T.', role: 'Rénovation maison d’architecte', content: 'Le poêle Oslo est magnifique. La programmation smartphone est un bonheur au quotidien.', rating: 5 },
        { author: 'Éric V.', role: 'Chalet de montagne à Megève', content: 'Rendement exceptionnel et consommation de bois divisée par deux par rapport à notre ancien foyer.', rating: 5 }
      ],
      ctaTitle: 'Quelle puissance en kW choisir pour votre surface ?',
      ctaSubtitle: 'Nos thermiciens calculent gratuitement la puissance idéale selon l’isolation de votre habitat.',
      ctaButton: 'Simuler ma puissance requise',
      ctaBg: '#1c1917'
    });
  }

  // 5. KRONOS — ÉLECTROMÉNAGER
  if (templateId === 'tpl-hlg-appliances') {
    return buildUniversePages({
      templateId,
      brandName: 'KRONOS Électroménager',
      primaryColor: '#0284c7',
      darkTheme: false,
      heroTitle: 'Électroménager Connecté, Encastrable & Confort Domestique',
      heroSubtitle: 'L’excellence des technologies silencieuses et économes en énergie pour sublimer votre cuisine. Garantie 5 ans et service de pose à domicile sur rendez-vous.',
      heroImage: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1400&q=80',
      catalogSlug: 'boutique',
      catalogTitle: 'Appareils Encastrables & Froid',
      catalogSubtitle: 'Fours pyrolyse multifonctions, combinés Total NoFrost et lave-linges induction basse consommation.',
      universeTitle: 'La Précision Domestique & la Durabilité',
      universeSubtitle: 'Des appareils haut de gamme conçus pour durer avec une sélection de marques aux indices de réparabilité exemplaires.',
      contactTitle: 'Service Clientèle & Forfait Installation',
      featuresTagline: 'CONFORT & DURABILITÉ',
      featuresHeading: 'Un service premium de la commande à la mise en service',
      featuresItems: [
        { icon: 'ShieldCheck', title: 'Livraison & Mise en Service', description: 'Dépôt dans la pièce de votre choix, déballage, mise à niveau et raccordement par des experts.' },
        { icon: 'Compass', title: 'Indice Réparabilité > 8.5/10', description: 'Disponibilité des pièces d’origine garantie pendant au minimum 15 ans.' },
        { icon: 'Award', title: 'Reprise Gratuite de l’Ancien', description: 'Enlèvement de votre ancien équipement pour recyclage écologique certifié Éco-systèmes.' }
      ],
      testimonials: [
        { author: 'Nathalie P.', role: 'Cuisine équipée neuve à Nantes', content: 'Le four pyrolyse chauffe de manière parfaitement homogène et la porte froide est très sécurisante.', rating: 5 },
        { author: 'Frédéric M.', role: 'Appartement à Bordeaux', content: 'Réfrigérateur NoFrost remarquablement silencieux dans une cuisine ouverte sur le salon.', rating: 5 }
      ],
      ctaTitle: 'Tranquillité totale avec l’Extension Sérénité 5 ans',
      ctaSubtitle: 'Pièces d’origine, déplacement et main d’œuvre inclus sans franchise sur tout le gros électroménager.',
      ctaButton: 'Découvrir nos forfaits garanties',
      ctaBg: '#0369a1'
    });
  }

  // 6. SYLVA — ARTISANAT & BOIS
  if (templateId === 'tpl-woodcraft-pro') {
    return buildUniversePages({
      templateId,
      brandName: 'SYLVA Artisanat',
      primaryColor: '#b45309',
      darkTheme: false,
      heroTitle: 'L’Art du Sur-Mesure et l’Exigence de l’Ébénisterie',
      heroSubtitle: 'Des créations artisanales d’exception pensées pour sublimer vos espaces intérieurs : cuisines nobles, dressings et mobilier contemporain.',
      heroImage: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=80',
      catalogSlug: 'realisations',
      catalogTitle: 'Galerie Réalisations',
      catalogSubtitle: 'Cuisines d’art en chêne fumé, bibliothèques murales et agencements haut de gamme.',
      universeTitle: 'L’Atelier & le Savoir-Faire Ébéniste',
      universeSubtitle: 'Sélection d’essences nobles labellisées FSC et façonnage artisanal dans notre atelier lyonnais.',
      contactTitle: 'Demande de Devis & Étude 3D Gratuite',
      featuresTagline: 'SAVOIR-FAIRE UNIQUE',
      featuresHeading: 'Pourquoi confier votre agencement à SYLVA',
      featuresItems: [
        { icon: 'Award', title: 'Bois Nobles Certifiés FSC', description: 'Chêne, noyer et frêne sélectionnés pour leur grain unique et finitions écologiques durables.' },
        { icon: 'Compass', title: 'Étude 3D & Modélisation Réaliste', description: 'Visualisation de votre agencement avant lancement de la fabrication en atelier.' },
        { icon: 'ShieldCheck', title: 'Garantie Décennale Complète', description: 'Assurance professionnelle couvrant l’ensemble de nos travaux de pose et menuiserie.' }
      ],
      testimonials: [
        { author: 'Marc & Sophie V.', role: 'Propriétaires à Caluire', content: 'Une précision d’ajustement remarquable pour nos placards sous combles et la verrière en chêne.', rating: 5 },
        { author: 'Élodie D.', role: 'Architecte d’intérieur', content: 'Mon atelier de référence depuis 4 ans pour tous mes chantiers haut de gamme.', rating: 5 }
      ],
      ctaTitle: 'Vous avez un projet d’agencement en tête ?',
      ctaSubtitle: 'Contactez notre atelier pour une étude personnalisée avec plans 3D sans engagement.',
      ctaButton: 'Demander mon devis gratuit',
      ctaBg: '#1e293b'
    });
  }

  // 7. BARON — SOINS & BARBIER / SALON DE COIFFURE (HairStudio)
  if (templateId === 'tpl-luxe-barber') {
    return buildHairSalonPages({
      templateId,
      brandName: brandName || 'L’Atelier BARON',
      primaryColor: '#c5a880'
    });
  }

  // 8. AQUA PRO — PLOMBERIE & CHAUFFAGE (Artisan Plombier)
  if (templateId === 'tpl-aqua-pro-plombier') {
    return buildPlumberArtisanPages({
      templateId,
      brandName: brandName || 'AQUA PRO',
      primaryColor: '#008bd2'
    });
  }

  // 9. CYCLE STORE — BOUTIQUE E-COMMERCE VÉLOS
  if (templateId === 'tpl-fahrrad-franke') {
    return buildFahrradEcommercePages({
      brandName: brandName || 'CYCLE STORE'
    });
  }

  // 8. GENERAL UNIVERSES FALLBACK (Justicia, Serena, Épure, Terroir, etc.)
  return buildUniversePages({
    templateId,
    brandName,
    primaryColor: '#2563eb',
    darkTheme: false,
    heroTitle: `L’Univers ${brandName}`,
    heroSubtitle: 'Des prestations d’excellence et une identité soignée pour sublimer vos projets.',
    heroImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80',
    catalogSlug: type === 'ECOMMERCE' ? 'boutique' : 'services',
    catalogTitle: type === 'ECOMMERCE' ? 'Catalogue Produits' : 'Prestations & Tarifs',
    catalogSubtitle: 'Découvrez notre gamme complète disponible immédiatement.',
    universeTitle: `Les Valeurs de la Maison ${brandName}`,
    universeSubtitle: 'Rigueur, écoute et excellence au service de votre satisfaction.',
    contactTitle: 'Contactez notre équipe',
    featuresTagline: 'ENGAGEMENTS & VALEURS',
    featuresHeading: 'Pourquoi nous faire confiance',
    featuresItems: [
      { icon: 'ShieldCheck', title: 'Garantie de Qualité', description: 'Une rigueur constante et des matériaux nobles certifiés.' },
      { icon: 'Compass', title: 'Accompagnement Dédié', description: 'Un interlocuteur unique à votre écoute pour chaque étape de votre démarche.' },
      { icon: 'Award', title: 'Service Réactif', description: 'Prise en charge rapide de vos demandes et devis transparent.' }
    ],
    testimonials: [
      { author: 'Claire M.', role: 'Cliente vérifiée', content: 'Un service d’un professionnalisme exemplaire du début à la fin.', rating: 5 }
    ],
    ctaTitle: 'Prêt à démarrer votre projet ?',
    ctaSubtitle: 'Prenez contact avec notre équipe dès aujourd’hui pour une étude personnalisée.',
    ctaButton: 'Prendre contact',
    ctaBg: '#0f172a'
  });
}

// Helper builder to generate complete Hair Salon pages (9 distinct modular blocks + booking engine)
export function buildHairSalonPages(cfg: any) {
  const brandName = cfg.brandName || 'BENIE COIFFURE';
  const subtitle = cfg.subtitle || 'Beauté & Élégance';
  const phone = cfg.phone || '01 42 68 00 00';
  const email = cfg.email || 'bojejea@gmail.com';
  const address = cfg.address || '18 Rue Royale, 75008 Paris';
  const primaryColor = cfg.primaryColor || '#c5a880';

  const navLinks = [
    { label: 'Accueil', url: '#top' },
    { label: 'Prestations', url: '#prestations' },
    { label: 'Notre équipe', url: '#equipe' },
    { label: 'Galerie', url: '#galerie' },
    { label: 'Avis', url: '#avis' },
    { label: 'Contact', url: '#contact' }
  ];

  const headerSection = {
    type: 'header',
    name: '01. En-tête & Navigation',
    settings: {
      brandName,
      subtitle,
      phone,
      email,
      navLinks,
      ctaButtonText: 'Réserver maintenant',
      ctaButtonLink: '/reservation'
    },
    styles: { bgColor: '#ffffff', textColor: '#0f172a' }
  };

  const footerSection = {
    type: 'salon_footer',
    name: '09. Coordonnées & Horaires',
    settings: {
      brandName,
      subtitle,
      copyright: `© 2026 ${brandName}. Tous droits réservés.`,
      phone,
      email,
      address,
      hours: [
        { day: 'Lundi', hours: 'Fermé' },
        { day: 'Mardi', hours: '09:00 - 19:30' },
        { day: 'Mercredi', hours: '09:00 - 19:30' },
        { day: 'Jeudi', hours: '09:00 - 20:00' },
        { day: 'Vendredi', hours: '09:00 - 20:00' },
        { day: 'Samedi', hours: '08:30 - 19:00' },
        { day: 'Dimanche', hours: 'Fermé' }
      ],
      socials: [
        { name: 'Facebook', url: 'https://facebook.com' },
        { name: 'Instagram', url: 'https://instagram.com' },
        { name: 'YouTube', url: 'https://youtube.com' },
        { name: 'TikTok', url: 'https://tiktok.com' }
      ]
    },
    styles: { bgColor: '#121214', textColor: '#94a3b8' }
  };

  return [
    // Page 1: Accueil (Composée des 9 blocs demandés par le client)
    {
      slug: '',
      title: 'Accueil',
      is_home: 1,
      sort_order: 0,
      sections: [
        headerSection,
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
            bgImageUrl: '',
            overlayOpacity: 45
          },
          styles: { paddingTop: '80px', paddingBottom: '80px', textColor: '#0f172a' }
        },
        {
          type: 'services_featured',
          name: '04. Prestations Vedettes & Tarifs',
          settings: {
            tagline: '— Nos prestations —',
            heading: 'Nos prestations',
            description: 'Des services sur mesure pour tous vos besoins'
          },
          styles: { bgColor: '#ffffff', paddingTop: '80px', paddingBottom: '80px' }
        },
        {
          type: 'presentation',
          name: '03. Présentation du Salon',
          settings: {
            tagline: '- À propos de nous',
            heading: 'Une passion, un savoir-faire',
            description: `${brandName} est un salon de coiffure moderne, où la beauté et le bien-être sont au cœur de notre métier. Notre équipe de professionnels met son expertise à votre service pour vous offrir une coiffure qui vous ressemble.`,
            imageUrl: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1000&q=80',
            buttonText: 'En savoir plus',
            highlights: [
              { title: 'Qualité premium', desc: 'Des prestations haut de gamme', icon: 'Diamond' },
              { title: 'Équipe experte', desc: 'Des coiffeurs passionnés', icon: 'Heart' },
              { title: 'Satisfaction garantie', desc: 'Votre bonheur, notre priorité', icon: 'Smile' }
            ]
          },
          styles: { bgColor: '#ffffff', paddingTop: '80px', paddingBottom: '80px' }
        },
        {
          type: 'team',
          name: '06. Notre Équipe de Coiffeurs',
          settings: {
            tagline: '— Notre équipe —',
            heading: 'Notre équipe',
            description: 'Des professionnels à votre écoute',
            promoTitle: 'Une équipe de passionnés dédiée à votre beauté',
            promoButtonText: 'Rencontrer l’équipe',
            promoImageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'
          },
          styles: { bgColor: '#ffffff', paddingTop: '80px', paddingBottom: '80px' }
        },
        {
          type: 'gallery',
          name: '05. Galerie Photos des Réalisations',
          settings: {
            tagline: '— Notre galerie —',
            heading: 'Notre galerie',
            description: 'Découvrez nos réalisations',
            items: [
              { title: 'Coupe Pixie Blonde', category: 'Coupe Femme', imageUrl: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=800&q=80' },
              { title: 'Portrait Wavy Brunette', category: 'Coiffage Stylé', imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80' },
              { title: 'Chignon Mariée Bijou', category: 'Mariée Prestige', imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80' },
              { title: 'Dégradé Ciseaux & Barbe', category: 'Coupe Homme', imageUrl: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80' },
              { title: 'Ondulations Châtain Caramel', category: 'Coloration', imageUrl: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=800&q=80' },
              { title: 'Carré Plongeant Texturé', category: 'Coupe Tendance', imageUrl: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80' }
            ]
          },
          styles: { bgColor: '#ffffff', paddingTop: '80px', paddingBottom: '80px' }
        },
        {
          type: 'testimonials',
          name: '07. Témoignages & Avis Clients',
          settings: {
            tagline: '— Témoignages —',
            heading: 'Témoignages',
            items: [
              { author: 'Marie D.', role: 'Cliente fidèle', content: 'Un salon exceptionnel ! Une équipe au top et un résultat magnifique.', rating: 5, avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80' },
              { author: 'Thomas R.', role: 'Client régulier', content: 'Accueil chaleureux et coiffure parfaite. Je recommande vivement !', rating: 5, avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80' },
              { author: 'Isabelle L.', role: 'Nouvelle cliente', content: 'Le meilleur salon de la ville. Merci pour votre professionnalisme.', rating: 5, avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80' }
            ]
          },
          styles: { bgColor: '#ffffff', paddingTop: '80px', paddingBottom: '80px' }
        },
        {
          type: 'cta_banner',
          name: '08. Appel à l’Action (Réservation)',
          settings: {
            title: 'Prenez rendez-vous dès aujourd’hui',
            subtitle: 'Offrez-vous une expérience beauté unique.',
            buttonText: 'Réserver maintenant',
            buttonLink: '/reservation',
            imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80'
          },
          styles: { bgColor: '#141312', textColor: '#ffffff', paddingTop: '60px', paddingBottom: '60px' }
        },
        footerSection
      ]
    },

    // Page 2: Prestations
    {
      slug: 'soins',
      title: 'Prestations & Tarifs',
      is_home: 0,
      sort_order: 1,
      sections: [
        headerSection,
        {
          type: 'hero',
          name: 'Bannière Soins',
          settings: {
            title: 'Nos Prestations & Rituels de Soin',
            subtitle: 'Tarifs transparents, produits naturels d’exception et diagnostic personnalisé offert.',
            bgImageUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1600&q=80',
            overlayOpacity: 60,
            ctaPrimaryText: 'Prendre Rendez-vous',
            ctaPrimaryLink: '/reservation'
          },
          styles: { paddingTop: '70px', paddingBottom: '70px' }
        },
        {
          type: 'services_featured',
          name: 'Carte Complète des Prestations',
          settings: {
            tagline: 'AU MENU',
            heading: 'Coupe, Barbe & Rituels Botaniques',
            description: 'Sélectionnez le soin qui vous convient et réservez directement votre créneau.'
          },
          styles: { bgColor: '#ffffff', paddingTop: '70px', paddingBottom: '70px' }
        },
        footerSection
      ]
    },

    // Page 3: L'Équipe
    {
      slug: 'equipe',
      title: 'Notre Équipe',
      is_home: 0,
      sort_order: 2,
      sections: [
        headerSection,
        {
          type: 'hero',
          name: 'Bannière Équipe',
          settings: {
            title: 'Des Artisans Passionnés à Votre Écoute',
            subtitle: 'Découvrez les parcours et spécialités de nos maîtres coiffeurs et barbiers.',
            bgImageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1600&q=80',
            overlayOpacity: 60
          },
          styles: { paddingTop: '70px', paddingBottom: '70px' }
        },
        {
          type: 'team',
          name: 'Grille des Coiffeurs',
          settings: {
            tagline: 'NOTRE ÉQUIPE',
            heading: 'Choisissez votre spécialiste',
            description: 'Chaque membre de l’équipe maîtrise un art spécifique : dégradés américains, taille au coupe-chou, coloration naturelle.'
          },
          styles: { bgColor: '#ffffff', paddingTop: '70px', paddingBottom: '70px' }
        },
        footerSection
      ]
    },

    // Page 4: Réservation
    {
      slug: 'reservation',
      title: 'Prendre Rendez-vous',
      is_home: 0,
      sort_order: 3,
      sections: [
        headerSection,
        {
          type: 'booking_engine',
          name: 'Module Interactif de Réservation (7 étapes)',
          settings: {
            heading: 'Réservez votre créneau en ligne',
            subtitle: 'Choisissez votre prestation, votre coiffeur préféré et sélectionnez l’horaire qui vous convient le mieux.'
          },
          styles: { bgColor: '#f8fafc', paddingTop: '60px', paddingBottom: '80px' }
        },
        footerSection
      ]
    }
  ];
}

// Helper builder to generate complete Plumber Artisan pages (AQUA PRO — Plomberie & Chauffage)
export function buildPlumberArtisanPages(cfg: any) {
  const brandName = cfg.brandName || 'AQUA PRO';
  const subtitle = cfg.subtitle || 'PLOMBERIE & CHAUFFAGE';
  const phone = cfg.phone || '06 12 34 56 78';
  const email = cfg.email || 'contact@aquapro.fr';
  const address = cfg.address || '12 Rue des Artisans, 75000 Paris';

  const navLinks = [
    { label: 'Accueil', url: '/' },
    { label: 'Services', url: '/services' },
    { label: 'À propos', url: '/a-propos' },
    { label: 'Réalisations', url: '/realisations' },
    { label: 'Avis clients', url: '#avis' },
    { label: 'Contact', url: '/contact' }
  ];

  const headerSection = {
    type: 'header',
    name: '01. En-tête AQUA PRO',
    settings: {
      layoutVariant: 'plumber',
      showTopBar: false,
      brandName,
      subtitle,
      phone,
      phoneSubtext: 'Appel gratuit',
      email,
      navLinks,
      ctaButtonText: 'Demander un devis',
      ctaButtonLink: '/contact'
    },
    styles: { bgColor: '#ffffff', textColor: '#052c52', buttonColor: '#f29100', buttonTextColor: '#ffffff' }
  };

  const footerSection = {
    type: 'salon_footer',
    name: '08. Pied de Page 5 Colonnes',
    settings: {
      layoutVariant: 'plumber',
      brandName,
      subtitle,
      tagline: 'Votre artisan plombier de confiance.',
      serviceArea: 'Toute la région',
      hoursSummary: 'Du lundi au samedi\n8h – 20h',
      showFooterServices: true,
      showServiceArea: true,
      showFooterNav: true,
      showContact: true,
      showSocials: true,
      footerNavTitle: 'Liens rapides',
      footerLinks: [
        { label: 'Accueil', url: '/' },
        { label: 'Services', url: '/services' },
        { label: 'À propos', url: '/a-propos' },
        { label: 'Réalisations', url: '/realisations' },
        { label: 'Contact', url: '/contact' }
      ],
      copyright: '© 2026 Aqua Pro. Tous droits réservés.',
      legalLabel: 'Mentions légales',
      legalUrl: '#',
      privacyLabel: 'Politique de confidentialité',
      privacyUrl: '#',
      sitemapLabel: 'Plan du site',
      sitemapUrl: '#',
      phone,
      email,
      address
    },
    styles: { bgColor: '#052647', textColor: '#e0f2fe' }
  };

  const ctaUrgencySection = {
    type: 'cta_banner',
    name: '07. Bannière Appel d’Urgence',
    settings: {
      layoutVariant: 'plumber',
      title: 'Besoin d’un plombier rapidement ?',
      subtitle: 'Contactez-nous dès maintenant pour un devis gratuit.',
      buttonText: phone,
      buttonLink: `tel:${phone}`
    },
    styles: { bgColor: '#062d54', textColor: '#ffffff', buttonColor: '#f29100', buttonTextColor: '#ffffff' }
  };

  return [
    // PAGE 1: ACCUEIL (Landing fidèle à la maquette)
    {
      slug: '',
      title: 'Accueil',
      is_home: 1,
      sort_order: 0,
      sections: [
        headerSection,
        {
          type: 'hero',
          name: '02. Hero Split Vague Azur',
          settings: {
            layoutVariant: 'plumber',
            titlePrefix: 'Votre confort,',
            titleAccent: 'notre priorité',
            subtitle: 'Un artisan plombier à votre service pour tous vos travaux de plomberie, dépannage et installation.',
            ctaPrimaryText: 'Appeler maintenant',
            ctaPrimaryLink: `tel:${phone}`,
            ctaSecondaryText: 'Demander un devis',
            ctaSecondaryLink: '/contact',
            bgImageUrl: '/images/plombier/hero-faucet.png',
            accentColor: '#008bd2'
          },
          styles: { bgColor: '#052c52', buttonColor: '#f29100', buttonTextColor: '#ffffff' }
        },
        {
          type: 'services_featured',
          name: '03. Nos Services de Plomberie',
          settings: {
            layoutVariant: 'plumber',
            tagline: '',
            heading: 'Nos services de plomberie',
            description: 'Des solutions sur mesure pour votre maison',
            maxItems: 4,
            showPrices: false,
            showDurations: false,
            cardClickLink: '/services'
          },
          styles: { bgColor: '#ffffff', paddingTop: '56px', paddingBottom: '56px' }
        },
        {
          type: 'features',
          name: '04. Pourquoi nous choisir ?',
          settings: {
            layoutVariant: 'plumber',
            heading: 'Pourquoi nous choisir ?',
            description: 'Un service de qualité, pour votre satisfaction.',
            items: [
              { icon: 'ShieldCheck', title: 'Travail soigné et professionnel', description: '' },
              { icon: 'Clock', title: 'Réactivité et ponctualité', description: '' },
              { icon: 'Euro', title: 'Devis clair et transparent', description: '' },
              { icon: 'Handshake', title: 'Accompagnement personnalisé', description: '' }
            ]
          },
          styles: { bgColor: '#edf6fc', paddingTop: '44px', paddingBottom: '44px' }
        },
        {
          type: 'presentation',
          name: '05. Un artisan de confiance',
          settings: {
            layoutVariant: 'plumber',
            tagline: '',
            heading: 'Un artisan de confiance',
            description: `Fort de plusieurs années d’expérience, ${brandName} met son savoir-faire à votre service pour tous vos travaux de plomberie et chauffage, en neuf comme en rénovation.`,
            imageUrl: '/images/plombier/about-bathroom.png',
            buttonText: 'En savoir plus',
            buttonLink: '/a-propos',
            showHighlights: true,
            highlights: [
              { icon: 'Check', title: 'Intervention rapide', desc: '' },
              { icon: 'Check', title: 'Matériel de qualité', desc: '' },
              { icon: 'Check', title: 'Respect des délais', desc: '' }
            ]
          },
          styles: { bgColor: '#ffffff', buttonColor: '#f29100', buttonTextColor: '#ffffff', paddingTop: '56px', paddingBottom: '56px' }
        },
        {
          type: 'testimonials',
          name: '06. Ils nous font confiance',
          settings: {
            layoutVariant: 'plumber',
            heading: 'Ils nous font confiance',
            maxItems: 3,
            showStars: true,
            showAvatars: true,
            items: [
              { author: 'Sophie Martin', role: 'Propriétaire', comment: 'Intervention rapide et travail impeccable. Je recommande vivement !', rating: 5, avatar_url: '/images/plombier/client-house.png' },
              { author: 'Thomas Dubois', role: 'Client vérifié', comment: 'Très professionnel, prix raisonnable et conseils au top.', rating: 5, avatar_url: '/images/plombier/client-house.png' },
              { author: 'Isabelle Bernard', role: 'Cliente vérifiée', comment: 'Un vrai professionnel, à l’écoute et très efficace.', rating: 5, avatar_url: '/images/plombier/client-house.png' }
            ]
          },
          styles: { bgColor: '#f8fafc', paddingTop: '52px', paddingBottom: '52px' }
        },
        ctaUrgencySection,
        footerSection
      ]
    },

    // PAGE 2: SERVICES
    {
      slug: 'services',
      title: 'Services',
      is_home: 0,
      sort_order: 1,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière Services Plomberie',
          settings: {
            tagline: 'NOS INTERVENTIONS',
            title: 'Dépannage, Sanitaire, Chauffe-eau & Chauffage',
            subtitle: 'Tarifs clairs, intervention rapide 6j/7 et matériel certifié grandes marques pour un confort durable.',
            ctaPrimaryText: 'Demander un devis gratuit',
            ctaPrimaryLink: '/contact',
            bgImageUrl: '/images/plombier/hero-faucet.png',
            overlayOpacity: 65
          },
          styles: { bgColor: '#052c52', textColor: '#ffffff', buttonColor: '#f29100', buttonTextColor: '#ffffff' }
        },
        {
          type: 'services_featured',
          name: 'Catalogue Détaillé des Services',
          settings: {
            layoutVariant: 'plumber',
            heading: 'Toutes nos prestations',
            description: 'Chaque intervention fait l’objet d’un diagnostic précis et d’un devis détaillé avant travaux.',
            maxItems: 0,
            showPrices: true,
            showDurations: true,
            buttonText: 'Demander un devis',
            buttonLink: '/contact'
          },
          styles: { bgColor: '#ffffff', buttonColor: '#f29100', buttonTextColor: '#ffffff' }
        },
        ctaUrgencySection,
        footerSection
      ]
    },

    // PAGE 3: À PROPOS
    {
      slug: 'a-propos',
      title: 'À propos',
      is_home: 0,
      sort_order: 2,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière À Propos',
          settings: {
            tagline: 'SAVOIR-FAIRE ARTISANAL',
            title: `À propos d’${brandName}`,
            subtitle: 'Une entreprise artisanale à taille humaine engagée pour des installations propres, fiables et durables.',
            bgImageUrl: '/images/plombier/about-bathroom.png',
            overlayOpacity: 60
          },
          styles: { bgColor: '#052c52', textColor: '#ffffff' }
        },
        {
          type: 'presentation',
          name: 'Notre Histoire & Engagements',
          settings: {
            layoutVariant: 'plumber',
            heading: 'Un artisan de confiance à votre écoute',
            description: `Depuis plus de 12 ans, ${brandName} accompagne particuliers et professionnels dans tous leurs projets de plomberie, rénovation de salle de bain et optimisation énergétique.`,
            imageUrl: '/images/plombier/about-bathroom.png',
            buttonText: 'Prendre contact',
            buttonLink: '/contact',
            showHighlights: true,
            highlights: [
              { icon: 'Check', title: 'Garantie décennale & assurance RC Pro', desc: '' },
              { icon: 'Check', title: 'Pièces d’origine constructeurs certifiées', desc: '' },
              { icon: 'Check', title: 'Chantier propre et respect des délais', desc: '' }
            ]
          },
          styles: { bgColor: '#ffffff', buttonColor: '#f29100', buttonTextColor: '#ffffff' }
        },
        {
          type: 'features',
          name: 'Nos Garanties Qualité',
          settings: {
            layoutVariant: 'plumber',
            heading: 'Pourquoi nous choisir ?',
            description: 'Un service de qualité, pour votre satisfaction.',
            items: [
              { icon: 'ShieldCheck', title: 'Travail soigné et professionnel', description: '' },
              { icon: 'Clock', title: 'Réactivité et ponctualité', description: '' },
              { icon: 'Euro', title: 'Devis clair et transparent', description: '' },
              { icon: 'Handshake', title: 'Accompagnement personnalisé', description: '' }
            ]
          },
          styles: { bgColor: '#edf6fc' }
        },
        ctaUrgencySection,
        footerSection
      ]
    },

    // PAGE 4: RÉALISATIONS
    {
      slug: 'realisations',
      title: 'Réalisations',
      is_home: 0,
      sort_order: 3,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière Réalisations',
          settings: {
            tagline: 'CHANTIERS RÉCENTS',
            title: 'Nos Réalisations Plomberie & Chauffage',
            subtitle: 'Salles de bain clé en main, installations de chauffe-eau et poses de radiateurs haute performance.',
            bgImageUrl: '/images/plombier/service-sanitaire.png',
            overlayOpacity: 60
          },
          styles: { bgColor: '#052c52', textColor: '#ffffff' }
        },
        {
          type: 'gallery',
          name: 'Galerie des Chantiers',
          settings: {
            tagline: 'AVANT / APRÈS & FINITIONS',
            heading: 'Exemples d’installations réalisées',
            description: 'La précision technique et l’esthétique des finitions au service de votre habitat.',
            columns: 3,
            items: [
              { title: 'Rénovation salle de bain contemporaine', category: 'Sanitaire', imageUrl: '/images/plombier/about-bathroom.png' },
              { title: 'Remplacement robinetterie chrome', category: 'Dépannage', imageUrl: '/images/plombier/hero-faucet.png' },
              { title: 'Installation chauffe-eau haute capacité', category: 'Chauffe-eau', imageUrl: '/images/plombier/service-chauffe-eau.png' },
              { title: 'Pose radiateur colonne basse consommation', category: 'Chauffage', imageUrl: '/images/plombier/service-chauffage.png' }
            ]
          },
          styles: { bgColor: '#ffffff', paddingTop: '60px', paddingBottom: '60px' }
        },
        ctaUrgencySection,
        footerSection
      ]
    },

    // PAGE 5: CONTACT & DEVIS
    {
      slug: 'contact',
      title: 'Contact',
      is_home: 0,
      sort_order: 4,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière Contact & Devis',
          settings: {
            tagline: 'DEVIS GRATUIT SOUS 24H',
            title: 'Contactez votre Artisan Plombier',
            subtitle: `Pour une urgence ou un projet d’installation, appelez le ${phone} ou envoyez votre demande ci-dessous.`,
            bgImageUrl: '/images/plombier/hero-faucet.png',
            overlayOpacity: 65
          },
          styles: { bgColor: '#052c52', textColor: '#ffffff' }
        },
        {
          type: 'contact_form',
          name: 'Formulaire de Devis & Contact',
          settings: {
            heading: 'Demander un devis gratuit',
            description: 'Décrivez votre besoin (fuite, remplacement de chauffe-eau, salle de bain, chauffage) pour obtenir un chiffrage rapide et sans engagement.',
            showPhone: true,
            showProjectDetails: true,
            submitButtonText: 'Envoyer ma demande de devis'
          },
          styles: { bgColor: '#f8fafc', buttonColor: '#f29100', buttonTextColor: '#ffffff', paddingTop: '56px', paddingBottom: '72px' }
        },
        ctaUrgencySection,
        footerSection
      ]
    }
  ];
}

// Helper builder to generate 4 realistic pages per universe
function buildUniversePages(cfg: any) {
  const textColor = cfg.darkTheme ? '#f8fafc' : '#111827';
  const bgColor = cfg.darkTheme ? '#090d16' : '#ffffff';
  const cardBg = cfg.darkTheme ? '#0f172a' : '#ffffff';
  const cardBorder = cfg.darkTheme ? '#1e293b' : '#e2e8f0';

  const navLinks = [
    { label: 'Accueil', url: '/' },
    { label: cfg.catalogTitle, url: `/${cfg.catalogSlug}` },
    { label: 'L’Univers', url: '/univers' },
    { label: 'Contact', url: '/contact' }
  ];

  const headerSection = {
    type: 'header',
    name: 'En-tête & Navigation',
    settings: {
      brandName: cfg.brandName,
      navLinks,
      ctaButtonText: 'Nous contacter',
      ctaButtonLink: '/contact'
    },
    styles: { bgColor, textColor }
  };

  const footerSection = {
    type: 'footer',
    name: 'Pied de Page',
    settings: {
      copyright: `© ${new Date().getFullYear()} ${cfg.brandName}. Tous droits réservés. Propulsé par HELPot.`,
      columns: [
        {
          title: 'Explorer',
          links: [
            { label: 'Accueil', url: '/' },
            { label: cfg.catalogTitle, url: `/${cfg.catalogSlug}` },
            { label: 'Notre Univers', url: '/univers' }
          ]
        },
        {
          title: 'Assistance',
          links: [
            { label: 'Contact & Devis', url: '/contact' },
            { label: 'Mentions Légales', url: '/mentions-legales' }
          ]
        }
      ]
    },
    styles: { bgColor: cfg.darkTheme ? '#030712' : '#0f172a', textColor: '#94a3b8' }
  };

  return [
    // PAGE 1: ACCUEIL (LANDING)
    {
      slug: '',
      title: 'Accueil',
      is_home: 1,
      sort_order: 0,
      sections: [
        headerSection,
        {
          type: 'hero',
          name: 'Hero Banner Principal',
          settings: {
            title: cfg.heroTitle,
            subtitle: cfg.heroSubtitle,
            ctaPrimaryText: `Découvrir ${cfg.catalogTitle}`,
            ctaPrimaryLink: `/${cfg.catalogSlug}`,
            ctaSecondaryText: 'L’Univers de la marque',
            ctaSecondaryLink: '/univers',
            bgImageUrl: cfg.heroImage,
            overlayOpacity: cfg.darkTheme ? 65 : 52,
            alignment: 'center'
          },
          styles: { paddingTop: '95px', paddingBottom: '95px', textColor: '#ffffff' }
        },
        {
          type: 'features',
          name: 'Engagements & Points Forts',
          settings: {
            tagline: cfg.featuresTagline,
            heading: cfg.featuresHeading,
            items: cfg.featuresItems
          },
          styles: { paddingTop: '80px', paddingBottom: '80px', bgColor: cfg.darkTheme ? '#0b1120' : '#f8fafc' }
        },
        {
          type: 'products_grid',
          name: 'Sélection Vedette',
          settings: {
            tagline: 'SÉLECTION OFFICIELLE',
            heading: `Les Modèles Phares ${cfg.brandName}`,
            description: 'Produits testés et recommandés par nos experts.'
          },
          styles: {
            paddingTop: '80px',
            paddingBottom: '80px',
            bgColor,
            textColor,
            cardBgColor: cardBg,
            cardBorderColor: cardBorder,
            cardTextColor: textColor
          }
        },
        {
          type: 'cta_banner',
          name: 'Bannière Appel à l’Action',
          settings: {
            title: cfg.ctaTitle,
            subtitle: cfg.ctaSubtitle,
            buttonText: cfg.ctaButton,
            buttonLink: '/contact'
          },
          styles: { bgColor: cfg.ctaBg, textColor: '#ffffff', paddingTop: '70px', paddingBottom: '70px' }
        },
        {
          type: 'testimonials',
          name: 'Avis Clients & Retours',
          settings: {
            tagline: 'CONFIANCE & AVIS VÉRIFIÉS',
            heading: 'Ce que pensent nos clients',
            items: cfg.testimonials
          },
          styles: { paddingTop: '80px', paddingBottom: '80px', bgColor: cfg.darkTheme ? '#0b1120' : '#f8fafc' }
        },
        footerSection
      ]
    },

    // PAGE 2: CATALOGUE / BOUTIQUE / PRESTATIONS
    {
      slug: cfg.catalogSlug,
      title: cfg.catalogTitle,
      is_home: 0,
      sort_order: 1,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: `Titre Rayon ${cfg.catalogTitle}`,
          settings: {
            title: `${cfg.catalogTitle} — ${cfg.brandName}`,
            subtitle: cfg.catalogSubtitle
          },
          styles: { bgColor: cfg.darkTheme ? '#0b1120' : '#f8fafc', paddingTop: '65px', paddingBottom: '65px' }
        },
        {
          type: 'products_grid',
          name: 'Tous les Articles du Rayon',
          settings: {
            tagline: 'CATALOGUE INTÉGRAL',
            heading: 'Tous nos équipements disponibles',
            description: 'Filtrez et commandez vos articles avec expédition sécurisée.'
          },
          styles: {
            paddingTop: '60px',
            paddingBottom: '80px',
            bgColor,
            textColor,
            cardBgColor: cardBg,
            cardBorderColor: cardBorder,
            cardTextColor: textColor
          }
        },
        {
          type: 'cta_banner',
          name: 'Bannière Conseil d’Achat',
          settings: {
            title: 'Besoin d’un conseil avant de finaliser ?',
            subtitle: 'Nos conseillers spécialisés vous guident selon vos exigences.',
            buttonText: 'Échanger avec un conseiller',
            buttonLink: '/contact'
          },
          styles: { bgColor: cfg.ctaBg, textColor: '#ffffff', paddingTop: '60px', paddingBottom: '60px' }
        },
        footerSection
      ]
    },

    // PAGE 3: L'UNIVERS / HISTOIRE / ATELIER
    {
      slug: 'univers',
      title: 'Notre Univers',
      is_home: 0,
      sort_order: 2,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Titre L’Univers',
          settings: {
            title: `L’Univers ${cfg.brandName}`,
            subtitle: cfg.universeSubtitle
          },
          styles: { bgColor: cfg.darkTheme ? '#0b1120' : '#f8fafc', paddingTop: '65px', paddingBottom: '65px' }
        },
        {
          type: 'features',
          name: 'Standards & Savoir-Faire d’Atelier',
          settings: {
            tagline: 'SAVOIR-FAIRE & EXCELLENCE',
            heading: cfg.universeTitle,
            items: cfg.featuresItems
          },
          styles: { paddingTop: '80px', paddingBottom: '80px', bgColor }
        },
        {
          type: 'testimonials',
          name: 'Témoignages & Reconnaissance',
          settings: {
            tagline: 'NOTRE HISTOIRE',
            heading: 'La satisfaction de notre communauté',
            items: cfg.testimonials
          },
          styles: { paddingTop: '80px', paddingBottom: '80px', bgColor: cfg.darkTheme ? '#0b1120' : '#f8fafc' }
        },
        footerSection
      ]
    },

    // PAGE 4: CONTACT & DEVIS
    {
      slug: 'contact',
      title: 'Contact & Devis',
      is_home: 0,
      sort_order: 3,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Titre Page Contact',
          settings: {
            title: cfg.contactTitle,
            subtitle: 'Nous vous répondons sous 24h ouvrées. Devis clair et personnalisé.'
          },
          styles: { bgColor: cfg.darkTheme ? '#0b1120' : '#f8fafc', paddingTop: '65px', paddingBottom: '65px' }
        },
        {
          type: 'contact_form',
          name: 'Formulaire de Contact & Devis',
          settings: {
            showPhone: true,
            showProjectDetails: true,
            submitButtonText: 'Transmettre ma demande'
          },
          styles: { paddingTop: '50px', paddingBottom: '80px', bgColor }
        },
        footerSection
      ]
    }
  ];
}

// Export demo products and services generator for live previews and checkout deep-clone
export function getDemoProductsForTemplate(templateId: string): any[] {
  if (templateId === 'tpl-gamingbm-esport') {
    return [
      {
        id: 'prod-aura-1',
        title: 'PC Gamer Cyber Titan - RTX 4080 & i9',
        slug: 'pc-gamer-cyber-titan',
        description: 'Config esport ultra puissante, 32GB DDR5, SSD NVMe 2TB, Watercooling 360mm RGB.',
        price: 1999.00,
        stock: 8,
        is_featured: 1,
        category_name: 'Configs Esport',
        image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-aura-2',
        title: 'Clavier Mécanique RGB Hot-Swap',
        slug: 'clavier-mecanique-rgb',
        description: 'Switches optiques ultra-rapides, châssis aluminium brossé et repose-poignet magnétique.',
        price: 129.90,
        stock: 25,
        is_featured: 1,
        category_name: 'Périphériques',
        image: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-aura-3',
        title: 'Écran Esport 240Hz 27" Fast IPS',
        slug: 'ecran-esport-240hz',
        description: 'Résolution QHD 1440p, temps de réponse 0.5ms, compatible G-Sync et HDR400.',
        price: 349.00,
        stock: 14,
        is_featured: 1,
        category_name: 'Écrans',
        image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'
      }
    ];
  }
  if (templateId === 'tpl-shopelios-energy') {
    return [
      {
        id: 'prod-ignis-1',
        title: 'Palette de Granulés de Bois DINplus (66 sacs)',
        slug: 'palette-pellets-66-sacs',
        description: '100% résineux haute performance, pouvoir calorifique > 4.9 kWh/kg, livraison par palette.',
        price: 419.00,
        stock: 30,
        is_featured: 1,
        category_name: 'Pellets & Granulés',
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-ignis-2',
        title: 'Bûches de Bois Compressé Jour (Pack 96 bûches)',
        slug: 'buches-bois-compresse',
        description: '100% chêne et hêtre compressés sans colle ni additif. Combustion longue durée 2h par bûche.',
        price: 389.00,
        stock: 20,
        is_featured: 1,
        category_name: 'Combustibles',
        image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-ignis-3',
        title: 'Sac de Granulés à l’Unité 15kg ENplus A1',
        slug: 'sac-pellets-15kg',
        description: 'Pratique pour appoint ou tester la qualité de notre bois avant commande de palette.',
        price: 7.90,
        stock: 150,
        is_featured: 0,
        category_name: 'Pellets',
        image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=800&q=80'
      }
    ];
  }
  if (templateId === 'tpl-topgart-garden') {
    return [
      {
        id: 'prod-terra-1',
        title: 'Tronçonneuse Thermique Pro 52cc - Guide 50cm',
        slug: 'tronconneuse-pro-52cc',
        description: 'Moteur 2-temps haute compression, système de démarrage facile EasyStart et double frein de chaîne.',
        price: 249.00,
        stock: 14,
        is_featured: 1,
        category_name: 'Outillage Pro',
        image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-terra-2',
        title: 'Tondeuse Autotractée Mulching 160cc',
        slug: 'tondeuse-autotractee-160cc',
        description: 'Largeur de coupe 51cm, carter acier renforcé, bac de ramassage 65L et fonction éjection latérale.',
        price: 429.00,
        stock: 6,
        is_featured: 1,
        category_name: 'Tondeuses',
        image: 'https://images.unsplash.com/photo-1558904541-efa8c4a08931?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-terra-3',
        title: 'Taille-Haie Sans Fil 20V Lithium',
        slug: 'taille-haie-sans-fil-20v',
        description: 'Lame double action découpée au laser 55cm, autonomie 90 min et poignée rotative 180°.',
        price: 119.00,
        stock: 20,
        is_featured: 0,
        category_name: 'Batterie 20V',
        image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'
      }
    ];
  }
  if (templateId === 'tpl-lenha-design') {
    return [
      {
        id: 'prod-nordic-1',
        title: 'Poêle à Granulés Scandinave Oslo 8.5 kW',
        slug: 'poele-granules-oslo',
        description: 'Design épuré en fonte et acier corten, programmation Wi-Fi et réservoir 22kg silencieux.',
        price: 2490.00,
        stock: 5,
        is_featured: 1,
        category_name: 'Poêles à Granulés',
        image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-nordic-2',
        title: 'Poêle à Bois Contemporain Vitre Galbée',
        slug: 'poele-bois-vitre-galbee',
        description: 'Rendement exceptionnel 82%, label Flamme Verte 7 étoiles, double combustion propre.',
        price: 1850.00,
        stock: 7,
        is_featured: 1,
        category_name: 'Poêles à Bois',
        image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-nordic-3',
        title: 'Serviteur de Cheminée 4 Accessoires Acier Noir',
        slug: 'serviteur-cheminee-acier',
        description: 'Pinces, balai, pelle et tisonnier design sur pied lourd antidérapant.',
        price: 149.00,
        stock: 18,
        is_featured: 0,
        category_name: 'Accessoires Design',
        image: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80'
      }
    ];
  }
  if (templateId === 'tpl-hlg-appliances') {
    return [
      {
        id: 'prod-kronos-1',
        title: 'Four Encastrable Pyrolyse Chaleur Tournante Inox',
        slug: 'four-pyrolyse-inox',
        description: 'Volume XXL 73L, 12 modes de cuisson assistée, porte froide 4 vitres et fermeture douce.',
        price: 599.00,
        stock: 10,
        is_featured: 1,
        category_name: 'Fours & Cuisson',
        image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-kronos-2',
        title: 'Réfrigérateur Combiné Total NoFrost 360L',
        slug: 'refrigerateur-nofrost-360l',
        description: 'Compartiment fraîcheur 0°C pour viandes/poissons, compresseur inverter silencieux 35dB.',
        price: 749.00,
        stock: 6,
        is_featured: 1,
        category_name: 'Froid & Réfrigération',
        image: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-kronos-3',
        title: 'Lave-Linge Induction Silencieux 9kg A+++',
        slug: 'lave-linge-induction-9kg',
        description: 'Programme vapeur anti-allergies, pesée automatique et départ différé 24h.',
        price: 499.00,
        stock: 12,
        is_featured: 0,
        category_name: 'Lavage & Soin',
        image: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=800&q=80'
      }
    ];
  }
  if (templateId === 'tpl-minimal-mode') {
    return [
      {
        id: 'prod-epure-1',
        title: 'Manteau Droit Laine Vierge & Cachemire',
        slug: 'manteau-droit-laine-cachemire',
        description: 'Coupe droite épurée, col tailleur et finitions coutures invisibles faites à la main.',
        price: 289.00,
        stock: 10,
        is_featured: 1,
        category_name: 'Manteaux & Vestes',
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-epure-2',
        title: 'Sac Bandoulière Cuir Grainé Tannage Végétal',
        slug: 'sac-bandouliere-cuir-graine',
        description: 'Fermoir aimanté en laiton brossé, bandoulière réglable et doublure coton biologique.',
        price: 195.00,
        stock: 15,
        is_featured: 1,
        category_name: 'Maroquinerie',
        image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-epure-3',
        title: 'Chemise Col Officier Popeline Bio',
        slug: 'chemise-col-officier-popeline',
        description: '100% coton biologique certifié GOTS, boutons nacre véritable et coupe décontractée.',
        price: 89.00,
        stock: 35,
        is_featured: 0,
        category_name: 'Chemises',
        image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80'
      }
    ];
  }
  if (templateId === 'tpl-gourmet-bio') {
    return [
      {
        id: 'prod-terroir-1',
        title: 'Coffret Huile d’Olive AOP & Vinaigre Balsamique 12 ans',
        slug: 'coffret-huile-olive-vinaigre-12ans',
        description: 'Huile d’olive vierge extra extraite à froid en Provence et vinaigre traditionnel de Modène.',
        price: 48.00,
        stock: 25,
        is_featured: 1,
        category_name: 'Épicerie Fine',
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-terroir-2',
        title: 'Miel Sauvage de Montagne Non Filtré 500g',
        slug: 'miel-sauvage-montagne-500g',
        description: 'Récolté artisanalement dans les Alpes, texture crémeuse et arômes floraux intenses.',
        price: 14.50,
        stock: 40,
        is_featured: 1,
        category_name: 'Miels & Confitures',
        image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-terroir-3',
        title: 'Sélection de Chocolats Grands Crus Équateur 72%',
        slug: 'chocolats-grands-crus-72',
        description: 'Fèves rares Pure Forastero, notes boisées et fruits secs. Fabrication artisanale bean-to-bar.',
        price: 26.00,
        stock: 30,
        is_featured: 0,
        category_name: 'Chocolaterie',
        image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=800&q=80'
      }
    ];
  }

  if (templateId === 'tpl-fahrrad-franke') {
    return FAHRRAD_CURATED_PRODUCTS.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      description: p.description,
      price: p.price,
      compare_price: p.compare_price,
      sku: p.sku,
      stock: p.stock,
      is_featured: p.is_featured,
      category_name: p.category_name,
      image: p.image
    }));
  }

  // Fallback demo products
  return [
    {
      id: 'prod-demo-1',
      title: 'Création Signature de l’Atelier',
      slug: 'creation-signature-atelier',
      description: 'L’excellence des finitions et le savoir-faire reconnu de notre marque.',
      price: 149.00,
      stock: 10,
      is_featured: 1,
      category_name: 'Nouveautés',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'prod-demo-2',
      title: 'Édition Spéciale Numérotée',
      slug: 'edition-speciale-numerotee',
      description: 'Série limitée conçue avec passion et garantie constructeur 3 ans.',
      price: 289.00,
      stock: 5,
      is_featured: 1,
      category_name: 'Éditions Limitées',
      image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'
    }
  ];
}

export function getDemoServicesForTemplate(templateId: string): any[] {
  if (templateId === 'tpl-woodcraft-pro') {
    return [
      { id: 'srv-1', title: 'Conception de Cuisines Sur-Mesure', description: 'Cuisines en chêne massif et noyer, plans de travail en granit et îlots centraux intégrés.', icon: 'Utensils', price_starting_at: 4500, duration: '2 à 3 semaines' },
      { id: 'srv-2', title: 'Dressing & Bibliothèques Intégrées', description: 'Agencement optimisé du sol au plafond avec éclairages LED invisibles et ferrures amorties.', icon: 'BookOpen', price_starting_at: 2200, duration: '1 semaine' },
      { id: 'srv-3', title: 'Escaliers Hélicoïdaux & Droits', description: 'Structures d’artisanat alliant métal noir et marches en bois massif verni haute résistance.', icon: 'Layers', price_starting_at: 3800, duration: '2 semaines' }
    ];
  }
  if (templateId === 'tpl-luxe-barber') {
    return [
      { id: 'srv-baron-1', title: 'Coupe Signature Ciseaux & Shampoing Massant', description: 'Diagnostic morphologique, shampoing clarifiant, coupe sur-mesure aux ciseaux japonais et coiffage texturisant.', icon: 'Scissors', price_starting_at: 42, duration: '45 min', category_name: 'Coiffure Homme', is_featured: 1 },
      { id: 'srv-baron-2', title: 'Taille de Barbe Traditionnelle & Serviette Chaude', description: 'Traçage des contours au rasoir coupe-chou, huile essentielle de santal, serviette chaude et baume bio.', icon: 'Award', price_starting_at: 32, duration: '35 min', category_name: 'Barbier & Rasage', is_featured: 1 },
      { id: 'srv-baron-3', title: 'Protocole Soin Profond & Kératine Botanique', description: 'Bain réparateur intense, masque fortifiant à la kératine végétale et massage crânien relaxant 15 min.', icon: 'Sparkles', price_starting_at: 58, duration: '50 min', category_name: 'Soins Capillaires', is_featured: 0 },
      { id: 'srv-baron-4', title: 'Forfait Marié Prestige : Coupe, Barbe & Soin Flash', description: 'L’expérience complète avant le jour J : coupe ciseaux, rasage d’apparat, soin du visage illuminateur.', icon: 'ShieldCheck', price_starting_at: 95, duration: '1h 30 min', category_name: 'Forfaits Prestige', is_featured: 1 },
      { id: 'srv-baron-5', title: 'Coloration Nuance & Camouflage Gris Naturel', description: 'Atténuation subtile des cheveux blancs sans effet repousse ni démarcation artificielle.', icon: 'Palette', price_starting_at: 45, duration: '40 min', category_name: 'Coloration', is_featured: 0 }
    ];
  }
  if (templateId === 'tpl-juris-lex') {
    return [
      { id: 'srv-1', title: 'Audit Juridique & Conformité Entreprise', description: 'Analyse complète des risques contractuels, sociaux et réglementaires pour dirigeants.', icon: 'ShieldCheck', price_starting_at: 650, duration: '3 à 5 jours' },
      { id: 'srv-2', title: 'Accompagnement Fusions, Cessions & Statuts', description: 'Rédaction d’actes d’avocat, pactes d’associés et opérations de restructuration.', icon: 'Compass', price_starting_at: 1800, duration: 'Sur mesure' },
      { id: 'srv-3', title: 'Consultation Stratégique & Contentieux', description: 'Stratégie de défense précontentieuse et représentation devant les juridictions.', icon: 'Award', price_starting_at: 250, duration: '1 heure' }
    ];
  }
  if (templateId === 'tpl-aqua-pro-plombier') {
    return [
      { id: 'srv-plumb-1', title: 'Dépannage plomberie', description: 'Fuites, canalisations et réparations.', icon: 'Wrench', price_starting_at: 79, duration: 'Intervention 1h', category_name: 'Dépannage', duration_minutes: 60, is_featured: 1, image_url: '/images/plombier/service-depannage.png' },
      { id: 'srv-plumb-2', title: 'Installation sanitaire', description: 'Lavabos, douches et robinetterie.', icon: 'Droplets', price_starting_at: 120, duration: '2h', category_name: 'Sanitaire', duration_minutes: 120, is_featured: 1, image_url: '/images/plombier/service-sanitaire.png' },
      { id: 'srv-plumb-3', title: 'Chauffe-eau', description: 'Installation et remplacement.', icon: 'Flame', price_starting_at: 290, duration: 'Demi-journée', category_name: 'Eau chaude', duration_minutes: 180, is_featured: 1, image_url: '/images/plombier/service-chauffe-eau.png' },
      { id: 'srv-plumb-4', title: 'Chauffage', description: 'Entretien et installation.', icon: 'Thermometer', price_starting_at: 110, duration: '1h 30', category_name: 'Chauffage', duration_minutes: 90, is_featured: 1, image_url: '/images/plombier/service-chauffage.png' }
    ];
  }
  if (templateId === 'tpl-zen-spa') {
    return [
      { id: 'srv-1', title: 'Rituel Ayurvédique aux Huiles Chaudes 90min', description: 'Massage ancestral rééquilibrant les énergies et relâchant les tensions musculaires.', icon: 'Sparkles', price_starting_at: 120, duration: '1h30' },
      { id: 'srv-2', title: 'Soin Visage Botanique Éclat & Jeunesse', description: 'Nettoyage en profondeur, gommage aux enzymes florales et masque hydratant bio.', icon: 'Compass', price_starting_at: 85, duration: '1h00' },
      { id: 'srv-3', title: 'Accès Privatif Bains Japonais & Sauna', description: 'Bain chaud en cèdre, sauna finlandais et tisanerie biologique pour 2 personnes.', icon: 'Award', price_starting_at: 65, duration: '1h00' }
    ];
  }
  return [
    { id: 'srv-default-1', title: 'Prestation Personnalisée & Conseil', description: 'Étude complète de vos besoins avec devis détaillé sous 24h.', icon: 'Compass', price_starting_at: 150, duration: '1 jour' },
    { id: 'srv-default-2', title: 'Réalisation Complète Clé en Main', description: 'Prise en charge intégrale de la conception à la pose finale.', icon: 'Award', price_starting_at: 1200, duration: '1 semaine' }
  ];
}
