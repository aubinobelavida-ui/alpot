'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  ShoppingCart,
  Heart,
  Eye,
  Search,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  CreditCard,
  RotateCcw,
  Star,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  Menu,
  X,
  Check,
  Sparkles,
  Wrench,
  Award,
  Bike,
  Send,
  Facebook,
  Instagram,
  Youtube,
  ArrowLeft,
  SlidersHorizontal,
  BookOpen,
  Calendar,
  FileText
} from 'lucide-react';
import { useStoreCart } from './StoreCartContext';
import {
  FAHRRAD_CURATED_PRODUCTS,
  FAHRRAD_DEFAULT_CATEGORIES,
  FAHRRAD_DEFAULT_HERO_SLIDES
} from '@/lib/fahrrad-catalog';
import { getDefaultEcommerceSuite } from '@/lib/ecommerce-suite';

export interface FahrradSectionRendererProps {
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
    reviews?: any[];
    activeProductSlug?: string;
    blogPosts?: any[];
    brands?: any[];
    tags?: any[];
  };
  isEditor?: boolean;
  previewViewport?: 'desktop' | 'tablet' | 'mobile';
}

export default function FahrradSectionRenderer({
  section,
  isSelected,
  onSelect,
  onNavigatePage,
  siteTheme,
  siteData,
  isEditor = false,
  previewViewport = 'desktop'
}: FahrradSectionRendererProps) {
  const settings = section?.settings || {};
  const styles = section?.styles || {};
  const companyInfo = siteData?.companyInfo || {};

  const {
    currencySymbol,
    wishlistIds,
    totalItems,
    setIsCartOpen,
    setQuickViewProduct,
    addItem,
    toggleWishlist
  } = useStoreCart();

  // Viewport helper matching SectionRenderer
  const isSimMobile = previewViewport === 'mobile';
  const isSimTablet = previewViewport === 'tablet';
  const vp = (mobileCls: string, tabletCls: string, desktopResponsiveCls: string) => {
    if (isSimMobile) return mobileCls;
    if (isSimTablet) return tabletCls;
    return desktopResponsiveCls;
  };

  // Font stack helper
  const resolveFontStack = (fontName?: string) => {
    if (!fontName || fontName === 'Inherit') {
      const tf = siteTheme?.fontFamily || 'Montserrat';
      return `"${tf}", system-ui, sans-serif`;
    }
    const serifFonts = ['Playfair Display', 'Cormorant Garamond', 'Lora'];
    const isSerif = serifFonts.some((f) => f.toLowerCase() === fontName.toLowerCase());
    return isSerif ? `"${fontName}", Georgia, serif` : `"${fontName}", system-ui, sans-serif`;
  };

  const brandColor = styles?.buttonColor || siteTheme?.primaryColor || settings.accentColor || '#F28611';
  const accentGold = settings.accentColor || siteTheme?.accentColor || '#F59E0B';
  const darkSurface = styles?.bgColor || siteTheme?.secondaryColor || '#0B131E';
  const headingFontStyle: React.CSSProperties = {
    fontFamily: resolveFontStack(styles?.fontFamily)
  };
  const sectionPaddingStyle: React.CSSProperties = {
    ...(styles.paddingTop ? { paddingTop: styles.paddingTop } : {}),
    ...(styles.paddingBottom ? { paddingBottom: styles.paddingBottom } : {}),
    ...(styles.textColor ? { color: styles.textColor } : {})
  };

  // Navigation handler supporting internal pages, query params, and smooth scroll
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [urlProductSlug, setUrlProductSlug] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('M (168–178 cm)');
  const [selectedColor, setSelectedColor] = useState<string>('Noir Mat');
  const [detailQty, setDetailQty] = useState<number>(1);
  const [activeDetailTab, setActiveDetailTab] = useState<'description' | 'specs' | 'shipping'>('specs');
  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState<number>(0);
  const [blogCategoryFilter, setBlogCategoryFilter] = useState<string>('ALL');
  const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    if (cat) {
      setActiveCategory(cat);
    }
    const prod = params.get('product');
    if (prod) {
      setUrlProductSlug(prod);
    }
  }, []);

  const handleLinkAction = (url?: string, e?: React.MouseEvent) => {
    if (!url) return;
    const raw = String(url).trim();
    if (!raw || raw === '#') {
      if (e) e.preventDefault();
      return;
    }

    if (raw.startsWith('#')) {
      if (e) e.preventDefault();
      const targetEl = typeof document !== 'undefined' ? document.getElementById(raw.slice(1)) : null;
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (raw.startsWith('/')) {
      const [pathPart, queryPart] = raw.split('?');
      const cleanSlug = pathPart.replace(/^\/+/, '').split('#')[0];

      if (queryPart) {
        const qp = new URLSearchParams(queryPart);
        const catParam = qp.get('category');
        if (catParam && section.type === 'categories_grid') {
          const productsEl = typeof document !== 'undefined' ? document.getElementById('fahrrad-products') : null;
          if (productsEl && cleanSlug === '') {
            if (e) e.preventDefault();
            productsEl.scrollIntoView({ behavior: 'smooth' });
            return;
          }
        }
      }

      if (onNavigatePage) {
        if (e) e.preventDefault();
        onNavigatePage(queryPart ? `${cleanSlug}?${queryPart}` : cleanSlug);
        return;
      }

      if (!isEditor && siteData?.subdomain) {
        if (e) e.preventDefault();
        const base = `/sites/${siteData.subdomain}`;
        if (!cleanSlug) {
          window.location.href = queryPart ? `${base}?${queryPart}` : base;
        } else {
          const pSuffix = `p=${encodeURIComponent(cleanSlug)}`;
          window.location.href = queryPart ? `${base}?${pSuffix}&${queryPart}` : `${base}?${pSuffix}`;
        }
        return;
      }
    }

    if ((raw.startsWith('http://') || raw.startsWith('https://')) && isEditor && e) {
      e.preventDefault();
    }
  };

  // Hero slider state
  const slides: any[] = Array.isArray(settings.slides) && settings.slides.length > 0
    ? settings.slides
    : FAHRRAD_DEFAULT_HERO_SLIDES;

  const [internalSlideIdx, setInternalSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const activeSlideIdx =
    isEditor && settings.activeSlideIndex !== undefined && Number(settings.activeSlideIndex) < slides.length
      ? Number(settings.activeSlideIndex)
      : internalSlideIdx % slides.length;

  useEffect(() => {
    if (section.type !== 'hero' || isEditor || heroPaused || slides.length <= 1) return;
    if (settings.enableCarousel === false) return;
    const t = setInterval(() => {
      setInternalSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(t);
  }, [section.type, isEditor, heroPaused, slides.length, settings.enableCarousel]);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || isEditor) return;
    if (!siteData?.siteId) {
      setNewsletterStatus('success');
      setNewsletterMsg('Merci ! Vous êtes inscrit(e) à la newsletter.');
      setNewsletterEmail('');
      return;
    }
    setNewsletterStatus('submitting');
    try {
      const res = await fetch(`/api/sites/${siteData.siteId}/data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityType: 'newsletter',
          email: newsletterEmail.trim()
        })
      });
      if (!res.ok) throw new Error('Erreur inscription');
      setNewsletterStatus('success');
      setNewsletterMsg('Inscription confirmée ! Code promo -5% : CYCLE5');
      setNewsletterEmail('');
    } catch {
      setNewsletterStatus('error');
      setNewsletterMsg('Impossible de valider votre email pour le moment.');
    }
  };

  // Helper to resolve first image across JSON string, array, or single URL field
  const parseFirstImage = (p: any): string => {
    if (p?.image && typeof p.image === 'string') return p.image;
    if (p?.image_url && typeof p.image_url === 'string') return p.image_url;
    if (Array.isArray(p?.images) && p.images[0]) return p.images[0];
    if (typeof p?.images_json === 'string' && p.images_json.trim()) {
      try {
        const parsed = JSON.parse(p.images_json);
        if (Array.isArray(parsed) && parsed[0]) return parsed[0];
      } catch {
        // ignore JSON parse error
      }
    }
    return '/images/fahrrad/slide-1.png';
  };

  // Products resolution
  const products = useMemo(() => {
    const raw = Array.isArray(siteData?.products) && siteData.products.length > 0
      ? siteData.products
      : FAHRRAD_CURATED_PRODUCTS;
    return raw.map((p: any) => {
      const seedMatch = FAHRRAD_CURATED_PRODUCTS.find(
        (sp) => sp.slug === p.slug || sp.sku === p.sku || sp.title === p.title
      );
      const firstImage = parseFirstImage(p);
      const gallery =
        Array.isArray(p.gallery) && p.gallery.length > 0
          ? p.gallery
          : seedMatch?.gallery && seedMatch.gallery.length > 0
            ? seedMatch.gallery
            : [firstImage, '/images/fahrrad/slide-1.png', '/images/fahrrad/slide-3.jpg'].filter(
                (v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx
              );
      const specs =
        Array.isArray(p.specs) && p.specs.length > 0
          ? p.specs
          : seedMatch?.specs || [
              { label: 'Catégorie', value: p.category_name || 'Cycles' },
              { label: 'Référence SKU', value: p.sku || 'CS-2026' },
              { label: 'Disponibilité', value: Number(p.stock ?? 5) > 0 ? 'Prêt à expédier' : 'Sur commande' },
              { label: 'Préparation', value: 'Montage & réglage 24 points atelier' },
              { label: 'Garantie', value: '2 ans constructeur cadre & composants' }
            ];
      let tagsArr: string[] = [];
      if (Array.isArray(p.tags)) tagsArr = p.tags;
      else if (typeof p.tags_json === 'string' && p.tags_json.trim()) {
        try {
          const parsedTags = JSON.parse(p.tags_json);
          if (Array.isArray(parsedTags)) tagsArr = parsedTags;
        } catch {}
      }
      return {
        id: p.id,
        title: p.title || p.name || 'Vélo Électrique',
        slug: p.slug || p.id,
        description: p.description || '',
        price: Number(p.price || 0),
        compare_price: Number(p.compare_price || p.comparePrice || 0),
        sku: p.sku || '',
        stock: Number(p.stock ?? 5),
        category_name: p.category_name || p.categoryName || 'E-Bikes',
        category_slug: p.category_slug || p.categorySlug || 'ebike',
        brand_name: p.brand_name || '',
        tags: tagsArr,
        badge: p.badge || (Number(p.is_featured) ? 'SÉLECTION 2026' : ''),
        image: firstImage,
        gallery,
        specs,
        is_featured: Number(p.is_featured ?? 0)
      };
    });
  }, [siteData?.products]);

  const resolvedProductSlug = siteData?.activeProductSlug || urlProductSlug || settings.demoProductSlug || '';
  const detailProduct = useMemo(() => {
    if (!products.length) return null;
    if (resolvedProductSlug) {
      const found = products.find(
        (p) =>
          p.slug?.toLowerCase() === resolvedProductSlug.toLowerCase() ||
          String(p.id).toLowerCase() === resolvedProductSlug.toLowerCase()
      );
      if (found) return found;
    }
    return products[0];
  }, [products, resolvedProductSlug]);

  useEffect(() => {
    setDetailQty(1);
    setSelectedGalleryIdx(0);
  }, [detailProduct?.id]);

  const categoriesList = useMemo(() => {
    const uniqueNames = Array.from(new Set(products.map((p) => p.category_name).filter(Boolean)));
    return ['ALL', ...uniqueNames];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = products;
    if (activeCategory && activeCategory !== 'ALL') {
      list = list.filter(
        (p) =>
          p.category_name.toLowerCase() === activeCategory.toLowerCase() ||
          p.category_slug.toLowerCase() === activeCategory.toLowerCase()
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category_name.toLowerCase().includes(q) ||
          (p.sku || '').toLowerCase().includes(q)
      );
    }
    const maxItems = Number(settings.maxItems || 0);
    if (maxItems > 0 && activeCategory === 'ALL' && !searchQuery.trim()) {
      return list.slice(0, maxItems);
    }
    return list;
  }, [products, activeCategory, searchQuery, settings.maxItems]);

  const renderTrustIcon = (name?: string, className = 'w-5 h-5') => {
    switch ((name || '').toLowerCase()) {
      case 'truck':
        return <Truck className={className} />;
      case 'shieldcheck':
      case 'shield':
        return <ShieldCheck className={className} />;
      case 'creditcard':
        return <CreditCard className={className} />;
      case 'rotateccw':
        return <RotateCcw className={className} />;
      case 'wrench':
        return <Wrench className={className} />;
      case 'award':
        return <Award className={className} />;
      case 'bike':
        return <Bike className={className} />;
      default:
        return <Sparkles className={className} />;
    }
  };

  if (!section || (section.is_hidden && !isEditor)) return null;

  const wrapperClass = isEditor
    ? `relative transition-all cursor-pointer group ${
        isSelected ? 'ring-4 ring-blue-500 ring-offset-2 z-10' : 'hover:ring-2 hover:ring-blue-300 hover:ring-offset-1'
      } ${section.is_hidden ? 'opacity-40' : ''}`
    : 'relative';

  return (
    <div onClick={isEditor ? onSelect : undefined} className={wrapperClass}>
      {isEditor && !isSelected && (
        <div className="absolute top-2 left-2 z-30 px-2.5 py-1 rounded-md text-[11px] font-bold shadow-md transition-opacity bg-stone-900/80 text-stone-200 opacity-0 group-hover:opacity-100 pointer-events-none">
          {section.name || section.type}
          {Boolean(section.is_hidden) ? ' (Masqué)' : null}
        </div>
      )}

      {/* 1. HEADER CAPSULE DARK */}
      {section.type === 'header' && (() => {
        const navLinks: Array<{ label: string; url: string }> =
          Array.isArray(settings.navLinks) && settings.navLinks.length > 0
            ? settings.navLinks
            : [
                { label: 'ACCUEIL', url: '/' },
                { label: 'BOUTIQUE', url: '/boutique' },
                { label: 'LIVRAISON', url: '/livraison' },
                { label: 'À PROPOS', url: '/a-propos' },
                { label: 'CONTACT', url: '/contact' }
              ];
        const brandName = settings.brandName || companyInfo.brandName || 'CYCLE STORE';
        const subtitle = settings.subtitle || 'E-BIKES & CYCLES PREMIUM';
        const logoUrl = settings.logoUrl || companyInfo.logoUrl || '/images/fahrrad/cycle-store-logo.svg';

        return (
          <header
            className="w-full sticky top-0 z-40 border-b border-white/10 backdrop-blur-md"
            style={{ backgroundColor: styles?.bgColor || '#0B131E' }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
              {/* Brand */}
              <a
                href="/"
                onClick={(e) => handleLinkAction('/', e)}
                className="flex items-center gap-3 shrink-0 group/logo"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 p-1.5 flex items-center justify-center overflow-hidden">
                  <img src={logoUrl} alt={brandName} className="w-full h-full object-contain" />
                </div>
                <div className="leading-tight">
                  <div className="text-sm sm:text-base font-black tracking-wider text-white uppercase" style={headingFontStyle}>
                    {brandName}
                  </div>
                  {subtitle && (
                    <div className="text-[10px] font-bold tracking-[0.18em] uppercase" style={{ color: accentGold }}>
                      {subtitle}
                    </div>
                  )}
                </div>
              </a>

              {/* Desktop Nav Capsule */}
              <nav className={vp('hidden', 'hidden', 'hidden lg:flex items-center gap-1 bg-white/5 border border-white/10 rounded-full px-3 py-1.5')}>
                {navLinks.map((lnk, idx) => (
                  <a
                    key={idx}
                    href={lnk.url}
                    onClick={(e) => handleLinkAction(lnk.url, e)}
                    className="px-3.5 py-1.5 rounded-full text-[11px] font-extrabold tracking-widest uppercase text-stone-200 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    {lnk.label}
                  </a>
                ))}
              </nav>

              {/* Actions: Search/Boutique + Cart */}
              <div className="flex items-center gap-2 sm:gap-3">
                {settings.ctaButtonText && (
                  <a
                    href={settings.ctaButtonLink || '/boutique'}
                    onClick={(e) => handleLinkAction(settings.ctaButtonLink || '/boutique', e)}
                    className={vp(
                      'hidden',
                      'hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-transform hover:scale-105',
                      'hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-transform hover:scale-105'
                    )}
                    style={{ backgroundColor: brandColor, color: styles?.buttonTextColor || '#ffffff' }}
                  >
                    {settings.ctaButtonText}
                  </a>
                )}

                {settings.showCartButton !== false && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsCartOpen(true);
                    }}
                    className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" style={{ color: accentGold }} />
                    <span className="hidden sm:inline">Panier</span>
                    <span
                      className="min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-black flex items-center justify-center text-stone-950"
                      style={{ backgroundColor: accentGold }}
                    >
                      {totalItems}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMobileNavOpen(!mobileNavOpen);
                  }}
                  className={vp(
                    'p-2 rounded-xl bg-white/10 text-white hover:bg-white/20',
                    'p-2 rounded-xl bg-white/10 text-white hover:bg-white/20',
                    'lg:hidden p-2 rounded-xl bg-white/10 text-white hover:bg-white/20'
                  )}
                >
                  {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {mobileNavOpen && (
              <div className="lg:hidden border-t border-white/10 bg-[#0B131E] px-4 py-4 space-y-2">
                {navLinks.map((lnk, idx) => (
                  <a
                    key={idx}
                    href={lnk.url}
                    onClick={(e) => {
                      setMobileNavOpen(false);
                      handleLinkAction(lnk.url, e);
                    }}
                    className="block px-3 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider text-stone-200 hover:bg-white/10"
                  >
                    {lnk.label}
                  </a>
                ))}
              </div>
            )}
          </header>
        );
      })()}

      {/* 2. HERO SLIDER 3 SLIDES */}
      {section.type === 'hero' && (() => {
        const currentSlide = slides[activeSlideIdx] || slides[0];
        const titleFontFamily = settings.titleFont ? resolveFontStack(settings.titleFont) : headingFontStyle.fontFamily;
        const subtitleFontFamily = settings.subtitleFont ? resolveFontStack(settings.subtitleFont) : undefined;
        const titleColor = settings.titleColor || '#ffffff';
        const titleAccentColor = settings.titleAccentColor || accentGold;
        const subtitleColor = settings.subtitleColor || '#e7e5e4';

        return (
          <section
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
            className={`relative w-full overflow-hidden flex items-center ${vp('min-h-[540px]', 'min-h-[600px]', 'min-h-[620px] lg:min-h-[76vh]')}`}
            style={{ backgroundColor: '#09090b' }}
          >
            {/* Background Slide Image */}
            <img
              src={currentSlide.image || '/images/fahrrad/slide-1.png'}
              alt={currentSlide.titleWhite || 'Cycle Store'}
              className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(95deg, rgba(11,19,30,0.92) 0%, rgba(11,19,30,0.72) 48%, rgba(11,19,30,0.28) 100%)'
              }}
            />

            <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
              <div className="max-w-2xl space-y-5">
                {currentSlide.eyebrow && (
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                    <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: titleAccentColor }} />
                    <span className="text-[11px] font-extrabold tracking-[0.2em] uppercase text-stone-100">
                      {currentSlide.eyebrow}
                    </span>
                  </div>
                )}

                <h1
                  className={vp(
                    'text-3xl font-black italic uppercase tracking-tight leading-[1.05]',
                    'text-4xl font-black italic uppercase tracking-tight leading-[1.05]',
                    'text-4xl sm:text-5xl lg:text-6xl font-black italic uppercase tracking-tight leading-[1.02]'
                  )}
                  style={{ fontFamily: titleFontFamily }}
                >
                  <span className="block" style={{ color: titleColor }}>
                    {currentSlide.titleWhite || 'RIDE BEYOND.'}
                  </span>
                  <span className="block" style={{ color: titleAccentColor }}>
                    {currentSlide.titleGold || 'LIVE FREEDOM.'}
                  </span>
                </h1>

                {currentSlide.description && (
                  <p
                    className="text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl font-medium"
                    style={{ color: subtitleColor, ...(subtitleFontFamily ? { fontFamily: subtitleFontFamily } : {}) }}
                  >
                    {currentSlide.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {currentSlide.ctaPrimaryText && (
                    <a
                      href={currentSlide.ctaPrimaryLink || '/boutique'}
                      onClick={(e) => handleLinkAction(currentSlide.ctaPrimaryLink || '/boutique', e)}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-black uppercase tracking-wider shadow-lg transition-transform hover:scale-105"
                      style={{ backgroundColor: brandColor, color: styles?.buttonTextColor || '#0c0a09' }}
                    >
                      {currentSlide.ctaPrimaryText}
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  )}
                  {currentSlide.ctaSecondaryText && (
                    <a
                      href={currentSlide.ctaSecondaryLink || '/contact'}
                      onClick={(e) => handleLinkAction(currentSlide.ctaSecondaryLink || '/contact', e)}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md transition-colors"
                    >
                      {currentSlide.ctaSecondaryText}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Controls: Frosted tags & slide navigation */}
            <div className="absolute bottom-5 inset-x-0 z-10 px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
                {currentSlide.tags ? (
                  <div className="px-4 py-2 rounded-full bg-black/45 border border-white/15 backdrop-blur-md text-[10px] sm:text-[11px] font-bold tracking-[0.16em] uppercase text-stone-200">
                    {currentSlide.tags}
                  </div>
                ) : (
                  <div />
                )}

                {slides.length > 1 && (
                  <div className="flex items-center gap-3 ml-auto">
                    <span className="text-xs font-mono font-bold text-white/80">
                      {String(activeSlideIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {slides.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInternalSlideIdx(idx);
                          }}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === activeSlideIdx ? 'w-7' : 'w-2.5 bg-white/40 hover:bg-white/70'
                          }`}
                          style={idx === activeSlideIdx ? { backgroundColor: accentGold } : undefined}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInternalSlideIdx((activeSlideIdx - 1 + slides.length) % slides.length);
                        }}
                        className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInternalSlideIdx((activeSlideIdx + 1) % slides.length);
                        }}
                        className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })()}

      {/* 3. FEATURES / TRUST BAR */}
      {section.type === 'features' && (() => {
        const items: any[] = Array.isArray(settings.items) && settings.items.length > 0
          ? settings.items
          : [
              { icon: 'Truck', title: 'Livraison gratuite dès 150 €', description: 'Transporteur sécurisé sur RDV' },
              { icon: 'ShieldCheck', title: 'Montage atelier certifié', description: 'Vérifié & prêt à rouler' },
              { icon: 'CreditCard', title: 'Paiement 100 % sécurisé', description: 'CB, PayPal, Klarna, Apple Pay' },
              { icon: 'RotateCcw', title: '30 jours satisfait ou remboursé', description: 'Garantie constructeur 2 ans' }
            ];
        const hasHeader = Boolean(settings.heading || settings.tagline);

        if (!hasHeader) {
          return (
            <section
              className="border-b border-stone-200 bg-white"
              style={{ backgroundColor: styles?.bgColor || '#ffffff', ...sectionPaddingStyle }}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className={vp('grid grid-cols-1 gap-4', 'grid grid-cols-2 gap-4', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5')}>
                  {items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3.5 py-2">
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${brandColor}15`, color: brandColor }}
                      >
                        {renderTrustIcon(item.icon, 'w-5 h-5')}
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-extrabold text-stone-900">{item.title}</h3>
                        {item.description && (
                          <p className="text-[11px] text-stone-500 mt-0.5">{item.description}</p>
                        )}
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
            className="py-12 bg-white"
            style={{ backgroundColor: styles?.bgColor || '#ffffff', ...sectionPaddingStyle }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                {settings.tagline && (
                  <span className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: brandColor }}>
                    {settings.tagline}
                  </span>
                )}
                <h2 className="text-2xl sm:text-3xl font-black text-stone-900" style={headingFontStyle}>
                  {settings.heading}
                </h2>
                {settings.description && (
                  <p className="text-sm text-stone-500">{settings.description}</p>
                )}
              </div>
              <div className={vp('grid grid-cols-1 gap-4', 'grid grid-cols-2 gap-5', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6')}>
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-6 rounded-3xl bg-stone-50 border border-stone-200/80 hover:shadow-md transition-shadow space-y-3"
                  >
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center"
                      style={{ backgroundColor: `${brandColor}18`, color: brandColor }}
                    >
                      {renderTrustIcon(item.icon, 'w-6 h-6')}
                    </div>
                    <h3 className="text-base font-extrabold text-stone-900">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* 4. CATEGORIES GRID */}
      {section.type === 'categories_grid' && (() => {
        const categories: any[] =
          Array.isArray(settings.items) && settings.items.length > 0
            ? settings.items
            : FAHRRAD_DEFAULT_CATEGORIES;

        return (
          <section
            className="py-14 bg-stone-50"
            style={{ backgroundColor: styles?.bgColor || '#fafaf9', ...sectionPaddingStyle }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1.5">
                  {settings.tagline && (
                    <span className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: brandColor }}>
                      {settings.tagline}
                    </span>
                  )}
                  <h2 className="text-2xl sm:text-3xl font-black text-stone-900" style={headingFontStyle}>
                    {settings.heading || 'Parcourir par catégorie'}
                  </h2>
                </div>
                {settings.ctaButtonText && (
                  <a
                    href={settings.ctaButtonLink || '/boutique'}
                    onClick={(e) => handleLinkAction(settings.ctaButtonLink || '/boutique', e)}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider hover:underline"
                    style={{ color: brandColor }}
                  >
                    {settings.ctaButtonText}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className={vp('grid grid-cols-1 gap-4', 'grid grid-cols-2 gap-4', 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4')}>
                {categories.map((cat, idx) => (
                  <a
                    key={idx}
                    href={cat.href || '/boutique'}
                    onClick={(e) => {
                      if (cat.slug) setActiveCategory(cat.slug);
                      handleLinkAction(cat.href || '/boutique', e);
                    }}
                    className="group/cat relative overflow-hidden rounded-3xl border border-stone-200 bg-white hover:shadow-xl transition-all flex flex-col justify-between min-h-[210px]"
                  >
                    <div className="relative h-32 w-full overflow-hidden bg-stone-100">
                      <img
                        src={cat.image || '/images/fahrrad/slide-1.png'}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover/cat:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-3.5 space-y-1">
                      <h3 className="text-xs font-black text-stone-900 leading-snug">{cat.name}</h3>
                      {cat.desc && <p className="text-[11px] text-stone-500 line-clamp-1">{cat.desc}</p>}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* 5. PRODUCTS GRID (FILTERABLE CATALOG + WISHLIST + QUICK VIEW + ADD TO CART) */}
      {section.type === 'products_grid' && (
        <section
          id="fahrrad-products"
          className="py-14 bg-white"
          style={{ backgroundColor: styles?.bgColor || '#ffffff', ...sectionPaddingStyle }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5">
                {settings.tagline && (
                  <span className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: brandColor }}>
                    {settings.tagline}
                  </span>
                )}
                <h2 className="text-2xl sm:text-3xl font-black text-stone-900" style={headingFontStyle}>
                  {settings.heading || 'Nos modèles phares'}
                </h2>
                {settings.description && (
                  <p className="text-sm text-stone-500 max-w-2xl">{settings.description}</p>
                )}
              </div>

              {settings.showSearch !== false && (
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher un vélo, E-Bike, Gravel..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-full border border-stone-200 bg-stone-50 text-xs font-medium text-stone-900 outline-none focus:border-amber-500"
                  />
                </div>
              )}
            </div>

            {settings.showTabs !== false && (
              <div className="flex flex-wrap items-center gap-2">
                {categoriesList.map((cat) => {
                  const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveCategory(cat);
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                        isActive
                          ? 'text-white shadow-sm'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                      style={isActive ? { backgroundColor: darkSurface } : undefined}
                    >
                      {cat === 'ALL' ? 'Tous les vélos' : cat}
                    </button>
                  );
                })}
              </div>
            )}

            <div className={vp('grid grid-cols-1 gap-5', 'grid grid-cols-2 gap-5', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6')}>
              {filteredProducts.map((product) => {
                const isWish = wishlistIds.includes(product.id);
                const discountPct =
                  product.compare_price > product.price
                    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
                    : 0;

                return (
                  <div
                    key={product.id}
                    className="group/prod flex flex-col bg-white rounded-3xl border border-stone-200 overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all"
                  >
                    <div
                      onClick={(e) => {
                        if (!isEditor) {
                          e.stopPropagation();
                          setUrlProductSlug(product.slug);
                          handleLinkAction(`/produit?product=${encodeURIComponent(product.slug)}`, e);
                        }
                      }}
                      className={`relative aspect-[4/3] bg-stone-100 overflow-hidden ${!isEditor ? 'cursor-pointer' : ''}`}
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover/prod:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {product.badge && (
                          <span
                            className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-white shadow-xs"
                            style={{ backgroundColor: darkSurface }}
                          >
                            {product.badge}
                          </span>
                        )}
                        {discountPct > 0 && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-600 text-white">
                            -{discountPct}%
                          </span>
                        )}
                      </div>

                      <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                        {settings.showWishlist !== false && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(product.id);
                            }}
                            aria-label="Favori"
                            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                              isWish ? 'bg-rose-500 text-white' : 'bg-white/90 text-stone-700 hover:bg-white'
                            }`}
                          >
                            <Heart className="w-4 h-4" fill={isWish ? 'currentColor' : 'none'} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setQuickViewProduct(product);
                          }}
                          aria-label="Aperçu rapide"
                          className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-stone-700 flex items-center justify-center shadow-sm cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-stone-400">
                          <span className="truncate">
                            {product.category_name}
                            {product.brand_name ? ` · ${product.brand_name}` : ''}
                          </span>
                          <span className={product.stock > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                            {product.stock > 0 ? `En stock (${product.stock})` : 'Rupture'}
                          </span>
                        </div>
                        <h3
                          onClick={(e) => {
                            if (!isEditor) {
                              e.stopPropagation();
                              setUrlProductSlug(product.slug);
                              handleLinkAction(`/produit?product=${encodeURIComponent(product.slug)}`, e);
                            }
                          }}
                          className={`text-sm font-extrabold text-stone-900 line-clamp-2 leading-snug ${!isEditor ? 'cursor-pointer hover:text-[#F28611] transition-colors' : ''}`}
                        >
                          {product.title}
                        </h3>
                        <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                          {product.description}
                        </p>
                        {!isEditor && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setUrlProductSlug(product.slug);
                              handleLinkAction(`/produit?product=${encodeURIComponent(product.slug)}`, e);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F28611] hover:underline cursor-pointer pt-0.5"
                          >
                            <span>Voir la fiche</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-3 pt-2 border-t border-stone-100">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-black text-stone-950">
                            {product.price.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                          </span>
                          {product.compare_price > product.price && (
                            <span className="text-xs text-stone-400 line-through">
                              {product.compare_price.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={product.stock <= 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            addItem(
                              {
                                productId: product.id,
                                title: product.title,
                                slug: product.slug,
                                price: product.price,
                                comparePrice: product.compare_price || null,
                                image: product.image,
                                categoryName: product.category_name
                              },
                              1
                            );
                            setIsCartOpen(true);
                          }}
                          className="w-full py-2.5 px-4 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
                          style={{ backgroundColor: brandColor, color: styles?.buttonTextColor || '#ffffff' }}
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          {product.stock > 0 ? 'Ajouter au panier' : 'Indisponible'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12 bg-stone-50 rounded-3xl border border-stone-200 text-stone-500 text-sm">
                Aucun vélo ne correspond à votre recherche.
              </div>
            )}

            {settings.buttonText && (
              <div className="text-center pt-2">
                <a
                  href={settings.buttonLink || '/boutique'}
                  onClick={(e) => handleLinkAction(settings.buttonLink || '/boutique', e)}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs font-black uppercase tracking-wider shadow-md transition-transform hover:scale-105"
                  style={{ backgroundColor: darkSurface, color: '#ffffff' }}
                >
                  {settings.buttonText}
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. PROMO BANNERS */}
      {section.type === 'promo_banners' && (() => {
        const items: any[] = Array.isArray(settings.items) ? settings.items : [];
        if (items.length === 0) return null;

        return (
          <section
            className="py-12 bg-stone-50"
            style={{ backgroundColor: styles?.bgColor || '#fafaf9', ...sectionPaddingStyle }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className={vp('grid grid-cols-1 gap-5', 'grid grid-cols-1 gap-6', 'grid grid-cols-1 md:grid-cols-2 gap-6')}>
                {items.map((banner, idx) => (
                  <div
                    key={idx}
                    className="relative overflow-hidden rounded-3xl min-h-[260px] flex items-end p-7 text-white shadow-md"
                    style={{ backgroundColor: banner.bgColor || '#0B131E' }}
                  >
                    {banner.imageUrl && (
                      <img
                        src={banner.imageUrl}
                        alt={banner.title}
                        className="absolute inset-0 w-full h-full object-cover opacity-50"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
                    <div className="relative z-10 space-y-2.5 max-w-md">
                      {banner.badge && (
                        <span
                          className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-stone-950"
                          style={{ backgroundColor: accentGold }}
                        >
                          {banner.badge}
                        </span>
                      )}
                      <h3 className="text-xl sm:text-2xl font-black leading-tight" style={headingFontStyle}>
                        {banner.title}
                      </h3>
                      {banner.subtitle && (
                        <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">{banner.subtitle}</p>
                      )}
                      {banner.buttonText && (
                        <div className="pt-2">
                          <a
                            href={banner.buttonLink || '/boutique'}
                            onClick={(e) => handleLinkAction(banner.buttonLink || '/boutique', e)}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-transform hover:scale-105"
                            style={{ backgroundColor: brandColor, color: '#ffffff' }}
                          >
                            {banner.buttonText}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* 7. TESTIMONIALS */}
      {section.type === 'testimonials' && (() => {
        const rawReviews =
          Array.isArray(settings.items) && settings.items.length > 0
            ? settings.items
            : Array.isArray(siteData?.reviews)
              ? siteData.reviews
              : [];
        const maxItems = Number(settings.maxItems || 3);
        const list = rawReviews.slice(0, maxItems);

        return (
          <section
            className="py-14 bg-white"
            style={{ backgroundColor: styles?.bgColor || '#ffffff', ...sectionPaddingStyle }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-stone-900" style={headingFontStyle}>
                  {settings.heading || 'Ils roulent avec nos vélos'}
                </h2>
                {settings.description && <p className="text-sm text-stone-500">{settings.description}</p>}
              </div>

              <div className={vp('grid grid-cols-1 gap-5', 'grid grid-cols-2 gap-5', 'grid grid-cols-1 md:grid-cols-3 gap-6')}>
                {list.map((rev: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-6 rounded-3xl bg-stone-50 border border-stone-200 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      {settings.showStars !== false && (
                        <div className="flex items-center gap-1">
                          {Array.from({ length: Number(rev.rating || 5) }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                      )}
                      <p className="text-sm text-stone-700 leading-relaxed italic">
                        « {rev.comment || rev.content} »
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-3 border-t border-stone-200/70">
                      {settings.showAvatars !== false && rev.avatar_url && (
                        <img
                          src={rev.avatar_url}
                          alt={rev.author_name || rev.author}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <div className="text-xs font-extrabold text-stone-900">
                          {rev.author_name || rev.author}
                        </div>
                        {rev.role && <div className="text-[11px] text-stone-500">{rev.role}</div>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* 8. NEWSLETTER */}
      {section.type === 'newsletter' && (
        <section
          className="py-12 bg-stone-50"
          style={{ backgroundColor: styles?.bgColor || '#fafaf9', ...sectionPaddingStyle }}
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className="rounded-3xl p-8 sm:p-10 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6"
              style={{ backgroundColor: '#0B131E' }}
            >
              <div className="space-y-2 max-w-xl text-center lg:text-left">
                <span className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: accentGold }}>
                  CLUB CYCLE STORE
                </span>
                <h2 className="text-xl sm:text-2xl font-black" style={headingFontStyle}>
                  {settings.title || 'Recevez nos offres exclusives & nouveautés'}
                </h2>
                {settings.description && (
                  <p className="text-xs sm:text-sm text-stone-300">{settings.description}</p>
                )}
              </div>

              <div className="w-full lg:w-auto lg:min-w-[360px]">
                <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder={settings.placeholder || 'Votre adresse e-mail...'}
                    className="flex-1 px-4 py-3 rounded-full bg-white/10 border border-white/20 text-xs text-white placeholder:text-stone-400 outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    disabled={newsletterStatus === 'submitting'}
                    className="px-6 py-3 rounded-full text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                    style={{ backgroundColor: brandColor, color: styles?.buttonTextColor || '#ffffff' }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    {newsletterStatus === 'submitting' ? '...' : settings.buttonText || 'S’inscrire'}
                  </button>
                </form>
                {newsletterMsg && (
                  <p className={`text-xs mt-2 font-medium ${newsletterStatus === 'error' ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {newsletterMsg}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 9. SALON_FOOTER (5-COLUMN E-COMMERCE FOOTER) */}
      {section.type === 'salon_footer' && (() => {
        const brandName = settings.brandName || companyInfo.brandName || 'CYCLE STORE';
        const phone = settings.phone || companyInfo.phone || '+33 1 84 60 22 90';
        const email = settings.email || companyInfo.email || 'contact@cyclestore.fr';
        const address = settings.address || companyInfo.address || '48 Avenue de la République, 75011 Paris';
        const footerLogoUrl = settings.logoUrl || companyInfo.logoUrl || '/images/fahrrad/cycle-store-logo.svg';
        const footerLinks: Array<{ label: string; url: string }> =
          Array.isArray(settings.footerLinks) && settings.footerLinks.length > 0
            ? settings.footerLinks
            : [
                { label: 'Accueil', url: '/' },
                { label: 'Catalogue Vélos', url: '/boutique' },
                { label: 'Livraison & Montage', url: '/livraison' },
                { label: 'Notre Atelier', url: '/a-propos' },
                { label: 'Contact & SAV', url: '/contact' }
              ];

        return (
          <footer
            className="text-stone-300 border-t border-white/10"
            style={{ backgroundColor: styles?.bgColor || '#0B131E', ...sectionPaddingStyle }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
              <div className={vp('grid grid-cols-1 gap-8', 'grid grid-cols-2 gap-8', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8')}>
                {/* Col 1-2: Brand */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 p-1.5 flex items-center justify-center">
                      <img src={footerLogoUrl} alt={brandName} className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <div className="text-base font-black text-white uppercase tracking-wider" style={headingFontStyle}>
                        {brandName}
                      </div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: accentGold }}>
                        {settings.subtitle || 'E-BIKES & CYCLES PREMIUM'}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-stone-400 max-w-sm">
                    {settings.tagline ||
                      'Spécialiste vélos électriques Bosch, VTT carbone, Gravel et vélos cargo familiaux. Montage atelier certifié & expédition suivie.'}
                  </p>
                  {settings.showSocials !== false && (
                    <div className="flex items-center gap-2.5 pt-1">
                      <span className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-stone-300">
                        <Instagram className="w-4 h-4" />
                      </span>
                      <span className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-stone-300">
                        <Facebook className="w-4 h-4" />
                      </span>
                      <span className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-stone-300">
                        <Youtube className="w-4 h-4" />
                      </span>
                    </div>
                  )}
                </div>

                {/* Col 3: Boutique & Liens */}
                {settings.showFooterNav !== false && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-widest text-white">
                      {settings.footerNavTitle || 'Boutique & Liens'}
                    </h4>
                    <ul className="space-y-2 text-xs">
                      {footerLinks.map((lnk, idx) => (
                        <li key={idx}>
                          <a
                            href={lnk.url}
                            onClick={(e) => handleLinkAction(lnk.url, e)}
                            className="text-stone-400 hover:text-white transition-colors"
                          >
                            {lnk.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Col 4: Catégories */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-white">Catégories</h4>
                  <ul className="space-y-2 text-xs text-stone-400">
                    <li>
                      <a href="/boutique?category=E-Bikes" onClick={(e) => handleLinkAction('/boutique?category=E-Bikes', e)} className="hover:text-white">
                        E-Bikes & Pedelecs
                      </a>
                    </li>
                    <li>
                      <a href="/boutique?category=Mountainbikes" onClick={(e) => handleLinkAction('/boutique?category=Mountainbikes', e)} className="hover:text-white">
                        VTT & Mountainbikes
                      </a>
                    </li>
                    <li>
                      <a href="/boutique?category=Gravel%20%26%20Route" onClick={(e) => handleLinkAction('/boutique?category=Gravel%20%26%20Route', e)} className="hover:text-white">
                        Gravel & Route
                      </a>
                    </li>
                    <li>
                      <a href="/boutique?category=Cargo%20%26%20Famille" onClick={(e) => handleLinkAction('/boutique?category=Cargo%20%26%20Famille', e)} className="hover:text-white">
                        Cargo & Famille
                      </a>
                    </li>
                  </ul>
                </div>

                {/* Col 5: Contact */}
                {settings.showContact !== false && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-widest text-white">Contact & Atelier</h4>
                    <div className="space-y-2.5 text-xs text-stone-400">
                      <div className="flex items-start gap-2">
                        <Phone className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: accentGold }} />
                        <span>{phone}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Mail className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: accentGold }} />
                        <span className="break-all">{email}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: accentGold }} />
                        <span>{address}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-[11px] text-stone-500">
                <span>{settings.copyright || `© 2026 ${brandName}. Tous droits réservés.`}</span>
                <div className="flex flex-wrap items-center gap-4">
                  <a href={settings.legalUrl || '/a-propos'} onClick={(e) => handleLinkAction(settings.legalUrl || '/a-propos', e)} className="hover:text-stone-300">
                    {settings.legalLabel || 'Mentions légales'}
                  </a>
                  <a href={settings.privacyUrl || '/a-propos'} onClick={(e) => handleLinkAction(settings.privacyUrl || '/a-propos', e)} className="hover:text-stone-300">
                    {settings.privacyLabel || 'Confidentialité'}
                  </a>
                  <a href={settings.sitemapUrl || '/livraison'} onClick={(e) => handleLinkAction(settings.sitemapUrl || '/livraison', e)} className="hover:text-stone-300">
                    {settings.sitemapLabel || 'CGV & Retours'}
                  </a>
                </div>
              </div>
            </div>
          </footer>
        );
      })()}

      {/* 10. PRODUCT_DETAIL (SINGLE PRODUCT PAGE INTERACTIVE) */}
      {section.type === 'product_detail' && detailProduct && (() => {
        const frameSizes: string[] =
          Array.isArray(settings.frameSizes) && settings.frameSizes.length > 0
            ? settings.frameSizes
            : ['S (155–168 cm)', 'M (168–178 cm)', 'L (178–188 cm)', 'XL (188–200 cm)'];
        const colors: Array<{ name: string; hex: string }> =
          Array.isArray(settings.colors) && settings.colors.length > 0
            ? settings.colors
            : [
                { name: 'Noir Mat', hex: '#18181b' },
                { name: 'Bleu Glacier', hex: '#1d4ed8' },
                { name: 'Sable Désert', hex: '#d97706' }
              ];
        const gallery: string[] =
          Array.isArray(detailProduct.gallery) && detailProduct.gallery.length > 0
            ? detailProduct.gallery
            : [detailProduct.image];
        const mainImg = gallery[selectedGalleryIdx] || detailProduct.image;
        const discountPct =
          detailProduct.compare_price > detailProduct.price
            ? Math.round(((detailProduct.compare_price - detailProduct.price) / detailProduct.compare_price) * 100)
            : 0;
        const isWish = wishlistIds.includes(detailProduct.id);
        const relatedProducts = products
          .filter((p) => p.id !== detailProduct.id)
          .sort((a, b) =>
            a.category_name === detailProduct.category_name && b.category_name !== detailProduct.category_name ? -1 : 0
          )
          .slice(0, 4);

        const activeSizeLabel = settings.showFrameSizes !== false ? selectedSize : '';
        const activeColorLabel = settings.showColors !== false ? selectedColor : '';
        const optionParts = [activeSizeLabel, activeColorLabel].filter(Boolean);
        const cartTitle = optionParts.length > 0 ? `${detailProduct.title} (${optionParts.join(' · ')})` : detailProduct.title;

        return (
          <section
            className="py-10 bg-white"
            style={{ backgroundColor: styles?.bgColor || '#ffffff', ...sectionPaddingStyle }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              {/* Breadcrumb + Back */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="/"
                    onClick={(e) => handleLinkAction('/', e)}
                    className="hover:text-stone-900 font-semibold"
                  >
                    Accueil
                  </a>
                  <span>/</span>
                  <a
                    href="/boutique"
                    onClick={(e) => handleLinkAction('/boutique', e)}
                    className="hover:text-stone-900 font-semibold"
                  >
                    Boutique
                  </a>
                  <span>/</span>
                  <span className="font-semibold text-stone-700">{detailProduct.category_name}</span>
                  <span>/</span>
                  <span className="font-bold text-stone-950 truncate max-w-[240px]">{detailProduct.title}</span>
                </div>
                <a
                  href="/boutique"
                  onClick={(e) => handleLinkAction('/boutique', e)}
                  className="inline-flex items-center gap-1.5 font-bold text-stone-700 hover:text-stone-950"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Retour au catalogue</span>
                </a>
              </div>

              {/* Main 2-column Showcase */}
              <div className={vp('grid grid-cols-1 gap-8', 'grid grid-cols-1 gap-8', 'grid grid-cols-1 lg:grid-cols-12 gap-10 items-start')}>
                {/* Left: Image & Gallery */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-stone-100 border border-stone-200 shadow-sm">
                    <img
                      src={mainImg}
                      alt={detailProduct.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                      {detailProduct.badge && (
                        <span
                          className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider text-white"
                          style={{ backgroundColor: darkSurface }}
                        >
                          {detailProduct.badge}
                        </span>
                      )}
                      {discountPct > 0 && (
                        <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-rose-600 text-white">
                          -{discountPct}% ÉCONOMIE
                        </span>
                      )}
                    </div>
                  </div>

                  {gallery.length > 1 && (
                    <div className="flex items-center gap-3 overflow-x-auto pb-1">
                      {gallery.map((imgUrl, gIdx) => (
                        <button
                          key={gIdx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedGalleryIdx(gIdx);
                          }}
                          className={`w-20 h-16 rounded-2xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                            selectedGalleryIdx === gIdx
                              ? 'border-[#F28611] shadow-sm scale-[1.03]'
                              : 'border-stone-200 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Buy Box */}
                <div className="lg:col-span-5 space-y-5 bg-stone-50/70 border border-stone-200 rounded-3xl p-6 sm:p-7">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider">
                      <span style={{ color: brandColor }}>{detailProduct.category_name}</span>
                      {detailProduct.sku && <span className="font-mono text-stone-400">REF : {detailProduct.sku}</span>}
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black text-stone-950 leading-tight" style={headingFontStyle}>
                      {detailProduct.title}
                    </h1>
                    <div className="flex items-center gap-2 pt-0.5">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className="w-4 h-4 fill-amber-400" />
                        ))}
                      </div>
                      <span className="text-xs font-semibold text-stone-500">4,9 / 5 • Avis vérifiés atelier</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-stone-200 flex items-baseline justify-between gap-4">
                    <div>
                      <div className="text-3xl font-black text-stone-950">
                        {detailProduct.price.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                      </div>
                      {detailProduct.compare_price > detailProduct.price && (
                        <div className="text-xs text-stone-400 line-through">
                          {detailProduct.compare_price.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                        </div>
                      )}
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${
                        detailProduct.stock > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {detailProduct.stock > 0 ? `En stock (${detailProduct.stock} unités)` : 'Rupture temporaire'}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {detailProduct.description}
                  </p>

                  {/* Frame Size Selector */}
                  {settings.showFrameSizes !== false && frameSizes.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-700 block">
                        Taille du cadre
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {frameSizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSize(sz);
                            }}
                            className={`px-3 py-2 rounded-xl text-[11px] font-bold border text-left transition-all cursor-pointer ${
                              selectedSize === sz
                                ? 'bg-[#0B131E] text-white border-[#0B131E] shadow-xs'
                                : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Color Selector */}
                  {settings.showColors !== false && colors.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-700 block">
                        Coloris : <strong className="text-stone-950">{selectedColor}</strong>
                      </span>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {colors.map((c) => (
                          <button
                            key={c.name}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedColor(c.name);
                            }}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-all ${
                              selectedColor === c.name
                                ? 'border-[#F28611] bg-white ring-2 ring-orange-200'
                                : 'border-stone-200 bg-white hover:border-stone-400'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: c.hex }}
                            />
                            <span>{c.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Qty + Add to cart + Wishlist */}
                  <div className="flex items-center gap-3 pt-1">
                    <div className="flex items-center bg-white border border-stone-200 rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDetailQty((q) => Math.max(1, q - 1));
                        }}
                        className="px-3 py-3 text-sm font-black text-stone-700 hover:bg-stone-100 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-3 text-xs font-black text-stone-950 min-w-[28px] text-center">
                        {detailQty}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDetailQty((q) => Math.min(Math.max(1, detailProduct.stock), q + 1));
                        }}
                        className="px-3 py-3 text-sm font-black text-stone-700 hover:bg-stone-100 cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={detailProduct.stock <= 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        addItem(
                          {
                            productId: detailProduct.id,
                            title: cartTitle,
                            slug: detailProduct.slug,
                            price: detailProduct.price,
                            comparePrice: detailProduct.compare_price || null,
                            image: detailProduct.image,
                            categoryName: detailProduct.category_name
                          },
                          detailQty
                        );
                        setIsCartOpen(true);
                      }}
                      className="flex-1 py-3.5 px-5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
                      style={{ backgroundColor: brandColor, color: styles?.buttonTextColor || '#ffffff' }}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{detailProduct.stock > 0 ? settings.addToCartText || 'Ajouter au panier' : 'Indisponible'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(detailProduct.id);
                      }}
                      className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        isWish
                          ? 'bg-rose-500 border-rose-500 text-white'
                          : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                      }`}
                      aria-label="Ajouter aux favoris"
                    >
                      <Heart className="w-4 h-4" fill={isWish ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  {/* Shipping & Warranty Reassurance */}
                  {settings.showShippingGuarantee !== false && (
                    <div className="space-y-2 pt-2 border-t border-stone-200 text-xs text-stone-600">
                      <div className="flex items-start gap-2.5">
                        <Truck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: brandColor }} />
                        <span>{settings.shippingNote || 'Livraison offerte dès 150 € · Monté et réglé sur 24 points en atelier'}</span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: brandColor }} />
                        <span>{settings.warrantyNote || 'Garantie cadre & motorisation 2 ans · Retour sous 30 jours'}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Technical Specs & Tabs */}
              {settings.showSpecs !== false && (
                <div className="bg-stone-50 border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
                    {[
                      { id: 'specs', label: 'Fiche technique' },
                      { id: 'description', label: 'Présentation détaillée' },
                      { id: 'shipping', label: 'Livraison & Montage atelier' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveDetailTab(tab.id as any);
                        }}
                        className={`px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-all ${
                          activeDetailTab === tab.id
                            ? 'bg-[#0B131E] text-white'
                            : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {activeDetailTab === 'specs' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(detailProduct.specs || []).map((sp: any, idx: number) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-2xl bg-white border border-stone-200 flex items-center justify-between gap-4 text-xs"
                        >
                          <span className="font-bold text-stone-500 flex items-center gap-2">
                            <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: brandColor }} />
                            {sp.label}
                          </span>
                          <span className="font-extrabold text-stone-900 text-right">{sp.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeDetailTab === 'description' && (
                    <div className="text-sm text-stone-700 leading-relaxed max-w-3xl space-y-3">
                      <p>{detailProduct.description}</p>
                      <p>
                        Chaque exemplaire préparé par nos techniciens est contrôlé sur banc atelier (couple de serrage,
                        tension des rayons, alignement des freins et mise à jour électronique).
                      </p>
                    </div>
                  )}

                  {activeDetailTab === 'shipping' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-1.5">
                        <Truck className="w-5 h-5" style={{ color: brandColor }} />
                        <div className="font-extrabold text-stone-900">Transporteur spécialisé</div>
                        <p className="text-stone-500">Prise de rendez-vous par SMS sous 3 à 5 jours ouvrés.</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-1.5">
                        <Wrench className="w-5 h-5" style={{ color: brandColor }} />
                        <div className="font-extrabold text-stone-900">Prêt à rouler à 98 %</div>
                        <p className="text-stone-500">Seules les pédales et l’orientation du cintre restent à ajuster.</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-1.5">
                        <RotateCcw className="w-5 h-5" style={{ color: brandColor }} />
                        <div className="font-extrabold text-stone-900">Essai 30 jours</div>
                        <p className="text-stone-500">Satisfait ou remboursé, retour pris en charge.</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Related Products */}
              {settings.showRelatedProducts !== false && relatedProducts.length > 0 && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl sm:text-2xl font-black text-stone-900" style={headingFontStyle}>
                      {settings.relatedHeading || 'Modèles similaires'}
                    </h2>
                    <a
                      href="/boutique"
                      onClick={(e) => handleLinkAction('/boutique', e)}
                      className="text-xs font-extrabold uppercase tracking-wider hover:underline"
                      style={{ color: brandColor }}
                    >
                      Tout voir
                    </a>
                  </div>
                  <div className={vp('grid grid-cols-1 gap-4', 'grid grid-cols-2 gap-4', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5')}>
                    {relatedProducts.map((rel) => (
                      <div
                        key={rel.id}
                        onClick={(e) => {
                          if (!isEditor) {
                            e.stopPropagation();
                            setUrlProductSlug(rel.slug);
                            handleLinkAction(`/produit?product=${encodeURIComponent(rel.slug)}`, e);
                          }
                        }}
                        className="rounded-3xl bg-white border border-stone-200 overflow-hidden hover:shadow-lg transition-all cursor-pointer group/rel"
                      >
                        <div className="aspect-[4/3] bg-stone-100 overflow-hidden">
                          <img
                            src={rel.image}
                            alt={rel.title}
                            className="w-full h-full object-cover group-hover/rel:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="p-4 space-y-1.5">
                          <div className="text-[10px] font-bold uppercase text-stone-400">{rel.category_name}</div>
                          <div className="text-sm font-extrabold text-stone-900 line-clamp-1">{rel.title}</div>
                          <div className="text-sm font-black" style={{ color: brandColor }}>
                            {rel.price.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {/* 11. BLOG_LIST (MAGAZINE & GUIDES E-COMMERCE) */}
      {section.type === 'blog_list' && (() => {
        const posts: any[] =
          Array.isArray(siteData?.blogPosts) && siteData.blogPosts.length > 0
            ? siteData.blogPosts
            : getDefaultEcommerceSuite().blogPosts;
        const publishedPosts = posts.filter((p) => !p.status || p.status === 'PUBLISHED');
        const blogCats = ['ALL', ...Array.from(new Set(publishedPosts.map((p) => p.category).filter(Boolean)))];
        const filteredPosts =
          blogCategoryFilter === 'ALL'
            ? publishedPosts
            : publishedPosts.filter((p) => p.category === blogCategoryFilter);
        const activePost = selectedBlogId ? publishedPosts.find((p) => p.id === selectedBlogId) : null;

        return (
          <section
            className="py-14 bg-stone-50"
            style={{ backgroundColor: styles?.bgColor || '#fafaf9', ...sectionPaddingStyle }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              {activePost ? (
                <article className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
                  <div className="relative h-64 sm:h-80 bg-stone-900">
                    <img
                      src={activePost.coverImage || '/images/fahrrad/slide-1.png'}
                      alt={activePost.title}
                      className="w-full h-full object-cover opacity-85"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBlogId(null);
                      }}
                      className="absolute top-5 left-5 px-4 py-2 rounded-full bg-white text-stone-900 text-xs font-extrabold flex items-center gap-1.5 shadow-md cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Tous les articles</span>
                    </button>
                  </div>
                  <div className="p-6 sm:p-10 max-w-4xl space-y-5">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 font-semibold">
                      <span className="px-3 py-1 rounded-full bg-orange-50 text-[#F28611] font-extrabold">
                        {activePost.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {activePost.publishedAt ? new Date(activePost.publishedAt).toLocaleDateString('fr-FR') : '2026'}
                      </span>
                      {activePost.author && <span>Par {activePost.author}</span>}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-stone-950" style={headingFontStyle}>
                      {activePost.title}
                    </h2>
                    <p className="text-sm sm:text-base font-medium text-stone-600 leading-relaxed">
                      {activePost.excerpt}
                    </p>
                    <div className="pt-4 border-t border-stone-200 space-y-3 text-sm text-stone-700 leading-relaxed">
                      {String(activePost.content || '')
                        .split('\n')
                        .filter((l) => l.trim() !== '')
                        .map((line, i) =>
                          line.startsWith('### ') || line.startsWith('## ') ? (
                            <h3 key={i} className="text-lg font-black text-stone-900 pt-3">
                              {line.replace(/^#{2,3}\s+/, '')}
                            </h3>
                          ) : (
                            <p key={i}>{line}</p>
                          )
                        )}
                    </div>
                  </div>
                </article>
              ) : (
                <>
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="space-y-1.5">
                      {settings.tagline && (
                        <span className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: brandColor }}>
                          {settings.tagline}
                        </span>
                      )}
                      <h2 className="text-2xl sm:text-3xl font-black text-stone-900" style={headingFontStyle}>
                        {settings.heading || 'Actualités & guides vélo'}
                      </h2>
                      {settings.description && (
                        <p className="text-sm text-stone-500 max-w-2xl">{settings.description}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {blogCats.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setBlogCategoryFilter(cat);
                          }}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer ${
                            blogCategoryFilter === cat
                              ? 'bg-[#0B131E] text-white'
                              : 'bg-white border border-stone-200 text-stone-600'
                          }`}
                        >
                          {cat === 'ALL' ? 'Tous' : cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={vp('grid grid-cols-1 gap-5', 'grid grid-cols-2 gap-5', 'grid grid-cols-1 md:grid-cols-3 gap-6')}>
                    {filteredPosts.map((post) => (
                      <article
                        key={post.id}
                        onClick={(e) => {
                          if (!isEditor) {
                            e.stopPropagation();
                            setSelectedBlogId(post.id);
                          }
                        }}
                        className="bg-white rounded-3xl border border-stone-200 overflow-hidden hover:shadow-xl transition-all flex flex-col cursor-pointer group/blog"
                      >
                        <div className="aspect-[16/10] bg-stone-100 overflow-hidden relative">
                          <img
                            src={post.coverImage || '/images/fahrrad/slide-1.png'}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover/blog:scale-105 transition-transform duration-500"
                          />
                          <span
                            className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-black uppercase text-white"
                            style={{ backgroundColor: darkSurface }}
                          >
                            {post.category || 'Article'}
                          </span>
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <h3 className="text-base font-black text-stone-900 line-clamp-2">{post.title}</h3>
                            <p className="text-xs text-stone-500 line-clamp-3 leading-relaxed">{post.excerpt}</p>
                          </div>
                          <div className="flex items-center justify-between pt-3 border-t border-stone-100 text-[11px] font-bold text-[#F28611]">
                            <span className="flex items-center gap-1">
                              <BookOpen className="w-3.5 h-3.5" />
                              Lire l’article
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        );
      })()}

      {/* 12. LEGAL_CONTENT (PAGES LÉGALES & INFORMATIONS BOUTIQUE) */}
      {section.type === 'legal_content' && (
        <section
          className="py-14 bg-white"
          style={{ backgroundColor: styles?.bgColor || '#ffffff', ...sectionPaddingStyle }}
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-stone-50 border border-stone-200 rounded-3xl p-6 sm:p-10 space-y-6">
              <div className="space-y-2 border-b border-stone-200 pb-6">
                {settings.eyebrow && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: brandColor }}>
                    <FileText className="w-3.5 h-3.5" />
                    {settings.eyebrow}
                  </span>
                )}
                <h1 className="text-2xl sm:text-4xl font-black text-stone-950" style={headingFontStyle}>
                  {settings.title || 'Informations Boutique'}
                </h1>
                {settings.updatedLabel && (
                  <p className="text-xs text-stone-500 font-medium">{settings.updatedLabel}</p>
                )}
              </div>

              <div className="space-y-3 text-sm text-stone-700 leading-relaxed">
                {String(settings.content || '')
                  .split('\n')
                  .filter((l) => l.trim() !== '')
                  .map((line, idx) => {
                    const trimmed = line.trim();
                    if (trimmed.startsWith('## ') || trimmed.startsWith('### ')) {
                      return (
                        <h2 key={idx} className="text-lg font-black text-stone-900 pt-3">
                          {trimmed.replace(/^#{2,3}\s+/, '')}
                        </h2>
                      );
                    }
                    if (trimmed.startsWith('- ')) {
                      return (
                        <div key={idx} className="flex items-start gap-2 pl-2">
                          <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ backgroundColor: brandColor }} />
                          <span>{trimmed.slice(2).replace(/\*\*/g, '')}</span>
                        </div>
                      );
                    }
                    return <p key={idx}>{trimmed.replace(/\*\*/g, '')}</p>;
                  })}
              </div>

              <div className="pt-4 border-t border-stone-200">
                <a
                  href="/boutique"
                  onClick={(e) => handleLinkAction('/boutique', e)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold text-white"
                  style={{ backgroundColor: brandColor }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Retour à la boutique</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
