'use client';

import React, { useState } from 'react';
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
  Smile
} from 'lucide-react';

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
  siteTheme?: any;
  siteData?: {
    products?: any[];
    services?: any[];
    teamMembers?: any[];
    openingHours?: any[];
    galleryItems?: any[];
    reviews?: any[];
    bookings?: any[];
  };
  isEditor?: boolean;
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

// Helper to resolve the matching service photo from the project folder
const getServiceImage = (title: string, fallbackUrl?: string) => {
  const t = (title || '').toLowerCase();
  if (t.includes('femme')) return '/images/services/coupe-femme.png';
  if (t.includes('homme')) return '/images/services/coupe-homme.png';
  if (t.includes('enfant')) return '/images/services/coupe-enfant.png';
  if (t.includes('mari')) return '/images/services/coiffure-de-mariee.png';
  if (t.includes('coloration') || t.includes('couleur')) return '/images/services/coloration.png';
  if (t.includes('balayage')) return '/images/services/balayage.png';
  return fallbackUrl || '/images/services/coupe-femme.png';
};

export default function SectionRenderer({
  section,
  isSelected,
  onSelect,
  siteTheme,
  siteData,
  isEditor = false,
}: SectionRendererProps) {
  const settings = section?.settings || {};
  const styles = section?.styles || {};
  const primaryColor = siteTheme?.primaryColor || '#c5a880';
  const globalBtnBg = siteTheme?.buttonColor || siteTheme?.primaryColor || '#c5a880';
  const globalBtnText = siteTheme?.buttonTextColor || (siteTheme?.darkTheme ? '#ffffff' : '#1c1917');
  const currencySymbol = siteTheme?.currency === 'USD' ? '$' : siteTheme?.currency === 'GBP' ? '£' : siteTheme?.currency === 'XOF' ? 'CFA' : '€';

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

  // Exact 6 services from mockup with local folder photos
  const servicesList = (siteData?.services && siteData.services.length > 0) ? siteData.services : [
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

  // Mockup gallery items with fallback (prioritize custom editor settings.items, then dashboard siteData.galleryItems, then presets)
  const galleryItems = (settings.items && settings.items.length > 0)
    ? settings.items
    : ((siteData?.galleryItems && siteData.galleryItems.length > 0)
      ? siteData.galleryItems
      : [
        { title: 'Coupe Pixie Blonde', category: 'Coupe Femme', imageUrl: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=800&q=80' },
        { title: 'Portrait Wavy Brunette', category: 'Coiffage Stylé', imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80' },
        { title: 'Chignon Mariée Bijou', category: 'Mariée Prestige', imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80' },
        { title: 'Dégradé Ciseaux & Barbe', category: 'Coupe Homme', imageUrl: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80' },
        { title: 'Ondulations Châtain Caramel', category: 'Coloration', imageUrl: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=800&q=80' },
        { title: 'Carré Plongeant Texturé', category: 'Coupe Tendance', imageUrl: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80' }
      ]);

  // Mockup verified reviews with fallback
  const reviewsItems = (siteData?.reviews && siteData.reviews.length > 0) ? siteData.reviews : (settings.items || [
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
  ]);

  const availableSlots = ['09:30', '10:15', '11:00', '14:00', '14:45', '15:30', '16:15', '17:00', '17:45', '18:30'];

  const scrollToBooking = (srv?: any) => {
    if (srv) {
      setSelectedService(srv);
      setBookingStep(2);
    }
    const el = document.getElementById('reservation-flow') || document.getElementById('reservation');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleConfirmBooking = () => {
    if (!clientInfo.name || !clientInfo.email || !clientInfo.phone) {
      setBookingError('Veuillez renseigner votre nom, email et numéro de téléphone.');
      return;
    }
    setBookingSubmitting(true);
    setBookingError(null);
    setTimeout(() => {
      setBookingSubmitting(false);
      setBookingSubmitted({
        reference: `HAIR-${Math.floor(100000 + Math.random() * 900000)}`,
        service: selectedService?.title || servicesList[0].title,
        barber: selectedStaff?.name || 'Sophie Martin (Styliste)',
        date: selectedDate,
        time: selectedSlot || '14:00',
        price: selectedService?.price_starting_at || servicesList[0].price_starting_at,
        client: clientInfo.name
      });
      setBookingStep(6);
    }, 550);
  };

  if (!section || (section.is_hidden && !isEditor)) return null;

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
          01. EN-TÊTE & NAVIGATION (TOPBAR SOMBRE + NAVBAR BLANCHE LUMINEUSE)
          ========================================================================= */}
      {section.type === 'header' && (() => {
        const showTopBar = settings.showTopBar !== false;
        const phoneVal = settings.phone !== undefined ? settings.phone : '+1 555 123 4567';
        const emailVal = settings.email !== undefined ? settings.email : 'contact@hairstudio.com';
        const brandNameVal = settings.brandName !== undefined ? settings.brandName : 'HairStudio';
        const subtitleVal = settings.subtitle !== undefined ? settings.subtitle : 'Salon de coiffure';
        const ctaTextVal = settings.ctaButtonText !== undefined ? settings.ctaButtonText : 'Prendre rendez-vous';
        const ctaLinkVal = settings.ctaButtonLink !== undefined ? settings.ctaButtonLink : '#reservation';
        const logoUrl = settings.logoUrl;

        const hasPhone = Boolean(phoneVal && phoneVal.trim() !== '');
        const hasEmail = Boolean(emailVal && emailVal.trim() !== '');
        const hasBrandName = Boolean(brandNameVal && brandNameVal.trim() !== '');
        const hasSubtitle = Boolean(subtitleVal && subtitleVal.trim() !== '');
        const hasCta = Boolean(ctaTextVal && ctaTextVal.trim() !== '');

        const fbUrl = settings.facebookUrl !== undefined ? settings.facebookUrl : 'https://facebook.com';
        const igUrl = settings.instagramUrl !== undefined ? settings.instagramUrl : 'https://instagram.com';
        const ytUrl = settings.youtubeUrl !== undefined ? settings.youtubeUrl : 'https://youtube.com';
        const ttUrl = settings.tiktokUrl !== undefined ? settings.tiktokUrl : 'https://tiktok.com';

        return (
          <header className="w-full font-sans">
            {/* Topbar sombre (affichée si showTopBar !== false) */}
            {showTopBar && (
              <div className="bg-[#121214] text-stone-300 border-b border-stone-800/60 py-2 px-4 sm:px-8 text-xs tracking-wide">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                  {/* Coordonnées rapides */}
                  <div className="flex items-center gap-4 sm:gap-6">
                    {hasPhone && (
                      <a
                        href={`tel:${phoneVal}`}
                        className="flex items-center gap-1.5 hover:text-amber-300 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-amber-400" />
                        <span className="font-medium text-[11px] sm:text-xs">{phoneVal}</span>
                      </a>
                    )}
                    {hasEmail && (
                      <a
                        href={`mailto:${emailVal}`}
                        className="hidden sm:flex items-center gap-1.5 hover:text-amber-300 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-amber-400" />
                        <span className="font-medium text-[11px] sm:text-xs">{emailVal}</span>
                      </a>
                    )}
                  </div>

                  {/* Réseaux sociaux */}
                  <div className="flex items-center gap-3 sm:gap-4 text-stone-400">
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
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">

                {/* Brand Logo avec logo image personnalisé OU logo silhouette dorée */}
                <div className="flex items-center gap-3">
                  {logoUrl && logoUrl.trim() !== '' ? (
                    <img
                      src={logoUrl}
                      alt={brandNameVal || 'Logo'}
                      className="h-10 sm:h-12 w-auto max-w-[140px] object-contain flex-shrink-0"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <HairStudioLogo className="w-10 h-10 flex-shrink-0" color={primaryColor} />
                  )}

                  {(hasBrandName || hasSubtitle) && (
                    <div>
                      {hasBrandName && (
                        <span className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight leading-none block">
                          {brandNameVal}
                        </span>
                      )}
                      {hasSubtitle && (
                        <span className="text-[9px] sm:text-[10px] font-medium tracking-[0.22em] uppercase text-stone-400 block mt-1">
                          {subtitleVal}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Navigation centrale */}
                <nav className="hidden lg:flex items-center space-x-8 text-xs sm:text-[13px] font-semibold text-stone-700 tracking-wide">
                  {(settings.navLinks || [
                    { label: 'Accueil', url: '/' },
                    { label: 'Prestations', url: '#prestations' },
                    { label: 'Notre équipe', url: '#equipe' },
                    { label: 'Galerie', url: '#galerie' },
                    { label: 'Avis', url: '#avis' },
                    { label: 'Contact', url: '#contact' }
                  ]).map((link: any, idx: number) => (
                    <a
                      key={idx}
                      href={link.url}
                      onClick={(e) => {
                        if (link.url.startsWith('#')) {
                          e.preventDefault();
                          const targetId = link.url.replace('#', '');
                          const target = document.getElementById(targetId);
                          if (target) target.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className={`transition-colors cursor-pointer ${idx === 0
                          ? 'text-amber-700 font-bold border-b-2 border-amber-600 pb-0.5'
                          : 'hover:text-amber-600'
                        }`}
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>

                {/* Bouton Réservation Pilule Dorée */}
                {hasCta && (
                  <button
                    type="button"
                    onClick={() => {
                      if (ctaLinkVal.startsWith('#')) {
                        const targetId = ctaLinkVal.replace('#', '');
                        const target = document.getElementById(targetId);
                        if (target) target.scrollIntoView({ behavior: 'smooth' });
                        else scrollToBooking();
                      } else {
                        scrollToBooking();
                      }
                    }}
                    className="px-5 sm:px-6 py-2.5 rounded-full text-white text-xs sm:text-sm font-semibold shadow-xs transition-all hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer"
                    style={{ backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg, color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || '#ffffff' }}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{ctaTextVal}</span>
                  </button>
                )}
              </div>
            </div>
          </header>
        );
      })()}

      {/* =========================================================================
          02. HERO / GRANDE BANNIÈRE SPLIT 2 COLONNES AVEC SLIDER MULTI-SLIDES
          ========================================================================= */}
      {section.type === 'hero' && (() => {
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
              paddingTop: styles.paddingTop || '60px',
              paddingBottom: styles.paddingBottom || '60px'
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
                {/* Voile sombre d'assombrissement avec opacité personnalisable */}
                <div
                  className="absolute inset-0 bg-stone-950 pointer-events-none transition-opacity"
                  style={{ opacity: bgOverlayOpacity / 100 }}
                />
                {/* Dégradé directionnel garantissant la lisibilité du texte à gauche */}
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/50 to-transparent pointer-events-none" />
              </>
            )}

            {/* Flèches de navigation (affichées uniquement si le mode 2 slides est activé) */}
            {heroSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveHeroSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1));
                  }}
                  aria-label="Slide Précédent"
                  className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-stone-900/60 hover:bg-stone-900/90 text-white flex items-center justify-center transition-all backdrop-blur-sm shadow-md cursor-pointer"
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
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-stone-900/60 hover:bg-stone-900/90 text-white flex items-center justify-center transition-all backdrop-blur-sm shadow-md cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 relative z-10">
              <div className={`grid grid-cols-1 ${hasCardImage ? 'lg:grid-cols-12 gap-8 lg:gap-12' : 'max-w-3xl'} items-center`}>

                {/* Colonne Gauche : Titre Playfair avec accentuation dorée */}
                <div className={`${hasCardImage ? 'lg:col-span-6' : 'w-full'} space-y-6 text-left pl-6 sm:pl-8`}>
                  {hasTitle && (
                    <div className="space-y-1">
                      {hasTitlePrefix && (
                        <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-serif font-black tracking-tight leading-[1.15] ${hasBgImage ? 'text-white' : 'text-stone-900'
                          }`}>
                          {currentSlide.titlePrefix}
                        </h1>
                      )}
                      {hasTitleAccent && (
                        <h1
                          className="text-4xl sm:text-5xl lg:text-6xl font-serif italic font-bold tracking-tight leading-[1.15]"
                          style={{ color: primaryColor }}
                        >
                          {currentSlide.titleAccent}
                        </h1>
                      )}
                    </div>
                  )}

                  {hasSubtitle && (
                    <p className={`text-base sm:text-lg max-w-lg font-normal leading-relaxed ${hasBgImage ? 'text-stone-200' : 'text-stone-600'
                      }`}>
                      {currentSlide.subtitle}
                    </p>
                  )}

                  {hasButton && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (currentSlide.ctaPrimaryLink?.startsWith('#')) {
                            const target = document.getElementById(currentSlide.ctaPrimaryLink.replace('#', ''));
                            if (target) target.scrollIntoView({ behavior: 'smooth' });
                          } else {
                            scrollToBooking();
                          }
                        }}
                        className="px-8 py-3.5 rounded-full font-bold text-xs sm:text-sm shadow-md transition-all hover:brightness-105 active:scale-95 flex items-center gap-2.5 cursor-pointer"
                        style={{
                          backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || (currentSlide as any).buttonColor || globalBtnBg,
                          color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || (currentSlide as any).buttonTextColor || globalBtnText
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
                  <div className="lg:col-span-6 flex justify-center items-center pr-6 sm:pr-8">
                    <div className={`relative w-full max-w-md aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl ${hasBgImage ? 'border-4 border-white/20 bg-stone-900/40 backdrop-blur-xs' : 'border-4 border-white/80 bg-stone-100'
                      }`}>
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

              {/* Indicateurs de pagination du slider Hero */}
              {heroSlides.length > 1 && (
                <div className="flex items-center justify-center gap-2 pt-8">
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
              )}

            </div>
          </section>
        );
      })()}

      {/* =========================================================================
          03. NOS PRESTATIONS — GRILLE 6 CARTES EN 1 SEULE LIGNE DESKTOP
          ========================================================================= */}
      {section.type === 'services_featured' && (
        <section
          id="prestations"
          className="py-16 sm:py-20 bg-white"
          style={{ backgroundColor: styles.bgColor || '#ffffff' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

            {/* Header centré avec tirets décoratifs dorés */}
            <div className="text-center max-w-2xl mx-auto space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight flex items-center justify-center gap-2">
                <span className="text-stone-300 font-light">—</span>
                <span>{settings.heading || 'Nos prestations'}</span>
                <span className="text-stone-300 font-light">—</span>
              </h2>
              <p className="text-xs sm:text-sm text-stone-500">
                {settings.description || 'Des services sur mesure pour tous vos besoins'}
              </p>
            </div>

            {/* 6 Cartes alignées côte-à-côte */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-4">
              {servicesList.slice(0, 6).map((srv: any, idx: number) => (
                <div
                  key={srv.id || idx}
                  onClick={() => scrollToBooking(srv)}
                  className="group rounded-2xl overflow-hidden border border-stone-200/90 hover:border-amber-500/70 hover:shadow-xl transition-all duration-300 bg-white flex flex-col cursor-pointer"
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
                  <div className="p-3 text-center flex-1 flex flex-col justify-between">
                    <h3 className="text-xs sm:text-[13px] font-bold text-stone-900 group-hover:text-amber-700 transition-colors line-clamp-1">
                      {srv.title}
                    </h3>
                    <div className="text-[11px] text-stone-500 font-medium mt-1">
                      à partir de <span className="font-bold text-stone-900">{srv.price_starting_at || srv.price} {currencySymbol}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>
      )}

      {/* =========================================================================
          04. À PROPOS DE NOUS / PRÉSENTATION DU SALON (3 COLONNES)
          ========================================================================= */}
      {section.type === 'presentation' && (
        <section
          className="py-16 sm:py-20"
          style={{ backgroundColor: styles.bgColor || '#faf8f5' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">

              {/* Colonne 1 : Photo intérieure salon de coiffure si définie */}
              {Boolean(settings.imageUrl && settings.imageUrl.trim()) && (
                <div className="lg:col-span-5">
                  <div className="rounded-3xl overflow-hidden shadow-xl aspect-[4/3] border border-stone-200/80">
                    <img
                      src={settings.imageUrl}
                      alt="Salon de coiffure intérieur chic"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              )}

              {/* Colonne 2 : Texte et bouton En savoir plus */}
              <div className={`${Boolean(settings.imageUrl && settings.imageUrl.trim()) ? 'lg:col-span-4' : 'lg:col-span-8'} space-y-4`}>
                {Boolean(settings.tagline && settings.tagline.trim()) && (
                  <div className="text-xs font-bold uppercase tracking-wider" style={{ color: primaryColor }}>
                    {settings.tagline}
                  </div>
                )}
                {Boolean(settings.heading && settings.heading.trim()) && (
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight leading-snug">
                    {settings.heading}
                  </h2>
                )}
                {Boolean(settings.description && settings.description.trim()) && (
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
                    {settings.description}
                  </p>
                )}
                {Boolean((settings.buttonText || settings.ctaPrimaryText) && (settings.buttonText || settings.ctaPrimaryText).trim()) && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => scrollToBooking()}
                      className="px-6 py-2.5 rounded-full text-xs font-bold text-stone-900 shadow-sm transition-all hover:brightness-105 active:scale-95 inline-flex items-center gap-2"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <span>{settings.buttonText || settings.ctaPrimaryText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Colonne 3 : Les 3 badges ronds dorés verticaux */}
              <div className="lg:col-span-3 space-y-5 pl-0 lg:pl-2">

                {/* Badge 1 : Qualité premium */}
                <div className="flex items-center gap-3.5 p-2 rounded-2xl transition-colors hover:bg-stone-50">
                  <div
                    className="w-11 h-11 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{ borderColor: primaryColor, color: primaryColor }}
                  >
                    <Gem className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-stone-900">Qualité premium</h4>
                    <p className="text-[11px] text-stone-500">Des prestations haut de gamme</p>
                  </div>
                </div>

                {/* Badge 2 : Équipe experte */}
                <div className="flex items-center gap-3.5 p-2 rounded-2xl transition-colors hover:bg-stone-50">
                  <div
                    className="w-11 h-11 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{ borderColor: primaryColor, color: primaryColor }}
                  >
                    <Heart className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-stone-900">Équipe experte</h4>
                    <p className="text-[11px] text-stone-500">Des coiffeurs passionnés</p>
                  </div>
                </div>

                {/* Badge 3 : Satisfaction garantie */}
                <div className="flex items-center gap-3.5 p-2 rounded-2xl transition-colors hover:bg-stone-50">
                  <div
                    className="w-11 h-11 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{ borderColor: primaryColor, color: primaryColor }}
                  >
                    <Smile className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-stone-900">Satisfaction garantie</h4>
                    <p className="text-[11px] text-stone-500">Votre bonheur, notre priorité</p>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          05. NOTRE ÉQUIPE (8 COLS AVEC 4 AVATARS + 4 COLS ENCARDRÉ DÉDIÉ)
          ========================================================================= */}
      {section.type === 'team' && (
        <section
          id="equipe"
          className="py-16 sm:py-20 bg-white"
          style={{ backgroundColor: styles.bgColor || '#ffffff' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">

              {/* Côté Gauche : 4 Coiffeurs circulaires */}
              <div className="lg:col-span-8 flex flex-col justify-between">
                <div className="text-center space-y-1.5 mb-8">
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight flex items-center justify-center gap-2">
                    <span className="text-stone-300 font-light">—</span>
                    <span>{settings.heading || 'Notre équipe'}</span>
                    <span className="text-stone-300 font-light">—</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-500">
                    {settings.description || 'Des professionnels à votre écoute'}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {teamList.slice(0, 4).map((m: any, idx: number) => (
                    <div
                      key={m.id || idx}
                      onClick={() => {
                        setSelectedStaff(m);
                        scrollToBooking();
                      }}
                      className="text-center group cursor-pointer"
                    >
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden mx-auto border-2 border-stone-200 group-hover:border-amber-500 transition-all duration-300 shadow-sm group-hover:shadow-md">
                        <img
                          src={m.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80'}
                          alt={m.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-stone-900 mt-3 group-hover:text-amber-700 transition-colors">
                        {m.name}
                      </h4>
                      <div className="text-[11px] text-stone-500 font-medium">
                        {m.role}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Côté Droit : Bloc tan/doré "Une équipe de passionnés..." avec photo de coupe */}
              <div className="lg:col-span-4 bg-[#f5ede2] rounded-3xl p-6 sm:p-7 border border-[#e8d7c3] flex flex-col justify-between shadow-sm">
                <div>
                  <h3 className="text-lg sm:text-xl font-serif font-bold text-stone-900 leading-snug">
                    {settings.promoTitle || 'Une équipe de passionnés dédiée à votre beauté'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => scrollToBooking()}
                    className="mt-4 px-5 py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                  >
                    <span>{settings.promoButtonText || 'Rencontrer l’équipe'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-6 rounded-2xl overflow-hidden shadow-md aspect-[16/10] w-full">
                  <img
                    src={settings.promoImageUrl || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'}
                    alt="Coiffeur en action aux ciseaux"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          06. NOTRE GALERIE — CARROUSEL 6 PHOTOS AVEC CHEVRONS ET POINTS
          ========================================================================= */}
      {section.type === 'gallery' && (
        <section
          id="galerie"
          className="py-16 sm:py-20"
          style={{ backgroundColor: styles.bgColor || '#faf8f5' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

            {/* Header centré avec tirets décoratifs */}
            <div className="text-center max-w-2xl mx-auto space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight flex items-center justify-center gap-2">
                <span className="text-stone-300 font-light">—</span>
                <span>{settings.heading || 'Notre galerie'}</span>
                <span className="text-stone-300 font-light">—</span>
              </h2>
              <p className="text-xs sm:text-sm text-stone-500">
                {settings.description || 'Découvrez nos réalisations'}
              </p>
            </div>

            {/* Grille Mosaïque de Luxe Resserrée (Bento Grid épuré sans espaces excessifs) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5 lg:gap-3">
              {galleryItems.slice(0, 6).map((item: any, idx: number) => {
                // Item 0 est la carte Vedette (large format 2 cols x 2 rows)
                const isFeatured = idx === 0;

                return (
                  <div
                    key={idx}
                    onClick={() => setPreviewGalleryItem(item)}
                    className={`group relative overflow-hidden rounded-xl sm:rounded-2xl border border-stone-200/90 bg-stone-900 shadow-xs hover:shadow-lg transition-all duration-300 cursor-pointer ${
                      isFeatured
                        ? 'sm:col-span-2 lg:col-span-2 row-span-2 h-[280px] sm:h-[320px] lg:h-[360px]'
                        : 'col-span-1 row-span-1 h-[135px] sm:h-[155px] lg:h-[175px]'
                    }`}
                  >
                    {/* Image HD avec zoom progressif */}
                    <img
                      src={item.image_url || item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      loading="lazy"
                    />

                    {/* Badge Vedette sur la photo principale */}
                    {isFeatured && (
                      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-950/80 backdrop-blur-md border border-amber-400/40 text-amber-300 text-[10px] sm:text-[11px] font-bold shadow-md">
                        <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
                        <span>Création Signature</span>
                      </div>
                    )}

                    {/* Icône d'agrandissement au survol */}
                    <div className="absolute top-3 right-3 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 text-stone-900 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-y-1 group-hover:translate-y-0 flex items-center justify-center shadow-md backdrop-blur-xs">
                      <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-amber-600" />
                    </div>

                    {/* Voile dégradé avec Titre et Catégorie */}
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent flex flex-col justify-end p-2.5 sm:p-3.5 transition-all duration-300">
                      <div className="transform transition-transform duration-300 group-hover:-translate-y-0.5">
                        {item.category && (
                          <span
                            className="text-[9px] sm:text-[10px] uppercase tracking-wider font-bold block mb-0.5 drop-shadow-xs"
                            style={{ color: primaryColor }}
                          >
                            {item.category}
                          </span>
                        )}
                        <h3 className={`font-serif font-bold text-white drop-shadow-md leading-tight ${
                          isFeatured ? 'text-sm sm:text-base lg:text-lg' : 'text-xs sm:text-[13px]'
                        }`}>
                          {item.title}
                        </h3>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pied de galerie avec invitation */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
              <div className="text-center sm:text-left">
                <h4 className="text-sm font-bold text-stone-900 flex items-center justify-center sm:justify-start gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Inspiré par l’un de nos looks ?</span>
                </h4>
                <p className="text-xs text-stone-500 mt-0.5">
                  Montrez cette réalisation à votre coiffeur lors de votre rendez-vous.
                </p>
              </div>
              <button
                type="button"
                onClick={() => scrollToBooking()}
                className="px-6 py-2.5 rounded-full text-white text-xs sm:text-sm font-semibold shadow-xs transition-all hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg, color: section.styles?.buttonTextColor || '#ffffff' }}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Prendre rendez-vous</span>
              </button>
            </div>

            {/* Modal Lightbox Aperçu HD */}
            {previewGalleryItem && (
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
                      <h3 className="text-base sm:text-lg font-serif font-bold text-white mt-0.5">
                        {previewGalleryItem.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewGalleryItem(null);
                        scrollToBooking();
                      }}
                      className="px-5 py-2 rounded-full text-stone-900 text-xs font-bold shadow-md transition-transform active:scale-95 cursor-pointer"
                      style={{ backgroundColor: primaryColor }}
                    >
                      Choisir ce style
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </section>
      )}

      {/* =========================================================================
          07. TÉMOIGNAGES CLIENTS (3 CARTES AVEC ÉTOILES D'OR)
          ========================================================================= */}
      {section.type === 'testimonials' && (
        <section
          id="avis"
          className="py-16 sm:py-20 bg-white"
          style={{ backgroundColor: styles.bgColor || '#ffffff' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight flex items-center justify-center gap-2">
                <span className="text-stone-300 font-light">—</span>
                <span>{settings.heading || 'Témoignages'}</span>
                <span className="text-stone-300 font-light">—</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviewsItems.slice(0, 3).map((rev: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow"
                >
                  {/* Avatar rond */}
                  <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 border border-stone-200">
                    <img
                      src={rev.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'}
                      alt={rev.author_name || rev.author}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Contenu de l'avis */}
                  <div className="space-y-1.5 flex-1">
                    <p className="text-xs text-stone-700 italic leading-relaxed">
                      "{rev.comment || rev.content}"
                    </p>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <div className="text-xs font-bold text-stone-900 pt-0.5">
                      {rev.author_name || rev.author}
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>
      )}

      {/* =========================================================================
          08. CALL TO ACTION / BANNIÈRE SOMBRE PRE-FOOTER
          ========================================================================= */}
      {section.type === 'cta_banner' && (
        <section
          className="relative overflow-hidden bg-[#121214] text-white py-12 sm:py-16"
          style={{ backgroundColor: styles.bgColor || '#121214' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-10">

              {/* Photo mannequin de gauche si définie */}
              {Boolean(settings.imageUrl && settings.imageUrl.trim()) && (
                <div className="w-32 h-32 sm:w-44 sm:h-44 rounded-2xl overflow-hidden shadow-2xl flex-shrink-0 border border-white/10">
                  <img
                    src={settings.imageUrl}
                    alt="Modèle coiffure prestige"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Texte central si défini */}
              {(Boolean(settings.title && settings.title.trim()) || Boolean(settings.subtitle && settings.subtitle.trim())) && (
                <div className="text-center md:text-left space-y-2 flex-1">
                  {Boolean(settings.title && settings.title.trim()) && (
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white tracking-tight">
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
                <div className="flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollToBooking()}
                    className="px-7 py-3 rounded-full font-bold text-xs sm:text-sm shadow-xl transition-all hover:brightness-105 active:scale-95 flex items-center gap-2"
                    style={{
                      backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg,
                      color: section.styles?.buttonTextColor || section.settings?.buttonTextColor || globalBtnText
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
      )}

      {/* =========================================================================
          09. FOOTER LUXE SOMBRE DU SALON DE COIFFURE
          ========================================================================= */}
      {(section.type === 'footer' || section.type === 'salon_footer') && (
        <footer
          id="contact"
          className="bg-[#121214] text-stone-400 text-xs border-t border-stone-800"
          style={{ backgroundColor: styles.bgColor || '#121214' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8 space-y-12">

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-left items-start">

              {/* Col 1 : Logo & Silhouette */}
              <div className="md:col-span-4 space-y-3">
                <div className="flex items-center gap-3">
                  <HairStudioLogo className="w-9 h-9" color={primaryColor} />
                  <div>
                    <span className="text-lg font-serif font-bold text-white tracking-tight block">
                      {settings.brandName || 'HairStudio'}
                    </span>
                    <span className="text-[9px] font-medium tracking-[0.2em] uppercase text-stone-400 block -mt-0.5">
                      {settings.subtitle || 'Salon de coiffure'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Col 2 : Coordonnées (Adresse, Tél, Email) */}
              <div className="md:col-span-4 space-y-2.5 text-stone-300">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-stone-400 flex-shrink-0" />
                  <span>{settings.address || '45 Avenue de la Beauté, Paris 75008'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-stone-400 flex-shrink-0" />
                  <span>{settings.phone || '+1 555 123 4567'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-stone-400 flex-shrink-0" />
                  <span>{settings.email || 'contact@hairstudio.com'}</span>
                </div>
              </div>

              {/* Col 3 : Suivez-nous & Réseaux sociaux */}
              <div className="md:col-span-2 space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Suivez-nous</h4>
                <div className="flex items-center gap-3 text-stone-300">
                  <a href="https://facebook.com" target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors">
                    <Facebook className="w-4 h-4" />
                  </a>
                  <a href="https://instagram.com" target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors">
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a href="https://youtube.com" target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors">
                    <Youtube className="w-4 h-4" />
                  </a>
                  <a href="https://tiktok.com" target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center transition-colors">
                    <TikTokIcon className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Col 4 : Liens Légaux */}
              <div className="md:col-span-2 space-y-2 text-[11px] text-stone-400 text-left md:text-right">
                <div><a href="#" className="hover:text-stone-200 transition-colors">Mentions légales</a></div>
                <div><a href="#" className="hover:text-stone-200 transition-colors">Politique de confidentialité</a></div>
              </div>

            </div>

            {/* Copyright centré */}
            <div className="pt-6 border-t border-stone-800 text-center text-[11px] text-stone-500">
              <p>{settings.copyright || '© 2025 HairStudio. Tous droits réservés.'}</p>
            </div>

          </div>
        </footer>
      )}

      {/* =========================================================================
          10. MODULE INTERACTIF DE RÉSERVATION EN TEMPS RÉEL (7 ÉTAPES)
          ========================================================================= */}
      {section.type === 'booking_engine' && (
        <section
          id="reservation-flow"
          className="py-14 sm:py-20"
          style={{ backgroundColor: styles.bgColor || '#faf8f5' }}
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6">

            <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold border border-amber-200">
                <Clock className="w-3.5 h-3.5 text-amber-700" />
                <span>Réservation en Temps Réel</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                {settings.heading || 'Réservez votre moment beauté'}
              </h2>
              <p className="text-xs sm:text-sm text-stone-500">
                {settings.subtitle || 'Sélectionnez votre prestation, votre coiffeur et confirmez votre créneau en 1 minute.'}
              </p>
            </div>

            {/* Carte interactive */}
            <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xl overflow-hidden">

              {/* Stepper bar */}
              <div className="p-4 sm:p-5 bg-stone-900 text-white flex items-center justify-between text-xs border-b border-stone-800">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center font-bold text-xs">
                    {bookingStep}
                  </span>
                  <span className="font-bold text-white">
                    {bookingStep === 1 && '1. Choix de la Prestation'}
                    {bookingStep === 2 && '2. Choix du Coiffeur'}
                    {bookingStep === 3 && '3. Date du Rendez-vous'}
                    {bookingStep === 4 && '4. Créneau Horaire'}
                    {bookingStep === 5 && '5. Coordonnées'}
                    {bookingStep === 6 && '6. Confirmation'}
                  </span>
                </div>
                <div className="text-[11px] text-stone-400">
                  Étape {bookingStep} sur 6
                </div>
              </div>

              {/* Step Content */}
              <div className="p-6 sm:p-8">

                {/* STEP 1: SELECT SERVICE */}
                {bookingStep === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-sm sm:text-base font-bold text-stone-900">Choisissez votre prestation :</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {servicesList.map((srv) => (
                        <div
                          key={srv.id}
                          onClick={() => {
                            setSelectedService(srv);
                            setBookingStep(2);
                          }}
                          className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex items-center justify-between ${selectedService?.id === srv.id
                              ? 'border-amber-600 bg-amber-50/60 ring-2 ring-amber-500/20'
                              : 'border-stone-200 hover:border-amber-400 hover:bg-stone-50'
                            }`}
                        >
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold uppercase text-amber-700 bg-amber-100/60 px-2 py-0.5 rounded-full">
                              {srv.category_name}
                            </span>
                            <h4 className="text-xs sm:text-sm font-bold text-stone-900">{srv.title}</h4>
                            <p className="text-[11px] text-stone-500 line-clamp-1">{srv.description}</p>
                          </div>
                          <div className="text-right flex-shrink-0 pl-3">
                            <div className="text-base font-bold text-stone-900">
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
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm sm:text-base font-bold text-stone-900">Choisissez votre coiffeur / coloriste :</h3>
                      <button onClick={() => setBookingStep(1)} className="text-xs text-stone-400 hover:text-stone-600 underline">
                        Modifier prestation
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Option Peu Importe */}
                      <div
                        onClick={() => {
                          setSelectedStaff({ id: 'any', name: 'Peu importe / Premier disponible' });
                          setBookingStep(3);
                        }}
                        className={`p-4 rounded-2xl border text-center cursor-pointer transition-all space-y-2 ${selectedStaff?.id === 'any'
                            ? 'border-amber-600 bg-amber-50/60 ring-2 ring-amber-500/20'
                            : 'border-stone-200 hover:bg-stone-50'
                          }`}
                      >
                        <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center mx-auto">
                          <User className="w-5 h-5" />
                        </div>
                        <div className="text-xs font-bold text-stone-900">Peu importe</div>
                        <p className="text-[10px] text-stone-500">Premier coiffeur disponible</p>
                      </div>

                      {teamList.map((tm) => (
                        <div
                          key={tm.id}
                          onClick={() => {
                            setSelectedStaff(tm);
                            setBookingStep(3);
                          }}
                          className={`p-4 rounded-2xl border text-center cursor-pointer transition-all space-y-2 ${selectedStaff?.id === tm.id
                              ? 'border-amber-600 bg-amber-50/60 ring-2 ring-amber-500/20'
                              : 'border-stone-200 hover:bg-stone-50'
                            }`}
                        >
                          <img
                            src={tm.avatar_url}
                            alt={tm.name}
                            className="w-12 h-12 rounded-full object-cover mx-auto ring-2 ring-amber-500/30"
                          />
                          <div className="text-xs font-bold text-stone-900">{tm.name}</div>
                          <p className="text-[10px] text-amber-700 font-semibold">{tm.role}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 3 & 4: DATE & CRÉNEAUX */}
                {bookingStep === 3 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm sm:text-base font-bold text-stone-900">Sélectionnez date et horaire :</h3>
                      <button onClick={() => setBookingStep(2)} className="text-xs text-stone-400 hover:text-stone-600 underline">
                        Modifier le coiffeur
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-2">Date souhaitée :</label>
                        <input
                          type="date"
                          value={selectedDate}
                          min="2026-11-30"
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full p-3 rounded-xl border border-stone-200 text-xs font-bold text-stone-800 outline-none focus:border-amber-600"
                        />
                        <p className="text-[11px] text-stone-400 mt-1">Salon ouvert du mardi au samedi.</p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-2">Créneaux disponibles :</label>
                        <div className="grid grid-cols-3 gap-2">
                          {availableSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedSlot(slot)}
                              className={`py-2 px-1 text-xs font-mono font-bold rounded-xl border transition-all ${selectedSlot === slot
                                  ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                                  : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-300 hover:bg-white'
                                }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <button
                        type="button"
                        disabled={!selectedSlot}
                        onClick={() => setBookingStep(5)}
                        className="px-6 py-3 rounded-full bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
                      >
                        <span>Continuer vers mes coordonnées</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 5: COORDONNÉES */}
                {bookingStep === 5 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm sm:text-base font-bold text-stone-900">Renseignez vos coordonnées :</h3>
                      <button onClick={() => setBookingStep(3)} className="text-xs text-stone-400 hover:text-stone-600 underline">
                        Modifier l'horaire
                      </button>
                    </div>

                    {bookingError && (
                      <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-2 border border-red-200">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <span>{bookingError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-bold text-stone-700 mb-1">Nom & Prénom *</label>
                        <input
                          type="text"
                          placeholder="Marie Dupont"
                          value={clientInfo.name}
                          onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })}
                          className="w-full p-3 rounded-xl border border-stone-200 outline-none focus:border-amber-600 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-stone-700 mb-1">Téléphone portable *</label>
                        <input
                          type="tel"
                          placeholder="06 12 34 56 78"
                          value={clientInfo.phone}
                          onChange={(e) => setClientInfo({ ...clientInfo, phone: e.target.value })}
                          className="w-full p-3 rounded-xl border border-stone-200 outline-none focus:border-amber-600 font-medium"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-stone-700 mb-1">Adresse Email *</label>
                        <input
                          type="email"
                          placeholder="marie@exemple.fr"
                          value={clientInfo.email}
                          onChange={(e) => setClientInfo({ ...clientInfo, email: e.target.value })}
                          className="w-full p-3 rounded-xl border border-stone-200 outline-none focus:border-amber-600 font-medium"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-stone-700 mb-1">Remarques (optionnel)</label>
                        <textarea
                          rows={2}
                          placeholder="Précisions sur vos cheveux, souhaits particuliers..."
                          value={clientInfo.notes}
                          onChange={(e) => setClientInfo({ ...clientInfo, notes: e.target.value })}
                          className="w-full p-3 rounded-xl border border-stone-200 outline-none focus:border-amber-600"
                        />
                      </div>
                    </div>

                    {/* Résumé avant validation */}
                    <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 text-xs space-y-1.5">
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{selectedService?.title || servicesList[0].title}</span>
                        <span>{selectedService?.price_starting_at || servicesList[0].price_starting_at} {currencySymbol}</span>
                      </div>
                      <div className="flex justify-between text-stone-500 text-[11px]">
                        <span>Coiffeur : {selectedStaff?.name || 'Sophie Martin'}</span>
                        <span>{selectedDate} à {selectedSlot || '14:00'} ({selectedService?.duration || '45 min'})</span>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-between items-center">
                      <span className="text-[11px] text-stone-400">Aucun paiement requis en ligne</span>
                      <button
                        type="button"
                        onClick={handleConfirmBooking}
                        disabled={bookingSubmitting}
                        className="px-7 py-3 rounded-full text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
                        style={{ backgroundColor: section.styles?.buttonColor || section.settings?.buttonColor || globalBtnBg, color: section.styles?.buttonTextColor || '#ffffff' }}
                      >
                        {bookingSubmitting ? 'Validation en cours...' : 'Confirmer mon rendez-vous'}
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 6: CONFIRMATION SUCCESS */}
                {bookingStep === 6 && bookingSubmitted && (
                  <div className="text-center py-6 space-y-5">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                      <Check className="w-8 h-8" />
                    </div>

                    <div>
                      <h3 className="text-2xl font-serif font-bold text-stone-900">Rendez-vous Confirmé !</h3>
                      <p className="text-xs text-stone-500 mt-1">
                        Un SMS et un email de confirmation vous ont été envoyés.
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
                        <span className="text-stone-500">Coiffeur :</span>
                        <span className="font-bold text-stone-800">{bookingSubmitted.barber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500">Date & Heure :</span>
                        <span className="font-bold text-stone-800">{bookingSubmitted.date} à {bookingSubmitted.time}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500">Montant à régler sur place :</span>
                        <span className="font-bold text-stone-900">{bookingSubmitted.price} {currencySymbol}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setBookingStep(1);
                        setBookingSubmitted(null);
                        setSelectedSlot('');
                      }}
                      className="px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold"
                    >
                      Prendre un autre rendez-vous
                    </button>
                  </div>
                )}

              </div>
            </div>

          </div>
        </section>
      )}

      {/* Fallback for unknown or showcase sections */}
      {section.type === 'showcase_grid' && (
        <div className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold">{settings.heading || 'Galerie'}</h2>
          </div>
        </div>
      )}

    </div>
  );
}
