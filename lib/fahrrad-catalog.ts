// Generic E-Commerce Bike Catalog & Page Blueprint for CYCLE STORE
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
  gallery?: string[];
  specs?: Array<{ label: string; value: string }>;
  is_featured: number;
}

export const CYCLE_STORE_HERO_SLIDE_2 =
  'https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?auto=format&fit=crop&w=1800&q=85';

export const FAHRRAD_CURATED_PRODUCTS: FahrradProductSeed[] = [
  {
    id: 'ff-prod-ebike-1',
    title: 'VeloNova City Pulse 625',
    slug: 'velonova-city-pulse-625',
    description:
      'Vélo électrique urbain à courroie silencieuse, moteur central 75 Nm et batterie 625 Wh intégrée au cadre aluminium.',
    price: 2190.0,
    compare_price: 2490.0,
    sku: 'CS-EBIKE-625',
    stock: 9,
    category_name: 'E-Bikes',
    category_slug: 'ebike',
    badge: 'TOP E-BIKE',
    image:
      'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1200&q=80',
      '/images/fahrrad/slide-1.png'
    ],
    specs: [
      { label: 'Motorisation', value: 'Moteur central 75 Nm haute efficience' },
      { label: 'Batterie', value: 'Lithium-Ion 625 Wh amovible' },
      { label: 'Autonomie estimée', value: 'Jusqu’à 125 km en mode Eco' },
      { label: 'Transmission', value: 'Courroie carbone & moyeu 8 vitesses' },
      { label: 'Freinage', value: 'Disques hydrauliques 180 mm' },
      { label: 'Poids total', value: '22,4 kg' }
    ],
    is_featured: 1
  },
  {
    id: 'ff-prod-ebike-2',
    title: 'AeroGlide Touring 800',
    slug: 'aeroglide-touring-800',
    description:
      'Autonomie record de 800 Wh, cadre confort à enjambement facile et fourche pneumatique verrouillable pour longues distances.',
    price: 2890.0,
    compare_price: 3350.0,
    sku: 'CS-EBIKE-800',
    stock: 6,
    category_name: 'E-Bikes',
    category_slug: 'ebike',
    badge: 'AUTONOMIE 800 WH',
    image: '/images/fahrrad/slide-1.png',
    gallery: [
      '/images/fahrrad/slide-1.png',
      'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1200&q=80'
    ],
    specs: [
      { label: 'Motorisation', value: 'Assistance centrale 85 Nm Smart' },
      { label: 'Batterie', value: 'Longue autonomie 800 Wh intégrée' },
      { label: 'Autonomie estimée', value: 'Jusqu’à 160 km' },
      { label: 'Suspension', value: 'Fourche air 80 mm verrouillable' },
      { label: 'Éclairage', value: 'LED haute intensité 100 Lux' },
      { label: 'Poids total', value: '24,1 kg' }
    ],
    is_featured: 1
  },
  {
    id: 'ff-prod-ebike-3',
    title: 'UrbanVolt Compact Fold',
    slug: 'urbanvolt-compact-fold',
    description:
      'E-Bike compact urbain pliable en 10 secondes, idéal pour trajets multimodaux train + bureau avec porte-bagages MIK.',
    price: 1790.0,
    compare_price: 2050.0,
    sku: 'CS-FOLD-500',
    stock: 8,
    category_name: 'E-Bikes',
    category_slug: 'ebike',
    badge: 'COMPACT URBAIN',
    image:
      'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=1200&q=80',
    specs: [
      { label: 'Motorisation', value: 'Moteur moyeu silencieux 55 Nm' },
      { label: 'Batterie', value: '500 Wh intégrée dans la tige' },
      { label: 'Roues', value: '20 pouces renforcées anti-crevaison' },
      { label: 'Pliage', value: 'Système sécurisé 2 leviers' },
      { label: 'Poids total', value: '17,9 kg' }
    ],
    is_featured: 1
  },
  {
    id: 'ff-prod-mtb-1',
    title: 'TrailPeak Summit Carbon 29"',
    slug: 'trailpeak-summit-carbon-29',
    description:
      'VTT tout-suspendu carbone 29 pouces avec cinématique progressive 150 mm, tige de selle télescopique et transmission 12 vitesses.',
    price: 3990.0,
    compare_price: 4590.0,
    sku: 'CS-MTB-SUMMIT',
    stock: 4,
    category_name: 'Mountainbikes',
    category_slug: 'mtb',
    badge: 'MTB PRO',
    image:
      'https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?auto=format&fit=crop&w=1200&q=80',
    specs: [
      { label: 'Cadre', value: 'Carbone monocoque Full Suspension 150 mm' },
      { label: 'Motorisation', value: 'Couple 85 Nm mode Trail adaptatif' },
      { label: 'Transmission', value: '12 vitesses précision montagne' },
      { label: 'Freinage', value: '4 pistons hydrauliques 203/203 mm' },
      { label: 'Roues', value: '29" Tubeless Ready' }
    ],
    is_featured: 1
  },
  {
    id: 'ff-prod-mtb-2',
    title: 'RidgeLine Enduro Pro 750',
    slug: 'ridgeline-enduro-pro-750',
    description:
      'VTT électrique all-mountain taillé pour les sentiers techniques avec batterie 750 Wh et freins 4 pistons haute endurance.',
    price: 3250.0,
    compare_price: 3750.0,
    sku: 'CS-MTB-750',
    stock: 7,
    category_name: 'Mountainbikes',
    category_slug: 'mtb',
    badge: '-13% PROMO',
    image:
      'https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?auto=format&fit=crop&w=1200&q=80',
    specs: [
      { label: 'Débattement', value: '140 mm avant / 130 mm arrière' },
      { label: 'Batterie', value: '750 Wh longue autonomie' },
      { label: 'Pneumatiques', value: '29 x 2.40 grip all-terrain' },
      { label: 'Poids total', value: '23,6 kg' }
    ],
    is_featured: 1
  },
  {
    id: 'ff-prod-mtb-3',
    title: 'TerraForce Hardtail 27.5"',
    slug: 'terraforce-hardtail-27-5',
    description:
      'VTT semi-rigide agile et joueur sur singletrails forestiers, cadre hydroformé léger et composants fiables tout temps.',
    price: 1890.0,
    compare_price: 2190.0,
    sku: 'CS-MTB-275',
    stock: 11,
    category_name: 'Mountainbikes',
    category_slug: 'mtb',
    badge: 'BESTSELLER',
    image:
      'https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&w=1200&q=80',
    specs: [
      { label: 'Cadre', value: 'Aluminium 6061 géométrie Trail' },
      { label: 'Fourche', value: '120 mm débattement hydraulique' },
      { label: 'Transmission', value: '1x11 vitesses Shadow Plus' },
      { label: 'Roues', value: '27.5" double paroi renforcées' }
    ],
    is_featured: 1
  },
  {
    id: 'ff-prod-gravel-1',
    title: 'StradaX Carbon Gravel',
    slug: 'stradax-carbon-gravel',
    description:
      'Gravel bike carbone polyvalent pour route rapide, pistes blanches et bikepacking grâce aux multiples points de fixation.',
    price: 2490.0,
    compare_price: 2850.0,
    sku: 'CS-GRV-CRB',
    stock: 5,
    category_name: 'Gravel & Route',
    category_slug: 'gravel',
    badge: 'GRAVEL PRO',
    image: '/images/fahrrad/slide-3.jpg',
    specs: [
      { label: 'Cadre', value: 'Carbone haute modulation passage pneus 45 mm' },
      { label: 'Transmission', value: '2x11 vitesses spécial Gravel' },
      { label: 'Freinage', value: 'Disques hydrauliques Flat-Mount' },
      { label: 'Poids total', value: '9,1 kg' }
    ],
    is_featured: 1
  },
  {
    id: 'ff-prod-road-1',
    title: 'Veloce Aero SL',
    slug: 'veloce-aero-sl',
    description:
      'Vélo de route aérodynamique à câblerie intégrée, rigidité optimale au pédalage et freinage à disques haute précision.',
    price: 2790.0,
    compare_price: 3190.0,
    sku: 'CS-ROAD-AERO',
    stock: 6,
    category_name: 'Gravel & Route',
    category_slug: 'gravel',
    badge: 'EDITION LIMITÉE',
    image:
      'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1200&q=80',
    specs: [
      { label: 'Cadre', value: 'Carbone profilé aéro câblerie interne' },
      { label: 'Roues', value: 'Jantes profil 40 mm tubeless' },
      { label: 'Transmission', value: '2x12 vitesses semi-compacte' },
      { label: 'Poids total', value: '7,9 kg' }
    ],
    is_featured: 0
  },
  {
    id: 'ff-prod-city-1',
    title: 'NordicPath Comfort 28"',
    slug: 'nordicpath-comfort-28',
    description:
      'Vélo de trekking tout équipé pour la ville et les sorties dominicales : garde-boue, éclairage dynamo et position dorsale reposante.',
    price: 1190.0,
    compare_price: 1390.0,
    sku: 'CS-TRK-28',
    stock: 14,
    category_name: 'Trekking & City',
    category_slug: 'trekking',
    badge: 'PRIX DOUX',
    image:
      'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=1200&q=80',
    specs: [
      { label: 'Cadre', value: 'Aluminium confort enjambement bas' },
      { label: 'Équipement', value: 'Porte-bagages 25 kg + antivol cadre' },
      { label: 'Transmission', value: '24 vitesses polyvalentes' },
      { label: 'Roues', value: '28" bandes réfléchissantes' }
    ],
    is_featured: 1
  },
  {
    id: 'ff-prod-city-2',
    title: 'MetroLine Classic Belt',
    slug: 'metroline-classic-belt',
    description:
      'Vélotaf élégant zéro entretien avec courroie propre, moyeu intégré 8 vitesses et selle ergonomique haute résilience.',
    price: 1450.0,
    compare_price: 1650.0,
    sku: 'CS-CTY-BELT',
    stock: 10,
    category_name: 'Trekking & City',
    category_slug: 'trekking',
    badge: 'ZÉRO ENTRETIEN',
    image:
      'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=1200&q=80',
    specs: [
      { label: 'Transmission', value: 'Courroie sans graisse ni rouille' },
      { label: 'Moyeu', value: '8 vitesses intégrées étanches' },
      { label: 'Éclairage', value: 'Moyeu dynamo toujours actif' },
      { label: 'Poids total', value: '14,8 kg' }
    ],
    is_featured: 0
  },
  {
    id: 'ff-prod-cargo-1',
    title: 'CargoFlow Family Box',
    slug: 'cargoflow-family-box',
    description:
      'Vélo cargo biporteur électrique sécurisé pour transporter jusqu’à 2 enfants et vos courses sans effort en côte.',
    price: 3490.0,
    compare_price: 3990.0,
    sku: 'CS-CRG-BOX',
    stock: 3,
    category_name: 'Cargo & Famille',
    category_slug: 'cargo',
    badge: 'CARGO PRO',
    image:
      'https://images.unsplash.com/photo-1559348349-86f1f65817fe?auto=format&fit=crop&w=1200&q=80',
    specs: [
      { label: 'Charge utile', value: '180 kg dont 2 places ceinturées' },
      { label: 'Motorisation', value: 'Cargo 85 Nm couple immédiat' },
      { label: 'Batterie', value: '625 Wh amovible verrouillable' },
      { label: 'Freinage', value: '4 pistons hydrauliques lourde charge' }
    ],
    is_featured: 0
  },
  {
    id: 'ff-prod-cargo-2',
    title: 'CarryMax Longtail Duo',
    slug: 'carrymax-longtail-duo',
    description:
      'Longtail compact agile en ville comme un vélo classique, avec banc arrière coussiné, repose-pieds et double batterie prête.',
    price: 2990.0,
    compare_price: 3490.0,
    sku: 'CS-CRG-DUO',
    stock: 4,
    category_name: 'Cargo & Famille',
    category_slug: 'cargo',
    badge: 'FAMILLE',
    image:
      'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1200&q=80',
    specs: [
      { label: 'Capacité arrière', value: '2 enfants ou 80 kg de charge' },
      { label: 'Motorisation', value: 'Assistance centrale 85 Nm' },
      { label: 'Béquille', value: 'Double centrale ultra stable' },
      { label: 'Batterie', value: 'Dual-battery compatible jusqu’à 1000 Wh' }
    ],
    is_featured: 0
  }
];

