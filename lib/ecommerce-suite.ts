import type { DatabaseSync } from 'node:sqlite';
import { FAHRRAD_CURATED_PRODUCTS, CYCLE_STORE_HERO_SLIDE_2 } from './fahrrad-catalog';

export interface EcomCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  sortOrder: number;
}

export interface EcomBrand {
  id: string;
  name: string;
  slug: string;
  logoUrl: string;
  description: string;
  website?: string;
  isFeatured: boolean;
}

export interface EcomTag {
  id: string;
  name: string;
  slug: string;
  color: string;
  description?: string;
}

export interface EcomInvoiceLineItem {
  title: string;
  qty: number;
  unitPrice: number;
}

export interface EcomInvoiceDoc {
  id: string;
  number: string;
  docType: 'INVOICE' | 'RECEIPT' | 'QUOTE';
  orderId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerAddress?: string;
  items: EcomInvoiceLineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
  status: 'DRAFT' | 'SENT' | 'PAID' | 'ACCEPTED' | 'EXPIRED';
  dueDate?: string;
  notes?: string;
  createdAt: string;
}

export interface EcomCoupon {
  id: string;
  code: string;
  type: 'PERCENT' | 'FIXED';
  value: number;
  minOrderAmount: number;
  maxUses: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
  description?: string;
}

export interface EcomAbandonedCart {
  id: string;
  sessionId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  items: Array<{
    productId: string;
    title: string;
    price: number;
    quantity: number;
    image?: string;
  }>;
  subtotal: number;
  status: 'ABANDONED' | 'REMINDED' | 'RECOVERED';
  lastActivityAt: string;
  remindedAt?: string;
}

export interface EcomChatMessage {
  id: string;
  sender: 'VISITOR' | 'OWNER' | 'SYSTEM';
  authorName: string;
  text: string;
  createdAt: string;
}

export interface EcomChatThread {
  id: string;
  visitorName: string;
  visitorEmail: string;
  status: 'OPEN' | 'RESOLVED';
  unreadOwner: number;
  updatedAt: string;
  messages: EcomChatMessage[];
}

export interface EcomBlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  tags: string[];
  status: 'PUBLISHED' | 'DRAFT';
  publishedAt: string;
  updatedAt: string;
}

export interface EcomShippingMethod {
  id: string;
  name: string;
  zone: string;
  price: number;
  freeThreshold?: number;
  delay: string;
  description?: string;
  isActive: boolean;
}

export interface EcomSeoSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: 'website' | 'product' | 'article';
  twitterCard: 'summary_large_image' | 'summary';
  robotsIndex: boolean;
  robotsTxt: string;
}

export interface EcomStoreSettings {
  language: string;
  enabledLanguages: string[];
  currency: string;
  currencyPosition: 'before' | 'after';
  minOrderAmount: number;
  freeShippingThreshold: number;
  taxRate: number;
  invoicePrefix: string;
  quotePrefix: string;
  receiptPrefix: string;
  chatEnabled: boolean;
  chatWelcomeMessage: string;
  chatAgentName: string;
  paymentMethods: {
    card: boolean;
    paypal: boolean;
    bankTransfer: boolean;
    installments: boolean;
  };
  seo: EcomSeoSettings;
}

export type EcomTrashEntityType =
  | 'product'
  | 'category'
  | 'brand'
  | 'tag'
  | 'order'
  | 'invoice'
  | 'review'
  | 'coupon'
  | 'blog'
  | 'page';

export interface EcomTrashItem {
  id: string;
  entityType: EcomTrashEntityType;
  label: string;
  deletedAt: string;
  payload: any;
}

export interface EcommerceSuiteData {
  categories: EcomCategory[];
  brands: EcomBrand[];
  tags: EcomTag[];
  invoices: EcomInvoiceDoc[];
  coupons: EcomCoupon[];
  abandonedCarts: EcomAbandonedCart[];
  chatThreads: EcomChatThread[];
  blogPosts: EcomBlogPost[];
  shippingMethods: EcomShippingMethod[];
  storeSettings: EcomStoreSettings;
  trash: EcomTrashItem[];
}

