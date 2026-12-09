// Complete E-Commerce Catalog & Page Blueprint ported from ffahrrad (Franke Fahrrad)
// Strictly modular & compartmentalized per site_id for tpl-fahrrad-franke

export interface FahrradProductSeed {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  compare_price: number;
  sku: string;
  stock: number;
  category_name: string;
  category_slug: string;
  badge: string;
  image: string;
  is_featured: number;
}

export const FAHRRAD_CURATED_PRODUCTS: FahrradProductSeed[] = [
  {
    id: 'ff-prod-ebike-1',
    title: 'KTM Macina City 610 Belt - 625 Wh - 28"',
    slug: 'ktm-macina-city-610-belt-625-wh',
    description:
      'Vélo électrique urbain haut de gamme à courroie silencieuse, moteur Bosch Performance Line et batterie 625 Wh intégrée.',
    price: 2099.99,
    compare_price: 2414.99,
    sku: 'FF-KTM-610',
    stock: 9,
    category_name: 'E-Bikes',
    category_slug: 'ebike',
    badge: 'TOP E-BIKE',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813594/lenha/woocommerce-import/mbdo02qlcq8uc12unml9.jpg',
    is_featured: 1
  },
  {
    id: 'ff-prod-ebike-2',
    title: 'KTM Macina Style 820 XL - 800 Wh - 2026',
    slug: 'ktm-macina-style-820-xl-800-wh',
    description:
      'Autonomie record de 800 Wh, cadre confort à enjambement bas et suspension pneumatique pour longues randonnées.',
    price: 2973.89,
    compare_price: 3419.97,
    sku: 'FF-KTM-820',
    stock: 6,
    category_name: 'E-Bikes',
    category_slug: 'ebike',
    badge: 'AUTONOMIE 800 WH',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813578/lenha/woocommerce-import/hnvuqgzva4h8zp6zxqot.jpg',
    is_featured: 1
  },
  {
    id: 'ff-prod-ebike-3',
    title: 'KTM Macina Multi CX - 725 Wh - Longtail',
    slug: 'ktm-macina-multi-cx-725-wh',
    description:
      'E-Bike polyvalent Bosch Cargo Line 85 Nm avec porte-bagages renforcé et batterie longue distance 725 Wh.',
    price: 3173.37,
    compare_price: 3649.38,
    sku: 'FF-KTM-MCX',
    stock: 5,
    category_name: 'E-Bikes',
    category_slug: 'ebike',
    badge: 'BOSCH 85 NM',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794812696/lenha/woocommerce-import/nun4t67bycnxnresetzc.jpg',
    is_featured: 1
  },
  {
    id: 'ff-prod-mtb-1',
    title: 'KTM Macina Scarp SX Master - 400 Wh - Fully',
    slug: 'ktm-macina-scarp-sx-master-fully',
    description:
      'VTT tout-suspendu carbone léger 29 pouces avec motorisation Bosch Performance SX et transmission Shimano XT.',
    price: 4073.79,
    compare_price: 4684.86,
    sku: 'FF-MTB-SCARP',
    stock: 4,
    category_name: 'Mountainbikes',
    category_slug: 'mtb',
    badge: 'MTB DEAL',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813306/lenha/woocommerce-import/mmhesogv7fqx671lsflx.jpg',
    is_featured: 1
  },
  {
    id: 'ff-prod-mtb-2',
    title: 'KTM Macina Chacana 792 - 750 Wh - 29" Fully',
    slug: 'ktm-macina-chacana-792-750-wh',
    description:
      'VTT électrique all-mountain avec débattement 130 mm, batterie 750 Wh et freins hydrauliques 4 pistons.',
    price: 3123.99,
    compare_price: 3592.59,
    sku: 'FF-MTB-792',
    stock: 7,
    category_name: 'Mountainbikes',
    category_slug: 'mtb',
    badge: '-13% PROMO',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813250/lenha/woocommerce-import/ysnkopwymxuw28ivvnq0.jpg',
    is_featured: 1
  },
  {
    id: 'ff-prod-mtb-3',
    title: 'KTM Macina Lycan 771 - 750 Wh - 27,5"',
    slug: 'ktm-macina-lycan-771-750-wh',
    description:
      'Agilité maximale sur singletrails techniques grâce aux roues 27,5" et au couple généreux du Bosch CX.',
    price: 2049.97,
    compare_price: 2357.47,
    sku: 'FF-MTB-771',
    stock: 11,
    category_name: 'Mountainbikes',
    category_slug: 'mtb',
    badge: 'BESTSELLER',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813139/lenha/woocommerce-import/kgpx2dzpnjkmlcfzacxv.jpg',
    is_featured: 1
  },
  {
    id: 'ff-prod-gravel-1',
    title: 'KTM Macina Gravelator SX Elite - 400 Wh',
    slug: 'ktm-macina-gravelator-sx-elite',
    description:
      'Gravel électrique ultraléger pensé pour la vitesse sur asphalte, chemins blancs et aventures bikepacking.',
    price: 3263.32,
    compare_price: 3752.82,
    sku: 'FF-GRV-ELITE',
    stock: 5,
    category_name: 'Gravel & Route',
    category_slug: 'gravel',
    badge: 'GRAVEL PRO',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813468/lenha/woocommerce-import/qd2m0xr2kiont9ynehst.jpg',
    is_featured: 1
  },
  {
    id: 'ff-prod-gravel-2',
    title: 'KTM X-Strada Prime - Gravel Carbone 28"',
    slug: 'ktm-x-strada-prime-carbone',
    description:
      'Vélo gravel musculaire en carbone haute précision avec groupe Shimano GRX et dégagement pneus 45 mm.',
    price: 2282.87,
    compare_price: 2625.3,
    sku: 'FF-GRV-STRADA',
    stock: 8,
    category_name: 'Gravel & Route',
    category_slug: 'gravel',
    badge: 'CARBONE',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813558/lenha/woocommerce-import/pizztlfkikijv9k3sb6d.jpg',
    is_featured: 1
  },
  {
    id: 'ff-prod-trek-1',
    title: 'KTM Macina Tour CX 510 - 500 Wh',
    slug: 'ktm-macina-tour-cx-510-500-wh',
    description:
      'Compagnon idéal des trajets quotidiens : éclairage LED puissant, garde-boue, porte-bagages Racktime et tige suspendue.',
    price: 1649.94,
    compare_price: 1897.43,
    sku: 'FF-TRK-510',
    stock: 14,
    category_name: 'Trekking & City',
    category_slug: 'trekking',
    badge: 'KOMFORT TOUR',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813564/lenha/woocommerce-import/wh264zigeibfiyagsbel.jpg',
    is_featured: 1
  },
  {
    id: 'ff-prod-trek-2',
    title: 'KTM Macina Cross P510 - 500 Wh - Trapèze',
    slug: 'ktm-macina-cross-p510-500-wh',
    description:
      'Hybride VTC sportif avec fourche blocable et géométrie ergonomique pour ville et sentiers forestiers.',
    price: 1368.54,
    compare_price: 1573.82,
    sku: 'FF-TRK-P510',
    stock: 10,
    category_name: 'Trekking & City',
    category_slug: 'trekking',
    badge: 'PRIX DOUX',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813533/lenha/woocommerce-import/usf8pcmofkklyigftxww.jpg',
    is_featured: 0
  },
  {
    id: 'ff-prod-cargo-1',
    title: 'Cube Cargo Sport Hybrid 500 - Long John',
    slug: 'cube-cargo-sport-hybrid-500',
    description:
      'Vélo cargo familial avec caisse EPP sécurisée pour 2 enfants, moteur Bosch Cargo Line et freins Magura.',
    price: 2979.95,
    compare_price: 3426.94,
    sku: 'FF-CRG-CUBE5',
    stock: 6,
    category_name: 'Cargo & Famille',
    category_slug: 'cargo',
    badge: 'CARGO DEAL',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794812720/lenha/woocommerce-import/flpbuaalghmbfshdjkqr.jpg',
    is_featured: 1
  },
  {
    id: 'ff-prod-cargo-2',
    title: 'Carqon Cruise E2 - 500 Wh - Biporteur',
    slug: 'carqon-cruise-e2-500-wh',
    description:
      'Biporteur premium avec portière latérale enfant, transmission courroie Gates sans entretien et double suspension.',
    price: 3399.95,
    compare_price: 3909.94,
    sku: 'FF-CRG-CRUISE',
    stock: 4,
    category_name: 'Cargo & Famille',
    category_slug: 'cargo',
    badge: 'FAMILLE',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794812738/lenha/woocommerce-import/frgcxxvutal9pgfuprfg.jpg',
    is_featured: 0
  }
];

