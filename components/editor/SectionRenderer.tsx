'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ArrowRight,
  Star,
  Phone,
  Mail,
  MapPin,
  Scissors,
  Calendar,
  Clock,
  User,
  Check,
  ChevronRight,
  ChevronLeft,
  Instagram,
  Facebook,
  Youtube,
  AlertCircle,
  Gem,
  Heart,
  Smile,
  X,
  Menu,
  Award,
  ShieldCheck,
  Compass,
  Send,
  CheckCircle2,
  ShoppingBag,
  Layers,
  Wrench,
  Droplets,
  Flame,
  Thermometer,
  Euro,
  Handshake,
  FileText,
  Home,
  ChevronDown
} from 'lucide-react';
import FahrradSectionRenderer from '@/components/ecommerce/FahrradSectionRenderer';

interface SectionRendererProps {
  section: {
    id: string;
    type: string;
    name: string;
    is_hidden?: boolean;
    settings: any;
    styles?: any;
  };
  isSelected?: boolean;
  onSelect?: () => void;
  onNavigatePage?: (slug: string) => void;
  siteTheme?: any;
  siteData?: {
    siteId?: string;
    templateId?: string;
    subdomain?: string;
    companyInfo?: any;
    pages?: Array<{ id: string; slug: string; title: string; is_home?: number }>;
    products?: any[];
    services?: any[];
    teamMembers?: any[];
    openingHours?: any[];
    galleryItems?: any[];
    reviews?: any[];
    bookings?: any[];
    activeProductSlug?: string;
    blogPosts?: any[];
    brands?: any[];
    tags?: any[];
  };
  isEditor?: boolean;
  previewViewport?: 'desktop' | 'tablet' | 'mobile';
}

// Inline luxury golden silhouette logo from mockup
const HairStudioLogo = ({ className = "w-9 h-9", color = "#c5a880" }: { className?: string; color?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="46" stroke={color} strokeWidth="1.5" strokeOpacity="0.4" fill="transparent" />
    <path d="M42 22C46 19 54 19 59 23C64 27 63 35 60 40C57 45 54 48 55 54C56 60 61 64 64 68C67 72 65 77 60 79C55 81 48 78 45 73C42 68 43 62 45 57C47 52 49 48 47 43C45 38 38 37 36 32C34 27 38 24 42 22Z" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M48 28C52 25 57 26 60 30C63 34 62 41 58 45C55 49 53 53 54 57C55 61 58 64 61 67" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
    <path d="M40 38C38 43 39 49 42 54C44 57 45 61 44 65" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6" />
    <circle cx="58" cy="38" r="1.5" fill={color} />
  </svg>
);

// TikTok vector icon for topbar & footer
const TikTokIcon = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743 2.895 2.895 0 0 1 2.31-4.64c.298 0 .586.046.857.132V9.387a6.368 6.368 0 0 0-.857-.058 6.34 6.34 0 0 0-6.335 6.336 6.34 6.34 0 0 0 6.335 6.335 6.339 6.339 0 0 0 6.336-6.335V8.197a8.212 8.212 0 0 0 4.77 1.517v-3.028h-.005Z" />
  </svg>
);

// AQUA PRO Plumber Emblem SVG (water drop enclosing a house silhouette)
const AquaProLogo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg viewBox="0 0 100 112" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M50 4C50 4 14 44 14 70C14 91.5 30.1 108 50 108C69.9 108 86 91.5 86 70C86 44 50 4 50 4Z"
      fill="#052c52"
    />
    <path
      d="M50 4C50 4 36 28 36 52C36 74 52 92 78 96C83.2 88.5 86 79.6 86 70C86 44 50 4 50 4Z"
      fill="#008bd2"
    />
    <path
      d="M50 18C50 18 22 49 22 70C22 86.2 34.5 99 50 99C65.5 99 78 86.2 78 70C78 49 50 18 50 18Z"
      fill="#ffffff"
    />
    <path d="M29 66L50 48L71 66H64V85H54V72H46V85H36V66H29Z" fill="#052c52" />
    <path d="M56 50L72 64V67H65L53 56V50H56Z" fill="#f29100" />
    <rect x="46" y="72" width="8" height="13" rx="1" fill="#ffffff" />
  </svg>
);

// Helper to resolve the matching service photo (respects custom uploaded/configured image_url first)
const getServiceImage = (title: string, customUrl?: string) => {
  if (customUrl && customUrl.trim() !== '') return customUrl;
  const t = (title || '').toLowerCase();
  if (t.includes('dépannage') || t.includes('depannage') || t.includes('fuite') || t.includes('canalisation')) return '/images/plombier/service-depannage.png';
  if (t.includes('sanitaire') || t.includes('lavabo') || t.includes('douche') || t.includes('robinet')) return '/images/plombier/service-sanitaire.png';
  if (t.includes('chauffe-eau') || t.includes('chauffe eau') || t.includes('ballon') || t.includes('chaudi')) return '/images/plombier/service-chauffe-eau.png';
  if (t.includes('chauffage') || t.includes('radiateur')) return '/images/plombier/service-chauffage.png';
  if (t.includes('femme')) return '/images/services/coupe-femme.png';
  if (t.includes('homme')) return '/images/services/coupe-homme.png';
  if (t.includes('enfant')) return '/images/services/coupe-enfant.png';
  if (t.includes('mari')) return '/images/services/coiffure-de-mariee.png';
  if (t.includes('coloration') || t.includes('couleur')) return '/images/services/coloration.png';
  if (t.includes('balayage')) return '/images/services/balayage.png';
  return '/images/services/coupe-femme.png';
};