export const ECOM_COLLECTION_KEYS: Array<keyof EcommerceSuiteData> = [
  'categories',
  'brands',
  'tags',
  'invoices',
  'coupons',
  'abandonedCarts',
  'chatThreads',
  'blogPosts',
  'shippingMethods',
  'storeSettings',
  'trash'
];

export const STORE_CURRENCIES: Array<{ code: string; symbol: string; label: string }> = [
  { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  { code: 'USD', symbol: '$', label: 'Dollar US ($)' },
  { code: 'GBP', symbol: '£', label: 'Livre Sterling (£)' },
  { code: 'CHF', symbol: 'CHF', label: 'Franc Suisse (CHF)' },
  { code: 'CAD', symbol: '$CA', label: 'Dollar Canadien ($CA)' },
  { code: 'XOF', symbol: 'CFA', label: 'Franc CFA (XOF)' }
];

export const STORE_LANGUAGES: Array<{ code: string; label: string }> = [
  { code: 'fr', label: 'Français (FR)' },
  { code: 'en', label: 'English (EN)' },
  { code: 'de', label: 'Deutsch (DE)' },
  { code: 'es', label: 'Español (ES)' },
  { code: 'it', label: 'Italiano (IT)' },
  { code: 'nl', label: 'Nederlands (NL)' }
];

export function getCurrencySymbol(currency?: string): string {
  const found = STORE_CURRENCIES.find((c) => c.code === (currency || 'EUR'));
  return found ? found.symbol : '€';
}

export function formatStoreCurrency(
  amount: number,
  currency = 'EUR',
  position: 'before' | 'after' = 'after'
): string {
  const sym = getCurrencySymbol(currency);
  const formatted = Number(amount || 0).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return position === 'before' ? `${sym} ${formatted}` : `${formatted} ${sym}`;
}

export function getLegalPageTemplates(companyInfo: any = {}) {
  const brand = companyInfo?.brandName || 'CYCLE STORE';
  const email = companyInfo?.email || 'contact@cyclestore.fr';
  const phone = companyInfo?.phone || '+33 1 84 60 22 90';
  const address = companyInfo?.address || '48 Avenue de la République, 75011 Paris';

  return [
    {
      slug: 'mentions-legales',
      title: 'Mentions légales',
      eyebrow: 'INFORMATIONS LÉGALES & ÉDITEUR',
      updatedLabel: 'Mis à jour en 2026',
      content: `## 1. Éditeur du site\nLa boutique en ligne **${brand}** est éditée par la société ${brand}, située au ${address}.\n\n- Téléphone : ${phone}\n- Email : ${email}\n\n## 2. Hébergement\nLa plateforme et les bases de données associées sont hébergées sur une infrastructure cloud sécurisée et redondée.\n\n## 3. Propriété intellectuelle\nL'ensemble des textes, visuels, fiches techniques, logos et éléments graphiques présents sur cette boutique sont protégés par le droit d'auteur. Toute reproduction non autorisée est interdite.\n\n## 4. Médiation & litiges\nPour toute réclamation, notre service client reste joignable par email à ${email}.`
    },
    {
      slug: 'cgv',
      title: 'Conditions Générales de Vente (CGV)',
      eyebrow: 'CADRE CONTRACTUEL & COMMANDES',
      updatedLabel: 'Version 2026',
      content: `## 1. Objet & Champ d'application\nLes présentes Conditions Générales de Vente régissent l'ensemble des commandes passées sur la boutique **${brand}**.\n\n## 2. Prix & Modalités de paiement\nLes prix sont affichés toutes taxes comprises (TTC). Le règlement est exigible immédiatement à la validation de la commande par carte bancaire, PayPal, virement ou paiement fractionné.\n\n## 3. Préparation atelier & Livraison\nChaque vélo est contrôlé et réglé sur 24 points par nos mécaniciens avant expédition. La livraison est assurée sur rendez-vous sous 3 à 5 jours ouvrés.\n\n## 4. Droit de rétractation & Garanties\nVous disposez d'un délai légal de 30 jours pour retourner tout article neuf dans son emballage d'origine. Tous nos cadres et motorisations bénéficient d'une garantie constructeur de 2 ans.`
    },
    {
      slug: 'confidentialite',
      title: 'Politique de confidentialité (RGPD)',
      eyebrow: 'PROTECTION DES DONNÉES PERSONNELLES',
      updatedLabel: 'Conforme RGPD 2026',
      content: `## 1. Collecte des données\n**${brand}** collecte uniquement les informations strictement nécessaires au traitement de vos commandes, au suivi de livraison et à la gestion du service après-vente.\n\n## 2. Finalités & Conservation\nVos coordonnées ne sont jamais revendues à des tiers. Elles sont conservées pendant la durée légale liée à la facturation et à la garantie.\n\n## 3. Vos droits\nConformément au RGPD, vous pouvez demander l'accès, la rectification ou la suppression de vos données personnelles à tout moment en écrivant à ${email}.`
    },
    {
      slug: 'livraison-retours',
      title: 'Politique de Livraison & Retours',
      eyebrow: 'EXPÉDITION & ESSAI 30 JOURS',
      updatedLabel: 'Livraison offerte dès 150 €',
      content: `## 1. Zones & Délais de livraison\nNous livrons partout en France métropolitaine et en Europe via transporteur spécialisé avec prise de rendez-vous.\n\n## 2. Frais de port\n- Livraison standard offerte dès 150 € d'achat.\n- Colis atelier sécurisé, vélo monté et réglé à 98 %.\n\n## 3. Retours sous 30 jours\nUn modèle ne vous convient pas ? Contactez notre atelier à ${email} ou au ${phone} pour organiser un enlèvement à domicile.`
    },
    {
      slug: 'faq',
      title: 'Foire aux Questions (FAQ)',
      eyebrow: 'AIDE & CONSEILS BOUTIQUE',
      updatedLabel: 'Questions fréquentes',
      content: `## Comment choisir la bonne taille de cadre ?\nChaque fiche produit indique les correspondances de taille (S : 155–168 cm, M : 168–178 cm, L : 178–188 cm, XL : 188–200 cm).\n\n## Mon vélo arrive-t-il déjà monté ?\nOui, nos techniciens effectuent le montage, le serrage au couple et le réglage des freins et dérailleurs avant l'expédition.\n\n## Comment utiliser un coupon de réduction ?\nSaisissez votre code promo directement dans le tiroir Panier avant de finaliser votre commande.`
    }
  ];
}

export function getDefaultEcommerceSuite(companyInfo: any = {}): EcommerceSuiteData {
  const brandName = companyInfo?.brandName || 'CYCLE STORE';
  const now = new Date();
  const daysAgoIso = (days: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    return d.toISOString();
  };

  return {
    categories: [
      {
        id: 'cat-ebikes',
        name: 'E-Bikes',
        slug: 'ebikes',
        description: 'Vélos à assistance électrique intelligents pour ville et randonnée.',
        image: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=800&q=80',
        sortOrder: 1
      },
      {
        id: 'cat-mtb',
        name: 'Mountainbikes',
        slug: 'mountainbikes',
        description: 'VTT hardtail et tout-suspendus carbone pour sentiers techniques.',
        image: CYCLE_STORE_HERO_SLIDE_2,
        sortOrder: 2
      },
      {
        id: 'cat-gravel',
        name: 'Gravel & Route',
        slug: 'gravel-route',
        description: 'Vitesse, légèreté et polyvalence sur route et chemins.',
        image: '/images/fahrrad/slide-3.jpg',
        sortOrder: 3
      },
      {
        id: 'cat-trekking',
        name: 'Trekking & City',
        slug: 'trekking-city',
        description: 'Mobilité quotidienne fiable et confort ergonomique.',
        image: 'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=800&q=80',
        sortOrder: 4
      },
      {
        id: 'cat-cargo',
        name: 'Cargo & Famille',
        slug: 'cargo-famille',
        description: 'Biporteurs et longtails électriques pour transporter enfants et charges.',
        image: 'https://images.unsplash.com/photo-1559348349-86f1f65817fe?auto=format&fit=crop&w=800&q=80',
        sortOrder: 5
      }
    ],
    brands: [
      {
        id: 'brand-velonova',
        name: 'VeloNova',
        slug: 'velonova',
        logoUrl: '/images/fahrrad/cycle-store-logo.svg',
        description: 'Spécialiste mobilité urbaine électrique à courroie.',
        website: 'https://cyclestore.fr',
        isFeatured: true
      },
      {
        id: 'brand-aeroglide',
        name: 'AeroGlide',
        slug: 'aeroglide',
        logoUrl: '/images/fahrrad/cycle-store-logo.svg',
        description: 'Vélos trekking haute autonomie jusqu’à 800 Wh.',
        website: 'https://cyclestore.fr',
        isFeatured: true
      },
      {
        id: 'brand-trailpeak',
        name: 'TrailPeak',
        slug: 'trailpeak',
        logoUrl: '/images/fahrrad/cycle-store-logo.svg',
        description: 'VTT enduro et carbone taillés pour la montagne.',
        isFeatured: true
      },
      {
        id: 'brand-stradax',
        name: 'StradaX',
        slug: 'stradax',
        logoUrl: '/images/fahrrad/cycle-store-logo.svg',
        description: 'Route & Gravel haute performance.',
        isFeatured: false
      },
      {
        id: 'brand-cargoflow',
        name: 'CargoFlow',
        slug: 'cargoflow',
        logoUrl: '/images/fahrrad/cycle-store-logo.svg',
        description: 'Biporteurs familiaux et utilitaires électriques.',
        isFeatured: true
      }
    ],
    tags: [
      { id: 'tag-new', name: 'Nouveauté 2026', slug: 'nouveaute-2026', color: '#F28611', description: 'Derniers arrivages de la saison' },
      { id: 'tag-promo', name: 'Promo', slug: 'promo', color: '#e11d48', description: 'Modèles à tarif remisé' },
      { id: 'tag-best', name: 'Best-seller', slug: 'best-seller', color: '#0ea5e9', description: 'Meilleures ventes de la boutique' },
      { id: 'tag-eco', name: 'Éco-mobilité', slug: 'eco-mobilite', color: '#10b981', description: 'Éligible aux aides vélo' },
      { id: 'tag-pro', name: 'Carbone', slug: 'carbone', color: '#334155', description: 'Cadres carbone ultralégers' },
      { id: 'tag-stock', name: 'Stock limité', slug: 'stock-limite', color: '#d97706', description: 'Derniers exemplaires disponibles' }
    ],
    invoices: [
      {
        id: 'doc-inv-1',
        number: 'FAC-2026-1041',
        docType: 'INVOICE',
        orderId: 'sord-ff-1',
        customerName: 'Marc-Antoine Lefèvre',
        customerEmail: 'ma.lefevre@gmail.com',
        customerPhone: '06 42 19 88 10',
        customerAddress: '18 Rue des Lilas, 69003 Lyon',
        items: [{ title: FAHRRAD_CURATED_PRODUCTS[1].title, qty: 1, unitPrice: 2890 }],
        subtotal: 2890,
        taxRate: 20,
        taxAmount: 481.67,
        discountAmount: 0,
        total: 2890,
        status: 'PAID',
        dueDate: daysAgoIso(5).slice(0, 10),
        notes: 'Livraison atelier incluse et réglée.',
        createdAt: daysAgoIso(5)
      },
      {
        id: 'doc-rec-1',
        number: 'REC-2026-1043',
        docType: 'RECEIPT',
        orderId: 'sord-ff-3',
        customerName: 'Julien Roche',
        customerEmail: 'j.roche@outlook.fr',
        customerPhone: '06 89 44 21 02',
        customerAddress: '42 Boulevard Voltaire, 75011 Paris',
        items: [{ title: FAHRRAD_CURATED_PRODUCTS[0].title, qty: 1, unitPrice: 2190 }],
        subtotal: 2190,
        taxRate: 20,
        taxAmount: 365,
        discountAmount: 0,
        total: 2190,
        status: 'PAID',
        notes: 'Paiement par carte validé.',
        createdAt: daysAgoIso(0)
      },
      {
        id: 'doc-quo-1',
        number: 'DEV-2026-0084',
        docType: 'QUOTE',
        customerName: 'Société Mobilité Verte SAS',
        customerEmail: 'flotte@mobilite-verte.fr',
        customerPhone: '01 48 92 10 15',
        customerAddress: '125 Rue de Courcelles, 75017 Paris',
        items: [
          { title: 'VeloNova City Pulse 625', qty: 3, unitPrice: 2190 },
          { title: 'CargoFlow Family Box', qty: 1, unitPrice: 3490 }
        ],
        subtotal: 10060,
        taxRate: 20,
        taxAmount: 1676.67,
        discountAmount: 500,
        total: 9560,
        status: 'SENT',
        dueDate: daysAgoIso(-15).slice(0, 10),
        notes: 'Remise flotte entreprise 500 € incluse. Valable 30 jours.',
        createdAt: daysAgoIso(2)
      }
    ],
    coupons: [
      {
        id: 'cpn-cycle5',
        code: 'CYCLE5',
        type: 'PERCENT',
        value: 5,
        minOrderAmount: 100,
        maxUses: 500,
        usedCount: 14,
        expiresAt: '2026-12-31',
        isActive: true,
        description: 'Remise de 5 % valable sur tout le catalogue (code newsletter).'
      },
      {
        id: 'cpn-bienvenue10',
        code: 'BIENVENUE10',
        type: 'PERCENT',
        value: 10,
        minOrderAmount: 1000,
        maxUses: 100,
        usedCount: 6,
        expiresAt: '2026-12-31',
        isActive: true,
        description: '10 % de réduction dès 1 000 € d’achat pour votre première commande.'
      },
      {
        id: 'cpn-atelier150',
        code: 'ATELIER150',
        type: 'FIXED',
        value: 150,
        minOrderAmount: 2000,
        maxUses: 50,
        usedCount: 3,
        expiresAt: '2026-12-31',
        isActive: true,
        description: '150 € offerts sur les E-Bikes & Cargo dès 2 000 €.'
      }
    ],
    abandonedCarts: [
      {
        id: 'abc-1',
        sessionId: 'sess-demo-101',
        customerName: 'Sophie Delacroix',
        customerEmail: 'sophie.delacroix@gmail.com',
        customerPhone: '06 34 88 12 45',
        items: [
          {
            productId: FAHRRAD_CURATED_PRODUCTS[6].id,
            title: FAHRRAD_CURATED_PRODUCTS[6].title,
            price: FAHRRAD_CURATED_PRODUCTS[6].price,
            quantity: 1,
            image: FAHRRAD_CURATED_PRODUCTS[6].image
          }
        ],
        subtotal: FAHRRAD_CURATED_PRODUCTS[6].price,
        status: 'ABANDONED',
        lastActivityAt: daysAgoIso(1)
      },
      {
        id: 'abc-2',
        sessionId: 'sess-demo-102',
        customerName: 'Alexandre Morel',
        customerEmail: 'a.morel@yahoo.fr',
        items: [
          {
            productId: FAHRRAD_CURATED_PRODUCTS[2].id,
            title: FAHRRAD_CURATED_PRODUCTS[2].title,
            price: FAHRRAD_CURATED_PRODUCTS[2].price,
            quantity: 1,
            image: FAHRRAD_CURATED_PRODUCTS[2].image
          }
        ],
        subtotal: FAHRRAD_CURATED_PRODUCTS[2].price,
        status: 'REMINDED',
        lastActivityAt: daysAgoIso(3),
        remindedAt: daysAgoIso(2)
      }
    ],
    chatThreads: [
      {
        id: 'chat-demo-1',
        visitorName: 'Thomas Garnier',
        visitorEmail: 'thomas.garnier@gmail.com',
        status: 'OPEN',
        unreadOwner: 1,
        updatedAt: daysAgoIso(0),
        messages: [
          {
            id: 'msg-1',
            sender: 'VISITOR',
            authorName: 'Thomas Garnier',
            text: 'Bonjour ! Pour 1m79, me conseillez-vous la taille M ou L sur l’AeroGlide Touring 800 ?',
            createdAt: daysAgoIso(0)
          }
        ]
      }
    ],
    blogPosts: [
      {
        id: 'blog-1',
        title: 'Comment choisir l’autonomie de batterie idéale pour votre E-Bike ?',
        slug: 'choisir-autonomie-batterie-ebike',
        category: 'Guides d’achat',
        excerpt: '625 Wh, 750 Wh ou 800 Wh ? Découvrez combien de kilomètres vous pouvez réellement parcourir selon votre dénivelé.',
        content:
          'Le choix de la capacité de batterie dépend principalement de la distance quotidienne, du dénivelé et du niveau d’assistance souhaité.\n\n### 1. Usage urbain quotidien (500 à 625 Wh)\nUne batterie de 625 Wh permet de parcourir entre 75 et 120 km en mode Tour/Eco, soit près d’une semaine complète de trajets domicile-travail sans recharge.\n\n### 2. Randonnée & Longues distances (750 à 800 Wh)\nPour les sorties week-end en montagne ou le cyclotourisme chargé, privilégiez nos modèles 800 Wh offrant jusqu’à 160 km d’autonomie réelle.',
        coverImage: '/images/fahrrad/slide-1.png',
        author: 'Équipe Atelier',
        tags: ['E-Bikes', 'Autonomie', 'Conseils'],
        status: 'PUBLISHED',
        publishedAt: daysAgoIso(7),
        updatedAt: daysAgoIso(7)
      },
      {
        id: 'blog-2',
        title: 'Gravel carbone vs VTT : quel vélo adopter pour les chemins mixtes ?',
        slug: 'gravel-carbone-vs-vtt',
        category: 'Comparatifs',
        excerpt: 'Comparaison complète du rendement sur asphalte, du confort et du grip sur sentier entre Gravel et VTT hardtail.',
        content:
          'Entre bitume, pistes blanches et sentiers forestiers, le Gravel carbone offre une vitesse de croisière nettement supérieure tout en acceptant des pneus larges jusqu’à 45 mm.\n\nSi vos sorties comportent majoritairement des passages roulants ou de longues distances en bikepacking, optez pour le StradaX Carbon Gravel. Sur terrains cassants et racines, le TrailPeak Summit garde l’avantage.',
        coverImage: '/images/fahrrad/slide-3.jpg',
        author: 'Marc Atelier',
        tags: ['Gravel', 'VTT', 'Comparatif'],
        status: 'PUBLISHED',
        publishedAt: daysAgoIso(4),
        updatedAt: daysAgoIso(4)
      },
      {
        id: 'blog-3',
        title: 'Préparation atelier sur 24 points : ce que nous vérifions avant livraison',
        slug: 'preparation-atelier-24-points',
        category: 'Atelier & SAV',
        excerpt: 'Serrage dynamométrique, dévoilage des roues, purge hydraulique : découvrez notre protocole qualité.',
        content:
          'Contrairement aux cartons reçus en pièces détachées, chaque cycle commandé sur notre boutique passe entre les mains d’un mécanicien diplômé.\n\nNous contrôlons les freins, l’indexation du dérailleur, la pression des pneus, les mises à jour électroniques et protégeons le cadre avant expédition sur rendez-vous.',
        coverImage: CYCLE_STORE_HERO_SLIDE_2,
        author: 'Équipe Atelier',
        tags: ['Atelier', 'Livraison', 'Qualité'],
        status: 'PUBLISHED',
        publishedAt: daysAgoIso(2),
        updatedAt: daysAgoIso(2)
      }
    ],
    shippingMethods: [
      {
        id: 'ship-std',
        name: 'Transporteur Vélo Monté & Réglé (RDV)',
        zone: 'France Métropolitaine',
        price: 29,
        freeThreshold: 150,
        delay: '3 à 5 jours ouvrés',
        description: 'Livraison sur rendez-vous en emballage XXL prêt à rouler.',
        isActive: true
      },
      {
        id: 'ship-express',
        name: 'Livraison Express Atelier Prioritaire',
        zone: 'France Métropolitaine',
        price: 59,
        delay: '48h ouvrées',
        description: 'Préparation prioritaire le jour même et acheminement dédié.',
        isActive: true
      },
      {
        id: 'ship-pickup',
        name: 'Retrait en Magasin & Mise en main',
        zone: 'Paris & Île-de-France',
        price: 0,
        delay: 'Sous 24h',
        description: 'Réglage personnalisé à votre taille avec un conseiller.',
        isActive: true
      },
      {
        id: 'ship-eu',
        name: 'Transporteur Spécialisé Europe',
        zone: 'Belgique, Suisse, Luxembourg, Allemagne',
        price: 79,
        delay: '5 à 7 jours ouvrés',
        description: 'Acheminement assuré tous risques partout en Europe.',
        isActive: true
      }
    ],
    storeSettings: {
      language: 'fr',
      enabledLanguages: ['fr', 'en'],
      currency: 'EUR',
      currencyPosition: 'after',
      minOrderAmount: 25,
      freeShippingThreshold: 150,
      taxRate: 20,
      invoicePrefix: 'FAC',
      quotePrefix: 'DEV',
      receiptPrefix: 'REC',
      chatEnabled: true,
      chatWelcomeMessage: 'Bonjour ! Une question sur une taille de cadre, l’autonomie ou une commande ? Notre équipe vous répond ici.',
      chatAgentName: `Conseiller ${brandName}`,
      paymentMethods: {
        card: true,
        paypal: true,
        bankTransfer: true,
        installments: true
      },
      seo: {
        metaTitle: `${brandName} — Boutique E-Bikes, VTT, Gravel & Cargo`,
        metaDescription: 'Boutique en ligne de vélos électriques intelligents, VTT carbone et vélos cargo livrés 100 % montés et réglés.',
        keywords: 'velo electrique, e-bike, vtt carbone, gravel, velo cargo, boutique velo',
        canonicalUrl: '',
        ogTitle: `${brandName} — Vélos Électriques & Cycles Premium`,
        ogDescription: 'Découvrez nos modèles prêts à rouler, montés en atelier et livrés sous 3 à 5 jours.',
        ogImage: '/images/fahrrad/slide-1.png',
        ogType: 'website',
        twitterCard: 'summary_large_image',
        robotsIndex: true,
        robotsTxt: `User-agent: *\nAllow: /\nDisallow: /dashboard/\nDisallow: /editor/\nDisallow: /api/`
      }
    },
    trash: []
  };
}

export function readEcommerceSuite(db: DatabaseSync, siteId: string, companyInfo: any = {}): EcommerceSuiteData {
  const defaults = getDefaultEcommerceSuite(companyInfo);
  const rows = db
    .prepare('SELECT collection_key, data_json FROM site_ecommerce_collections WHERE site_id = ?')
    .all(siteId) as Array<{ collection_key: string; data_json: string }>;

  const rowMap = new Map<string, any>();
  for (const r of rows) {
    try {
      rowMap.set(r.collection_key, JSON.parse(r.data_json));
    } catch {
      // ignore malformed JSON
    }
  }

  const missingKeys: Array<keyof EcommerceSuiteData> = [];
  const result: any = {};

  for (const k of ECOM_COLLECTION_KEYS) {
    if (rowMap.has(k)) {
      const val = rowMap.get(k);
      if (k === 'storeSettings') {
        result[k] = {
          ...defaults.storeSettings,
          ...(val || {}),
          paymentMethods: {
            ...defaults.storeSettings.paymentMethods,
            ...(val?.paymentMethods || {})
          },
          seo: {
            ...defaults.storeSettings.seo,
            ...(val?.seo || {})
          }
        };
      } else {
        result[k] = Array.isArray(val) ? val : defaults[k];
      }
    } else {
      result[k] = defaults[k];
      missingKeys.push(k);
    }
  }

  // Persist initial defaults idempotently into SQLite on first access
  if (missingKeys.length > 0) {
    const ins = db.prepare(`
      INSERT OR IGNORE INTO site_ecommerce_collections (site_id, collection_key, data_json, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    `);
    for (const k of missingKeys) {
      try {
        ins.run(siteId, k, JSON.stringify(result[k]));
      } catch {
        // ignore if site_id FK doesn't exist in virtual preview
      }
    }
  }

  return result as EcommerceSuiteData;
}

export function writeEcommerceCollections(
  db: DatabaseSync,
  siteId: string,
  partial: Partial<EcommerceSuiteData>
): Array<keyof EcommerceSuiteData> {
  const updatedKeys: Array<keyof EcommerceSuiteData> = [];
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO site_ecommerce_collections (site_id, collection_key, data_json, updated_at)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
  `);

  for (const k of ECOM_COLLECTION_KEYS) {
    if (partial[k] !== undefined) {
      stmt.run(siteId, k, JSON.stringify(partial[k]));
      updatedKeys.push(k);
    }
  }
  return updatedKeys;
}