export const FAHRRAD_DEFAULT_CATEGORIES = [
  {
    name: 'E-Bikes & Pedelecs',
    slug: 'E-Bikes',
    desc: 'Moteurs Bosch & Shimano',
    href: '/boutique?category=E-Bikes',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813594/lenha/woocommerce-import/mbdo02qlcq8uc12unml9.jpg'
  },
  {
    name: 'Mountainbikes (MTB)',
    slug: 'Mountainbikes',
    desc: 'Hardtail & Tout-suspendu',
    href: '/boutique?category=Mountainbikes',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813306/lenha/woocommerce-import/mmhesogv7fqx671lsflx.jpg'
  },
  {
    name: 'Gravel & Route',
    slug: 'Gravel & Route',
    desc: 'Vitesse & Tous chemins',
    href: '/boutique?category=Gravel%20%26%20Route',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813533/lenha/woocommerce-import/usf8pcmofkklyigftxww.jpg'
  },
  {
    name: 'Trekking & City',
    slug: 'Trekking & City',
    desc: 'Confort & Quotidien',
    href: '/boutique?category=Trekking%20%26%20City',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813564/lenha/woocommerce-import/wh264zigeibfiyagsbel.jpg'
  },
  {
    name: 'Cargo & Famille',
    slug: 'Cargo & Famille',
    desc: 'Biporteurs & Longtail',
    href: '/boutique?category=Cargo%20%26%20Famille',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794812720/lenha/woocommerce-import/flpbuaalghmbfshdjkqr.jpg'
  },
  {
    name: 'Tous les modèles',
    slug: 'ALL',
    desc: 'Catalogue complet 2026',
    href: '/boutique',
    image:
      'https://res.cloudinary.com/ih3hdf0k/image/upload/v1794813578/lenha/woocommerce-import/hnvuqgzva4h8zp6zxqot.jpg'
  }
];