export default function SectionRenderer({
  section,
  isSelected,
  onSelect,
  onNavigatePage,
  siteTheme,
  siteData,
  isEditor = false,
  previewViewport = 'desktop',
}: SectionRendererProps) {
  const settings = section?.settings || {};
  const styles = section?.styles || {};
  const isPlumberVariant =
    settings.layoutVariant === 'plumber' &&
    (!siteData?.templateId || siteData.templateId === 'tpl-aqua-pro-plombier');
  const isFahrradVariant =
    settings.layoutVariant === 'fahrrad' &&
    (!siteData?.templateId || siteData.templateId === 'tpl-fahrrad-franke');
  const fahrradSectionTypes = [
    'header',
    'hero',
    'features',
    'categories_grid',
    'products_grid',
    'product_detail',
    'promo_banners',
    'testimonials',
    'newsletter',
    'blog_list',
    'legal_content',
    'salon_footer'
  ];
  const primaryColor = siteTheme?.primaryColor || '#c5a880';
  const secondaryColor = siteTheme?.secondaryColor || '#121214';
  const globalBtnBg = siteTheme?.buttonColor || siteTheme?.primaryColor || '#c5a880';
  const globalBtnText = siteTheme?.buttonTextColor || (siteTheme?.darkTheme ? '#ffffff' : '#1c1917');
  const currencySymbol = siteTheme?.currency === 'USD' ? '$' : siteTheme?.currency === 'GBP' ? '£' : siteTheme?.currency === 'XOF' ? 'CFA' : '€';

  // Effective Theme & Block Design variables (Audit §3.2)
  const resolveFontStack = (fontName?: string, fallbackKind: 'serif' | 'sans' = 'serif') => {
    if (!fontName || fontName === 'Inherit') {
      return fallbackKind === 'serif'
        ? '"Playfair Display", Georgia, serif'
        : '"Inter", system-ui, sans-serif';
    }
    const serifFonts = ['Playfair Display', 'Cormorant Garamond', 'Lora'];
    const isSerif = serifFonts.some((f) => f.toLowerCase() === fontName.toLowerCase());
    return isSerif
      ? `"${fontName}", Georgia, serif`
      : `"${fontName}", system-ui, sans-serif`;
  };
  const themeFont = siteTheme?.fontFamily || 'Playfair Display';
  const blockFont = styles?.fontFamily && styles.fontFamily !== 'Inherit' ? styles.fontFamily : themeFont;
  const headingFontStyle: React.CSSProperties = {
    fontFamily: resolveFontStack(blockFont, 'serif')
  };
  const bodyFontStyle: React.CSSProperties = styles?.fontFamily && styles.fontFamily !== 'Inherit'
    ? { fontFamily: resolveFontStack(styles.fontFamily, 'sans') }
    : (siteTheme?.bodyFont ? { fontFamily: resolveFontStack(siteTheme.bodyFont, 'sans') } : {});
  const themeRadius = siteTheme?.borderRadius || '12px';
  const btnRadius = themeRadius === '9999px' ? '9999px' : themeRadius;
  const cardRadius = themeRadius === '9999px' ? '24px' : themeRadius;
  const alignment: 'left' | 'center' | 'right' | 'justify' = settings.alignment || 'center';
  const alignTextClass = alignment === 'left' ? 'text-left' : alignment === 'right' ? 'text-right' : alignment === 'justify' ? 'text-justify' : 'text-center';
  const alignFlexClass = alignment === 'left' ? 'justify-start items-start' : alignment === 'right' ? 'justify-end items-end' : 'justify-center items-center';
  const sectionPaddingStyle: React.CSSProperties = {
    ...(styles.paddingTop ? { paddingTop: styles.paddingTop } : {}),
    ...(styles.paddingBottom ? { paddingBottom: styles.paddingBottom } : {}),
    ...(styles.textColor ? { color: styles.textColor } : {}),
    ...bodyFontStyle
  };

  // Responsive viewport helper: honors previewViewport in both Editor AND Template Live Demo
  const isSimMobile = previewViewport === 'mobile';
  const isSimTablet = previewViewport === 'tablet';
  const vp = (mobileCls: string, tabletCls: string, desktopResponsiveCls: string) => {
    if (isSimMobile) return mobileCls;
    if (isSimTablet) return tabletCls;
    return desktopResponsiveCls;
  };

  // Icon resolver for dynamic Highlights & Features cards
  const renderIconByName = (iconName?: string, className = 'w-5 h-5') => {
    switch ((iconName || '').toLowerCase()) {
      case 'diamond':
      case 'gem':
        return <Gem className={className} />;
      case 'heart':
        return <Heart className={className} />;
      case 'smile':
        return <Smile className={className} />;
      case 'award':
        return <Award className={className} />;
      case 'shieldcheck':
      case 'shield':
        return <ShieldCheck className={className} />;
      case 'compass':
        return <Compass className={className} />;
      case 'star':
        return <Star className={className} />;
      case 'scissors':
        return <Scissors className={className} />;
      case 'clock':
        return <Clock className={className} />;
      case 'wrench':
        return <Wrench className={className} />;
      case 'droplets':
        return <Droplets className={className} />;
      case 'flame':
        return <Flame className={className} />;
      case 'thermometer':
        return <Thermometer className={className} />;
      case 'euro':
        return <Euro className={className} />;
      case 'handshake':
        return <Handshake className={className} />;
      case 'home':
        return <Home className={className} />;
      case 'filetext':
        return <FileText className={className} />;
      case 'check':
        return <Check className={className} />;
      case 'phone':
        return <Phone className={className} />;
      default:
        return <Sparkles className={className} />;
    }
  };

  // Dynamic Presentation highlights list (supports customizable highlights + fallback)
  const presentationHighlights = Array.isArray(settings.highlights) && settings.highlights.length > 0
    ? settings.highlights
    : [
        { icon: 'Diamond', title: 'Qualité premium', desc: 'Des prestations haut de gamme' },
        { icon: 'Heart', title: 'Équipe experte', desc: 'Des coiffeurs passionnés' },
        { icon: 'Smile', title: 'Satisfaction garantie', desc: 'Votre bonheur, notre priorité' }
      ];

  // Strict field resolver: if user explicitly cleared a field to "", render NOTHING;
  // only fall back to companyInfo when undefined or legacy demo placeholder
  const resolveField = (
    val: string | undefined | null,
    fallback: string,
    legacyPlaceholders: string[] = []
  ): string => {
    if (val === undefined || val === null) return fallback;
    if (val.trim() === '') return '';
    if (legacyPlaceholders.includes(val)) return fallback;
    return val;
  };

  // Interactive mobile/tablet header drawer state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Intermittent rotating highlights state for the Presentation section
  const [activeHighlightIndex, setActiveHighlightIndex] = useState<number>(0);
  const [isHighlightPaused, setIsHighlightPaused] = useState<boolean>(false);

  useEffect(() => {
    if (section?.type !== 'presentation' || isHighlightPaused || presentationHighlights.length <= 1) return;
    const timer = setInterval(() => {
      setActiveHighlightIndex((prev) => (prev + 1) % presentationHighlights.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [section?.type, isHighlightPaused, presentationHighlights.length]);

  // Interactive contact form state
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  // Interactive booking engine state for testing live in canvas
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string>('2026-12-01');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [clientInfo, setClientInfo] = useState({ name: '', email: '', phone: '', notes: '' });
  const [bookingStep, setBookingStep] = useState<number>(1);
  const [bookingSubmitted, setBookingSubmitted] = useState<any>(null);
  const [bookingSubmitting, setBookingSubmitting] = useState<boolean>(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);

  // Synchronised site bookings
  const [localBookings, setLocalBookings] = useState<any[]>(siteData?.bookings || []);

  useEffect(() => {
    if (siteData?.bookings) {
      setLocalBookings(siteData.bookings);
    }
  }, [siteData?.bookings]);

  useEffect(() => {
    const sId = siteData?.siteId;
    if (sId && !isEditor) {
      fetch(`/api/sites/${sId}/bookings`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data.bookings)) {
            setLocalBookings(data.bookings);
          }
        })
        .catch(() => { });
    }
  }, [siteData?.siteId, isEditor]);

  // Hero Multi-slide State (synchronisé avec l'inspecteur si activeSlideIndex est défini)
  const [internalActiveHeroSlide, setInternalActiveHeroSlide] = useState<number>(0);
  const activeHeroSlide = settings.activeSlideIndex !== undefined ? Number(settings.activeSlideIndex) : internalActiveHeroSlide;
  const setActiveHeroSlide = (nextVal: number | ((prev: number) => number)) => {
    if (typeof nextVal === 'function') {
      setInternalActiveHeroSlide((prev) => {
        const val = nextVal(prev);
        if (settings.activeSlideIndex !== undefined) {
          settings.activeSlideIndex = val;
        }
        return val;
      });
    } else {
      setInternalActiveHeroSlide(nextVal);
      if (settings.activeSlideIndex !== undefined) {
        settings.activeSlideIndex = nextVal;
      }
    }
  };

  // État aperçu lightbox pour la mosaïque galerie
  const [previewGalleryItem, setPreviewGalleryItem] = useState<any>(null);

  // Fallback services tailored to isPlumberVariant vs classic
  const servicesList = (siteData?.services && siteData.services.length > 0)
    ? siteData.services
    : isPlumberVariant
      ? [
          {
            id: 'srv-plumb-1',
            title: 'Dépannage plomberie',
            icon: 'Wrench',
            price_starting_at: 79,
            duration: 'Intervention 1h',
            category_name: 'Dépannage',
            description: 'Fuites, canalisations et réparations.',
            image_url: '/images/plombier/service-depannage.png'
          },
          {
            id: 'srv-plumb-2',
            title: 'Installation sanitaire',
            icon: 'Droplets',
            price_starting_at: 120,
            duration: '2h',
            category_name: 'Sanitaire',
            description: 'Lavabos, douches et robinetterie.',
            image_url: '/images/plombier/service-sanitaire.png'
          },
          {
            id: 'srv-plumb-3',
            title: 'Chauffe-eau',
            icon: 'Flame',
            price_starting_at: 290,
            duration: 'Demi-journée',
            category_name: 'Eau chaude',
            description: 'Installation et remplacement.',
            image_url: '/images/plombier/service-chauffe-eau.png'
          },
          {
            id: 'srv-plumb-4',
            title: 'Chauffage',
            icon: 'Thermometer',
            price_starting_at: 110,
            duration: '1h 30',
            category_name: 'Chauffage',
            description: 'Entretien et installation.',
            image_url: '/images/plombier/service-chauffage.png'
          }
        ]
      : [
    {
      id: 'srv-1',
      title: 'Coupe Femme',
      price_starting_at: 45,
      duration: '45 min',
      duration_minutes: 45,
      category_name: 'Femme',
      description: 'Diagnostic personnalisé, shampoing relaxant, coupe ciseaux et brushing glamour.',
      image_url: '/images/services/coupe-femme.png'
    },
    {
      id: 'srv-2',
      title: 'Coupe Homme',
      price_starting_at: 35,
      duration: '35 min',
      duration_minutes: 35,
      category_name: 'Homme',
      description: 'Coupe ciseaux ou tondeuse, finition nuque au rasoir, coiffage texturé.',
      image_url: '/images/services/coupe-homme.png'
    },
    {
      id: 'srv-3',
      title: 'Coupe Enfant',
      price_starting_at: 25,
      duration: '30 min',
      duration_minutes: 30,
      category_name: 'Enfant',
      description: 'Coupe adaptée aux plus jeunes dans un cadre doux, dynamique et rassurant.',
      image_url: '/images/services/coupe-enfant.png'
    },
    {
      id: 'srv-4',
      title: 'Coiffure de Mariée',
      price_starting_at: 80,
      duration: '1h 30 min',
      duration_minutes: 90,
      category_name: 'Mariage',
      description: 'Essai préalable, chignon d’art, tressage haute couture et pose d’ornements.',
      image_url: '/images/services/coiffure-de-mariee.png'
    },
    {
      id: 'srv-5',
      title: 'Coloration',
      price_starting_at: 60,
      duration: '1h 00 min',
      duration_minutes: 60,
      category_name: 'Couleur',
      description: 'Coloration végétale ou brillance éclatante sans ammoniaque pour des reflets riches.',
      image_url: '/images/services/coloration.png'
    },
    {
      id: 'srv-6',
      title: 'Balayage',
      price_starting_at: 70,
      duration: '1h 15 min',
      duration_minutes: 75,
      category_name: 'Éclaircissement',
      description: 'Éclaircissement fondu sur-mesure pour un effet soleil naturel et lumineux.',
      image_url: '/images/services/balayage.png'
    }
  ];

  // Exact 4 team members from mockup with fallback
  const teamList = (siteData?.teamMembers && siteData.teamMembers.length > 0) ? siteData.teamMembers : [
    {
      id: 'team-1',
      name: 'Sophie Martin',
      role: 'Coiffeuse Styliste',
      avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80',
      specialties: ['Coupe Stylisée', 'Brushing Glamour', 'Diagnostic']
    },
    {
      id: 'team-2',
      name: 'Julien Dubois',
      role: 'Coloriste Expert',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80',
      specialties: ['Coloration', 'Nuances', 'Soins Profonds']
    },
    {
      id: 'team-3',
      name: 'Claire Bernard',
      role: 'Spécialiste Balayage',
      avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80',
      specialties: ['Balayage Californien', 'Ombré Hair', 'Éclaircissement']
    },
    {
      id: 'team-4',
      name: 'Thomas Petit',
      role: 'Barbier',
      avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80',
      specialties: ['Taille Barbe', 'Rasoir Coupe-Chou', 'Dégradé Homme']
    }
  ];

  // Gallery items: single source of truth = Owner Space first (siteData.galleryItems), then section items fallback, then defaults
  const galleryItems = (siteData?.galleryItems && siteData.galleryItems.length > 0)
    ? siteData.galleryItems
    : ((settings.items && settings.items.length > 0)
      ? settings.items
      : [
        { title: 'Coupe Pixie Blonde', category: 'Coupe Femme', imageUrl: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=800&q=80' },
        { title: 'Portrait Wavy Brunette', category: 'Coiffage Stylé', imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80' },
        { title: 'Chignon Mariée Bijou', category: 'Mariée Prestige', imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80' },
        { title: 'Dégradé Ciseaux & Barbe', category: 'Coupe Homme', imageUrl: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80' },
        { title: 'Ondulations Châtain Caramel', category: 'Coloration', imageUrl: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=800&q=80' },
        { title: 'Carré Plongeant Texturé', category: 'Coupe Tendance', imageUrl: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80' }
      ]);

  // Verified reviews: Owner Space DB (published only) with fallback
  // When user edits testimonials directly inside section settings (`useCustomItems === true`), honor section items first
  const hasCustomReviews =
    settings.useCustomItems === true &&
    Array.isArray(settings.items) &&
    settings.items.length > 0;
  const publishedReviews = (siteData?.reviews && siteData.reviews.length > 0)
    ? siteData.reviews.filter((r: any) => r.is_published !== 0)
    : [];
  const reviewsItems = hasCustomReviews
    ? settings.items
    : publishedReviews.length > 0
      ? publishedReviews
      : (settings.items || (isPlumberVariant
      ? [
          {
            author: 'Sophie Martin',
            author_name: 'Sophie Martin',
            role: 'Propriétaire',
            comment: 'Intervention rapide et travail impeccable. Je recommande vivement !',
            rating: 5,
            avatar_url: '/images/plombier/client-house.png'
          },
          {
            author: 'Thomas Dubois',
            author_name: 'Thomas Dubois',
            role: 'Client vérifié',
            comment: 'Très professionnel, prix raisonnable et conseils au top.',
            rating: 5,
            avatar_url: '/images/plombier/client-house.png'
          },
          {
            author: 'Isabelle Bernard',
            author_name: 'Isabelle Bernard',
            role: 'Cliente vérifiée',
            comment: 'Un vrai professionnel, à l’écoute et très efficace.',
            rating: 5,
            avatar_url: '/images/plombier/client-house.png'
          }
        ]
      : [
    {
      author: 'Marie D.',
      author_name: 'Marie D.',
      role: 'Cliente fidèle',
      content: 'Un salon exceptionnel ! Une équipe au top et un résultat magnifique.',
      rating: 5,
      avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
    },
    {
      author: 'Thomas R.',
      author_name: 'Thomas R.',
      role: 'Client régulier',
      content: 'Accueil chaleureux et coiffure parfaite. Je recommande vivement !',
      rating: 5,
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
    },
    {
      author: 'Isabelle L.',
      author_name: 'Isabelle L.',
      role: 'Nouvelle cliente',
      content: 'Le meilleur salon de la ville. Merci pour votre professionnalisme.',
      rating: 5,
      avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
    }
  ]));

  // Helpers for time conversion & slot calculations
  const timeToMins = (t: string) => {
    if (!t) return 0;
    const parts = t.split(':').map(Number);
    return (parts[0] || 0) * 60 + (parts[1] || 0);
  };

  // Standard appointment slots in hair salons
  const allSalonSlots = ['09:00', '09:45', '10:30', '11:15', '14:00', '14:45', '15:30', '16:15', '17:00', '17:45', '18:30'];

  // Check opening hours for the selected date
  const getSelectedDayInfo = (dateStr: string) => {
    try {
      const d = new Date(dateStr + 'T12:00:00');
      const dayIndex = d.getDay(); // 0 is Sunday, 1 is Monday...
      const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
      const currentDayName = dayNames[dayIndex];
      const foundHour = (siteData?.openingHours || []).find((h: any) =>
        (h.day_of_week && h.day_of_week.toLowerCase() === currentDayName.toLowerCase()) ||
        (h.day && h.day.toLowerCase() === currentDayName.toLowerCase())
      );
      if (foundHour) {
        return {
          dayName: currentDayName,
          isOpen: Boolean(foundHour.is_open),
          openTime: foundHour.open_time || foundHour.open || '09:00',
          closeTime: foundHour.close_time || foundHour.close || '19:00'
        };
      }
      // Default: closed Sunday and Monday, open Tuesday to Saturday
      return {
        dayName: currentDayName,
        isOpen: dayIndex >= 2 && dayIndex <= 6,
        openTime: '09:00',
        closeTime: dayIndex === 6 ? '18:30' : '19:00'
      };
    } catch {
      return { dayName: '', isOpen: true, openTime: '09:00', closeTime: '19:00' };
    }
  };

  // Dynamically check whether a slot is available for the chosen staff on selectedDate
  const getSlotAvailability = (slotTime: string) => {
    const dayInfo = getSelectedDayInfo(selectedDate);
    if (!dayInfo.isOpen) {
      return { available: false, reason: 'Salon fermé ce jour' };
    }

    const slotStart = timeToMins(slotTime);
    const srvDuration = Number(selectedService?.duration_minutes) || 45;
    const slotEnd = slotStart + srvDuration;

    // Check if slot exceeds closing time
    const salonClose = timeToMins(dayInfo.closeTime);
    if (slotEnd > salonClose + 15) {
      return { available: false, reason: 'Après fermeture' };
    }

    // Check if slot is in the past for today
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (selectedDate === todayStr) {
      const nowMins = now.getHours() * 60 + now.getMinutes();
      if (slotStart <= nowMins + 15) {
        return { available: false, reason: 'Créneau passé' };
      }
    }

    // Check collision against booked appointments on this date
    const dayBookings = localBookings.filter((b: any) =>
      b.booking_date === selectedDate && b.status !== 'CANCELLED'
    );

    const collidingBookings = dayBookings.filter((b: any) => {
      const bStart = timeToMins(b.booking_time);
      const bDuration = Number(b.duration_minutes) || 45;
      const bEnd = bStart + bDuration;
      return Math.max(slotStart, bStart) < Math.min(slotEnd, bEnd);
    });

    if (selectedStaff && selectedStaff.id !== 'any') {
      // Specific hairdresser or colorist selected
      const staffBusy = collidingBookings.some((b: any) =>
        b.team_member_id === selectedStaff.id ||
        (b.team_member_name && selectedStaff.name && b.team_member_name.toLowerCase().trim() === selectedStaff.name.toLowerCase().trim())
      );
      if (staffBusy) {
        return { available: false, reason: 'Déjà réservé' };
      }
      return { available: true, reason: '' };
    } else {
      // "Peu importe / Premier disponible"
      const activeMembers = teamList.filter((m: any) => m.is_active !== 0);
      const activeCount = Math.max(activeMembers.length, 1);
      const busyStaffCount = new Set(collidingBookings.map((b: any) => b.team_member_id || b.team_member_name)).size;
      if (busyStaffCount >= activeCount || collidingBookings.length >= activeCount) {
        return { available: false, reason: 'Complet' };
      }
      return { available: true, reason: '' };
    }
  };

  const getTodayIso = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const scrollToBooking = (srv?: any, staff?: any) => {
    if (srv) {
      setSelectedService(srv);
      if (staff) {
        setSelectedStaff(staff);
        setBookingStep(3);
      } else {
        setBookingStep(selectedStaff ? 3 : 2);
      }
    } else if (staff) {
      setSelectedStaff(staff);
      setBookingStep(selectedService ? 3 : 1);
    } else {
      if (!selectedService) setBookingStep(1);
    }
    const el = typeof document !== 'undefined' ? (document.getElementById('reservation-flow') || document.getElementById('reservation')) : null;
    if (el && typeof window !== 'undefined' && window.location.search.includes('reservation')) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setIsBookingModalOpen(true);
    }
  };

  const handleConfirmBooking = async () => {
    if (!clientInfo.name || !clientInfo.email || !clientInfo.phone) {
      setBookingError('Veuillez renseigner votre nom, email et numéro de téléphone.');
      return;
    }
    if (!selectedSlot) {
      setBookingError('Veuillez sélectionner un créneau horaire disponible.');
      return;
    }

    setBookingSubmitting(true);
    setBookingError(null);

    const srv = selectedService || servicesList[0];
    const staff = selectedStaff || { id: 'any', name: 'Premier disponible' };
    const effectiveSiteId = siteData?.siteId || 'site-bojejea-baron';

    try {
      const res = await fetch(`/api/sites/${effectiveSiteId}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: srv.id,
          serviceTitle: srv.title,
          teamMemberId: staff.id,
          teamMemberName: staff.name,
          clientName: clientInfo.name,
          clientEmail: clientInfo.email,
          clientPhone: clientInfo.phone,
          bookingDate: selectedDate,
          bookingTime: selectedSlot,
          durationMinutes: srv.duration_minutes || 45,
          totalPrice: srv.price_starting_at || srv.price || 45,
          currency: siteTheme?.currency || 'EUR',
          notes: clientInfo.notes
        })
      });

      const data = await res.json();

      if (res.ok && data.booking) {
        setLocalBookings(prev => [...prev, data.booking]);
        setBookingSubmitted({
          reference: data.booking.id,
          service: data.booking.serviceTitle || srv.title,
          barber: data.booking.teamMemberName || staff.name,
          date: data.booking.bookingDate,
          time: data.booking.bookingTime,
          price: data.booking.totalPrice || srv.price_starting_at,
          client: data.booking.clientName
        });
        setBookingStep(5);
      } else {
        setBookingError(data.error || 'Erreur lors de la réservation. Veuillez choisir un autre créneau.');
      }
    } catch {
      setBookingError('Erreur réseau. Veuillez vérifier votre connexion et réessayer.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const renderBookingFlow = () => {
    const dayInfo = getSelectedDayInfo(selectedDate);

    return (
      <div className="space-y-6">
        {/* Stepper progress indicator */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center font-bold text-xs">
              {bookingStep}
            </span>
            <span className="font-bold text-stone-900 text-xs sm:text-sm">
              {bookingStep === 1 && '1. Choix de la Prestation'}
              {bookingStep === 2 && '2. Choix du Coiffeur / Coloriste'}
              {bookingStep === 3 && '3. Date & Créneau Horaire'}
              {bookingStep === 4 && '4. Vos Coordonnées'}
              {bookingStep === 5 && '5. Confirmation'}
            </span>
          </div>
          <div className="text-[11px] font-medium text-stone-400">
            {bookingStep < 5 ? `Étape ${bookingStep} sur 4` : 'Rendez-vous confirmé'}
          </div>
        </div>

        {/* STEP 1: SELECT SERVICE */}
        {bookingStep === 1 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-stone-900">
                Choisissez votre soin ou coiffure :
              </h3>
              {selectedStaff && selectedStaff.id !== 'any' && (
                <span className="text-[11px] text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 font-semibold">
                  Coiffeur : {selectedStaff.name}
                </span>
              )}
            </div>

            <div className={vp('grid grid-cols-1 gap-2.5 max-h-[380px] overflow-y-auto pr-1', 'grid grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1', 'grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1')}>
              {servicesList.map((srv) => (
                <div
                  key={srv.id}
                  onClick={() => {
                    setSelectedService(srv);
                    setBookingStep(selectedStaff ? 3 : 2);
                  }}
                  className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all flex items-center justify-between hover:shadow-xs ${selectedService?.id === srv.id
                      ? 'border-amber-600 bg-amber-50/70 ring-2 ring-amber-500/20'
                      : 'border-stone-200 hover:border-amber-400 hover:bg-stone-50'
                    }`}
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded-full">
                      {srv.category_name}
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-stone-900">{srv.title}</h4>
                    <p className="text-[11px] text-stone-500 line-clamp-1">{srv.description}</p>
                  </div>
                  <div className="text-right flex-shrink-0 pl-3">
                    <div className="text-sm sm:text-base font-bold text-stone-900">
                      {srv.price_starting_at || srv.price} {currencySymbol}
                    </div>
                    <span className="text-[11px] text-stone-400">
                      {srv.duration || `${srv.duration_minutes || 45} min`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: SELECT COIFFEUR */}
        {bookingStep === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-stone-900">
                  Choisissez votre coiffeur / coloriste :
                </h3>
                <p className="text-xs text-stone-500">
                  Pour « {selectedService?.title || 'Votre prestation'} »
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingStep(1)}
                className="text-xs text-stone-400 hover:text-stone-700 underline cursor-pointer"
              >
                Changer de prestation
              </button>
            </div>

            <div className={vp('grid grid-cols-1 gap-2.5', 'grid grid-cols-2 gap-3', 'grid grid-cols-1 sm:grid-cols-3 gap-3')}>
              {/* Option: Peu importe / Premier disponible */}
              <div
                onClick={() => {
                  setSelectedStaff({ id: 'any', name: 'Peu importe / Premier disponible' });
                  setSelectedSlot('');
                  setBookingStep(3);
                }}
                className={`p-4 rounded-2xl border text-center cursor-pointer transition-all space-y-2 hover:shadow-xs ${selectedStaff?.id === 'any'
                    ? 'border-amber-600 bg-amber-50/70 ring-2 ring-amber-500/20'
                    : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                  }`}
              >
                <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-stone-900">Peu importe</div>
                  <p className="text-[10px] text-stone-500 mt-0.5">Premier disponible (gain de temps)</p>
                </div>
              </div>

              {/* Real team members */}
              {teamList.map((tm) => (
                <div
                  key={tm.id}
                  onClick={() => {
                    setSelectedStaff(tm);
                    setSelectedSlot('');
                    setBookingStep(3);
                  }}
                  className={`p-4 rounded-2xl border text-center cursor-pointer transition-all space-y-2 hover:shadow-xs ${selectedStaff?.id === tm.id
                      ? 'border-amber-600 bg-amber-50/70 ring-2 ring-amber-500/20'
                      : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                    }`}
                >
                  <img
                    src={tm.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80'}
                    alt={tm.name}
                    className="w-12 h-12 rounded-full object-cover mx-auto ring-2 ring-amber-500/30"
                  />
                  <div>
                    <div className="text-xs font-bold text-stone-900">{tm.name}</div>
                    <p className="text-[10px] text-amber-700 font-semibold">{tm.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: DATE & CRENEAUX DYNAMIQUES */}
        {bookingStep === 3 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-stone-900">
                  Sélectionnez la date & votre créneau :
                </h3>
                <p className="text-xs text-stone-500">
                  Avec <span className="font-semibold text-stone-800">{selectedStaff?.name || 'Premier disponible'}</span> • {selectedService?.title || 'Prestation'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingStep(2)}
                className="text-xs text-stone-400 hover:text-stone-700 underline cursor-pointer"
              >
                Changer de coiffeur
              </button>
            </div>

            <div className={vp('grid grid-cols-1 gap-4 items-start', 'grid grid-cols-2 gap-5 items-start', 'grid grid-cols-1 md:grid-cols-2 gap-5 items-start')}>
              {/* Date selection & Day info */}
              <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <label className="block text-xs font-bold text-stone-700">
                  Date du rendez-vous :
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  min={getTodayIso()}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedSlot('');
                  }}
                  className="w-full p-2.5 rounded-xl border border-stone-200 text-xs font-bold text-stone-800 outline-none focus:border-amber-600 bg-white"
                />

                <div className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${dayInfo.isOpen
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}>
                  <span className={`w-2 h-2 rounded-full ${dayInfo.isOpen ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  <span className="font-medium text-[11px]">
                    {dayInfo.isOpen
                      ? `${dayInfo.dayName} : Ouvert de ${dayInfo.openTime} à ${dayInfo.closeTime}`
                      : `${dayInfo.dayName} : Salon fermé (choisissez un autre jour)`}
                  </span>
                </div>

                <div className="text-[11px] text-stone-400 space-y-1 pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-stone-900 inline-block" />
                    <span>Créneau sélectionné</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-stone-100 border border-stone-200 inline-block" />
                    <span className="line-through text-stone-400">Créneau indisponible / déjà réservé</span>
                  </div>
                </div>
              </div>

              {/* Dynamic slots grid */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-stone-700">
                  Créneaux horaires disponibles :
                </label>

                {!dayInfo.isOpen ? (
                  <div className="p-6 text-center rounded-2xl border border-stone-200 bg-stone-50 text-stone-500 text-xs">
                    Le salon est fermé ce jour-là. Veuillez sélectionner une autre date ci-contre.
                  </div>
                ) : (
                  <div className={vp('grid grid-cols-3 gap-1.5', 'grid grid-cols-4 gap-2', 'grid grid-cols-3 sm:grid-cols-4 gap-2')}>
                    {allSalonSlots.map((slot) => {
                      const avail = getSlotAvailability(slot);
                      const isUnavailable = !avail.available;
                      const isChosen = selectedSlot === slot;

                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isUnavailable}
                          onClick={() => {
                            if (!isUnavailable) setSelectedSlot(slot);
                          }}
                          className={`py-2 px-1 text-center rounded-xl border text-xs font-mono font-bold transition-all flex flex-col items-center justify-center ${isUnavailable
                              ? 'bg-stone-100/90 text-stone-400 border-stone-200/80 cursor-not-allowed opacity-60'
                              : isChosen
                                ? 'bg-stone-900 text-white border-stone-900 shadow-md ring-2 ring-amber-500/30'
                                : 'bg-white text-stone-800 border-stone-200 hover:border-amber-400 hover:bg-amber-50/40 cursor-pointer'
                            }`}
                        >
                          <span className={isUnavailable ? 'line-through' : ''}>{slot}</span>
                          {isUnavailable && (
                            <span className="text-[8px] font-sans font-medium text-stone-400 mt-0.5 truncate max-w-full">
                              {avail.reason}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 flex justify-between items-center border-t border-stone-100">
              <span className="text-xs text-stone-500 font-medium">
                {selectedSlot ? `Créneau choisi : ${selectedSlot}` : 'Veuillez sélectionner un horaire'}
              </span>
              <button
                type="button"
                disabled={!selectedSlot || !dayInfo.isOpen}
                onClick={() => setBookingStep(4)}
                className="px-6 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Continuer vers mes coordonnées</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: CLIENT COORDINATES */}
        {bookingStep === 4 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-stone-900">
                Vos coordonnées de contact :
              </h3>
              <button
                type="button"
                onClick={() => setBookingStep(3)}
                className="text-xs text-stone-400 hover:text-stone-700 underline cursor-pointer"
              >
                Modifier l'horaire
              </button>
            </div>

            {bookingError && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-2 border border-red-200">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            <div className={vp('grid grid-cols-1 gap-3 text-xs', 'grid grid-cols-2 gap-3.5 text-xs', 'grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs')}>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Nom & Prénom *</label>
                <input
                  type="text"
                  placeholder="Marie Dupont"
                  value={clientInfo.name}
                  onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 outline-none focus:border-amber-600 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Téléphone mobile (SMS de rappel) *</label>
                <input
                  type="tel"
                  placeholder="06 12 34 56 78"
                  value={clientInfo.phone}
                  onChange={(e) => setClientInfo({ ...clientInfo, phone: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 outline-none focus:border-amber-600 font-medium"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-stone-700 mb-1">Adresse Email (confirmation) *</label>
                <input
                  type="email"
                  placeholder="marie.dupont@exemple.fr"
                  value={clientInfo.email}
                  onChange={(e) => setClientInfo({ ...clientInfo, email: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 outline-none focus:border-amber-600 font-medium"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-stone-700 mb-1">Remarques ou souhaits particuliers (optionnel)</label>
                <textarea
                  rows={2}
                  placeholder="Ex: Cheveux très épais, envie d'un rafraîchissement des pointes..."
                  value={clientInfo.notes}
                  onChange={(e) => setClientInfo({ ...clientInfo, notes: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 outline-none focus:border-amber-600"
                />
              </div>
            </div>

            {/* Recap card */}
            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 text-xs space-y-2">
              <div className="flex justify-between font-bold text-stone-900 border-b border-stone-200 pb-2">
                <span>{selectedService?.title || 'Prestation'}</span>
                <span>{selectedService?.price_starting_at || 45} {currencySymbol}</span>
              </div>
              <div className="flex justify-between text-stone-600 text-[11px]">
                <span>Coiffeur : <strong>{selectedStaff?.name || 'Premier disponible'}</strong></span>
                <span>{selectedDate} à <strong>{selectedSlot}</strong> ({selectedService?.duration || '45 min'})</span>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <span className="text-[11px] text-stone-400">
                Paiement sur place le jour du rendez-vous
              </span>
              <button
                type="button"
                onClick={handleConfirmBooking}
                disabled={bookingSubmitting}
                className="px-7 py-3 rounded-full text-white text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                  color: section.styles?.buttonTextColor || '#ffffff'
                }}
              >
                {bookingSubmitting ? 'Validation en cours...' : 'Confirmer mon rendez-vous'}
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: CONFIRMATION SUCCESS */}
        {bookingStep === 5 && bookingSubmitted && (
          <div className="text-center py-6 space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
              <Check className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-2xl font-serif font-bold text-stone-900">Rendez-vous Confirmé !</h3>
              <p className="text-xs text-stone-500 mt-1">
                Merci {bookingSubmitted.client}. Un email et un SMS de confirmation vous ont été transmis.
              </p>
            </div>

            <div className="max-w-md mx-auto p-4 bg-stone-50 rounded-2xl border border-stone-200 text-left text-xs space-y-2">
              <div className="flex justify-between font-mono font-bold text-stone-900 pb-2 border-b border-stone-200">
                <span>RÉFÉRENCE</span>
                <span className="text-amber-700">{bookingSubmitted.reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Prestation :</span>
                <span className="font-bold text-stone-800">{bookingSubmitted.service}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Coiffeur / Collaborateur :</span>
                <span className="font-bold text-stone-800">{bookingSubmitted.barber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Date & Heure :</span>
                <span className="font-bold text-stone-800">{bookingSubmitted.date} à {bookingSubmitted.time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Règlement sur place :</span>
                <span className="font-bold text-stone-900">{bookingSubmitted.price} {currencySymbol}</span>
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setBookingStep(1);
                  setBookingSubmitted(null);
                  setSelectedSlot('');
                  setSelectedService(null);
                  setSelectedStaff(null);
                }}
                className="px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold cursor-pointer"
              >
                Prendre un autre rendez-vous
              </button>
              {isBookingModalOpen && (
                <button
                  type="button"
                  onClick={() => setIsBookingModalOpen(false)}
                  className="px-5 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold cursor-pointer"
                >
                  Fermer
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Unified Multi-Page, Anchor & External Navigation Helper (Audit §3.3)
  const handleLinkAction = (e: React.MouseEvent | null, url?: string) => {
    if (!url || !url.trim()) return;
    const rawUrl = url.trim();
    const cleanUrl = rawUrl.toLowerCase();

    if (cleanUrl.startsWith('tel:') || cleanUrl.startsWith('mailto:')) {
      if (isEditor) {
        if (e) e.preventDefault();
        return;
      }
      if (!e && typeof window !== 'undefined') {
        window.location.href = rawUrl;
      }
      return;
    }

    if (cleanUrl === '#reservation' || cleanUrl === '/reservation') {
      if (e) e.preventDefault();
      const hasInlineBooking = typeof document !== 'undefined' && Boolean(document.getElementById('reservation-flow'));
      const hasReservationPage = Boolean(
        siteData?.pages &&
        siteData.pages.length > 1 &&
        siteData.pages.some((p) => p.slug?.toLowerCase() === 'reservation')
      );
      if (!isEditor && hasReservationPage && !hasInlineBooking && siteData?.subdomain) {
        window.location.href = `/sites/${siteData.subdomain}?p=reservation`;
        return;
      }
      scrollToBooking();
      return;
    }

    if (cleanUrl === '#top' || cleanUrl === '#accueil') {
      if (e) e.preventDefault();
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (rawUrl.startsWith('#')) {
      if (e) e.preventDefault();
      const targetId = rawUrl.slice(1);
      const target = typeof document !== 'undefined' ? document.getElementById(targetId) : null;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      } else if (!isEditor && siteData?.subdomain && (siteData?.pages?.length || 0) > 1) {
        window.location.href = `/sites/${siteData.subdomain}#${targetId}`;
      }
      return;
    }

    if (cleanUrl === '/') {
      if (isEditor && onNavigatePage) {
        if (e) e.preventDefault();
        onNavigatePage('');
        return;
      }
      if (!isEditor && siteData?.subdomain && (siteData?.pages?.length || 0) > 1) {
        if (e) e.preventDefault();
        window.location.href = `/sites/${siteData.subdomain}`;
        return;
      }
      if (e) e.preventDefault();
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (rawUrl.startsWith('/') && !rawUrl.startsWith('//')) {
      const targetSlug = rawUrl.replace(/^\/+/, '').split(/[?#]/)[0];
      const hasMatchingSitePage = Boolean(
        siteData?.pages &&
        siteData.pages.length > 1 &&
        siteData.pages.some((p) => (p.slug || '').toLowerCase() === targetSlug.toLowerCase())
      );

      if (hasMatchingSitePage) {
        if (isEditor && onNavigatePage) {
          if (e) e.preventDefault();
          onNavigatePage(targetSlug);
          return;
        }
        if (!isEditor && siteData?.subdomain) {
          if (e) e.preventDefault();
          window.location.href = `/sites/${siteData.subdomain}?p=${encodeURIComponent(targetSlug)}`;
          return;
        }
      }

      // Single-page fallback anchor map (preserves landing-only demo smooth scroll)
      const routeToAnchor: Record<string, string> = {
        '/soins': 'prestations',
        '/prestations': 'prestations',
        '/services': 'prestations',
        '/a-propos': 'a-propos',
        '/realisations': 'galerie',
        '/equipe': 'equipe',
        '/galerie': 'galerie',
        '/avis': 'avis',
        '/contact': 'contact'
      };
      if (routeToAnchor[cleanUrl]) {
        if (e) e.preventDefault();
        const target = typeof document !== 'undefined' ? document.getElementById(routeToAnchor[cleanUrl]) : null;
        if (target) target.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      if (e) e.preventDefault();
      return;
    }

    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
      if (isEditor && e) {
        e.preventDefault();
        return;
      }
      if (!e && typeof window !== 'undefined') {
        window.open(rawUrl, '_blank', 'noopener,noreferrer');
      }
    }
  };

  if (!section || (section.is_hidden && !isEditor)) return null;

  if (isFahrradVariant && fahrradSectionTypes.includes(section.type)) {
    return (
      <FahrradSectionRenderer
        section={section}
        isSelected={isSelected}
        onSelect={onSelect}
        onNavigatePage={onNavigatePage}
        siteTheme={siteTheme}
        siteData={siteData}
        isEditor={isEditor}
        previewViewport={previewViewport}
      />
    );
  }

  // Wrapper for selection outline in editor
  const wrapperClass = isEditor
    ? `relative transition-all cursor-pointer group ${isSelected
      ? 'ring-4 ring-blue-500 ring-offset-2 z-10'
      : 'hover:ring-2 hover:ring-blue-300 hover:ring-offset-1'
    } ${section.is_hidden ? 'opacity-40' : ''}`
    : 'relative';

  return (
    <div
      onClick={isEditor ? onSelect : undefined}
      className={wrapperClass}
    >
      {/* Editor Badge overlay on hover only when not selected to avoid duplicate overlapping badges */}
      {isEditor && !isSelected && (
        <div className="absolute top-2 left-2 z-30 px-2.5 py-1 rounded-md text-[11px] font-bold shadow-md transition-opacity bg-stone-900/80 text-stone-200 opacity-0 group-hover:opacity-100 pointer-events-none">
          {section.name || section.type}
          {Boolean(section.is_hidden) ? ' (Masqué)' : null}
        </div>
      )}

      {/* =========================================================================
          01. EN-TÊTE & NAVIGATION (TOPBAR SOMBRE + NAVBAR + MENU MOBILE/TABLETTE)
          ========================================================================= */}
      {section.type === 'header' && (() => {
        const showTopBar = settings.showTopBar !== false;

        // Global identity is the single source of truth for topbar phone, email & social links
        const fallbackBrand = siteData?.companyInfo?.brandName || siteData?.companyInfo?.companyName || 'BENIE COIFFURE';
        const brandNameVal = resolveField(settings.brandName, fallbackBrand, ['HairStudio', 'L’Atelier BARON', "L'Atelier BARON"]);

        const fallbackSubtitle = siteData?.companyInfo?.subtitle || 'Beauté & Élégance';
        const subtitleVal = resolveField(settings.subtitle, fallbackSubtitle, ['Salon de coiffure']);

        const phoneVal = settings.phone !== undefined
          ? settings.phone
          : (siteData?.companyInfo?.phone !== undefined
              ? siteData.companyInfo.phone
              : resolveField(settings.phone, '01 42 68 00 00', ['+1 555 123 4567']));

        const emailVal = siteData?.companyInfo?.email !== undefined
          ? siteData.companyInfo.email
          : resolveField(settings.email, 'bojejea@gmail.com', ['contact@hairstudio.com', 'contact@latelier-baron.fr']);

        const ctaTextVal = settings.ctaButtonText !== undefined ? settings.ctaButtonText : 'Prendre rendez-vous';
        const ctaLinkVal = settings.ctaButtonLink !== undefined ? settings.ctaButtonLink : '#reservation';
        const logoUrl = (settings.logoUrl && settings.logoUrl.trim() !== '')
          ? settings.logoUrl
          : (siteData?.companyInfo?.logoUrl || '');
        const hideDefaultIcon = settings.hideDefaultIcon === true || siteData?.companyInfo?.hideDefaultIcon === true;
        const headerLogoSize = (settings.logoSize || siteData?.companyInfo?.headerLogoSize || 'md') as 'sm' | 'md' | 'lg';
        const headerLogoClass =
          headerLogoSize === 'sm'
            ? vp('h-9 w-auto max-w-[140px] object-contain flex-shrink-0', 'h-10 w-auto max-w-[160px] object-contain flex-shrink-0', 'h-9 sm:h-10 lg:h-11 w-auto max-w-[140px] sm:max-w-[180px] object-contain flex-shrink-0')
            : headerLogoSize === 'lg'
              ? vp('h-12 w-auto max-w-[185px] object-contain flex-shrink-0', 'h-14 w-auto max-w-[230px] object-contain flex-shrink-0', 'h-12 sm:h-14 lg:h-16 w-auto max-w-[185px] sm:max-w-[240px] lg:max-w-[280px] object-contain flex-shrink-0')
              : vp('h-11 w-auto max-w-[165px] object-contain flex-shrink-0', 'h-12 w-auto max-w-[205px] object-contain flex-shrink-0', 'h-11 sm:h-12 lg:h-14 w-auto max-w-[165px] sm:max-w-[210px] lg:max-w-[240px] object-contain flex-shrink-0');
        const headerIconClass =
          headerLogoSize === 'sm'
            ? 'w-9 h-9 flex-shrink-0'
            : headerLogoSize === 'lg'
              ? 'w-12 h-12 sm:w-14 sm:h-14 flex-shrink-0'
              : 'w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0';

        const hasPhone = Boolean(phoneVal && phoneVal.trim() !== '');
        const hasEmail = Boolean(emailVal && emailVal.trim() !== '');
        const hasBrandName = Boolean(brandNameVal && brandNameVal.trim() !== '');
        const hasSubtitle = Boolean(subtitleVal && subtitleVal.trim() !== '');
        const hasCta = Boolean(ctaTextVal && ctaTextVal.trim() !== '');

        const fbUrl = siteData?.companyInfo?.facebookUrl !== undefined
          ? siteData.companyInfo.facebookUrl
          : (settings.facebookUrl !== undefined ? settings.facebookUrl : 'https://facebook.com');
        const igUrl = siteData?.companyInfo?.instagramUrl !== undefined
          ? siteData.companyInfo.instagramUrl
          : (settings.instagramUrl !== undefined ? settings.instagramUrl : 'https://instagram.com');
        const ytUrl = siteData?.companyInfo?.youtubeUrl !== undefined
          ? siteData.companyInfo.youtubeUrl
          : (settings.youtubeUrl !== undefined ? settings.youtubeUrl : 'https://youtube.com');
        const ttUrl = siteData?.companyInfo?.tiktokUrl !== undefined
          ? siteData.companyInfo.tiktokUrl
          : (settings.tiktokUrl !== undefined ? settings.tiktokUrl : 'https://tiktok.com');

        const navItems = Array.isArray(settings.navLinks)
          ? settings.navLinks
          : [
              { label: 'Accueil', url: '/' },
              { label: 'Prestations', url: '#prestations' },
              { label: 'Notre équipe', url: '#equipe' },
              { label: 'Galerie', url: '#galerie' },
              { label: 'Avis', url: '#avis' },
              { label: 'Contact', url: '#contact' }
            ];

        const handleNavClick = (e: React.MouseEvent, url: string) => {
          setIsMobileMenuOpen(false);
          handleLinkAction(e, url);
        };

        const handleCtaClick = () => {
          setIsMobileMenuOpen(false);
          handleLinkAction(null, ctaLinkVal);
        };

        if (isPlumberVariant) {
          const plumberBtnBg = section.styles?.buttonColor || section.settings?.buttonColor || siteTheme?.buttonColor || '#f29100';
          const plumberBtnText = section.styles?.buttonTextColor || section.settings?.buttonTextColor || '#ffffff';
          const headerBg = styles.bgColor || '#ffffff';
          const headerTextColor = styles.textColor || '#052c52';
          const showPhoneBlock = settings.showPhone !== false && hasPhone;
          const phoneSubtextVal = settings.phoneSubtext !== undefined ? settings.phoneSubtext : 'Appel gratuit';
          const words = (brandNameVal || '').trim().split(/\s+/).filter(Boolean);
          const firstWord = words[0] || '';
          const restWords = words.slice(1).join(' ');

          return (
            <header className="w-full font-sans relative z-30" style={{ backgroundColor: headerBg, ...bodyFontStyle }}>
              {showTopBar && (
                <div
                  className="text-sky-100 border-b border-white/10 py-1.5 px-4 sm:px-8 text-[11px] sm:text-xs"
                  style={{ backgroundColor: secondaryColor || '#052c52' }}
                >
                  <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
                    <div className="flex items-center gap-4 min-w-0">
                      {hasPhone && (
                        <a href={`tel:${phoneVal}`} className="flex items-center gap-1.5 hover:text-amber-300 transition-colors truncate">
                          <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: plumberBtnBg }} />
                          <span>{phoneVal}</span>
                        </a>
                      )}
                      {hasEmail && (
                        <a href={`mailto:${emailVal}`} className="hidden sm:flex items-center gap-1.5 hover:text-amber-300 transition-colors truncate">
                          <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: plumberBtnBg }} />
                          <span>{emailVal}</span>
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-sky-200/80 shrink-0">
                      {fbUrl && fbUrl.trim() !== '' && <a href={fbUrl} target="_blank" rel="noreferrer" className="hover:text-white"><Facebook className="w-3.5 h-3.5" /></a>}
                      {igUrl && igUrl.trim() !== '' && <a href={igUrl} target="_blank" rel="noreferrer" className="hover:text-white"><Instagram className="w-3.5 h-3.5" /></a>}
                      {ytUrl && ytUrl.trim() !== '' && <a href={ytUrl} target="_blank" rel="noreferrer" className="hover:text-white"><Youtube className="w-3.5 h-3.5" /></a>}
                    </div>
                  </div>
                </div>
              )}

              <div className="border-b border-slate-100 shadow-xs" style={{ backgroundColor: headerBg }}>
                <div className={vp(
                  'max-w-7xl mx-auto px-3.5 min-h-[68px] py-2 flex items-center justify-between gap-2',
                  'max-w-7xl mx-auto px-5 min-h-[76px] py-2 flex items-center justify-between gap-4',
                  'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[72px] lg:min-h-[82px] py-2 flex items-center justify-between gap-4'
                )}>
                  <div className="flex items-center gap-2.5 min-w-0 shrink-0">
                    {logoUrl && logoUrl.trim() !== '' ? (
                      <img
                        src={logoUrl}
                        alt={brandNameVal || 'Logo'}
                        className={headerLogoClass}
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                    ) : !hideDefaultIcon ? (
                      <AquaProLogo className={headerIconClass} />
                    ) : null}

                    {(hasBrandName || hasSubtitle) && (
                      <div className="min-w-0">
                        {hasBrandName && (
                          <span
                            className={vp(
                              'text-base font-black tracking-tight leading-none block truncate uppercase',
                              'text-lg font-black tracking-tight leading-none block truncate uppercase',
                              'text-base sm:text-xl font-black tracking-tight leading-none block truncate uppercase'
                            )}
                            style={headingFontStyle}
                          >
                            <span style={{ color: headerTextColor }}>{firstWord}</span>
                            {restWords && <span style={{ color: plumberBtnBg }}> {restWords}</span>}
                          </span>
                        )}
                        {hasSubtitle && (
                          <span
                            className="text-[9px] sm:text-[10px] font-bold tracking-[0.14em] uppercase opacity-80 block mt-0.5 truncate"
                            style={{ color: headerTextColor }}
                          >
                            {subtitleVal}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <nav
                    className={vp(
                      'hidden',
                      'hidden',
                      'hidden lg:flex items-center space-x-5 xl:space-x-6 text-[13px] font-semibold'
                    )}
                    style={{ color: headerTextColor }}
                  >
                    {navItems.map((link: any, idx: number) => (
                      <a
                        key={idx}
                        href={link.url}
                        onClick={(e) => handleNavClick(e, link.url)}
                        className={`inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap py-1 ${
                          idx === 0
                            ? 'font-bold border-b-2'
                            : 'opacity-85 hover:opacity-100'
                        }`}
                        style={idx === 0 ? { borderColor: plumberBtnBg, color: headerTextColor } : { color: headerTextColor }}
                      >
                        <span>{link.label}</span>
                        {(link.label || '').toLowerCase().includes('service') && (
                          <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                        )}
                      </a>
                    ))}
                  </nav>

                  <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                    {showPhoneBlock && (
                      <a
                        href={`tel:${phoneVal}`}
                        className={vp(
                          'hidden',
                          'flex items-center gap-2 text-left hover:opacity-85 transition-opacity',
                          'hidden md:flex items-center gap-2 text-left hover:opacity-85 transition-opacity'
                        )}
                      >
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0" style={{ color: headerTextColor }}>
                          <Phone className="w-4 h-4" />
                        </div>
                        <div className="leading-tight">
                          <div className="text-xs xl:text-sm font-extrabold whitespace-nowrap" style={{ color: headerTextColor }}>{phoneVal}</div>
                          {phoneSubtextVal && (
                            <div className="text-[10px] font-medium text-slate-500 whitespace-nowrap">{phoneSubtextVal}</div>
                          )}
                        </div>
                      </a>
                    )}

                    {hasCta && (
                      <button
                        type="button"
                        onClick={handleCtaClick}
                        className={vp(
                          'px-3 py-1.5 text-[11px] font-bold shadow-sm transition-all hover:brightness-105 active:scale-95 flex items-center gap-1.5 cursor-pointer whitespace-nowrap',
                          'px-4 py-2 text-xs font-bold shadow-sm transition-all hover:brightness-105 active:scale-95 flex items-center gap-1.5 cursor-pointer whitespace-nowrap',
                          'px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold shadow-md transition-all hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer whitespace-nowrap'
                        )}
                        style={{
                          backgroundColor: plumberBtnBg,
                          color: plumberBtnText,
                          borderRadius: btnRadius === '9999px' ? '9999px' : '12px'
                        }}
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>{ctaTextVal}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMobileMenuOpen((prev) => !prev);
                      }}
                      aria-label="Ouvrir le menu de navigation"
                      className={vp(
                        'w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#052c52] flex items-center justify-center cursor-pointer',
                        'w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#052c52] flex items-center justify-center cursor-pointer',
                        'lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#052c52] flex items-center justify-center cursor-pointer'
                      )}
                    >
                      {isMobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
                    </button>
                  </div>
                </div>

                {isMobileMenuOpen && (
                  <div className={vp(
                    'bg-white border-t border-slate-100 px-4 py-4 space-y-3 shadow-lg',
                    'bg-white border-t border-slate-100 px-6 py-5 space-y-4 shadow-lg',
                    'lg:hidden bg-white border-t border-slate-100 px-4 sm:px-6 py-4 space-y-3 shadow-lg'
                  )}>
                    <nav className="flex flex-col sm:grid sm:grid-cols-3 gap-1.5">
                      {navItems.map((link: any, idx: number) => (
                        <a
                          key={idx}
                          href={link.url}
                          onClick={(e) => handleNavClick(e, link.url)}
                          className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                            idx === 0 ? 'bg-sky-50 text-[#052c52] font-bold' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {link.label}
                        </a>
                      ))}
                    </nav>
                    {hasPhone && (
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                        <a href={`tel:${phoneVal}`} className="flex items-center gap-1.5 font-bold text-[#052c52]">
                          <Phone className="w-3.5 h-3.5 text-[#008bd2]" />
                          <span>{phoneVal}</span>
                        </a>
                        {phoneSubtextVal && <span className="text-[11px] text-slate-400">{phoneSubtextVal}</span>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </header>
          );
        }

        return (
          <header className="w-full font-sans relative z-30" style={bodyFontStyle}>
            {/* Topbar sombre (affichée si showTopBar !== false) */}
            {showTopBar && (
              <div
                className={vp(
                  'bg-[#121214] text-stone-300 border-b border-stone-800/60 py-1.5 px-3 text-[11px] tracking-wide',
                  'bg-[#121214] text-stone-300 border-b border-stone-800/60 py-2 px-5 text-xs tracking-wide',
                  'bg-[#121214] text-stone-300 border-b border-stone-800/60 py-1.5 sm:py-2 px-3 sm:px-8 text-[11px] sm:text-xs tracking-wide'
                )}
                style={{ backgroundColor: secondaryColor }}
              >
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
                  {/* Coordonnées rapides */}
                  <div className="flex items-center gap-3 sm:gap-6 min-w-0">
                    {hasPhone && (
                      <a
                        href={`tel:${phoneVal}`}
                        className="flex items-center gap-1.5 hover:text-amber-300 transition-colors truncate"
                      >
                        <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 shrink-0" />
                        <span className="font-medium truncate">{phoneVal}</span>
                      </a>
                    )}
                    {hasEmail && (
                      <a
                        href={`mailto:${emailVal}`}
                        className={vp(
                          'hidden',
                          'flex items-center gap-1.5 hover:text-amber-300 transition-colors truncate',
                          'hidden sm:flex items-center gap-1.5 hover:text-amber-300 transition-colors truncate'
                        )}
                      >
                        <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="font-medium truncate">{emailVal}</span>
                      </a>
                    )}
                  </div>

                  {/* Réseaux sociaux */}
                  <div className="flex items-center gap-2.5 sm:gap-4 text-stone-400 shrink-0">
                    {fbUrl && fbUrl.trim() !== '' && (
                      <a href={fbUrl} target="_blank" rel="noreferrer" className="hover:text-amber-400 transition-colors">
                        <Facebook className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {igUrl && igUrl.trim() !== '' && (
                      <a href={igUrl} target="_blank" rel="noreferrer" className="hover:text-amber-400 transition-colors">
                        <Instagram className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {ytUrl && ytUrl.trim() !== '' && (
                      <a href={ytUrl} target="_blank" rel="noreferrer" className="hover:text-amber-400 transition-colors">
                        <Youtube className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {ttUrl && ttUrl.trim() !== '' && (
                      <a href={ttUrl} target="_blank" rel="noreferrer" className="hover:text-amber-400 transition-colors">
                        <TikTokIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Main Navbar */}
            <div className="bg-white border-b border-stone-100 shadow-xs">
              <div className={vp(
                'max-w-7xl mx-auto px-3.5 min-h-[68px] py-2 flex items-center justify-between gap-2',
                'max-w-7xl mx-auto px-5 min-h-[78px] py-2 flex items-center justify-between gap-4',
                'max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 min-h-[68px] sm:min-h-[80px] lg:min-h-[88px] py-2 flex items-center justify-between gap-3'
              )}>

                {/* Brand Logo : image personnalisée bien visible (hauteur calibrée) OU icône par défaut si non masquée */}
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  {logoUrl && logoUrl.trim() !== '' ? (
                    <img
                      src={logoUrl}
                      alt={brandNameVal || 'Logo'}
                      className={headerLogoClass}
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : !hideDefaultIcon ? (
                    <HairStudioLogo className={headerIconClass} color={primaryColor} />
                  ) : null}

                  {(hasBrandName || hasSubtitle) && (
                    <div className="min-w-0">
                      {hasBrandName && (
                        <span
                          className={vp(
                            'text-base font-bold text-stone-900 tracking-tight leading-none block truncate',
                            'text-lg font-bold text-stone-900 tracking-tight leading-none block truncate',
                            'text-base sm:text-xl lg:text-2xl font-bold text-stone-900 tracking-tight leading-none block truncate'
                          )}
                          style={headingFontStyle}
                        >
                          {brandNameVal}
                        </span>
                      )}
                      {hasSubtitle && (
                        <span className={vp(
                          'text-[8px] font-medium tracking-[0.18em] uppercase text-stone-400 block mt-0.5 truncate',
                          'text-[9px] font-medium tracking-[0.2em] uppercase text-stone-400 block mt-1 truncate',
                          'text-[8px] sm:text-[9px] lg:text-[10px] font-medium tracking-[0.18em] sm:tracking-[0.22em] uppercase text-stone-400 block mt-0.5 sm:mt-1 truncate'
                        )}>
                          {subtitleVal}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Navigation centrale (Desktop uniquement) */}
                <nav className={vp(
                  'hidden',
                  'hidden',
                  'hidden lg:flex items-center space-x-7 xl:space-x-8 text-[13px] font-semibold text-stone-700 tracking-wide'
                )}>
                  {navItems.map((link: any, idx: number) => (
                    <a
                      key={idx}
                      href={link.url}
                      onClick={(e) => handleNavClick(e, link.url)}
                      className={`transition-colors cursor-pointer whitespace-nowrap ${idx === 0
                        ? 'text-amber-700 font-bold border-b-2 border-amber-600 pb-0.5'
                        : 'hover:text-amber-600'
                        }`}
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>

                {/* Actions droite : Bouton CTA + Menu Burger Mobile/Tablette */}
                <div className="flex items-center gap-2 shrink-0">
                  {hasCta && (
                    <button
                      type="button"
                      onClick={handleCtaClick}
                      className={vp(
                        'px-3 py-1.5 rounded-full text-[11px] font-semibold shadow-xs transition-all hover:brightness-105 active:scale-95 flex items-center gap-1.5 cursor-pointer whitespace-nowrap',
                        'px-4 py-2 rounded-full text-xs font-semibold shadow-xs transition-all hover:brightness-105 active:scale-95 flex items-center gap-1.5 cursor-pointer whitespace-nowrap',
                        'px-3 sm:px-5 lg:px-6 py-1.5 sm:py-2.5 rounded-full text-[11px] sm:text-xs lg:text-sm font-semibold shadow-xs transition-all hover:brightness-105 active:scale-95 flex items-center gap-1.5 sm:gap-2 cursor-pointer whitespace-nowrap'
                      )}
                      style={{
                        backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                        color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || '#ffffff',
                        borderRadius: btnRadius
                      }}
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>{ctaTextVal}</span>
                    </button>
                  )}

                  {/* Bouton Hamburger Mobile & Tablette */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMobileMenuOpen((prev) => !prev);
                    }}
                    aria-label="Ouvrir le menu de navigation"
                    className={vp(
                      'w-9 h-9 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-800 flex items-center justify-center transition-colors cursor-pointer',
                      'w-10 h-10 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-800 flex items-center justify-center transition-colors cursor-pointer',
                      'lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-800 flex items-center justify-center transition-colors cursor-pointer'
                    )}
                  >
                    {isMobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </button>
                </div>
              </div>

              {/* Tiroir de navigation Mobile & Tablette */}
              {isMobileMenuOpen && (
                <div className={vp(
                  'bg-white border-t border-stone-100 px-4 py-4 space-y-3 shadow-lg',
                  'bg-white border-t border-stone-100 px-6 py-5 space-y-4 shadow-lg',
                  'lg:hidden bg-white border-t border-stone-100 px-4 sm:px-6 py-4 space-y-3 shadow-lg'
                )}>
                  <nav className={vp(
                    'flex flex-col space-y-1',
                    'grid grid-cols-3 gap-2',
                    'flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-2'
                  )}>
                    {navItems.map((link: any, idx: number) => (
                      <a
                        key={idx}
                        href={link.url}
                        onClick={(e) => handleNavClick(e, link.url)}
                        className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${idx === 0
                          ? 'bg-amber-50 text-amber-800 font-bold'
                          : 'text-stone-700 hover:bg-stone-50 hover:text-amber-700'
                          }`}
                      >
                        {link.label}
                      </a>
                    ))}
                  </nav>

                  {(hasPhone || hasEmail) && (
                    <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center gap-3 text-xs text-stone-500">
                      {hasPhone && (
                        <a href={`tel:${phoneVal}`} className="flex items-center gap-1.5 hover:text-stone-900">
                          <Phone className="w-3.5 h-3.5 text-amber-600" />
                          <span>{phoneVal}</span>
                        </a>
                      )}
                      {hasEmail && (
                        <a href={`mailto:${emailVal}`} className="flex items-center gap-1.5 hover:text-stone-900">
                          <Mail className="w-3.5 h-3.5 text-amber-600" />
                          <span>{emailVal}</span>
                        </a>
                      )}
                    </div>
                  )}

                  {hasCta && (
                    <button
                      type="button"
                      onClick={handleCtaClick}
                      className="w-full py-2.5 rounded-full text-xs font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                        color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || '#ffffff',
                        borderRadius: btnRadius
                      }}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{ctaTextVal}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </header>
        );
      })()}

      {/* =========================================================================
          02. HERO / GRANDE BANNIÈRE SPLIT 2 COLONNES AVEC SLIDER MULTI-SLIDES
          ========================================================================= */}
      {section.type === 'hero' && (() => {
        const heroTitleFontStyle: React.CSSProperties =
          settings.titleFont && settings.titleFont !== 'Inherit'
            ? { fontFamily: resolveFontStack(settings.titleFont, 'serif') }
            : headingFontStyle;
        const heroSubtitleFontStyle: React.CSSProperties =
          settings.subtitleFont && settings.subtitleFont !== 'Inherit'
            ? { fontFamily: resolveFontStack(settings.subtitleFont, 'sans') }
            : bodyFontStyle;
        const heroTitleColor = settings.titleColor && settings.titleColor.trim() !== '' ? settings.titleColor : undefined;
        const heroTitleAccentColor = settings.titleAccentColor && settings.titleAccentColor.trim() !== '' ? settings.titleAccentColor : undefined;
        const heroSubtitleColor = settings.subtitleColor && settings.subtitleColor.trim() !== '' ? settings.subtitleColor : undefined;

        if (isPlumberVariant) {
          const heroTitlePrefix = settings.titlePrefix !== undefined ? settings.titlePrefix : (settings.title || 'Votre confort,');
          const heroTitleAccent = settings.titleAccent !== undefined ? settings.titleAccent : 'notre priorité';
          const heroSubtitle = settings.subtitle !== undefined
            ? settings.subtitle
            : 'Un artisan plombier à votre service pour tous vos travaux de plomberie, dépannage et installation.';
          const cta1Text = settings.ctaPrimaryText !== undefined ? settings.ctaPrimaryText : 'Appeler maintenant';
          const cta1Link = settings.ctaPrimaryLink || `tel:${siteData?.companyInfo?.phone || '0612345678'}`;
          const cta2Text = settings.ctaSecondaryText !== undefined ? settings.ctaSecondaryText : 'Demander un devis';
          const cta2Link = settings.ctaSecondaryLink || '/contact';
          const heroPhoto = settings.bgImageUrl || settings.slide1BgImageUrl || settings.slide1ImageUrl || '/images/plombier/hero-faucet.png';
          const navyBg = styles.bgColor || secondaryColor || '#052c52';
          const waveAccent = settings.accentColor || primaryColor || '#008bd2';
          const primaryBtnBg = section.styles?.buttonColor || section.settings?.buttonColor || siteTheme?.buttonColor || '#f29100';
          const primaryBtnText = section.styles?.buttonTextColor || section.settings?.buttonTextColor || '#ffffff';
          const hasHeroAlign = Boolean(settings.alignment);

          return (
            <section
              className="relative overflow-hidden"
              style={{ backgroundColor: navyBg, ...bodyFontStyle }}
            >
              {!isSimMobile && heroPhoto && (
                <div className="hidden md:block absolute inset-y-0 right-0 w-[62%] pointer-events-none">
                  <img
                    src={heroPhoto}
                    alt={`${heroTitlePrefix} ${heroTitleAccent}`}
                    className="w-full h-full object-cover object-center"
                  />
                  <svg
                    viewBox="0 0 260 600"
                    preserveAspectRatio="none"
                    className="absolute inset-y-0 -left-1 h-full w-48 lg:w-64 pointer-events-none"
                  >
                    <path d="M0 0 H170 C105 160, 215 380, 125 600 H0 Z" fill={navyBg} />
                    <path
                      d="M170 0 C105 160, 215 380, 125 600 H155 C242 380, 132 160, 198 0 Z"
                      fill={waveAccent}
                      fillOpacity="0.82"
                    />
                    <path
                      d="M198 0 C132 160, 242 380, 155 600 H172 C258 380, 148 160, 215 0 Z"
                      fill="#38bdf8"
                      fillOpacity="0.45"
                    />
                  </svg>
                </div>
              )}

              <div
                className={vp(
                  'max-w-7xl mx-auto px-4 py-10 relative z-10',
                  'max-w-7xl mx-auto px-6 py-14 relative z-10',
                  'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20 relative z-10'
                )}
                style={{
                  ...(styles.paddingTop && !isSimMobile ? { paddingTop: styles.paddingTop } : {}),
                  ...(styles.paddingBottom && !isSimMobile ? { paddingBottom: styles.paddingBottom } : {})
                }}
              >
                <div
                  className={`${vp('w-full space-y-5', 'w-[58%] space-y-5', 'w-full md:w-[56%] lg:w-[52%] space-y-5 sm:space-y-6')} ${
                    hasHeroAlign ? `${alignTextClass} flex flex-col ${alignFlexClass}` : ''
                  }`}
                >
                  {(heroTitlePrefix || heroTitleAccent) && (
                    <h1
                      className={vp(
                        'text-3xl font-black tracking-tight leading-[1.08]',
                        'text-4xl font-black tracking-tight leading-[1.08]',
                        'text-3xl sm:text-4xl lg:text-[52px] font-black tracking-tight leading-[1.08]'
                      )}
                      style={heroTitleFontStyle}
                    >
                      {heroTitlePrefix && (
                        <span
                          className="block"
                          style={{ color: heroTitleColor || styles.textColor || '#ffffff' }}
                        >
                          {heroTitlePrefix}
                        </span>
                      )}
                      {heroTitleAccent && (
                        <span
                          className="block"
                          style={{ color: heroTitleAccentColor || '#f59e0b' }}
                        >
                          {heroTitleAccent}
                        </span>
                      )}
                    </h1>
                  )}

                  {heroSubtitle && heroSubtitle.trim() !== '' && (
                    <p
                      className={vp(
                        'text-sm text-sky-100/90 leading-relaxed max-w-md',
                        'text-sm text-sky-100/90 leading-relaxed max-w-md',
                        'text-sm sm:text-base lg:text-lg text-sky-100/90 leading-relaxed max-w-lg'
                      )}
                      style={{
                        ...heroSubtitleFontStyle,
                        ...(heroSubtitleColor || styles.textColor
                          ? { color: heroSubtitleColor || styles.textColor }
                          : {})
                      }}
                    >
                      {heroSubtitle}
                    </p>
                  )}

                  {(cta1Text || cta2Text) && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {cta1Text && cta1Text.trim() !== '' && (
                        <button
                          type="button"
                          onClick={() => handleLinkAction(null, cta1Link)}
                          className="px-5 sm:px-6 py-3 rounded-full text-xs sm:text-sm font-bold shadow-lg transition-all hover:brightness-105 active:scale-95 inline-flex items-center gap-2 cursor-pointer"
                          style={{
                            backgroundColor: primaryBtnBg,
                            color: primaryBtnText
                          }}
                        >
                          <Phone className="w-4 h-4 shrink-0" />
                          <span>{cta1Text}</span>
                        </button>
                      )}

                      {cta2Text && cta2Text.trim() !== '' && (
                        <button
                          type="button"
                          onClick={() => handleLinkAction(null, cta2Link)}
                          className="px-5 sm:px-6 py-3 rounded-full text-xs sm:text-sm font-bold border-2 border-white/80 text-white hover:bg-white/10 transition-all active:scale-95 inline-flex items-center gap-2 cursor-pointer"
                        >
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>{cta2Text}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {heroPhoto && (
                <div className={vp('w-full h-52 relative', 'hidden', 'md:hidden w-full h-56 relative')}>
                  <img
                    src={heroPhoto}
                    alt={`${heroTitlePrefix} ${heroTitleAccent}`}
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    className="absolute inset-x-0 top-0 h-8 pointer-events-none"
                    style={{ background: `linear-gradient(to bottom, ${navyBg}, transparent)` }}
                  />
                </div>
              )}
            </section>
          );
        }

        // Option d'activer ou non les deux slides (par défaut true)
        const isCarouselEnabled = settings.enableCarousel !== false;

        const heroSlides = [
          {
            id: 'slide-1',
            titlePrefix: settings.titlePrefix !== undefined ? settings.titlePrefix : (settings.title || 'Révélez votre'),
            titleAccent: settings.titleAccent !== undefined ? settings.titleAccent : 'beauté',
            subtitle: settings.subtitle !== undefined ? settings.subtitle : 'Un salon de coiffure d’exception pour sublimer votre style.',
            ctaPrimaryText: settings.ctaPrimaryText !== undefined ? settings.ctaPrimaryText : 'Prendre rendez-vous',
            ctaPrimaryLink: settings.ctaPrimaryLink !== undefined ? settings.ctaPrimaryLink : '/reservation',
            bgImageUrl: settings.slide1BgImageUrl !== undefined
              ? settings.slide1BgImageUrl
              : (settings.bgImageUrl || ''),
            imageUrl: settings.slide1ImageUrl !== undefined
              ? settings.slide1ImageUrl
              : (settings.heroImageUrl !== undefined ? settings.heroImageUrl : '/images/slides/slide-1.png')
          },
          ...(isCarouselEnabled ? [{
            id: 'slide-2',
            titlePrefix: settings.slide2TitlePrefix !== undefined ? settings.slide2TitlePrefix : 'L’Excellence du Soin',
            titleAccent: settings.slide2TitleAccent !== undefined ? settings.slide2TitleAccent : '& de l’Élégance',
            subtitle: settings.slide2Subtitle !== undefined ? settings.slide2Subtitle : 'Des coupes d’art, balayages lumineux et rituels personnalisés pour magnifier votre allure.',
            ctaPrimaryText: settings.slide2CtaText !== undefined ? settings.slide2CtaText : 'Découvrir nos rituels',
            ctaPrimaryLink: settings.slide2CtaLink !== undefined ? settings.slide2CtaLink : '#prestations',
            bgImageUrl: settings.slide2BgImageUrl !== undefined
              ? settings.slide2BgImageUrl
              : '',
            imageUrl: settings.slide2ImageUrl !== undefined
              ? settings.slide2ImageUrl
              : '/images/slides/slide-2.png'
          }] : [])
        ];

        const currentSlide = heroSlides[activeHeroSlide % heroSlides.length] || heroSlides[0];

        // Règle stricte demandée par l'utilisateur: si une case n'est pas remplie, elle ne doit rien afficher
        const hasTitlePrefix = Boolean(currentSlide.titlePrefix && currentSlide.titlePrefix.trim() !== '');
        const hasTitleAccent = Boolean(currentSlide.titleAccent && currentSlide.titleAccent.trim() !== '');
        const hasTitle = hasTitlePrefix || hasTitleAccent;
        const hasSubtitle = Boolean(currentSlide.subtitle && currentSlide.subtitle.trim() !== '');
        const hasButton = Boolean(currentSlide.ctaPrimaryText && currentSlide.ctaPrimaryText.trim() !== '');
        const hasCardImage = Boolean(currentSlide.imageUrl && currentSlide.imageUrl.trim() !== '');
        const hasBgImage = Boolean(currentSlide.bgImageUrl && currentSlide.bgImageUrl.trim() !== '');
        const bgOverlayOpacity = settings.overlayOpacity !== undefined ? settings.overlayOpacity : 45;

        return (
          <section
            className={`relative overflow-hidden ${hasBgImage ? 'bg-stone-950' : 'bg-gradient-to-r from-[#fbf8f5] via-[#f7f2eb] to-[#f4ebe1]'
              }`}
            style={{
              backgroundColor: styles.bgColor || undefined,
              paddingTop: isSimMobile ? '32px' : isSimTablet ? '48px' : (styles.paddingTop || '60px'),
              paddingBottom: isSimMobile ? '32px' : isSimTablet ? '48px' : (styles.paddingBottom || '60px'),
              ...bodyFontStyle
            }}
          >
            {/* Image d'arrière-plan BG du Slide si définie */}
            {hasBgImage && (
              <>
                <img
                  src={currentSlide.bgImageUrl}
                  alt="Hero Background"
                  className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                />
                <div
                  className="absolute inset-0 bg-stone-950 pointer-events-none transition-opacity"
                  style={{ opacity: bgOverlayOpacity / 100 }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/50 to-transparent pointer-events-none" />
              </>
            )}

            {/* Flèches latérales (Tablette & Desktop uniquement ; sur Mobile elles sont sous le slide pour ne jamais recouvrir le texte) */}
            {heroSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveHeroSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1));
                  }}
                  aria-label="Slide Précédent"
                  className={vp(
                    'hidden',
                    'absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-stone-900/60 hover:bg-stone-900/90 text-white flex items-center justify-center transition-all backdrop-blur-sm shadow-md cursor-pointer',
                    'hidden md:flex absolute left-3 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-stone-900/60 hover:bg-stone-900/90 text-white items-center justify-center transition-all backdrop-blur-sm shadow-md cursor-pointer'
                  )}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveHeroSlide((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1));
                  }}
                  aria-label="Slide Suivant"
                  className={vp(
                    'hidden',
                    'absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-stone-900/60 hover:bg-stone-900/90 text-white flex items-center justify-center transition-all backdrop-blur-sm shadow-md cursor-pointer',
                    'hidden md:flex absolute right-3 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-stone-900/60 hover:bg-stone-900/90 text-white items-center justify-center transition-all backdrop-blur-sm shadow-md cursor-pointer'
                  )}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className={vp(
              'max-w-7xl mx-auto px-4 relative z-10',
              'max-w-7xl mx-auto px-10 relative z-10',
              'max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 relative z-10'
            )}>
              <div className={hasCardImage
                ? vp(
                    'grid grid-cols-1 gap-6 items-center',
                    'grid grid-cols-12 gap-6 items-center',
                    'grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 lg:gap-12 items-center'
                  )
                : 'max-w-3xl'
              }>

                {/* Colonne Gauche : Titre avec accentuation dorée */}
                <div className={`${hasCardImage ? vp('w-full', 'col-span-7', 'md:col-span-7 lg:col-span-6') : 'w-full'} ${vp(
                  'space-y-4 text-center flex flex-col items-center',
                  `space-y-4 ${settings.alignment ? alignTextClass : 'text-left'} pl-2`,
                  `space-y-4 sm:space-y-5 lg:space-y-6 ${settings.alignment ? alignTextClass : 'text-center md:text-left'} flex flex-col ${settings.alignment ? alignFlexClass : 'items-center md:items-start'} md:pl-4 lg:pl-8`
                )}`}>
                  {hasTitle && (
                    <div className="space-y-1">
                      {hasTitlePrefix && (
                        <h1
                          className={`${vp(
                            'text-3xl',
                            'text-4xl',
                            'text-3xl sm:text-4xl md:text-5xl lg:text-6xl'
                          )} font-black tracking-tight leading-[1.12] ${hasBgImage ? 'text-white' : 'text-stone-900'}`}
                          style={{
                            ...heroTitleFontStyle,
                            ...(heroTitleColor || styles.textColor
                              ? { color: heroTitleColor || styles.textColor }
                              : {})
                          }}
                        >
                          {currentSlide.titlePrefix}
                        </h1>
                      )}
                      {hasTitleAccent && (
                        <h1
                          className={`${vp(
                            'text-3xl',
                            'text-4xl',
                            'text-3xl sm:text-4xl md:text-5xl lg:text-6xl'
                          )} italic font-bold tracking-tight leading-[1.12]`}
                          style={{
                            ...heroTitleFontStyle,
                            color: heroTitleAccentColor || primaryColor
                          }}
                        >
                          {currentSlide.titleAccent}
                        </h1>
                      )}
                    </div>
                  )}

                  {hasSubtitle && (
                    <p
                      className={`${vp(
                        'text-sm max-w-xs',
                        'text-sm max-w-md',
                        'text-sm sm:text-base lg:text-lg max-w-md lg:max-w-lg'
                      )} font-normal leading-relaxed ${hasBgImage ? 'text-stone-200' : 'text-stone-600'}`}
                      style={{
                        ...heroSubtitleFontStyle,
                        ...(heroSubtitleColor || styles.textColor
                          ? { color: heroSubtitleColor || styles.textColor }
                          : {})
                      }}
                    >
                      {currentSlide.subtitle}
                    </p>
                  )}

                  {hasButton && (
                    <div className={vp('pt-1 w-full flex justify-center', 'pt-1', 'pt-2 w-full md:w-auto flex justify-center md:justify-start')}>
                      <button
                        type="button"
                        onClick={() => handleLinkAction(null, currentSlide.ctaPrimaryLink || '/reservation')}
                        className={vp(
                          'w-full max-w-[260px] justify-center px-6 py-3 font-bold text-xs shadow-md transition-all hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer',
                          'px-6 py-3 font-bold text-xs shadow-md transition-all hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer',
                          'px-7 sm:px-8 py-3 sm:py-3.5 font-bold text-xs sm:text-sm shadow-md transition-all hover:brightness-105 active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer'
                        )}
                        style={{
                          backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || (currentSlide as any).buttonColor || globalBtnBg,
                          color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || (currentSlide as any).buttonTextColor || globalBtnText,
                          borderRadius: btnRadius
                        }}
                      >
                        <span>{currentSlide.ctaPrimaryText}</span>
                        <ArrowRight className="w-4 h-4" style={{ color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || (currentSlide as any).buttonTextColor || globalBtnText }} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Colonne Droite : Visuel HD du Slide actif (affiché uniquement si hasCardImage est vrai) */}
                {hasCardImage && (
                  <div className={vp(
                    'w-full flex justify-center items-center',
                    'col-span-5 flex justify-center items-center pr-2',
                    'md:col-span-5 lg:col-span-6 flex justify-center items-center md:pr-4 lg:pr-8'
                  )}>
                    <div className={`relative w-full ${vp(
                      'max-w-[290px] aspect-[4/4.2] rounded-2xl',
                      'max-w-[280px] aspect-[4/5] rounded-3xl',
                      'max-w-[300px] md:max-w-sm lg:max-w-md aspect-[4/4.2] md:aspect-[4/5] rounded-2xl sm:rounded-3xl'
                    )} overflow-hidden shadow-2xl ${hasBgImage ? 'border-4 border-white/20 bg-stone-900/40 backdrop-blur-xs' : 'border-4 border-white/80 bg-stone-100'}`}>
                      <img
                        key={currentSlide.imageUrl}
                        src={currentSlide.imageUrl}
                        alt={`${currentSlide.titlePrefix || ''} ${currentSlide.titleAccent || ''}`}
                        className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-900/25 via-transparent to-transparent pointer-events-none" />
                    </div>
                  </div>
                )}

              </div>

              {/* Indicateurs de pagination du slider Hero (+ flèches compactes sur mobile) */}
              {heroSlides.length > 1 && (
                <div className={vp('flex items-center justify-center gap-3 pt-5', 'flex items-center justify-center gap-2 pt-6', 'flex items-center justify-center gap-3 md:gap-2 pt-6 lg:pt-8')}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveHeroSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1));
                    }}
                    aria-label="Slide Précédent"
                    className={vp(
                      'w-7 h-7 rounded-full bg-stone-900/70 text-white flex items-center justify-center',
                      'hidden',
                      'md:hidden w-7 h-7 rounded-full bg-stone-900/70 text-white flex items-center justify-center'
                    )}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-2">
                    {heroSlides.map((_, sIdx) => {
                      const isActive = (activeHeroSlide % heroSlides.length) === sIdx;
                      return (
                        <button
                          key={sIdx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveHeroSlide(sIdx);
                          }}
                          className={`h-2 rounded-full transition-all cursor-pointer ${isActive ? 'w-8 bg-amber-600' : 'w-2.5 bg-stone-300 hover:bg-stone-400'
                            }`}
                          style={{ backgroundColor: isActive ? primaryColor : undefined }}
                          aria-label={`Slide ${sIdx + 1}`}
                        />
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveHeroSlide((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1));
                    }}
                    aria-label="Slide Suivant"
                    className={vp(
                      'w-7 h-7 rounded-full bg-stone-900/70 text-white flex items-center justify-center',
                      'hidden',
                      'md:hidden w-7 h-7 rounded-full bg-stone-900/70 text-white flex items-center justify-center'
                    )}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

            </div>
          </section>
        );
      })()}

      {/* =========================================================================
          03. NOS PRESTATIONS — GRILLE ADAPTATIVE MOBILE (2) / TABLETTE (3) / DESKTOP (6)
          ========================================================================= */}
      {section.type === 'services_featured' && (() => {
        if (isPlumberVariant) {
          const hasCustomPlumberServices =
            settings.useCustomItems === true &&
            Array.isArray(settings.items) &&
            settings.items.length > 0;
          const plumberSourceServices = hasCustomPlumberServices ? settings.items : servicesList;
          const maxPlumberServices = Number(settings.maxItems) === 0 ? plumberSourceServices.length : (Number(settings.maxItems) || 4);
          const displayedPlumberServices = plumberSourceServices.slice(0, maxPlumberServices);
          const showPricesPlumber = settings.showPrices === true;
          const showDurationsPlumber = settings.showDurations === true;
          const cardLink = settings.cardClickLink || '/contact';
          const fallbackIcons = ['Wrench', 'Droplets', 'Flame', 'Thermometer'];
          const medallionBg = settings.accentColor || primaryColor || '#008bd2';
          const ctaText = settings.buttonText !== undefined ? settings.buttonText : '';
          const ctaLink = settings.buttonLink || '/services';
          const headingTextColor = styles.textColor || '#052c52';
          const desktopGridCols =
            displayedPlumberServices.length === 1
              ? 'lg:grid-cols-1 max-w-md mx-auto'
              : displayedPlumberServices.length === 2
                ? 'lg:grid-cols-2'
                : displayedPlumberServices.length === 3
                  ? 'lg:grid-cols-3'
                  : 'lg:grid-cols-4';

          return (
            <section
              id="prestations"
              className={vp('py-10 bg-white', 'py-12 bg-white', 'py-12 sm:py-16 bg-white')}
              style={{ backgroundColor: styles.bgColor || '#ffffff', ...sectionPaddingStyle }}
            >
              <div className={vp('max-w-7xl mx-auto px-4 space-y-6', 'max-w-7xl mx-auto px-6 space-y-8', 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8')}>
                <div className={`max-w-2xl ${alignment === 'center' ? 'mx-auto' : alignment === 'right' ? 'ml-auto' : ''} ${alignTextClass} space-y-1.5`}>
                  {Boolean(settings.tagline && settings.tagline.trim() !== '') && (
                    <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: medallionBg }}>
                      {settings.tagline}
                    </div>
                  )}
                  <h2
                    className={`${vp('text-xl', 'text-2xl', 'text-2xl sm:text-3xl')} font-extrabold tracking-tight flex items-center ${alignment === 'left' ? 'justify-start' : alignment === 'right' ? 'justify-end' : 'justify-center'} gap-3`}
                    style={{ ...headingFontStyle, color: headingTextColor }}
                  >
                    <span className="hidden sm:block h-px flex-1 max-w-[90px] bg-slate-300" />
                    <span>{settings.heading || 'Nos services de plomberie'}</span>
                    <span className="hidden sm:block h-px flex-1 max-w-[90px] bg-slate-300" />
                  </h2>
                  {Boolean(settings.description === undefined || settings.description.trim() !== '') && (
                    <p className="text-xs sm:text-sm text-slate-600 font-medium" style={styles.textColor ? { color: styles.textColor, opacity: 0.85 } : undefined}>
                      {settings.description || 'Des solutions sur mesure pour votre maison'}
                    </p>
                  )}
                </div>

                <div className={vp(
                  'grid grid-cols-1 gap-4',
                  'grid grid-cols-2 gap-5',
                  `grid grid-cols-1 sm:grid-cols-2 ${desktopGridCols} gap-5`
                )}>
                  {displayedPlumberServices.map((srv: any, idx: number) => (
                    <div
                      key={srv.id || idx}
                      onClick={() => handleLinkAction(null, cardLink)}
                      className="group bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
                      style={{ borderRadius: cardRadius === '9999px' ? '20px' : '16px' }}
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                        <img
                          src={getServiceImage(srv.title, srv.image_url)}
                          alt={srv.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      <div className="relative flex justify-center -mt-6 z-10">
                        <div
                          className="w-12 h-12 rounded-full border-4 border-white shadow-md flex items-center justify-center text-white transition-transform group-hover:scale-110"
                          style={{ backgroundColor: medallionBg }}
                        >
                          {renderIconByName(srv.icon || fallbackIcons[idx % fallbackIcons.length], 'w-5 h-5 text-white')}
                        </div>
                      </div>

                      <div className="px-4 pt-2.5 pb-5 text-center flex-1 flex flex-col justify-between space-y-1.5">
                        <div>
                          <h3 className="text-sm sm:text-base font-extrabold text-[#052c52] group-hover:text-[#008bd2] transition-colors">
                            {srv.title}
                          </h3>
                          {srv.description && (
                            <p className="text-xs text-slate-600 leading-snug mt-1">
                              {srv.description}
                            </p>
                          )}
                        </div>
                        {(showPricesPlumber || showDurationsPlumber) && (
                          <div className="pt-2 text-[11px] font-semibold text-[#052c52]/80 flex items-center justify-center gap-1.5 flex-wrap">
                            {showPricesPlumber && (srv.price_starting_at || srv.price) && (
                              <span
                                className="px-2 py-0.5 rounded-full bg-sky-50 font-bold"
                                style={{ color: medallionBg }}
                              >
                                dès {srv.price_starting_at || srv.price} {currencySymbol}
                              </span>
                            )}
                            {showDurationsPlumber && srv.duration && (
                              <span className="text-slate-400">• {srv.duration}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {Boolean(ctaText && ctaText.trim() !== '') && (
                  <div className={`flex ${alignment === 'left' ? 'justify-start' : alignment === 'right' ? 'justify-end' : 'justify-center'} pt-1`}>
                    <button
                      type="button"
                      onClick={() => handleLinkAction(null, ctaLink)}
                      className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-sm transition-all hover:brightness-105 inline-flex items-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || siteTheme?.buttonColor || '#f29100',
                        color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || '#ffffff'
                      }}
                    >
                      <span>{ctaText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </section>
          );
        }

        const maxServices = Number(settings.maxItems) === 0 ? servicesList.length : (Number(settings.maxItems) || 6);
        const showPrices = settings.showPrices !== false;
        const showDurations = settings.showDurations === true;
        const displayedServices = servicesList.slice(0, maxServices);
        const ctaText = settings.buttonText !== undefined ? settings.buttonText : '';
        const ctaLink = settings.buttonLink || '#reservation';

        return (
          <section
            id="prestations"
            className={vp('py-10 bg-white', 'py-14 bg-white', 'py-12 sm:py-16 lg:py-20 bg-white')}
            style={{ backgroundColor: styles.bgColor || '#ffffff', ...sectionPaddingStyle }}
          >
            <div className={vp('max-w-7xl mx-auto px-3.5 space-y-6', 'max-w-7xl mx-auto px-6 space-y-8', 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 lg:space-y-10')}>

              {/* Header centré / aligné */}
              <div className={`max-w-2xl ${alignment === 'center' ? 'mx-auto' : alignment === 'right' ? 'ml-auto' : ''} ${alignTextClass} space-y-1.5`}>
                {Boolean(settings.tagline && settings.tagline.trim() !== '') && (
                  <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: primaryColor }}>
                    {settings.tagline}
                  </div>
                )}
                <h2
                  className={`${vp('text-xl', 'text-2xl', 'text-xl sm:text-2xl lg:text-3xl')} font-bold text-stone-900 tracking-tight flex items-center ${alignment === 'left' ? 'justify-start' : alignment === 'right' ? 'justify-end' : 'justify-center'} gap-2`}
                  style={headingFontStyle}
                >
                  <span className="text-stone-300 font-light">—</span>
                  <span>{settings.heading || 'Nos prestations'}</span>
                  <span className="text-stone-300 font-light">—</span>
                </h2>
                {Boolean(settings.description === undefined || settings.description.trim() !== '') && (
                  <p className="text-xs sm:text-sm text-stone-500">
                    {settings.description || 'Des services sur mesure pour tous vos besoins'}
                  </p>
                )}
              </div>

              {/* Grille adaptative Mobile / Tablette / Desktop */}
              <div className={vp(
                'grid grid-cols-2 gap-2.5',
                'grid grid-cols-3 gap-4',
                'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4'
              )}>
                {displayedServices.map((srv: any, idx: number) => (
                  <div
                    key={srv.id || idx}
                    onClick={() => scrollToBooking(srv)}
                    className="group overflow-hidden border border-stone-200/90 hover:border-amber-500/70 hover:shadow-xl transition-all duration-300 bg-white flex flex-col cursor-pointer"
                    style={{ borderRadius: cardRadius }}
                  >
                    {/* Photo de la prestation */}
                    <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100 relative">
                      <img
                        src={getServiceImage(srv.title, srv.image_url)}
                        alt={srv.title}
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                      />
                    </div>

                    {/* Body de la carte */}
                    <div className={vp('p-2.5 text-center flex-1 flex flex-col justify-between', 'p-3 text-center flex-1 flex flex-col justify-between', 'p-2.5 sm:p-3 text-center flex-1 flex flex-col justify-between')}>
                      <h3 className="text-xs sm:text-[13px] font-bold text-stone-900 group-hover:text-amber-700 transition-colors line-clamp-1">
                        {srv.title}
                      </h3>
                      {(showPrices || showDurations) && (
                        <div className="text-[11px] text-stone-500 font-medium mt-1 flex items-center justify-center gap-1.5 flex-wrap">
                          {showPrices && (
                            <span>
                              à partir de <span className="font-bold text-stone-900">{srv.price_starting_at || srv.price} {currencySymbol}</span>
                            </span>
                          )}
                          {showDurations && srv.duration && (
                            <span className="text-[10px] text-stone-400">• {srv.duration}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {Boolean(ctaText && ctaText.trim() !== '') && (
                <div className={`flex ${alignment === 'left' ? 'justify-start' : alignment === 'right' ? 'justify-end' : 'justify-center'} pt-2`}>
                  <button
                    type="button"
                    onClick={() => handleLinkAction(null, ctaLink)}
                    className="px-6 py-2.5 text-xs sm:text-sm font-bold shadow-sm transition-all hover:brightness-105 active:scale-95 inline-flex items-center gap-2 cursor-pointer"
                    style={{
                      backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                      color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || globalBtnText,
                      borderRadius: btnRadius
                    }}
                  >
                    <span>{ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

            </div>
          </section>
        );
      })()}

      {/* =========================================================================
          04. À PROPOS DE NOUS / PRÉSENTATION DU SALON (2 COLONNES + HIGHLIGHTS DYNAMIQUES)
          ========================================================================= */}
      {section.type === 'presentation' && (() => {
        const salonBrand = siteData?.companyInfo?.brandName || siteData?.companyInfo?.companyName;
        const resolvedDescription = settings.description && salonBrand
          ? settings.description.replace(/\bHairStudio\b/g, salonBrand)
          : settings.description;
        const highlightsMode = settings.highlightsMode || 'rotating';
        const showHighlights = settings.showHighlights !== false && presentationHighlights.length > 0;
        const safeActiveIdx = activeHighlightIndex % Math.max(1, presentationHighlights.length);

        if (isPlumberVariant) {
          const plumberBtnBg = section.styles?.buttonColor || section.settings?.buttonColor || siteTheme?.buttonColor || '#f29100';
          const plumberBtnText = section.styles?.buttonTextColor || section.settings?.buttonTextColor || '#ffffff';
          const waveAccent = settings.accentColor || primaryColor || '#008bd2';
          const imageOnRight = settings.imagePosition === 'right';
          const rawChecklist = Array.isArray(settings.highlights) && settings.highlights.length > 0
            ? settings.highlights
            : [
                { icon: 'Check', title: 'Intervention rapide' },
                { icon: 'Check', title: 'Matériel de qualité' },
                { icon: 'Check', title: 'Respect des délais' }
              ];
          const plumberChecklist = rawChecklist.map((item: any) =>
            typeof item === 'string'
              ? { icon: 'Check', title: item, desc: '' }
              : item
          );

          return (
            <section
              id="a-propos"
              className={vp('py-10 bg-white relative overflow-hidden', 'py-12 bg-white relative overflow-hidden', 'py-12 sm:py-16 bg-white relative overflow-hidden')}
              style={{ backgroundColor: styles.bgColor || '#ffffff', ...sectionPaddingStyle }}
            >
              <svg
                viewBox="0 0 360 180"
                className="hidden md:block absolute bottom-0 right-0 w-72 lg:w-96 pointer-events-none opacity-15"
                fill={waveAccent}
              >
                <path d="M360 180H35C110 140 165 95 235 95C290 95 320 50 360 15V180Z" />
                <circle cx="195" cy="70" r="8" fillOpacity="0.45" />
                <circle cx="245" cy="42" r="5" fillOpacity="0.45" />
                <circle cx="155" cy="115" r="4" fillOpacity="0.45" />
              </svg>

              <div className={vp('max-w-7xl mx-auto px-4 relative z-10', 'max-w-7xl mx-auto px-6 relative z-10', 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10')}>
                <div className={vp(
                  'grid grid-cols-1 gap-6 items-center',
                  'grid grid-cols-12 gap-7 items-center',
                  'grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center'
                )}>
                  {Boolean(settings.imageUrl && settings.imageUrl.trim()) && (
                    <div className={`${vp('w-full', 'col-span-6', 'md:col-span-6')} ${imageOnRight ? 'md:order-2' : ''}`}>
                      <div
                        className="overflow-hidden shadow-lg aspect-[16/10] border border-slate-200/80"
                        style={{ borderRadius: cardRadius === '9999px' ? '20px' : '16px' }}
                      >
                        <img
                          src={settings.imageUrl}
                          alt={settings.heading || 'Un artisan de confiance'}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                    </div>
                  )}

                  <div className={`${Boolean(settings.imageUrl && settings.imageUrl.trim())
                    ? vp('w-full', 'col-span-6', 'md:col-span-6')
                    : vp('w-full', 'col-span-12', 'md:col-span-12 lg:col-span-8 lg:col-start-3')
                  } ${imageOnRight ? 'md:order-1' : ''} space-y-4 ${settings.alignment ? alignTextClass : 'text-left'}`}>
                    {Boolean(settings.tagline && settings.tagline.trim()) && (
                      <div className="text-xs font-bold uppercase tracking-wider" style={{ color: waveAccent }}>
                        {settings.tagline}
                      </div>
                    )}

                    {Boolean(settings.heading && settings.heading.trim()) && (
                      <h2
                        className={`${vp('text-2xl', 'text-3xl', 'text-2xl sm:text-3xl')} font-extrabold tracking-tight leading-snug`}
                        style={{ ...headingFontStyle, color: styles.textColor || '#052c52' }}
                      >
                        {settings.heading}
                      </h2>
                    )}

                    {Boolean(resolvedDescription && resolvedDescription.trim()) && (
                      <p
                        className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl"
                        style={styles.textColor ? { color: styles.textColor, opacity: 0.85 } : undefined}
                      >
                        {resolvedDescription}
                      </p>
                    )}

                    {settings.showHighlights !== false && plumberChecklist.length > 0 && (
                      <ul className="space-y-2.5 pt-1">
                        {plumberChecklist.map((item: any, idx: number) => (
                          <li key={idx} className="flex items-center gap-3">
                            <span
                              className="w-5 h-5 rounded-full flex items-center justify-center text-white shrink-0"
                              style={{ backgroundColor: plumberBtnBg }}
                            >
                              {renderIconByName(item.icon || 'Check', 'w-3 h-3 text-white stroke-[2.5]')}
                            </span>
                            <span
                              className="text-xs sm:text-sm font-bold"
                              style={{ color: styles.textColor || '#052c52' }}
                            >
                              {item.title}
                              {item.desc ? <span className="font-normal text-slate-500"> — {item.desc}</span> : null}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {Boolean((settings.buttonText || settings.ctaPrimaryText) && (settings.buttonText || settings.ctaPrimaryText).trim()) && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => handleLinkAction(null, settings.buttonLink || settings.ctaPrimaryLink || '/a-propos')}
                          className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition-all hover:brightness-105 active:scale-95 inline-flex items-center gap-2 cursor-pointer"
                          style={{
                            backgroundColor: plumberBtnBg,
                            color: plumberBtnText
                          }}
                        >
                          <span>{settings.buttonText || settings.ctaPrimaryText}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          );
        }

        return (
          <section
            className={vp('py-10', 'py-14', 'py-12 sm:py-16 lg:py-20')}
            style={{ backgroundColor: styles.bgColor || '#faf8f5', ...sectionPaddingStyle }}
          >
            <div className={vp('max-w-7xl mx-auto px-4', 'max-w-7xl mx-auto px-6', 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8')}>
              <div className={vp(
                'grid grid-cols-1 gap-6 items-center',
                'grid grid-cols-12 gap-7 items-center',
                'grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 lg:gap-12 items-center'
              )}>

                {/* Colonne Gauche : Photo intérieure salon de coiffure si définie */}
                {Boolean(settings.imageUrl && settings.imageUrl.trim()) && (
                  <div className={vp('w-full', 'col-span-6', 'md:col-span-6 lg:col-span-6')}>
                    <div
                      className={vp(
                        'overflow-hidden shadow-lg aspect-[16/10] border border-stone-200/80',
                        'overflow-hidden shadow-xl aspect-[4/3] border border-stone-200/80',
                        'overflow-hidden shadow-xl aspect-[16/10] sm:aspect-[4/3] border border-stone-200/80'
                      )}
                      style={{ borderRadius: cardRadius }}
                    >
                      <img
                        src={settings.imageUrl}
                        alt={settings.heading || 'Salon de coiffure intérieur chic'}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                  </div>
                )}

                {/* Colonne Droite : Texte + Bouton + Highlights éditables */}
                <div className={`${Boolean(settings.imageUrl && settings.imageUrl.trim())
                  ? vp('w-full', 'col-span-6', 'md:col-span-6 lg:col-span-6')
                  : vp('w-full', 'col-span-12', 'md:col-span-12 lg:col-span-8 lg:col-start-3')
                } space-y-4 sm:space-y-5 ${settings.alignment ? alignTextClass : ''}`}>
                  {Boolean(settings.tagline && settings.tagline.trim()) && (
                    <div className="text-xs font-bold uppercase tracking-wider" style={{ color: primaryColor }}>
                      {settings.tagline}
                    </div>
                  )}
                  {Boolean(settings.heading && settings.heading.trim()) && (
                    <h2
                      className={`${vp('text-2xl', 'text-3xl', 'text-2xl sm:text-3xl lg:text-4xl')} font-bold text-stone-900 tracking-tight leading-snug max-w-lg ${alignment === 'center' ? 'mx-auto md:mx-0' : ''}`}
                      style={headingFontStyle}
                    >
                      {settings.heading}
                    </h2>
                  )}
                  {Boolean(resolvedDescription && resolvedDescription.trim()) && (
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal max-w-lg">
                      {resolvedDescription}
                    </p>
                  )}
                  {Boolean((settings.buttonText || settings.ctaPrimaryText) && (settings.buttonText || settings.ctaPrimaryText).trim()) && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => handleLinkAction(null, settings.buttonLink || settings.ctaPrimaryLink || '#reservation')}
                        className="px-6 py-2.5 text-xs sm:text-sm font-bold shadow-sm transition-all hover:brightness-105 active:scale-95 inline-flex items-center gap-2 cursor-pointer"
                        style={{
                          backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                          color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || globalBtnText,
                          borderRadius: btnRadius
                        }}
                      >
                        <span>{settings.buttonText || settings.ctaPrimaryText}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Cartes Points forts : mode intermittence animée ou liste fixe */}
                  {showHighlights && (
                    highlightsMode === 'grid' ? (
                      <div className="pt-2 space-y-2.5 w-full max-w-md">
                        {presentationHighlights.map((badge: any, bIdx: number) => (
                          <div
                            key={bIdx}
                            className="bg-white border border-stone-200/80 shadow-xs px-4 py-3 flex items-center gap-3.5"
                            style={{ borderRadius: cardRadius }}
                          >
                            <div
                              className="w-10 h-10 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                              style={{
                                borderColor: primaryColor,
                                color: primaryColor,
                                backgroundColor: `${primaryColor}12`
                              }}
                            >
                              {renderIconByName(badge.icon, 'w-5 h-5')}
                            </div>
                            <div className="min-w-0 text-left">
                              <h4 className="text-sm font-bold text-stone-900 leading-tight">{badge.title}</h4>
                              <p className="text-xs text-stone-500 mt-0.5 leading-snug">{badge.desc || badge.subtitle}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div
                        onMouseEnter={() => setIsHighlightPaused(true)}
                        onMouseLeave={() => setIsHighlightPaused(false)}
                        className="pt-2 w-full max-w-sm"
                      >
                        <div
                          className="bg-white border border-stone-200/80 shadow-xs px-4 py-3.5 flex flex-col justify-between gap-3"
                          style={{ borderRadius: cardRadius }}
                        >
                          <div className="relative min-h-[60px] flex items-center">
                            {presentationHighlights.map((badge: any, bIdx: number) => {
                              const isActive = safeActiveIdx === bIdx;
                              return (
                                <div
                                  key={bIdx}
                                  aria-hidden={!isActive}
                                  className={`absolute inset-0 flex items-center gap-3.5 transition-all duration-700 ease-in-out text-left ${
                                    isActive
                                      ? 'opacity-100 translate-y-0 scale-100 z-10'
                                      : 'opacity-0 translate-y-2.5 scale-95 pointer-events-none z-0'
                                  }`}
                                >
                                  <div
                                    className="w-11 h-11 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-transform duration-700"
                                    style={{
                                      borderColor: primaryColor,
                                      color: primaryColor,
                                      backgroundColor: `${primaryColor}12`
                                    }}
                                  >
                                    {renderIconByName(badge.icon, 'w-5 h-5')}
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className="text-sm font-bold text-stone-900 leading-tight">
                                      {badge.title}
                                    </h4>
                                    <p className="text-xs text-stone-500 mt-0.5 leading-snug">
                                      {badge.desc || badge.subtitle}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Indicateurs d'intermittence cliquables */}
                          {presentationHighlights.length > 1 && (
                            <div className="flex items-center justify-center gap-2 pt-1.5 border-t border-stone-100">
                              {presentationHighlights.map((badge: any, dotIdx: number) => {
                                const isActive = safeActiveIdx === dotIdx;
                                return (
                                  <button
                                    key={dotIdx}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveHighlightIndex(dotIdx);
                                    }}
                                    aria-label={badge.title}
                                    title={badge.title}
                                    className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                                      isActive ? 'w-7' : 'w-2 bg-stone-300 hover:bg-stone-400'
                                    }`}
                                    style={isActive ? { backgroundColor: primaryColor } : undefined}
                                  />
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  )}
                </div>

              </div>
            </div>
          </section>
        );
      })()}

      {/* =========================================================================
          05. NOTRE ÉQUIPE (ADAPTATIF MOBILE 2x2 / TABLETTE 4 + BANDEAU / DESKTOP 8+4)
          ========================================================================= */}
      {section.type === 'team' && (() => {
        const maxTeam = Number(settings.maxItems) === 0 ? teamList.length : (Number(settings.maxItems) || 4);
        const displayedTeam = teamList.slice(0, maxTeam);
        const showPromoBanner = settings.showPromoBanner !== false;
        const showBio = settings.showBio === true;
        const showSpecialties = settings.showSpecialties === true;

        return (
          <section
            id="equipe"
            className={vp('py-10 bg-white', 'py-14 bg-white', 'py-12 sm:py-16 lg:py-20 bg-white')}
            style={{ backgroundColor: styles.bgColor || '#ffffff', ...sectionPaddingStyle }}
          >
            <div className={vp('max-w-7xl mx-auto px-4', 'max-w-7xl mx-auto px-6', 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8')}>
              <div className={vp(
                'grid grid-cols-1 gap-7 items-stretch',
                'grid grid-cols-1 gap-8 items-stretch',
                'grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch'
              )}>

                {/* Côté Gauche : Coiffeurs circulaires */}
                <div className={vp('w-full flex flex-col justify-between', 'w-full flex flex-col justify-between', `${showPromoBanner ? 'lg:col-span-8' : 'lg:col-span-12'} flex flex-col justify-between`)}>
                  <div className={vp(`mb-6 ${alignTextClass} space-y-1`, `mb-7 ${alignTextClass} space-y-1.5`, `mb-6 sm:mb-8 ${alignTextClass} space-y-1.5`)}>
                    <h2
                      className={`${vp('text-xl', 'text-2xl', 'text-xl sm:text-2xl lg:text-3xl')} font-bold text-stone-900 tracking-tight flex items-center ${alignment === 'left' ? 'justify-start' : alignment === 'right' ? 'justify-end' : 'justify-center'} gap-2`}
                      style={headingFontStyle}
                    >
                      <span className="text-stone-300 font-light">—</span>
                      <span>{settings.heading || 'Notre équipe'}</span>
                      <span className="text-stone-300 font-light">—</span>
                    </h2>
                    {Boolean(settings.description === undefined || settings.description.trim() !== '') && (
                      <p className="text-xs sm:text-sm text-stone-500">
                        {settings.description || 'Des professionnels à votre écoute'}
                      </p>
                    )}
                  </div>

                  <div className={vp(
                    'grid grid-cols-2 gap-4',
                    'grid grid-cols-4 gap-4',
                    'grid grid-cols-2 sm:grid-cols-4 gap-4'
                  )}>
                    {displayedTeam.map((m: any, idx: number) => {
                      const specs: string[] = Array.isArray(m.specialties)
                        ? m.specialties
                        : (typeof m.specialties_json === 'string'
                          ? (() => { try { return JSON.parse(m.specialties_json); } catch { return []; } })()
                          : []);
                      return (
                        <div
                          key={m.id || idx}
                          onClick={() => scrollToBooking(undefined, m)}
                          className="text-center group cursor-pointer"
                        >
                          <div className={`${vp('w-20 h-20', 'w-24 h-24', 'w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28')} rounded-full overflow-hidden mx-auto border-2 border-stone-200 group-hover:border-amber-500 transition-all duration-300 shadow-sm group-hover:shadow-md`}>
                            <img
                              src={m.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80'}
                              alt={m.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          </div>
                          <h4 className="text-xs sm:text-sm font-bold text-stone-900 mt-2.5 group-hover:text-amber-700 transition-colors">
                            {m.name}
                          </h4>
                          <div className="text-[11px] text-stone-500 font-medium">
                            {m.role}
                          </div>
                          {showBio && m.bio && (
                            <p className="text-[11px] text-stone-500 mt-1 line-clamp-2 leading-snug">{m.bio}</p>
                          )}
                          {showSpecialties && specs.length > 0 && (
                            <div className="flex flex-wrap justify-center gap-1 mt-1.5">
                              {specs.slice(0, 2).map((sp, sIdx) => (
                                <span key={sIdx} className="text-[9px] px-1.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-medium">
                                  {sp}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Côté Droit : Bloc tan/doré "Une équipe de passionnés..." avec photo de coupe */}
                {showPromoBanner && (
                  <div
                    className={vp(
                      'bg-[#f5ede2] p-5 border border-[#e8d7c3] flex flex-col justify-between gap-4 shadow-sm',
                      'bg-[#f5ede2] p-6 border border-[#e8d7c3] grid grid-cols-2 items-center gap-6 shadow-sm',
                      'lg:col-span-4 bg-[#f5ede2] p-5 sm:p-6 lg:p-7 border border-[#e8d7c3] flex flex-col md:grid md:grid-cols-2 md:items-center lg:flex lg:flex-col justify-between gap-5 shadow-sm'
                    )}
                    style={{ borderRadius: cardRadius }}
                  >
                    <div>
                      <h3
                        className={`${vp('text-base', 'text-lg', 'text-base sm:text-lg lg:text-xl')} font-bold text-stone-900 leading-snug`}
                        style={headingFontStyle}
                      >
                        {settings.promoTitle || 'Une équipe de passionnés dédiée à votre beauté'}
                      </h3>
                      {Boolean(settings.promoButtonText === undefined || settings.promoButtonText.trim() !== '') && (
                        <button
                          type="button"
                          onClick={() => handleLinkAction(null, settings.promoButtonLink || '/reservation')}
                          className="mt-4 px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-all shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
                          style={{
                            borderRadius: btnRadius,
                            ...(section.styles?.buttonColor ? { backgroundColor: section.styles.buttonColor, color: section.styles?.buttonTextColor || globalBtnText } : {})
                          }}
                        >
                          <span>{settings.promoButtonText || 'Rencontrer l’équipe'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {Boolean(settings.promoImageUrl === undefined || settings.promoImageUrl.trim() !== '') && (
                      <div className="overflow-hidden shadow-md aspect-[16/10] w-full" style={{ borderRadius: cardRadius }}>
                        <img
                          src={settings.promoImageUrl || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'}
                          alt={settings.promoTitle || 'Coiffeur en action aux ciseaux'}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}
                  </div>
                )}

              </div>
            </div>
          </section>
        );
      })()}

      {/* =========================================================================
          06. NOTRE GALERIE — MOSAÏQUE BENTO CONFIGURABLE (SOURCE PROPRIÉTAIRE)
          ========================================================================= */}
      {section.type === 'gallery' && (() => {
        const maxGallery = Number(settings.maxItems) === 0 ? galleryItems.length : (Number(settings.maxItems) || 6);
        const displayedGallery = galleryItems.slice(0, maxGallery);
        const colsSetting = Number(settings.columns) || 3;
        const showCategories = settings.showCategories !== false;
        const enableLightbox = settings.enableLightbox !== false;
        const showFooterCta = settings.showFooterCta !== false;
        const desktopGridCols = colsSetting === 2
          ? 'grid grid-cols-2 gap-2.5 sm:gap-4'
          : colsSetting === 4
            ? 'grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-2.5 lg:gap-3'
            : 'grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-2.5 lg:gap-3';

        return (
          <section
            id="galerie"
            className={vp('py-10', 'py-14', 'py-12 sm:py-16 lg:py-20')}
            style={{ backgroundColor: styles.bgColor || '#faf8f5', ...sectionPaddingStyle }}
          >
            <div className={vp('max-w-7xl mx-auto px-3.5 space-y-6', 'max-w-7xl mx-auto px-6 space-y-7', 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8')}>

              {/* Header */}
              <div className={`max-w-2xl ${alignment === 'center' ? 'mx-auto' : alignment === 'right' ? 'ml-auto' : ''} ${alignTextClass} space-y-1.5`}>
                <h2
                  className={`${vp('text-xl', 'text-2xl', 'text-xl sm:text-2xl lg:text-3xl')} font-bold text-stone-900 tracking-tight flex items-center ${alignment === 'left' ? 'justify-start' : alignment === 'right' ? 'justify-end' : 'justify-center'} gap-2`}
                  style={headingFontStyle}
                >
                  <span className="text-stone-300 font-light">—</span>
                  <span>{settings.heading || 'Notre galerie'}</span>
                  <span className="text-stone-300 font-light">—</span>
                </h2>
                {Boolean(settings.description === undefined || settings.description.trim() !== '') && (
                  <p className="text-xs sm:text-sm text-stone-500">
                    {settings.description || 'Découvrez nos réalisations'}
                  </p>
                )}
              </div>

              {/* Grille Mosaïque Bento */}
              <div className={vp(
                'grid grid-cols-2 gap-2',
                colsSetting === 2 ? 'grid grid-cols-2 gap-3' : 'grid grid-cols-3 gap-2.5',
                desktopGridCols
              )}>
                {displayedGallery.map((item: any, idx: number) => {
                  const isFeatured = idx === 0 && colsSetting === 3;

                  return (
                    <div
                      key={item.id || idx}
                      onClick={() => { if (enableLightbox) setPreviewGalleryItem(item); }}
                      className={`group relative overflow-hidden border border-stone-200/90 bg-stone-900 shadow-xs hover:shadow-lg transition-all duration-300 ${enableLightbox ? 'cursor-pointer' : ''} ${isFeatured
                          ? vp(
                              'col-span-2 h-[210px]',
                              'col-span-2 row-span-2 h-[280px]',
                              'col-span-2 md:row-span-2 h-[210px] sm:h-[270px] md:h-[300px] lg:h-[360px]'
                            )
                          : vp(
                              'col-span-1 h-[128px]',
                              'col-span-1 row-span-1 h-[135px]',
                              colsSetting === 2
                                ? 'col-span-1 h-[180px] sm:h-[240px]'
                                : 'col-span-1 row-span-1 h-[130px] sm:h-[145px] lg:h-[175px]'
                            )
                        }`}
                      style={{ borderRadius: cardRadius }}
                    >
                      <img
                        src={item.image_url || item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        loading="lazy"
                      />

                      {isFeatured && (
                        <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-950/80 backdrop-blur-md border border-amber-400/40 text-amber-300 text-[10px] sm:text-[11px] font-bold shadow-md">
                          <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
                          <span>Création Signature</span>
                        </div>
                      )}

                      {enableLightbox && (
                        <div className="absolute top-2.5 right-2.5 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 text-stone-900 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-y-1 group-hover:translate-y-0 flex items-center justify-center shadow-md backdrop-blur-xs">
                          <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-amber-600" />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent flex flex-col justify-end p-2.5 sm:p-3.5 transition-all duration-300">
                        <div className="transform transition-transform duration-300 group-hover:-translate-y-0.5">
                          {showCategories && item.category && (
                            <span
                              className="text-[9px] sm:text-[10px] uppercase tracking-wider font-bold block mb-0.5 drop-shadow-xs"
                              style={{ color: primaryColor }}
                            >
                              {item.category}
                            </span>
                          )}
                          <h3
                            className={`font-bold text-white drop-shadow-md leading-tight ${isFeatured ? 'text-sm sm:text-base lg:text-lg' : 'text-[11px] sm:text-[13px]'}`}
                            style={headingFontStyle}
                          >
                            {item.title}
                          </h3>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pied de galerie avec invitation */}
              {showFooterCta && (
                <div
                  className={vp(
                    'flex flex-col items-center text-center gap-3.5 p-4 bg-white border border-stone-200/80 shadow-xs',
                    'flex flex-row items-center justify-between gap-4 p-5 bg-white border border-stone-200/80 shadow-xs',
                    'pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-6 bg-white border border-stone-200/80 shadow-xs'
                  )}
                  style={{ borderRadius: cardRadius }}
                >
                  <div className={vp('text-center', 'text-left', 'text-center sm:text-left')}>
                    <h4 className={`text-sm font-bold text-stone-900 flex items-center ${vp('justify-center', 'justify-start', 'justify-center sm:justify-start')} gap-1.5`}>
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>{settings.footerCtaTitle || 'Inspiré par l’un de nos looks ?'}</span>
                    </h4>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {settings.footerCtaSubtitle || 'Montrez cette réalisation à votre coiffeur lors de votre rendez-vous.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLinkAction(null, settings.footerCtaLink || '/reservation')}
                    className={vp(
                      'w-full justify-center px-5 py-2.5 text-white text-xs font-semibold shadow-xs transition-all hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer',
                      'shrink-0 px-5 py-2.5 text-white text-xs font-semibold shadow-xs transition-all hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer',
                      'w-full sm:w-auto justify-center shrink-0 px-6 py-2.5 text-white text-xs sm:text-sm font-semibold shadow-xs transition-all hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer'
                    )}
                    style={{
                      backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                      color: section.styles?.buttonTextColor || '#ffffff',
                      borderRadius: btnRadius
                    }}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{settings.footerCtaButtonText || 'Prendre rendez-vous'}</span>
                  </button>
                </div>
              )}

              {/* Modal Lightbox Aperçu HD */}
              {enableLightbox && previewGalleryItem && (
                <div
                  onClick={() => setPreviewGalleryItem(null)}
                  className="fixed inset-0 z-[999999] bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="relative max-w-3xl w-full bg-stone-900 rounded-3xl overflow-hidden shadow-2xl border border-stone-800 animate-scaleUp"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewGalleryItem(null)}
                      className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-stone-950/70 hover:bg-stone-950 text-white flex items-center justify-center transition-colors cursor-pointer"
                      title="Fermer"
                    >
                      <ChevronRight className="w-5 h-5 rotate-45" />
                    </button>
                    <div className="aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-black flex items-center justify-center">
                      <img
                        src={previewGalleryItem.image_url || previewGalleryItem.imageUrl}
                        alt={previewGalleryItem.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="p-5 bg-stone-900 flex items-center justify-between border-t border-stone-800">
                      <div>
                        {previewGalleryItem.category && (
                          <span className="text-xs font-bold uppercase tracking-wider block" style={{ color: primaryColor }}>
                            {previewGalleryItem.category}
                          </span>
                        )}
                        <h3 className="text-base sm:text-lg font-bold text-white mt-0.5" style={headingFontStyle}>
                          {previewGalleryItem.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewGalleryItem(null);
                          scrollToBooking();
                        }}
                        className="px-5 py-2 text-stone-900 text-xs font-bold shadow-md transition-transform active:scale-95 cursor-pointer"
                        style={{ backgroundColor: primaryColor, borderRadius: btnRadius }}
                      >
                        Choisir ce style
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </section>
        );
      })()}

      {/* =========================================================================
          07. TÉMOIGNAGES CLIENTS (ADAPTATIF MOBILE 1 / TABLETTE 2 / DESKTOP 3)
          ========================================================================= */}
      {section.type === 'testimonials' && (() => {
        const maxReviews = Number(settings.maxItems) === 0 ? reviewsItems.length : (Number(settings.maxItems) || 3);
        const displayedReviews = reviewsItems.slice(0, maxReviews);
        const showStars = settings.showStars !== false;
        const showAvatars = settings.showAvatars !== false;

        if (isPlumberVariant) {
          const starColor = settings.accentColor || '#f29100';
          return (
            <section
              id="avis"
              className={vp('py-10 bg-[#f8fafc]', 'py-12 bg-[#f8fafc]', 'py-12 sm:py-16 bg-[#f8fafc]')}
              style={{ backgroundColor: styles.bgColor || '#f8fafc', ...sectionPaddingStyle }}
            >
              <div className={vp('max-w-7xl mx-auto px-4 space-y-6', 'max-w-7xl mx-auto px-6 space-y-8', 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8')}>
                <div className={`max-w-2xl ${alignment === 'center' ? 'mx-auto' : alignment === 'right' ? 'ml-auto' : ''} ${alignTextClass} space-y-1.5`}>
                  <h2
                    className={`${vp('text-xl', 'text-2xl', 'text-2xl sm:text-3xl')} font-extrabold tracking-tight flex items-center ${alignment === 'left' ? 'justify-start' : alignment === 'right' ? 'justify-end' : 'justify-center'} gap-3`}
                    style={{ ...headingFontStyle, color: styles.textColor || '#052c52' }}
                  >
                    <span className="hidden sm:block h-px flex-1 max-w-[90px] bg-slate-300" />
                    <span>{settings.heading || 'Ils nous font confiance'}</span>
                    <span className="hidden sm:block h-px flex-1 max-w-[90px] bg-slate-300" />
                  </h2>
                  {Boolean(settings.description && settings.description.trim() !== '') && (
                    <p
                      className="text-xs sm:text-sm text-slate-500"
                      style={styles.textColor ? { color: styles.textColor, opacity: 0.8 } : undefined}
                    >
                      {settings.description}
                    </p>
                  )}
                </div>

                <div className={vp(
                  'grid grid-cols-1 gap-4',
                  'grid grid-cols-2 gap-4',
                  'grid grid-cols-1 md:grid-cols-3 gap-5'
                )}>
                  {displayedReviews.map((rev: any, idx: number) => (
                    <div
                      key={rev.id || idx}
                      className="bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow p-5 flex items-center gap-4 text-left"
                      style={{ borderRadius: cardRadius === '9999px' ? '20px' : '16px' }}
                    >
                      {showAvatars && (
                        <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 border-2 border-slate-100 shadow-xs">
                          <img
                            src={rev.avatar_url || '/images/plombier/client-house.png'}
                            alt={rev.author_name || rev.author}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="text-sm font-extrabold text-[#052c52] truncate">
                          {rev.author_name || rev.author}
                        </div>
                        {showStars && (
                          <div className="flex items-center gap-0.5" style={{ color: starColor }}>
                            {[...Array(rev.rating || 5)].map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5" style={{ fill: starColor, color: starColor }} />
                            ))}
                          </div>
                        )}
                        <p className="text-xs text-slate-600 italic leading-relaxed">
                          &ldquo;{rev.comment || rev.content}&rdquo;
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        return (
          <section
            id="avis"
            className={vp('py-10 bg-white', 'py-14 bg-white', 'py-12 sm:py-16 lg:py-20 bg-white')}
            style={{ backgroundColor: styles.bgColor || '#ffffff', ...sectionPaddingStyle }}
          >
            <div className={vp('max-w-7xl mx-auto px-4 space-y-6', 'max-w-7xl mx-auto px-6 space-y-8', 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 lg:space-y-10')}>

              <div className={`max-w-2xl ${alignment === 'center' ? 'mx-auto' : alignment === 'right' ? 'ml-auto' : ''} ${alignTextClass} space-y-1.5`}>
                <h2
                  className={`${vp('text-xl', 'text-2xl', 'text-xl sm:text-2xl lg:text-3xl')} font-bold text-stone-900 tracking-tight flex items-center ${alignment === 'left' ? 'justify-start' : alignment === 'right' ? 'justify-end' : 'justify-center'} gap-2`}
                  style={headingFontStyle}
                >
                  <span className="text-stone-300 font-light">—</span>
                  <span>{settings.heading || 'Témoignages'}</span>
                  <span className="text-stone-300 font-light">—</span>
                </h2>
                {Boolean(settings.description && settings.description.trim() !== '') && (
                  <p className="text-xs sm:text-sm text-stone-500">{settings.description}</p>
                )}
              </div>

              <div className={vp(
                'grid grid-cols-1 gap-3.5',
                'grid grid-cols-2 gap-4',
                'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'
              )}>
                {displayedReviews.map((rev: any, idx: number) => (
                  <div
                    key={rev.id || idx}
                    className={`bg-white ${vp('p-4', 'p-4', 'p-4 sm:p-5')} border border-stone-200/90 shadow-sm flex items-start gap-3.5 sm:gap-4 hover:shadow-md transition-shadow ${idx === 2 && displayedReviews.length === 3 ? vp('', 'col-span-2', 'md:col-span-2 lg:col-span-1') : ''}`}
                    style={{ borderRadius: cardRadius }}
                  >
                    {showAvatars && (
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden flex-shrink-0 border border-stone-200">
                        <img
                          src={rev.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'}
                          alt={rev.author_name || rev.author}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5 flex-1 text-left">
                      <p className="text-xs text-stone-700 italic leading-relaxed">
                        "{rev.comment || rev.content}"
                      </p>
                      {showStars && (
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {[...Array(rev.rating || 5)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                      )}
                      <div className="text-xs font-bold text-stone-900 pt-0.5">
                        {rev.author_name || rev.author}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </section>
        );
      })()}

      {/* =========================================================================
          08. CALL TO ACTION / BANNIÈRE SOMBRE PRE-FOOTER
          ========================================================================= */}
      {section.type === 'cta_banner' && (() => {
        if (isPlumberVariant) {
          const navyBg = styles.bgColor || secondaryColor || '#062d54';
          const waveAccent = settings.accentColor || primaryColor || '#008bd2';
          const plumberBtnBg = section.styles?.buttonColor || section.settings?.buttonColor || siteTheme?.buttonColor || '#f29100';
          const plumberBtnText = section.styles?.buttonTextColor || section.settings?.buttonTextColor || '#ffffff';
          const ctaPhone = siteData?.companyInfo?.phone || '06 12 34 56 78';
          const ctaLabel = settings.buttonText !== undefined ? settings.buttonText : (settings.ctaPrimaryText || ctaPhone);
          const ctaHref = settings.buttonLink || settings.ctaPrimaryLink || `tel:${ctaPhone}`;

          return (
            <section className="py-6 sm:py-8 bg-white px-4 sm:px-6 lg:px-8" style={sectionPaddingStyle}>
              <div
                className="max-w-6xl mx-auto rounded-2xl overflow-hidden relative shadow-xl text-white"
                style={{ backgroundColor: navyBg }}
              >
                {/* Decorative Azure Water Wave Accent */}
                <svg
                  viewBox="0 0 600 140"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
                >
                  <path
                    d="M0 140 C160 110, 280 75, 420 90 C500 98, 560 40, 600 20 V140 Z"
                    fill={waveAccent}
                  />
                  <path
                    d="M360 140 C430 95, 520 75, 600 45 V140 Z"
                    fill="#38bdf8"
                    fillOpacity="0.45"
                  />
                </svg>

                <div className={vp(
                  'relative z-10 px-5 py-6 flex flex-col items-center text-center gap-4',
                  'relative z-10 px-7 py-6 flex flex-row items-center justify-between gap-5',
                  'relative z-10 px-6 sm:px-10 py-6 sm:py-7 flex flex-col md:flex-row items-center justify-between gap-5 md:gap-8'
                )}>
                  <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      {renderIconByName(settings.icon || 'Home', 'w-6 h-6 text-white')}
                    </div>
                    <div className="hidden md:block w-px h-11 bg-white/30 shrink-0" />
                    <div className="text-center md:text-left min-w-0 space-y-0.5">
                      {Boolean(settings.title && settings.title.trim()) && (
                        <h2
                          className="text-lg sm:text-xl lg:text-2xl font-extrabold text-white tracking-tight"
                          style={{ ...headingFontStyle, ...(styles.textColor ? { color: styles.textColor } : {}) }}
                        >
                          {settings.title}
                        </h2>
                      )}
                      {Boolean(settings.subtitle && settings.subtitle.trim()) && (
                        <p
                          className="text-xs sm:text-sm text-sky-100/90"
                          style={styles.textColor ? { color: styles.textColor, opacity: 0.88 } : undefined}
                        >
                          {settings.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  {Boolean(ctaLabel && ctaLabel.trim()) && (
                    <button
                      type="button"
                      onClick={() => handleLinkAction(null, ctaHref)}
                      className="px-6 sm:px-7 py-3 rounded-full text-xs sm:text-sm font-extrabold shadow-lg transition-all hover:brightness-105 active:scale-95 inline-flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: plumberBtnBg,
                        color: plumberBtnText
                      }}
                    >
                      <Phone className="w-4 h-4 shrink-0" />
                      <span>{ctaLabel}</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          );
        }

        return (
          <section
            className={vp(
              'relative overflow-hidden text-white py-10',
              'relative overflow-hidden text-white py-12',
              'relative overflow-hidden text-white py-10 sm:py-14 lg:py-16'
            )}
            style={{ backgroundColor: styles.bgColor || secondaryColor || '#121214', ...sectionPaddingStyle }}
          >
          <div className={vp('max-w-7xl mx-auto px-4', 'max-w-7xl mx-auto px-6', 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8')}>
            <div className={vp(
              'flex flex-col items-center justify-center gap-5',
              'flex flex-row items-center justify-between gap-6',
              'flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-10'
            )}>

              {/* Photo mannequin de gauche si définie */}
              {Boolean(settings.imageUrl && settings.imageUrl.trim()) && (
                <div
                  className={`${vp('w-24 h-24', 'w-32 h-32', 'w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44')} overflow-hidden shadow-2xl flex-shrink-0 border border-white/10`}
                  style={{ borderRadius: cardRadius }}
                >
                  <img
                    src={settings.imageUrl}
                    alt="Modèle coiffure prestige"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Texte central si défini */}
              {(Boolean(settings.title && settings.title.trim()) || Boolean(settings.subtitle && settings.subtitle.trim())) && (
                <div className={`${vp('text-center', settings.alignment ? alignTextClass : 'text-left', settings.alignment ? alignTextClass : 'text-center md:text-left')} space-y-2 flex-1`}>
                  {Boolean(settings.title && settings.title.trim()) && (
                    <h2
                      className={`${vp('text-xl', 'text-2xl', 'text-xl sm:text-3xl lg:text-4xl')} font-bold text-white tracking-tight`}
                      style={headingFontStyle}
                    >
                      {settings.title}
                    </h2>
                  )}
                  {Boolean(settings.subtitle && settings.subtitle.trim()) && (
                    <p className="text-xs sm:text-sm text-stone-300">
                      {settings.subtitle}
                    </p>
                  )}
                </div>
              )}

              {/* Bouton pilule dorée si défini */}
              {Boolean((settings.buttonText || settings.ctaPrimaryText) && (settings.buttonText || settings.ctaPrimaryText).trim()) && (
                <div className={vp('w-full flex justify-center', 'flex-shrink-0', 'w-full md:w-auto flex justify-center flex-shrink-0')}>
                  <button
                    type="button"
                    onClick={() => handleLinkAction(null, settings.buttonLink || settings.ctaPrimaryLink || '/reservation')}
                    className={vp(
                      'w-full max-w-[260px] justify-center px-6 py-3 font-bold text-xs shadow-xl transition-all hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer',
                      'px-6 py-3 font-bold text-xs shadow-xl transition-all hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer',
                      'px-7 py-3 font-bold text-xs sm:text-sm shadow-xl transition-all hover:brightness-105 active:scale-95 flex items-center justify-center gap-2 cursor-pointer'
                    )}
                    style={{
                      backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                      color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || globalBtnText,
                      borderRadius: btnRadius
                    }}
                  >
                    <Calendar className="w-4 h-4" style={{ color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || globalBtnText }} />
                    <span>{settings.buttonText || settings.ctaPrimaryText}</span>
                    <ArrowRight className="w-4 h-4" style={{ color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || globalBtnText }} />
                  </button>
                </div>
              )}

            </div>
          </div>
        </section>
        );
      })()}

      {/* =========================================================================
          09. FOOTER LUXE SOMBRE DU SALON DE COIFFURE (AVEC MENU DE NAVIGATION)
          ========================================================================= */}
      {(section.type === 'footer' || section.type === 'salon_footer') && (() => {
        const fallbackBrand = siteData?.companyInfo?.brandName || siteData?.companyInfo?.companyName || 'BENIE COIFFURE';
        const brandNameVal = resolveField(settings.brandName, fallbackBrand, ['HairStudio', 'L’Atelier BARON', "L'Atelier BARON"]);

        const fallbackSubtitle = siteData?.companyInfo?.subtitle || 'Beauté & Élégance';
        const subtitleVal = resolveField(settings.subtitle, fallbackSubtitle, ['Salon de coiffure']);

        const phoneVal = settings.phone !== undefined
          ? settings.phone
          : (siteData?.companyInfo?.phone !== undefined
              ? siteData.companyInfo.phone
              : resolveField(settings.phone, '01 42 68 00 00', ['+1 555 123 4567']));

        const emailVal = siteData?.companyInfo?.email !== undefined
          ? siteData.companyInfo.email
          : resolveField(settings.email, 'bojejea@gmail.com', ['contact@hairstudio.com', 'contact@latelier-baron.fr']);

        const addressVal = siteData?.companyInfo?.address !== undefined
          ? siteData.companyInfo.address
          : resolveField(settings.address, '18 Rue Royale, 75008 Paris', ['45 Avenue de la Beauté, Paris 75008']);

        const defaultCopyright = `© ${new Date().getFullYear()} ${brandNameVal || fallbackBrand}. Tous droits réservés.`;
        const copyrightVal = settings.copyright !== undefined
          ? (settings.copyright.trim() === '' ? '' : (settings.copyright.includes('HairStudio') || settings.copyright.includes('BARON') ? defaultCopyright : settings.copyright))
          : defaultCopyright;

        const logoUrl = (settings.logoUrl && settings.logoUrl.trim() !== '')
          ? settings.logoUrl
          : (siteData?.companyInfo?.logoUrl || '');
        const hideDefaultIcon = settings.hideDefaultIcon === true || siteData?.companyInfo?.hideDefaultIcon === true;
        const footerLogoSize = (settings.logoSize || siteData?.companyInfo?.footerLogoSize || 'md') as 'sm' | 'md' | 'lg';
        const footerLogoClass =
          footerLogoSize === 'sm'
            ? 'h-10 w-auto max-w-[160px] object-contain rounded-md flex-shrink-0'
            : footerLogoSize === 'lg'
              ? 'h-14 sm:h-16 w-auto max-w-[220px] sm:max-w-[270px] object-contain rounded-md flex-shrink-0'
              : 'h-12 sm:h-14 w-auto max-w-[190px] sm:max-w-[230px] object-contain rounded-md flex-shrink-0';
        const footerIconClass =
          footerLogoSize === 'sm'
            ? 'w-10 h-10 flex-shrink-0'
            : footerLogoSize === 'lg'
              ? 'w-14 h-14 flex-shrink-0'
              : 'w-12 h-12 flex-shrink-0';
        const hasBrandName = Boolean(brandNameVal && brandNameVal.trim() !== '');
        const hasSubtitle = Boolean(subtitleVal && subtitleVal.trim() !== '');
        const hasAddress = Boolean(addressVal && addressVal.trim() !== '');
        const hasPhone = Boolean(phoneVal && phoneVal.trim() !== '');
        const hasEmail = Boolean(emailVal && emailVal.trim() !== '');

        const showContact = settings.showContact !== false;
        const showFooterNav = settings.showFooterNav !== false;
        const showSocials = settings.showSocials !== false;

        const fbUrl = siteData?.companyInfo?.facebookUrl !== undefined
          ? siteData.companyInfo.facebookUrl
          : (settings.facebookUrl !== undefined ? settings.facebookUrl : 'https://facebook.com');
        const igUrl = siteData?.companyInfo?.instagramUrl !== undefined
          ? siteData.companyInfo.instagramUrl
          : (settings.instagramUrl !== undefined ? settings.instagramUrl : 'https://instagram.com');
        const ytUrl = siteData?.companyInfo?.youtubeUrl !== undefined
          ? siteData.companyInfo.youtubeUrl
          : (settings.youtubeUrl !== undefined ? settings.youtubeUrl : 'https://youtube.com');
        const ttUrl = siteData?.companyInfo?.tiktokUrl !== undefined
          ? siteData.companyInfo.tiktokUrl
          : (settings.tiktokUrl !== undefined ? settings.tiktokUrl : 'https://tiktok.com');

        const footerLinks = Array.isArray(settings.footerLinks)
          ? settings.footerLinks
          : [
              { label: 'Accueil', url: '/' },
              { label: 'Prestations', url: '#prestations' },
              { label: 'Notre équipe', url: '#equipe' },
              { label: 'Galerie', url: '#galerie' },
              { label: 'Avis', url: '#avis' },
              { label: 'Réserver', url: '/reservation' }
            ];

        const legalLabel = settings.legalLabel !== undefined ? settings.legalLabel : 'Mentions légales';
        const legalUrl = settings.legalUrl || '#';
        const privacyLabel = settings.privacyLabel !== undefined ? settings.privacyLabel : 'Politique de confidentialité';
        const privacyUrl = settings.privacyUrl || '#';

        const handleFooterNavClick = (e: React.MouseEvent, url: string) => {
          handleLinkAction(e, url);
        };

        if (isPlumberVariant) {
          const footerBg = styles.bgColor || '#052647';
          const footerText = styles.textColor || '#e0f2fe';
          const footerAccent = primaryColor || '#008bd2';
          const footerBrandSecondary = section.styles?.buttonColor || siteTheme?.buttonColor || '#f29100';
          const taglineVal = settings.tagline !== undefined ? settings.tagline : 'Votre artisan plombier de confiance.';
          const serviceAreaVal = settings.serviceArea !== undefined ? settings.serviceArea : 'Toute la région';
          const hoursSummaryVal = settings.hoursSummary !== undefined ? settings.hoursSummary : 'Du lundi au samedi\n8h – 20h';
          const footerServicesTitleVal = settings.footerServicesTitle || 'Nos prestations';
          const serviceAreaTitleVal = settings.serviceAreaTitle || "Zone d'intervention";
          const footerContactTitleVal = settings.footerContactTitle || 'Contact';
          const showFooterServices = settings.showFooterServices !== false;
          const showServiceArea = settings.showServiceArea !== false;
          const sitemapLabel = settings.sitemapLabel !== undefined ? settings.sitemapLabel : 'Plan du site';
          const sitemapUrl = settings.sitemapUrl || '#';
          const words = (brandNameVal || '').trim().split(/\s+/).filter(Boolean);
          const firstWord = words[0] || '';
          const restWords = words.slice(1).join(' ');

          return (
            <footer
              id="contact"
              className="text-xs"
              style={{ backgroundColor: footerBg, color: footerText, ...bodyFontStyle }}
            >
              <div className={vp(
                'max-w-7xl mx-auto px-4 pt-10 pb-6 space-y-8',
                'max-w-7xl mx-auto px-6 pt-12 pb-6 space-y-8',
                'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6 space-y-10'
              )}>
                <div className={vp(
                  'grid grid-cols-1 gap-7 text-left items-start',
                  'grid grid-cols-2 gap-8 text-left items-start',
                  'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-7 sm:gap-8 text-left items-start'
                )}>
                  {/* Col 1: Brand + Tagline + Socials */}
                  <div className={vp('space-y-3', 'space-y-3', 'lg:col-span-3 space-y-3')}>
                    <div className="flex items-center gap-2.5">
                      {logoUrl && logoUrl.trim() !== '' ? (
                        <img
                          src={logoUrl}
                          alt={brandNameVal || 'Logo'}
                          className={footerLogoClass}
                          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                        />
                      ) : !hideDefaultIcon ? (
                        <AquaProLogo className={footerIconClass} />
                      ) : null}
                      {(hasBrandName || hasSubtitle) && (
                        <div>
                          {hasBrandName && (
                            <span className="text-lg font-black tracking-tight block uppercase" style={headingFontStyle}>
                              <span style={{ color: footerAccent }}>{firstWord}</span>
                              {restWords && <span style={{ color: footerBrandSecondary }}> {restWords}</span>}
                            </span>
                          )}
                          {hasSubtitle && (
                            <span className="text-[9px] font-bold tracking-[0.14em] uppercase text-white/90 block -mt-0.5">
                              {subtitleVal}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {taglineVal && taglineVal.trim() !== '' && (
                      <p className="text-[11px] italic opacity-85 leading-relaxed">
                        {taglineVal}
                      </p>
                    )}

                    {showSocials && (fbUrl || igUrl || ytUrl) && (
                      <div className="flex items-center gap-2 pt-1">
                        {fbUrl && fbUrl.trim() !== '' && (
                          <a href={fbUrl} target="_blank" rel="noreferrer" className="w-7 h-7 rounded-full bg-white text-[#052647] hover:bg-[#008bd2] hover:text-white flex items-center justify-center transition-colors">
                            <Facebook className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {igUrl && igUrl.trim() !== '' && (
                          <a href={igUrl} target="_blank" rel="noreferrer" className="w-7 h-7 rounded-full bg-white text-[#052647] hover:bg-[#008bd2] hover:text-white flex items-center justify-center transition-colors">
                            <Instagram className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {ytUrl && ytUrl.trim() !== '' && (
                          <a href={ytUrl} target="_blank" rel="noreferrer" className="w-7 h-7 rounded-full bg-white text-[#052647] hover:bg-[#008bd2] hover:text-white flex items-center justify-center transition-colors">
                            <Youtube className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Col 2: Liens rapides */}
                  {showFooterNav && footerLinks.length > 0 && (
                    <div className={vp('space-y-2.5', 'space-y-2.5', 'lg:col-span-2 space-y-2.5')}>
                      <h4 className="text-xs font-bold text-white">
                        {settings.footerNavTitle || 'Liens rapides'}
                      </h4>
                      <ul className="space-y-1.5 text-[12px] opacity-85">
                        {footerLinks.map((link: any, idx: number) => (
                          <li key={idx}>
                            <a
                              href={link.url || '#'}
                              onClick={(e) => handleFooterNavClick(e, link.url)}
                              className="hover:text-amber-300 transition-colors cursor-pointer"
                            >
                              {link.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Col 3: Nos prestations */}
                  {showFooterServices && (
                    <div className={vp('space-y-2.5', 'space-y-2.5', 'lg:col-span-2 space-y-2.5')}>
                      <h4 className="text-xs font-bold text-white">{footerServicesTitleVal}</h4>
                      <ul className="space-y-1.5 text-[12px] opacity-85">
                        {servicesList.slice(0, 6).map((srv: any, idx: number) => (
                          <li key={srv.id || idx} className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                            <a
                              href="#prestations"
                              onClick={(e) => handleFooterNavClick(e, '/services')}
                              className="hover:text-white transition-colors truncate cursor-pointer"
                            >
                              {srv.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Col 4: Zone d'intervention */}
                  {showServiceArea && (
                    <div className={vp('space-y-2.5', 'space-y-2.5', 'lg:col-span-2 space-y-2.5')}>
                      <h4 className="text-xs font-bold text-white">{serviceAreaTitleVal}</h4>
                      <div className="space-y-2 text-[12px] opacity-85">
                        {serviceAreaVal && (
                          <div className="flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-white shrink-0 mt-0.5" />
                            <span>{serviceAreaVal}</span>
                          </div>
                        )}
                        {hoursSummaryVal && (
                          <div className="flex items-start gap-2">
                            <Clock className="w-3.5 h-3.5 text-white shrink-0 mt-0.5" />
                            <span className="whitespace-pre-line">{hoursSummaryVal}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Col 5: Contact */}
                  {showContact && (hasPhone || hasEmail || hasAddress) && (
                    <div className={vp('space-y-2.5', 'space-y-2.5', 'lg:col-span-3 space-y-2.5')}>
                      <h4 className="text-xs font-bold text-white">{footerContactTitleVal}</h4>
                      <div className="space-y-2 text-[12px] opacity-90">
                        {hasPhone && (
                          <div className="flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5 text-white shrink-0" />
                            <a href={`tel:${phoneVal}`} className="hover:text-amber-300 transition-colors font-semibold">{phoneVal}</a>
                          </div>
                        )}
                        {hasEmail && (
                          <div className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-white shrink-0" />
                            <a href={`mailto:${emailVal}`} className="hover:text-amber-300 transition-colors truncate">{emailVal}</a>
                          </div>
                        )}
                        {hasAddress && (
                          <div className="flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-white shrink-0 mt-0.5" />
                            <span>{addressVal}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom bar */}
                <div className="pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-sky-200/70">
                  <div>{copyrightVal}</div>
                  {(legalLabel || privacyLabel || sitemapLabel) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {legalLabel && <a href={legalUrl} className="hover:text-white transition-colors">{legalLabel}</a>}
                      {legalLabel && privacyLabel && <span className="text-white/30">|</span>}
                      {privacyLabel && <a href={privacyUrl} className="hover:text-white transition-colors">{privacyLabel}</a>}
                      {(legalLabel || privacyLabel) && sitemapLabel && <span className="text-white/30">|</span>}
                      {sitemapLabel && <a href={sitemapUrl} className="hover:text-white transition-colors">{sitemapLabel}</a>}
                    </div>
                  )}
                </div>
              </div>
            </footer>
          );
        }

        return (
          <footer
            id="contact"
            className="text-stone-400 text-xs border-t border-stone-800"
            style={{ backgroundColor: styles.bgColor || secondaryColor || '#121214', ...bodyFontStyle }}
          >
            <div className={vp(
              'max-w-7xl mx-auto px-4 pt-10 pb-6 space-y-8',
              'max-w-7xl mx-auto px-6 pt-12 pb-7 space-y-10',
              'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-6 sm:pb-8 space-y-8 sm:space-y-12'
            )}>

              <div className={vp(
                'grid grid-cols-1 gap-7 text-left items-start',
                'grid grid-cols-2 gap-8 text-left items-start',
                'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-7 sm:gap-8 text-left items-start'
              )}>

                {/* Col 1 : Logo & Identité */}
                <div className={vp('space-y-3', 'space-y-3', 'lg:col-span-3 space-y-3')}>
                  <div className="flex items-center gap-3">
                    {logoUrl && logoUrl.trim() !== '' ? (
                      <img
                        src={logoUrl}
                        alt={brandNameVal || 'Logo'}
                        className={footerLogoClass}
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : !hideDefaultIcon ? (
                      <HairStudioLogo className={footerIconClass} color={primaryColor} />
                    ) : null}
                    {(hasBrandName || hasSubtitle) && (
                      <div>
                        {hasBrandName && (
                          <span className="text-lg font-bold text-white tracking-tight block" style={headingFontStyle}>
                            {brandNameVal}
                          </span>
                        )}
                        {hasSubtitle && (
                          <span className="text-[9px] font-medium tracking-[0.2em] uppercase text-stone-400 block -mt-0.5">
                            {subtitleVal}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  {settings.footerDescription && settings.footerDescription.trim() !== '' && (
                    <p className="text-[11px] text-stone-400 leading-relaxed max-w-xs">
                      {settings.footerDescription}
                    </p>
                  )}
                </div>

                {/* Col 2 : Menu de Navigation du Pied de page */}
                {showFooterNav && footerLinks.length > 0 && (
                  <div className={vp('space-y-3', 'space-y-3', 'lg:col-span-3 space-y-3')}>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      {settings.footerNavTitle || 'Navigation'}
                    </h4>
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[12px] text-stone-300">
                      {footerLinks.map((link: any, idx: number) => (
                        <li key={idx}>
                          <a
                            href={link.url || '#'}
                            onClick={(e) => handleFooterNavClick(e, link.url)}
                            className="hover:text-amber-300 transition-colors cursor-pointer"
                          >
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Col 3 : Coordonnées (Adresse, Tél, Email — synchronisées globalement) */}
                {showContact && (hasAddress || hasPhone || hasEmail) && (
                  <div className={vp('space-y-2.5 text-stone-300', 'space-y-2.5 text-stone-300', 'lg:col-span-3 space-y-2.5 text-stone-300')}>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Coordonnées</h4>
                    {hasAddress && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-stone-400 flex-shrink-0 mt-0.5" />
                        <span>{addressVal}</span>
                      </div>
                    )}
                    {hasPhone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-stone-400 flex-shrink-0" />
                        <a href={`tel:${phoneVal}`} className="hover:text-amber-300 transition-colors">{phoneVal}</a>
                      </div>
                    )}
                    {hasEmail && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-stone-400 flex-shrink-0" />
                        <a href={`mailto:${emailVal}`} className="hover:text-amber-300 transition-colors">{emailVal}</a>
                      </div>
                    )}
                  </div>
                )}

                {/* Col 4 : Réseaux sociaux & Liens Légaux */}
                <div className={vp('space-y-4', 'space-y-4', 'lg:col-span-3 space-y-4')}>
                  {showSocials && (fbUrl || igUrl || ytUrl || ttUrl) && (
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Suivez-nous</h4>
                      <div className="flex items-center gap-2.5 text-stone-300">
                        {fbUrl && fbUrl.trim() !== '' && (
                          <a href={fbUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors">
                            <Facebook className="w-4 h-4" />
                          </a>
                        )}
                        {igUrl && igUrl.trim() !== '' && (
                          <a href={igUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors">
                            <Instagram className="w-4 h-4" />
                          </a>
                        )}
                        {ytUrl && ytUrl.trim() !== '' && (
                          <a href={ytUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors">
                            <Youtube className="w-4 h-4" />
                          </a>
                        )}
                        {ttUrl && ttUrl.trim() !== '' && (
                          <a href={ttUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors">
                            <TikTokIcon className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {(legalLabel || privacyLabel) && (
                    <div className="space-y-1.5 text-[11px] text-stone-400">
                      {legalLabel && (
                        <div><a href={legalUrl} className="hover:text-stone-200 transition-colors">{legalLabel}</a></div>
                      )}
                      {privacyLabel && (
                        <div><a href={privacyUrl} className="hover:text-stone-200 transition-colors">{privacyLabel}</a></div>
                      )}
                    </div>
                  )}
                </div>

              </div>

              {/* Copyright centré */}
              {copyrightVal && (
                <div className="pt-6 border-t border-stone-800 text-center text-[11px] text-stone-500">
                  <p>{copyrightVal}</p>
                </div>
              )}

            </div>
          </footer>
        );
      })()}

      {/* =========================================================================
          10. MODULE INTERACTIF DE RÉSERVATION EN TEMPS RÉEL (4 ÉTAPES)
          ========================================================================= */}
      {section.type === 'booking_engine' && (
        <section
          id="reservation-flow"
          className="py-14 sm:py-20"
          style={{ backgroundColor: styles.bgColor || '#faf8f5', ...sectionPaddingStyle }}
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6">

            <div className={`max-w-xl ${alignment === 'center' ? 'mx-auto' : alignment === 'right' ? 'ml-auto' : ''} ${alignTextClass} mb-10 space-y-2`}>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold border border-amber-200">
                <Clock className="w-3.5 h-3.5 text-amber-700" />
                <span>{settings.badgeText || 'Réservation en Temps Réel'}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight" style={headingFontStyle}>
                {settings.heading || 'Réservez votre moment beauté'}
              </h2>
              <p className="text-xs sm:text-sm text-stone-500">
                {settings.subtitle || 'Sélectionnez votre prestation, votre coiffeur et confirmez votre créneau en toute simplicité.'}
              </p>
            </div>

            {/* Carte interactive */}
            <div className="bg-white border border-stone-200/90 shadow-xl overflow-hidden p-6 sm:p-8" style={{ borderRadius: cardRadius }}>
              {renderBookingFlow()}
            </div>

          </div>
        </section>
      )}

      {/* =========================================================================
          11. HERO SIMPLE (BANNIÈRE DE SOUS-PAGE / EN-TÊTE UNIVERSEL)
          ========================================================================= */}
      {section.type === 'hero_simple' && (() => {
        const hasBgImage = Boolean(settings.bgImageUrl && settings.bgImageUrl.trim() !== '');
        const overlayOpacity = settings.overlayOpacity !== undefined ? settings.overlayOpacity : 55;
        const ctaText = settings.ctaPrimaryText || settings.buttonText || '';
        const ctaLink = settings.ctaPrimaryLink || settings.buttonLink || '#reservation';

        return (
          <section
            className="relative overflow-hidden text-white py-14 sm:py-20"
            style={{
              backgroundColor: styles.bgColor || secondaryColor || '#0f172a',
              ...sectionPaddingStyle
            }}
          >
            {hasBgImage && (
              <>
                <img
                  src={settings.bgImageUrl}
                  alt={settings.title || 'Bannière'}
                  className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                />
                <div
                  className="absolute inset-0 bg-stone-950 pointer-events-none"
                  style={{ opacity: overlayOpacity / 100 }}
                />
              </>
            )}

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className={`${alignTextClass} space-y-4`}>
                {Boolean(settings.tagline && settings.tagline.trim() !== '') && (
                  <div className="text-xs font-bold uppercase tracking-widest" style={{ color: primaryColor }}>
                    {settings.tagline}
                  </div>
                )}
                {Boolean(settings.title && settings.title.trim() !== '') && (
                  <h1
                    className={`${vp('text-2xl', 'text-3xl', 'text-3xl sm:text-4xl lg:text-5xl')} font-bold text-white tracking-tight leading-tight`}
                    style={headingFontStyle}
                  >
                    {settings.title}
                  </h1>
                )}
                {Boolean(settings.subtitle && settings.subtitle.trim() !== '') && (
                  <p className={`text-sm sm:text-base text-stone-200 leading-relaxed max-w-2xl ${alignment === 'center' ? 'mx-auto' : alignment === 'right' ? 'ml-auto' : ''}`}>
                    {settings.subtitle}
                  </p>
                )}
                {Boolean(ctaText && ctaText.trim() !== '') && (
                  <div className={`pt-2 flex ${alignment === 'left' ? 'justify-start' : alignment === 'right' ? 'justify-end' : 'justify-center'}`}>
                    <button
                      type="button"
                      onClick={() => handleLinkAction(null, ctaLink)}
                      className="px-7 py-3 font-bold text-xs sm:text-sm shadow-lg transition-all hover:brightness-105 active:scale-95 inline-flex items-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                        color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || globalBtnText,
                        borderRadius: btnRadius
                      }}
                    >
                      <span>{ctaText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })()}

      {/* =========================================================================
          12. BLOC POINTS CLÉS / ENGAGEMENTS (FEATURES)
          ========================================================================= */}
      {section.type === 'features' && (() => {
        const featuresList = Array.isArray(settings.items) && settings.items.length > 0
          ? settings.items
          : isPlumberVariant
            ? [
                { icon: 'ShieldCheck', title: 'Travail soigné et professionnel', description: '' },
                { icon: 'Clock', title: 'Réactivité et ponctualité', description: '' },
                { icon: 'Euro', title: 'Devis clair et transparent', description: '' },
                { icon: 'Handshake', title: 'Accompagnement personnalisé', description: '' }
              ]
            : [
                { icon: 'ShieldCheck', title: 'Qualité Certifiée', description: 'Un savoir-faire d’excellence et des produits sélectionnés.' },
                { icon: 'Sparkles', title: 'Accueil Personnalisé', description: 'Un diagnostic complet adapté à votre style et vos envies.' },
                { icon: 'Award', title: 'Satisfaction Garantie', description: 'Des finitions soignées pour un résultat à la hauteur.' }
              ];

        if (isPlumberVariant) {
          const bandBg = styles.bgColor || '#edf6fc';
          const iconHex = settings.accentColor || primaryColor || '#008bd2';
          const headingHex = styles.textColor || '#052c52';
          const pillarGridCols =
            featuresList.length === 1
              ? 'sm:grid-cols-1 max-w-xs mx-auto'
              : featuresList.length === 2
                ? 'sm:grid-cols-2'
                : featuresList.length === 3
                  ? 'sm:grid-cols-3'
                  : 'sm:grid-cols-4';
          return (
            <section
              className={vp('py-8 px-4', 'py-10 px-6', 'py-10 sm:py-12 px-4 sm:px-6 lg:px-8')}
              style={{ backgroundColor: bandBg, ...sectionPaddingStyle }}
            >
              <div className="max-w-7xl mx-auto">
                <div className={vp(
                  'grid grid-cols-1 gap-6 items-center',
                  'grid grid-cols-12 gap-6 items-center',
                  'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center'
                )}>
                  {/* Left Title Column */}
                  <div className={vp('text-center space-y-1', 'col-span-12 space-y-1 text-left', 'lg:col-span-4 space-y-1.5 text-center lg:text-left')}>
                    {Boolean(settings.tagline && settings.tagline.trim() !== '') && (
                      <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: iconHex }}>
                        {settings.tagline}
                      </div>
                    )}
                    <h2
                      className="text-xl sm:text-2xl font-extrabold tracking-tight"
                      style={{ ...headingFontStyle, color: headingHex }}
                    >
                      {settings.heading || 'Pourquoi nous choisir ?'}
                    </h2>
                    {Boolean(settings.description === undefined || settings.description.trim() !== '') && (
                      <p
                        className="text-xs sm:text-sm text-slate-600 font-medium leading-snug"
                        style={styles.textColor ? { color: styles.textColor, opacity: 0.85 } : undefined}
                      >
                        {settings.description || 'Un service de qualité, pour votre satisfaction.'}
                      </p>
                    )}
                  </div>

                  {/* Right Horizontal Pillars */}
                  <div className={vp(
                    'grid grid-cols-2 gap-4',
                    `col-span-12 grid ${pillarGridCols} divide-x divide-sky-200/80`,
                    `lg:col-span-8 grid grid-cols-2 ${pillarGridCols} gap-4 sm:gap-0 sm:divide-x divide-sky-200/90`
                  )}>
                    {featuresList.map((feat: any, idx: number) => (
                      <div key={idx} className="flex flex-col items-center text-center px-3 py-1 space-y-2">
                        <div
                          className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-xs"
                          style={{ backgroundColor: iconHex }}
                        >
                          {renderIconByName(feat.icon, 'w-5 h-5 text-white')}
                        </div>
                        <div
                          className="text-xs sm:text-[13px] font-bold leading-snug"
                          style={{ color: headingHex }}
                        >
                          {feat.title}
                        </div>
                        {Boolean(feat.description && feat.description.trim() !== '') && (
                          <p className="text-[11px] text-slate-500 leading-tight">{feat.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          );
        }

        return (
          <section
            className="py-14 sm:py-20 bg-white"
            style={{ backgroundColor: styles.bgColor || '#ffffff', ...sectionPaddingStyle }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className={`max-w-2xl ${alignment === 'center' ? 'mx-auto' : alignment === 'right' ? 'ml-auto' : ''} ${alignTextClass} space-y-2`}>
                {Boolean(settings.tagline && settings.tagline.trim() !== '') && (
                  <div className="text-xs font-bold uppercase tracking-widest" style={{ color: primaryColor }}>
                    {settings.tagline}
                  </div>
                )}
                {Boolean(settings.heading && settings.heading.trim() !== '') && (
                  <h2 className={`${vp('text-xl', 'text-2xl', 'text-2xl sm:text-3xl')} font-bold text-stone-900 tracking-tight`} style={headingFontStyle}>
                    {settings.heading}
                  </h2>
                )}
                {Boolean(settings.description && settings.description.trim() !== '') && (
                  <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">{settings.description}</p>
                )}
              </div>

              <div className={vp(
                'grid grid-cols-1 gap-4',
                'grid grid-cols-2 gap-5',
                'grid grid-cols-1 md:grid-cols-3 gap-6'
              )}>
                {featuresList.map((feat: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-6 bg-stone-50/70 border border-stone-200/90 shadow-xs hover:shadow-md transition-shadow space-y-3"
                    style={{ borderRadius: cardRadius }}
                  >
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center border"
                      style={{
                        borderColor: `${primaryColor}55`,
                        color: primaryColor,
                        backgroundColor: `${primaryColor}14`
                      }}
                    >
                      {renderIconByName(feat.icon, 'w-5 h-5')}
                    </div>
                    <h3 className="text-base font-bold text-stone-900" style={headingFontStyle}>
                      {feat.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* =========================================================================
          13. GRILLE PRODUITS BOUTIQUE (PRODUCTS GRID)
          ========================================================================= */}
      {section.type === 'products_grid' && (() => {
        const allProducts = Array.isArray(siteData?.products) ? siteData.products : [];
        const maxProducts = Number(settings.maxItems) === 0 ? allProducts.length : (Number(settings.maxItems) || 8);
        const displayedProducts = allProducts.slice(0, maxProducts);

        return (
          <section
            id="boutique"
            className="py-14 sm:py-20 bg-[#faf8f5]"
            style={{ backgroundColor: styles.bgColor || '#faf8f5', ...sectionPaddingStyle }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className={`max-w-2xl ${alignment === 'center' ? 'mx-auto' : alignment === 'right' ? 'ml-auto' : ''} ${alignTextClass} space-y-2`}>
                {Boolean(settings.tagline && settings.tagline.trim() !== '') && (
                  <div className="text-xs font-bold uppercase tracking-widest" style={{ color: primaryColor }}>
                    {settings.tagline}
                  </div>
                )}
                <h2 className={`${vp('text-xl', 'text-2xl', 'text-2xl sm:text-3xl')} font-bold text-stone-900 tracking-tight`} style={headingFontStyle}>
                  {settings.heading || 'Notre Boutique'}
                </h2>
                {Boolean(settings.description && settings.description.trim() !== '') && (
                  <p className="text-xs sm:text-sm text-stone-500">{settings.description}</p>
                )}
              </div>

              {displayedProducts.length === 0 ? (
                <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-stone-500 text-xs sm:text-sm">
                  <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-stone-300" />
                  <p>Aucun produit configuré pour le moment dans l’Espace Propriétaire.</p>
                </div>
              ) : (
                <div className={vp(
                  'grid grid-cols-2 gap-3',
                  'grid grid-cols-3 gap-4',
                  'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6'
                )}>
                  {displayedProducts.map((prod: any, idx: number) => {
                    let imgUrl = prod.image || prod.image_url || '';
                    if (!imgUrl && prod.images_json) {
                      try {
                        const parsed = JSON.parse(prod.images_json);
                        if (Array.isArray(parsed) && parsed[0]) imgUrl = parsed[0];
                      } catch {}
                    }
                    return (
                      <div
                        key={prod.id || idx}
                        className="bg-white border border-stone-200/90 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
                        style={{ borderRadius: cardRadius }}
                      >
                        <div className="aspect-square bg-stone-100 overflow-hidden">
                          {imgUrl ? (
                            <img src={imgUrl} alt={prod.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-stone-300">
                              <ShoppingBag className="w-8 h-8" />
                            </div>
                          )}
                        </div>
                        <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2">
                          <div>
                            {prod.category_name && (
                              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: primaryColor }}>
                                {prod.category_name}
                              </span>
                            )}
                            <h3 className="text-xs sm:text-sm font-bold text-stone-900 line-clamp-1 mt-0.5">{prod.title}</h3>
                            {prod.description && (
                              <p className="text-[11px] text-stone-500 line-clamp-2 mt-1">{prod.description}</p>
                            )}
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                            <span className="text-sm font-black text-stone-900">
                              {Number(prod.price || 0).toFixed(2)} {currencySymbol}
                            </span>
                            <button
                              type="button"
                              onClick={() => scrollToBooking()}
                              className="px-3 py-1.5 text-[11px] font-bold shadow-xs transition-all hover:brightness-105 cursor-pointer"
                              style={{
                                backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                                color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || globalBtnText,
                                borderRadius: btnRadius
                              }}
                            >
                              Commander
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {/* =========================================================================
          14. FORMULAIRE DE CONTACT & DEVIS (CONTACT FORM)
          ========================================================================= */}
      {section.type === 'contact_form' && (() => {
        const showContactInfo = settings.showContactInfo !== false;
        const phoneVal = siteData?.companyInfo?.phone || '';
        const emailVal = siteData?.companyInfo?.email || '';
        const addressVal = siteData?.companyInfo?.address || '';

        const handleSubmitContact = async (e: React.FormEvent) => {
          e.preventDefault();
          if (!contactForm.name.trim() || !contactForm.email.trim()) {
            setContactError('Veuillez renseigner votre nom et votre email.');
            return;
          }
          setContactError(null);
          if (isEditor) {
            setContactSubmitted(true);
            return;
          }
          setContactSubmitting(true);
          try {
            const res = await fetch(`/api/sites/${siteData?.siteId}/data`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: 'contact_form',
                name: contactForm.name,
                email: contactForm.email,
                phone: contactForm.phone,
                message: contactForm.message
              })
            });
            if (!res.ok) {
              const data = await res.json().catch(() => ({}));
              throw new Error(data.error || 'Envoi impossible pour le moment.');
            }
            setContactSubmitted(true);
            setContactForm({ name: '', email: '', phone: '', message: '' });
          } catch (err: any) {
            setContactError(err.message || 'Une erreur est survenue.');
          } finally {
            setContactSubmitting(false);
          }
        };

        return (
          <section
            id="contact-form"
            className="py-14 sm:py-20 bg-white"
            style={{ backgroundColor: styles.bgColor || '#ffffff', ...sectionPaddingStyle }}
          >
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className={`max-w-2xl ${alignment === 'center' ? 'mx-auto' : alignment === 'right' ? 'ml-auto' : ''} ${alignTextClass} space-y-2`}>
                {Boolean(settings.tagline && settings.tagline.trim() !== '') && (
                  <div className="text-xs font-bold uppercase tracking-widest" style={{ color: primaryColor }}>
                    {settings.tagline}
                  </div>
                )}
                <h2 className={`${vp('text-xl', 'text-2xl', 'text-2xl sm:text-3xl')} font-bold text-stone-900 tracking-tight`} style={headingFontStyle}>
                  {settings.heading || 'Contactez-nous'}
                </h2>
                {Boolean(settings.description && settings.description.trim() !== '') && (
                  <p className="text-xs sm:text-sm text-stone-500">{settings.description}</p>
                )}
              </div>

              <div className={showContactInfo ? vp('grid grid-cols-1 gap-6', 'grid grid-cols-12 gap-6', 'grid grid-cols-1 md:grid-cols-12 gap-8') : ''}>
                {showContactInfo && (
                  <div
                    className={`${vp('w-full', 'col-span-5', 'md:col-span-5')} p-6 text-white space-y-4`}
                    style={{ backgroundColor: secondaryColor, borderRadius: cardRadius }}
                  >
                    <h3 className="text-lg font-bold" style={headingFontStyle}>Nos Coordonnées</h3>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      Une question, une demande sur-mesure ou un devis ? Écrivez-nous directement.
                    </p>
                    <div className="space-y-3 pt-2 text-xs text-stone-200">
                      {phoneVal && (
                        <div className="flex items-center gap-2.5">
                          <Phone className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                          <span>{phoneVal}</span>
                        </div>
                      )}
                      {emailVal && (
                        <div className="flex items-center gap-2.5">
                          <Mail className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                          <span>{emailVal}</span>
                        </div>
                      )}
                      {addressVal && (
                        <div className="flex items-start gap-2.5">
                          <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: primaryColor }} />
                          <span>{addressVal}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div
                  className={`${showContactInfo ? vp('w-full', 'col-span-7', 'md:col-span-7') : 'max-w-2xl mx-auto'} p-6 bg-stone-50 border border-stone-200`}
                  style={{ borderRadius: cardRadius }}
                >
                  {contactSubmitted ? (
                    <div className="py-8 text-center space-y-3">
                      <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                      <h4 className="text-base font-bold text-stone-900">Message envoyé avec succès</h4>
                      <p className="text-xs text-stone-600">Merci ! Nous vous répondrons dans les plus brefs délais.</p>
                      <button
                        type="button"
                        onClick={() => setContactSubmitted(false)}
                        className="px-4 py-2 text-xs font-bold bg-stone-200 text-stone-800 rounded-lg cursor-pointer"
                      >
                        Envoyer un autre message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitContact} className="space-y-3.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          placeholder="Votre nom complet *"
                          className="w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-amber-500 text-stone-900"
                        />
                        <input
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          placeholder="Votre adresse email *"
                          className="w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-amber-500 text-stone-900"
                        />
                      </div>
                      <input
                        type="tel"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                        placeholder="Téléphone (optionnel)"
                        className="w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-amber-500 text-stone-900"
                      />
                      <textarea
                        rows={4}
                        required
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        placeholder="Décrivez votre besoin..."
                        className="w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-amber-500 text-stone-900 resize-y"
                      />
                      {contactError && <p className="text-rose-600 font-semibold">{contactError}</p>}
                      <button
                        type="submit"
                        disabled={contactSubmitting}
                        className="px-6 py-2.5 font-bold text-xs shadow-sm transition-all hover:brightness-105 inline-flex items-center gap-2 cursor-pointer"
                        style={{
                          backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                          color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || globalBtnText,
                          borderRadius: btnRadius
                        }}
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{contactSubmitting ? 'Envoi...' : (settings.buttonText || 'Envoyer le message')}</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Global interactive booking modal (accessible anywhere on the site) */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden max-h-[92vh] flex flex-col">
            <div className="p-4 sm:p-5 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-sm">Réservation en Ligne</span>
                <span className="text-[11px] text-stone-400 ml-2">
                  Étape {bookingStep} sur 4
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsBookingModalOpen(false);
                  if (bookingStep === 5) {
                    setBookingStep(1);
                    setBookingSubmitted(null);
                  }
                }}
                className="w-8 h-8 rounded-full bg-stone-800 text-stone-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 sm:p-8 overflow-y-auto flex-1">
              {renderBookingFlow()}
            </div>
          </div>
        </div>
      )}

      {/* Showcase Grid section (real responsive grid instead of empty placeholder) */}
      {section.type === 'showcase_grid' && (
        <section
          className="py-14 bg-white"
          style={{ backgroundColor: styles.bgColor || '#ffffff', ...sectionPaddingStyle }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className={`${alignTextClass} space-y-1.5`}>
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900" style={headingFontStyle}>
                {settings.heading || 'Galerie'}
              </h2>
              {Boolean(settings.description && settings.description.trim() !== '') && (
                <p className="text-xs sm:text-sm text-stone-500">{settings.description}</p>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {galleryItems.slice(0, 6).map((item: any, idx: number) => (
                <div key={item.id || idx} className="overflow-hidden border border-stone-200 aspect-[4/3] bg-stone-100" style={{ borderRadius: cardRadius }}>
                  <img src={item.image_url || item.imageUrl} alt={item.title || 'Vitrine'} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