export const FAHRRAD_DEFAULT_CATEGORIES = [
  {
    name: 'E-Bikes & Pedelecs',
    slug: 'E-Bikes',
    desc: 'Assistance intelligente',
    href: '/boutique?category=E-Bikes',
    image:
      'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Mountainbikes (MTB)',
    slug: 'Mountainbikes',
    desc: 'Hardtail & Tout-suspendu',
    href: '/boutique?category=Mountainbikes',
    image:
      'https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Gravel & Route',
    slug: 'Gravel & Route',
    desc: 'Vitesse & Tous chemins',
    href: '/boutique?category=Gravel%20%26%20Route',
    image: '/images/fahrrad/slide-3.jpg'
  },
  {
    name: 'Trekking & City',
    slug: 'Trekking & City',
    desc: 'Confort & Quotidien',
    href: '/boutique?category=Trekking%20%26%20City',
    image:
      'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Cargo & Famille',
    slug: 'Cargo & Famille',
    desc: 'Biporteurs & Longtail',
    href: '/boutique?category=Cargo%20%26%20Famille',
    image:
      'https://images.unsplash.com/photo-1559348349-86f1f65817fe?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Tous les modèles',
    slug: 'ALL',
    desc: 'Catalogue complet 2026',
    href: '/boutique',
    image: '/images/fahrrad/slide-1.png'
  }
];