export const FAHRRAD_DEFAULT_HERO_SLIDES = [
  {
    id: 'slide-1',
    image: '/images/fahrrad/slide-1.png',
    eyebrow: 'FAHRRAD FRANKE · E-BIKES & VÉLOS PREMIUM 2026',
    titleWhite: 'RIDE BEYOND.',
    titleGold: 'LIVE FREEDOM.',
    description:
      'Découvrez notre collection de vélos électriques Bosch Smart System, VTT carbone et Gravel livrés 100 % montés et réglés.',
    ctaPrimaryText: 'Découvrir les vélos',
    ctaPrimaryLink: '/boutique',
    ctaSecondaryText: 'Top E-Bikes',
    ctaSecondaryLink: '/boutique?category=E-Bikes',
    tags: 'BOSCH SMART SYSTEM · SHIMANO XT · GARANTIE 2 ANS'
  },
  {
    id: 'slide-2',
    image: '/images/fahrrad/slide-2.jpg',
    eyebrow: 'BOSCH PERFORMANCE CX · AUTONOMIE MAXIMALE',
    titleWhite: 'PLEINE PUISSANCE.',
    titleGold: 'CHAQUE SENTIER.',
    description:
      'Jusqu’à 85 Nm de couple et 800 Wh de batterie pour gravir chaque col avec aisance et partir loin sans limite.',
    ctaPrimaryText: 'Voir les E-Bikes',
    ctaPrimaryLink: '/boutique?category=E-Bikes',
    ctaSecondaryText: 'Conseil & Devis',
    ctaSecondaryLink: '/contact',
    tags: '85 NM DE COUPLE · BATTERIE 800 WH · LIVRÉ PRÊT À ROULER'
  },
  {
    id: 'slide-3',
    image: '/images/fahrrad/slide-3.jpg',
    eyebrow: 'GRAVEL & VTT · FREINS HYDRAULIQUES SHIMANO',
    titleWhite: 'PURE VITESSE.',
    titleGold: 'CONTRÔLE TOTAL.',
    description:
      'Cadres légers, transmissions haute précision et pneus 29 pouces robustes pour la route, le gravier et l’enduro.',
    ctaPrimaryText: 'Explorer Gravel & VTT',
    ctaPrimaryLink: '/boutique?category=Mountainbikes',
    ctaSecondaryText: 'Livraison & Atelier',
    ctaSecondaryLink: '/livraison',
    tags: 'SHIMANO DEORE · ROUES 29" · MEILLEUR PRIX GARANTI'
  }
];

export function buildFahrradEcommercePages(cfg: any = {}) {
  const brandName = cfg.brandName || 'FAHRRAD FRANKE';
  const subtitle = cfg.subtitle || 'E-BIKES & CYCLES PREMIUM';
  const phone = cfg.phone || '+33 1 84 60 22 90';
  const email = cfg.email || 'contact@fahrrad-franke.fr';
  const address = cfg.address || '48 Avenue de la République, 75011 Paris';

  const navLinks = [
    { label: 'ACCUEIL', url: '/' },
    { label: 'BOUTIQUE', url: '/boutique' },
    { label: 'LIVRAISON', url: '/livraison' },
    { label: 'À PROPOS', url: '/a-propos' },
    { label: 'CONTACT', url: '/contact' }
  ];

  const headerSection = {
    type: 'header',
    name: '01. En-tête Capsule Boutique',
    settings: {
      layoutVariant: 'fahrrad',
      brandName,
      subtitle,
      phone,
      email,
      logoUrl: '/images/fahrrad/franke-logo.png',
      navLinks,
      showSearch: true,
      showWishlist: true,
      showCartButton: true,
      ctaButtonText: 'Boutique',
      ctaButtonLink: '/boutique'
    },
    styles: {
      bgColor: '#0B131E',
      textColor: '#ffffff',
      buttonColor: '#F28611',
      buttonTextColor: '#ffffff'
    }
  };

  const footerSection = {
    type: 'salon_footer',
    name: '09. Pied de Page E-Commerce 5 Colonnes',
    settings: {
      layoutVariant: 'fahrrad',
      brandName,
      subtitle,
      tagline:
        'Spécialiste vélos électriques Bosch, VTT carbone, Gravel et vélos cargo familiaux. Montage atelier certifié & expédition suivie.',
      phone,
      email,
      address,
      showFooterNav: true,
      showContact: true,
      showSocials: true,
      showPaymentBadges: true,
      footerNavTitle: 'Boutique & Liens',
      footerLinks: [
        { label: 'Accueil', url: '/' },
        { label: 'Catalogue Vélos', url: '/boutique' },
        { label: 'Livraison & Montage', url: '/livraison' },
        { label: 'Notre Atelier', url: '/a-propos' },
        { label: 'Contact & SAV', url: '/contact' }
      ],
      copyright: `© 2026 ${brandName}. Tous droits réservés.`,
      legalLabel: 'Mentions légales',
      legalUrl: '/a-propos',
      privacyLabel: 'Confidentialité',
      privacyUrl: '/a-propos',
      sitemapLabel: 'CGV & Retours',
      sitemapUrl: '/livraison'
    },
    styles: {
      bgColor: '#0B131E',
      textColor: '#cbd5e1',
      buttonColor: '#F28611'
    }
  };

  return [
    // PAGE 1: ACCUEIL (Landing Page complète ffahrrad)
    {
      slug: '',
      title: 'Accueil',
      is_home: 1,
      sort_order: 0,
      sections: [
        headerSection,
        {
          type: 'hero',
          name: '02. Hero Slider 3 Slides Cinématique',
          settings: {
            layoutVariant: 'fahrrad',
            enableCarousel: true,
            slides: FAHRRAD_DEFAULT_HERO_SLIDES,
            accentColor: '#F59E0B'
          },
          styles: { bgColor: '#09090b', buttonColor: '#F59E0B', buttonTextColor: '#0c0a09' }
        },
        {
          type: 'features',
          name: '03. Barre de Confiance E-Commerce',
          settings: {
            layoutVariant: 'fahrrad',
            tagline: '',
            heading: '',
            description: '',
            accentColor: '#F28611',
            items: [
              { icon: 'Truck', title: 'Livraison gratuite dès 150 €', description: 'Transporteur sécurisé sur RDV' },
              { icon: 'ShieldCheck', title: 'Montage atelier certifié', description: 'Vérifié & prêt à rouler à réception' },
              { icon: 'CreditCard', title: 'Paiement 100 % sécurisé', description: 'CB, PayPal, Klarna, Apple Pay' },
              { icon: 'RotateCcw', title: '30 jours satisfait ou remboursé', description: 'Garantie constructeur 2 ans incluse' }
            ]
          },
          styles: { bgColor: '#ffffff', paddingTop: '24px', paddingBottom: '24px' }
        },
        {
          type: 'categories_grid',
          name: '04. Explorateur de Catégories',
          settings: {
            layoutVariant: 'fahrrad',
            tagline: 'DÉCOUVRIR LE CATALOGUE',
            heading: 'Parcourir par catégorie',
            ctaButtonText: 'Voir tous les vélos',
            ctaButtonLink: '/boutique',
            items: FAHRRAD_DEFAULT_CATEGORIES
          },
          styles: { bgColor: '#fafaf9', paddingTop: '56px', paddingBottom: '48px' }
        },
        {
          type: 'products_grid',
          name: '05. Catalogue Produits avec Onglets',
          settings: {
            layoutVariant: 'fahrrad',
            tagline: 'SÉLECTION 2026',
            heading: 'Nos modèles phares & meilleures offres',
            description: 'Filtrez par univers et ajoutez directement au panier avec livraison suivie.',
            maxItems: 8,
            showTabs: true,
            showSearch: false,
            showWishlist: true,
            buttonText: 'Voir tout le catalogue',
            buttonLink: '/boutique'
          },
          styles: { bgColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '56px', paddingBottom: '64px' }
        },
        {
          type: 'promo_banners',
          name: '06. Bannières Offres & Atelier',
          settings: {
            layoutVariant: 'fahrrad',
            items: [
              {
                badge: 'BOSCH SMART SYSTEM',
                title: 'Jusqu’à -15 % sur la gamme E-Bikes 2026',
                subtitle: 'Batteries 625 Wh à 800 Wh, couple 85 Nm et garantie constructeur incluse.',
                buttonText: 'Profiter des offres',
                buttonLink: '/boutique?category=E-Bikes',
                imageUrl: '/images/fahrrad/slide-2.jpg',
                bgColor: '#0B131E'
              },
              {
                badge: 'PRÉPARATION ATELIER',
                title: 'Livrés 100 % montés & réglés chez vous',
                subtitle: 'Chaque vélo est inspecté sur 24 points de contrôle avant expédition.',
                buttonText: 'Découvrir la livraison',
                buttonLink: '/livraison',
                imageUrl: '/images/fahrrad/slide-3.jpg',
                bgColor: '#1c1917'
              }
            ]
          },
          styles: { bgColor: '#fafaf9', paddingTop: '48px', paddingBottom: '48px' }
        },
        {
          type: 'testimonials',
          name: '07. Avis Clients Vérifiés',
          settings: {
            layoutVariant: 'fahrrad',
            heading: 'Ils roulent avec nos vélos',
            description: 'Des centaines de cyclistes satisfaits partout en Europe.',
            maxItems: 3,
            showStars: true,
            showAvatars: true,
            accentColor: '#F28611',
            items: [
              {
                author_name: 'Marc-Antoine L.',
                role: 'Achat : KTM Macina Style 820',
                comment: 'Livré parfaitement réglé en 4 jours. Batterie 800 Wh impressionnante sur mes trajets quotidiens.',
                rating: 5,
                avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
              },
              {
                author_name: 'Claire V.',
                role: 'Achat : Cube Cargo Sport Hybrid',
                comment: 'Conseils irréprochables pour choisir notre vélo cargo familial. Les enfants adorent !',
                rating: 5,
                avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
              },
              {
                author_name: 'Julien R.',
                role: 'Achat : KTM Macina Scarp SX',
                comment: 'Superbe VTT carbone ultra réactif en montée. Service client très disponible.',
                rating: 5,
                avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
              }
            ]
          },
          styles: { bgColor: '#ffffff', paddingTop: '56px', paddingBottom: '56px' }
        },
        {
          type: 'newsletter',
          name: '08. Inscription Newsletter & Promos',
          settings: {
            layoutVariant: 'fahrrad',
            title: 'Recevez nos offres exclusives & nouveautés 2026',
            description: 'Ventes privées, arrivages E-Bikes et conseils d’entretien directement par email.',
            placeholder: 'Votre adresse e-mail...',
            buttonText: 'S’inscrire'
          },
          styles: { bgColor: '#fafaf9', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '48px', paddingBottom: '48px' }
        },
        footerSection
      ]
    },

    // PAGE 2: BOUTIQUE COMPLÈTE
    {
      slug: 'boutique',
      title: 'Boutique',
      is_home: 0,
      sort_order: 1,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière Boutique Vélos',
          settings: {
            tagline: 'CATALOGUE COMPLET 2026',
            title: 'Tous nos E-Bikes, VTT, Gravel & Cargo',
            subtitle: 'Stock en temps réel, prix remisés et livraison sur rendez-vous partout en Europe.',
            bgImageUrl: '/images/fahrrad/slide-1.png',
            overlayOpacity: 65
          },
          styles: { bgColor: '#0B131E', textColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff' }
        },
        {
          type: 'products_grid',
          name: 'Catalogue Filtrable & Recherche',
          settings: {
            layoutVariant: 'fahrrad',
            tagline: 'TOUS NOS MODÈLES',
            heading: 'Choisissez votre prochain vélo',
            description: 'Recherchez un modèle, filtrez par catégorie ou ajoutez directement au panier.',
            maxItems: 0,
            showTabs: true,
            showSearch: true,
            showWishlist: true
          },
          styles: { bgColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '48px', paddingBottom: '72px' }
        },
        footerSection
      ]
    },

    // PAGE 3: LIVRAISON & ATELIER
    {
      slug: 'livraison',
      title: 'Livraison & Atelier',
      is_home: 0,
      sort_order: 2,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière Livraison & Montage',
          settings: {
            tagline: 'LOGISTIQUE & PRÉPARATION',
            title: 'Livré chez vous, réglé et prêt à rouler',
            subtitle: 'Chaque cycle est préparé par nos mécaniciens diplômés et acheminé par transporteur spécialisé.',
            bgImageUrl: '/images/fahrrad/slide-3.jpg',
            overlayOpacity: 65,
            ctaPrimaryText: 'Explorer la boutique',
            ctaPrimaryLink: '/boutique'
          },
          styles: { bgColor: '#0B131E', textColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff' }
        },
        {
          type: 'features',
          name: 'Engagements Livraison',
          settings: {
            layoutVariant: 'fahrrad',
            tagline: 'EXPÉDITION SÉCURISÉE',
            heading: 'Comment arrive votre vélo ?',
            description: 'Un processus transparent de notre atelier jusqu’à votre porte.',
            accentColor: '#F28611',
            items: [
              { icon: 'Wrench', title: '1. Réglage en atelier', description: 'Freins, dérailleur et couple serrés au dynamomètre.' },
              { icon: 'ShieldCheck', title: '2. Emballage renforcé', description: 'Protection sur mesure grand format sans démontage complexe.' },
              { icon: 'Truck', title: '3. Livraison sur RDV', description: 'Créneau convenu par SMS sous 3 à 5 jours ouvrés.' },
              { icon: 'RotateCcw', title: '4. 30 jours d’essai', description: 'Retour simplifié et garantie constructeur 2 ans.' }
            ]
          },
          styles: { bgColor: '#fafaf9', paddingTop: '56px', paddingBottom: '56px' }
        },
        footerSection
      ]
    },

    // PAGE 4: À PROPOS
    {
      slug: 'a-propos',
      title: 'À propos',
      is_home: 0,
      sort_order: 3,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière À Propos',
          settings: {
            tagline: 'PASSION & SAVOIR-FAIRE',
            title: `L’univers ${brandName}`,
            subtitle: 'Des techniciens passionnés dédiés à la mobilité électrique et sportive depuis plus de 15 ans.',
            bgImageUrl: '/images/fahrrad/slide-2.jpg',
            overlayOpacity: 60
          },
          styles: { bgColor: '#0B131E', textColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff' }
        },
        {
          type: 'presentation',
          name: 'Notre Histoire Cycle',
          settings: {
            tagline: 'NOTRE ATELIER',
            heading: 'Conseil d’experts & grandes marques certifiées',
            description: `Chez ${brandName}, nous sélectionnons exclusivement les meilleurs cadres KTM, Cube, Carqon et systèmes Bosch pour vous offrir fiabilité, autonomie et plaisir durable.`,
            imageUrl: '/images/fahrrad/slide-2.jpg',
            buttonText: 'Voir les vélos',
            buttonLink: '/boutique',
            highlights: [
              { icon: 'ShieldCheck', title: 'Partenaire officiel Bosch eBike', desc: 'Diagnostics et mises à jour certifiées.' },
              { icon: 'Award', title: 'Plus de 4 000 vélos livrés', desc: 'Note client moyenne de 4,9 / 5.' },
              { icon: 'Heart', title: 'SAV réactif en France & Europe', desc: 'Pièces détachées en stock permanent.' }
            ]
          },
          styles: { bgColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '60px', paddingBottom: '60px' }
        },
        footerSection
      ]
    },

    // PAGE 5: CONTACT
    {
      slug: 'contact',
      title: 'Contact',
      is_home: 0,
      sort_order: 4,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière Contact Boutique',
          settings: {
            tagline: 'CONSEIL & DEVIS PERSONNALISÉ',
            title: 'Contactez nos experts cycle',
            subtitle: 'Une question sur une taille de cadre, une batterie Bosch ou un suivi de commande ?',
            bgImageUrl: '/images/fahrrad/slide-1.png',
            overlayOpacity: 65
          },
          styles: { bgColor: '#0B131E', textColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff' }
        },
        {
          type: 'contact_form',
          name: 'Formulaire de Contact Boutique',
          settings: {
            tagline: 'SERVICE CLIENT',
            heading: 'Écrivez-nous directement',
            description: 'Notre équipe atelier vous répond sous 24 heures ouvrées.',
            buttonText: 'Envoyer mon message',
            showContactInfo: true
          },
          styles: { bgColor: '#fafaf9', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '56px', paddingBottom: '64px' }
        },
        footerSection
      ]
    }
  ];
}