export const FAHRRAD_DEFAULT_HERO_SLIDES = [
  {
    id: 'slide-1',
    image: '/images/fahrrad/slide-1.png',
    eyebrow: 'CYCLE STORE · E-BIKES & VÉLOS PREMIUM 2026',
    titleWhite: 'RIDE BEYOND.',
    titleGold: 'LIVE FREEDOM.',
    description:
      'Découvrez notre collection de vélos électriques intelligents, VTT carbone et Gravel livrés 100 % montés et réglés.',
    ctaPrimaryText: 'Découvrir les vélos',
    ctaPrimaryLink: '/boutique',
    ctaSecondaryText: 'Top E-Bikes',
    ctaSecondaryLink: '/boutique?category=E-Bikes',
    tags: 'ASSISTANCE 85 NM · CADRE GARANTI 2 ANS · PRÊT À ROULER'
  },
  {
    id: 'slide-2',
    image: CYCLE_STORE_HERO_SLIDE_2,
    eyebrow: 'NOUVELLE GAMME E-MTB · AUTONOMIE MAXIMALE',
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
    eyebrow: 'GRAVEL & ROUTE · PRÉCISION CARBONE',
    titleWhite: 'PURE VITESSE.',
    titleGold: 'CONTRÔLE TOTAL.',
    description:
      'Cadres légers, transmissions haute précision et freinage hydraulique pour la route, le gravier et les longues sorties.',
    ctaPrimaryText: 'Explorer Gravel & VTT',
    ctaPrimaryLink: '/boutique?category=Gravel%20%26%20Route',
    ctaSecondaryText: 'Livraison & Atelier',
    ctaSecondaryLink: '/livraison',
    tags: 'CARBONE HAUTE LÉGÈRETÉ · FREINS HYDRAULIQUES · SAV ATELIER'
  }
];

export function buildFahrradEcommercePages(cfg: any = {}) {
  const brandName = cfg.brandName || 'CYCLE STORE';
  const subtitle = cfg.subtitle || 'E-BIKES & CYCLES PREMIUM';
  const phone = cfg.phone || '+33 1 84 60 22 90';
  const email = cfg.email || 'contact@cyclestore.fr';
  const address = cfg.address || '48 Avenue de la République, 75011 Paris';
  const logoUrl = cfg.logoUrl || '/images/fahrrad/cycle-store-logo.svg';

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
      logoUrl,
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
      logoUrl,
      tagline:
        'Boutique en ligne spécialisée en vélos électriques, VTT carbone, Gravel et vélos cargo familiaux. Montage atelier certifié & livraison suivie.',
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
        { label: 'Exemple Fiche Produit', url: '/produit' },
        { label: 'Blog & Guides', url: '/blog' },
        { label: 'Livraison & Montage', url: '/livraison' },
        { label: 'Notre Atelier', url: '/a-propos' },
        { label: 'Contact & SAV', url: '/contact' }
      ],
      copyright: `© 2026 ${brandName}. Tous droits réservés.`,
      legalLabel: 'Mentions légales',
      legalUrl: '/mentions-legales',
      privacyLabel: 'Confidentialité',
      privacyUrl: '/confidentialite',
      sitemapLabel: 'CGV & Retours',
      sitemapUrl: '/cgv'
    },
    styles: {
      bgColor: '#0B131E',
      textColor: '#cbd5e1',
      buttonColor: '#F28611'
    }
  };

  return [
    // PAGE 1: ACCUEIL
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
            tagline: 'SÉLECTION DÉMO 2026',
            heading: 'Nos modèles phares & meilleures offres',
            description: 'Cliquez sur un vélo pour ouvrir sa fiche détaillée ou ajoutez-le directement au panier.',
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
                badge: 'COLLECTION E-BIKE 2026',
                title: 'Jusqu’à -15 % sur nos modèles électriques',
                subtitle: 'Batteries haute capacité jusqu’à 800 Wh, couple 85 Nm et garantie constructeur 2 ans.',
                buttonText: 'Profiter des offres',
                buttonLink: '/boutique?category=E-Bikes',
                imageUrl: CYCLE_STORE_HERO_SLIDE_2,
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
            description: 'Des centaines de cyclistes satisfaits partout en France & Europe.',
            maxItems: 3,
            showStars: true,
            showAvatars: true,
            accentColor: '#F28611',
            items: [
              {
                author_name: 'Marc-Antoine L.',
                role: 'Achat : AeroGlide Touring 800',
                comment: 'Livré parfaitement réglé en 4 jours. Batterie 800 Wh impressionnante sur mes trajets quotidiens.',
                rating: 5,
                avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
              },
              {
                author_name: 'Claire V.',
                role: 'Achat : CargoFlow Family Box',
                comment: 'Conseils irréprochables pour choisir notre vélo cargo familial. Les enfants adorent !',
                rating: 5,
                avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
              },
              {
                author_name: 'Julien R.',
                role: 'Achat : TrailPeak Summit Carbon',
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
            description: 'Recherchez un modèle, filtrez par catégorie, consultez la fiche produit ou ajoutez au panier.',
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

    // PAGE 3: FICHE PRODUIT (SINGLE PRODUCT PAGE)
    {
      slug: 'produit',
      title: 'Fiche Produit',
      is_home: 0,
      sort_order: 2,
      sections: [
        headerSection,
        {
          type: 'product_detail',
          name: 'Fiche Produit Complète',
          settings: {
            layoutVariant: 'fahrrad',
            demoProductSlug: '',
            showFrameSizes: true,
            frameSizes: ['S (155–168 cm)', 'M (168–178 cm)', 'L (178–188 cm)', 'XL (188–200 cm)'],
            showColors: true,
            colors: [
              { name: 'Noir Mat', hex: '#18181b' },
              { name: 'Bleu Glacier', hex: '#1d4ed8' },
              { name: 'Sable Désert', hex: '#d97706' }
            ],
            showSpecs: true,
            showShippingGuarantee: true,
            shippingNote: 'Livraison offerte dès 150 € · Monté et réglé sur 24 points en atelier',
            warrantyNote: 'Garantie cadre & motorisation 2 ans · Retour sous 30 jours',
            addToCartText: 'Ajouter au panier',
            showRelatedProducts: true,
            relatedHeading: 'Modèles similaires'
          },
          styles: {
            bgColor: '#ffffff',
            buttonColor: '#F28611',
            buttonTextColor: '#ffffff',
            paddingTop: '36px',
            paddingBottom: '64px'
          }
        },
        footerSection
      ]
    },

    // PAGE 4: LIVRAISON & ATELIER
    {
      slug: 'livraison',
      title: 'Livraison & Atelier',
      is_home: 0,
      sort_order: 3,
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

    // PAGE 5: À PROPOS
    {
      slug: 'a-propos',
      title: 'À propos',
      is_home: 0,
      sort_order: 4,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière À Propos',
          settings: {
            tagline: 'PASSION & SAVOIR-FAIRE',
            title: `L’univers ${brandName}`,
            subtitle: 'Des techniciens passionnés dédiés à la mobilité électrique et sportive depuis plus de 15 ans.',
            bgImageUrl: CYCLE_STORE_HERO_SLIDE_2,
            overlayOpacity: 60
          },
          styles: { bgColor: '#0B131E', textColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff' }
        },
        {
          type: 'presentation',
          name: 'Notre Histoire Cycle',
          settings: {
            tagline: 'NOTRE ATELIER',
            heading: 'Conseil d’experts & préparation atelier certifiée',
            description: `Chez ${brandName}, chaque modèle est sélectionné, testé et préparé dans nos ateliers pour offrir fiabilité, autonomie et plaisir durable sur chaque kilomètre.`,
            imageUrl: CYCLE_STORE_HERO_SLIDE_2,
            buttonText: 'Voir les vélos',
            buttonLink: '/boutique',
            highlights: [
              { icon: 'ShieldCheck', title: 'Atelier certifié E-Bikes', desc: 'Diagnostics moteur et mises à jour logicielles.' },
              { icon: 'Award', title: 'Plus de 4 000 vélos livrés', desc: 'Note client moyenne de 4,9 / 5.' },
              { icon: 'Heart', title: 'SAV réactif en France & Europe', desc: 'Pièces détachées en stock permanent.' }
            ]
          },
          styles: { bgColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '60px', paddingBottom: '60px' }
        },
        footerSection
      ]
    },

    // PAGE 6: CONTACT
    {
      slug: 'contact',
      title: 'Contact',
      is_home: 0,
      sort_order: 5,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière Contact Boutique',
          settings: {
            tagline: 'CONSEIL & DEVIS PERSONNALISÉ',
            title: 'Contactez nos experts cycle',
            subtitle: 'Une question sur une taille de cadre, une batterie ou un suivi de commande ?',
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
    },

    // PAGE 7: BLOG & GUIDES CYCLE
    {
      slug: 'blog',
      title: 'Blog',
      is_home: 0,
      sort_order: 6,
      sections: [
        headerSection,
        {
          type: 'hero_simple',
          name: 'Bannière Blog Cycle',
          settings: {
            tagline: 'MAGAZINE & GUIDES 2026',
            title: `Le Blog ${brandName}`,
            subtitle: 'Conseils d’atelier, comparatifs d’autonomie E-Bike et actualités cyclisme.',
            bgImageUrl: '/images/fahrrad/slide-3.jpg',
            overlayOpacity: 65
          },
          styles: { bgColor: '#0B131E', textColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff' }
        },
        {
          type: 'blog_list',
          name: 'Blog & Conseils Cycle',
          settings: {
            layoutVariant: 'fahrrad',
            tagline: 'ARTICLES & COMPARATIFS',
            heading: 'Actualités, essais & guides vélo',
            description: 'Retrouvez nos derniers articles rédigés par les mécaniciens de l’atelier.'
          },
          styles: { bgColor: '#fafaf9', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '48px', paddingBottom: '72px' }
        },
        footerSection
      ]
    }
  ];
}
