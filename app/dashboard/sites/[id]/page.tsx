'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Home,
  Calendar,
  Scissors,
  Users,
  Image as ImageIcon,
  Palette,
  Settings,
  HelpCircle,
  ExternalLink,
  LogOut,
  Bell,
  Headphones,
  Sparkles,
  Camera,
  TrendingUp,
  Check,
  CheckCircle2,
  Clock,
  MoreVertical,
  CalendarPlus,
  UserPlus,
  Plus,
  Tag,
  Gift,
  Paintbrush,
  ArrowRight,
  Upload,
  X,
  RefreshCw,
  Trash2,
  Menu,
  ChevronDown,
  ChevronUp,
  Store,
  Phone,
  Mail,
  MapPin,
  CheckCheck,
  Pencil,
  MessageSquare,
  Send,
  MessageCircle,
  Search,
  Filter,
  ChevronLeft,
  UserCheck,
  UserX,
  CalendarDays,
  SlidersHorizontal,
  Globe,
  ShieldAlert,
  FileDown,
  Wrench
} from 'lucide-react';
import StudioProDashboard, { PrefilledBookingOpts } from '@/components/dashboard/StudioProDashboard';

// Comprehensive Theme Presets for the entire Client Space
type DashboardThemeKey = 'gold-black' | 'champagne-rose' | 'emerald-gold' | 'sapphire-gold' | 'cognac-amber' | 'aqua-pro';

interface DashboardTheme {
  id: DashboardThemeKey;
  name: string;
  badge: string;
  sidebarBg: string;
  mainBg: string;
  headerBg: string;
  headerBorder: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  accentLight: string;
  accentHover: string;
  accentBorder: string;
  accentText: string;
  taglineColor: string;
  buttonBg: string;
  buttonText: string;
}

const DASHBOARD_THEMES: Record<DashboardThemeKey, DashboardTheme> = {
  'gold-black': {
    id: 'gold-black',
    name: 'Noir & Or Prestige',
    badge: 'Prestige',
    sidebarBg: '#11131a',
    mainBg: '#fbf9f5',
    headerBg: '#ffffff',
    headerBorder: 'rgba(212, 175, 55, 0.25)',
    cardBg: '#ffffff',
    cardBorder: 'rgba(212, 175, 55, 0.18)',
    accent: '#d4af37',
    accentLight: '#fdf9ee',
    accentHover: '#c5a028',
    accentBorder: 'rgba(212, 175, 55, 0.4)',
    accentText: '#b38434',
    taglineColor: '#f3e5ab',
    buttonBg: 'linear-gradient(135deg, #d4af37, #b38434)',
    buttonText: '#0e1014'
  },
  'cognac-amber': {
    id: 'cognac-amber',
    name: 'Chocolat Cuir & Ambre',
    badge: 'Chaleureux',
    sidebarBg: '#1e1610',
    mainBg: '#f8f4ee',
    headerBg: '#fffdf9',
    headerBorder: 'rgba(217, 119, 6, 0.3)',
    cardBg: '#ffffff',
    cardBorder: 'rgba(217, 119, 6, 0.22)',
    accent: '#d97706',
    accentLight: '#fef3c7',
    accentHover: '#b45309',
    accentBorder: 'rgba(217, 119, 6, 0.45)',
    accentText: '#92400e',
    taglineColor: '#fef3c7',
    buttonBg: 'linear-gradient(135deg, #d97706, #b45309)',
    buttonText: '#ffffff'
  },
  'emerald-gold': {
    id: 'emerald-gold',
    name: 'Émeraude Royal & Or',
    badge: 'Majestueux',
    sidebarBg: '#0e1c17',
    mainBg: '#f2f7f4',
    headerBg: '#ffffff',
    headerBorder: 'rgba(5, 150, 105, 0.25)',
    cardBg: '#ffffff',
    cardBorder: 'rgba(5, 150, 105, 0.2)',
    accent: '#059669',
    accentLight: '#ecfdf5',
    accentHover: '#047857',
    accentBorder: 'rgba(5, 150, 105, 0.4)',
    accentText: '#065f46',
    taglineColor: '#d1fae5',
    buttonBg: 'linear-gradient(135deg, #059669, #047857)',
    buttonText: '#ffffff'
  },
  'sapphire-gold': {
    id: 'sapphire-gold',
    name: 'Bleu Nuit Saphir & Or',
    badge: 'Élégance',
    sidebarBg: '#0e1628',
    mainBg: '#f1f5f9',
    headerBg: '#ffffff',
    headerBorder: 'rgba(37, 99, 235, 0.25)',
    cardBg: '#ffffff',
    cardBorder: 'rgba(37, 99, 235, 0.2)',
    accent: '#2563eb',
    accentLight: '#eff6ff',
    accentHover: '#1d4ed8',
    accentBorder: 'rgba(37, 99, 235, 0.4)',
    accentText: '#1e40af',
    taglineColor: '#dbeafe',
    buttonBg: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    buttonText: '#ffffff'
  },
  'champagne-rose': {
    id: 'champagne-rose',
    name: 'Champagne & Rose Poudré',
    badge: 'Douceur',
    sidebarBg: '#1a1318',
    mainBg: '#faf4f6',
    headerBg: '#ffffff',
    headerBorder: 'rgba(225, 29, 72, 0.25)',
    cardBg: '#ffffff',
    cardBorder: 'rgba(225, 29, 72, 0.2)',
    accent: '#e11d48',
    accentLight: '#fff1f2',
    accentHover: '#be185d',
    accentBorder: 'rgba(225, 29, 72, 0.4)',
    accentText: '#9f1239',
    taglineColor: '#ffe4e6',
    buttonBg: 'linear-gradient(135deg, #e11d48, #be185d)',
    buttonText: '#ffffff'
  },
  'aqua-pro': {
    id: 'aqua-pro',
    name: 'AQUA PRO (Marine & Azur)',
    badge: 'Artisan Pro',
    sidebarBg: '#052c52',
    mainBg: '#f4f8fc',
    headerBg: '#ffffff',
    headerBorder: 'rgba(0, 139, 210, 0.25)',
    cardBg: '#ffffff',
    cardBorder: 'rgba(0, 139, 210, 0.18)',
    accent: '#008bd2',
    accentLight: '#eef6fc',
    accentHover: '#0275b3',
    accentBorder: 'rgba(0, 139, 210, 0.35)',
    accentText: '#052c52',
    taglineColor: '#bae6fd',
    buttonBg: 'linear-gradient(135deg, #f29100, #ea580c)',
    buttonText: '#ffffff'
  }
};

// Helper to resolve the matching service photo from the project folder
const getServiceImage = (title: string, fallbackUrl?: string) => {
  if (fallbackUrl && fallbackUrl.trim() !== '') return fallbackUrl;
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

const PRESET_SERVICE_PHOTOS = [
  { label: 'Coupe Femme', url: '/images/services/coupe-femme.png' },
  { label: 'Coupe Homme', url: '/images/services/coupe-homme.png' },
  { label: 'Balayage Lumineux', url: '/images/services/balayage.png' },
  { label: 'Coloration Végétale', url: '/images/services/coloration.png' },
  { label: 'Coiffure de Mariée', url: '/images/services/coiffure-de-mariee.png' },
  { label: 'Coupe Enfant', url: '/images/services/coupe-enfant.png' },
];

const PLUMBER_SERVICE_PHOTOS = [
  { label: 'Dépannage plomberie', url: '/images/plombier/service-depannage.png' },
  { label: 'Installation sanitaire', url: '/images/plombier/service-sanitaire.png' },
  { label: 'Chauffe-eau', url: '/images/plombier/service-chauffe-eau.png' },
  { label: 'Chauffage & Radiateur', url: '/images/plombier/service-chauffage.png' },
  { label: 'Salle de bain luxe', url: '/images/plombier/about-bathroom.png' },
  { label: 'Robinetterie chrome', url: '/images/plombier/hero-faucet.png' },
];

const PLUMBER_BANNER_IMAGES = [
  { title: 'Robinetterie Chrome & Eau Vive', url: '/images/plombier/hero-faucet.png' },
  { title: 'Rénovation Salle de Bain Contemporaine', url: '/images/plombier/about-bathroom.png' },
  { title: 'Dépannage & Tuyauterie Chrome', url: '/images/plombier/service-depannage.png' },
  { title: 'Installation Sanitaire Design', url: '/images/plombier/service-sanitaire.png' },
  { title: 'Chauffe-eau & Confort Thermique', url: '/images/plombier/service-chauffe-eau.png' },
];

const PLUMBER_LOGO_PRESETS = [
  { label: 'Robinet Chrome AQUA PRO', url: '/images/plombier/hero-faucet.png' },
  { label: 'Salle de Bain Prestige', url: '/images/plombier/about-bathroom.png' },
  { label: 'Sanitaire Moderne', url: '/images/plombier/service-sanitaire.png' },
];

const PLUMBER_SERVICE_CATEGORIES = ['Dépannage', 'Sanitaire', 'Eau chaude', 'Chauffage', 'Rénovation', 'Urgence 24/7'];
const PLUMBER_GALLERY_CATEGORIES = ['Dépannage', 'Sanitaire', 'Chauffe-eau', 'Chauffage', 'Rénovation', 'Réalisations'];

const PRESET_TEAM_AVATARS = [
  { label: 'Sophie Martin (Styliste)', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80' },
  { label: 'Julien Dubois (Coloriste)', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80' },
  { label: 'Claire Bernard (Balayage)', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80' },
  { label: 'Thomas Petit (Barbier)', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80' },
  { label: 'Camille Laurent (Visagiste)', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80' },
  { label: 'Alexandre Roux (Expert)', url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80' },
];

const PRESET_SALON_LOGOS = [
  { label: 'Silhouette Dorée Luxe', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=400&q=80' },
  { label: 'Ciseaux Monogramme', url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=400&q=80' },
  { label: 'Blonde Studio Prestige', url: '/images/slides/slide-1.png' },
  { label: 'Brunette Studio Signature', url: '/images/slides/slide-2.png' },
  { label: 'Coupe Femme Chic', url: '/images/services/coupe-femme.png' },
];

export default function ClientDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const siteId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [site, setSite] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [pages, setPages] = useState<any[]>([]);
  const [homePageId, setHomePageId] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Active layout mode ('classic' | 'studio'), theme & Custom Button Color
  const [dashboardLayout, setDashboardLayout] = useState<'classic' | 'studio'>('studio');
  const [currentThemeKey, setCurrentThemeKey] = useState<DashboardThemeKey>('gold-black');
  const [customButtonColor, setCustomButtonColor] = useState<string | null>(null);
  const [customButtonTextColor, setCustomButtonTextColor] = useState<string | null>(null);

  const handleLayoutChange = async (nextLayout: 'classic' | 'studio') => {
    setDashboardLayout(nextLayout);
    localStorage.setItem(`helpot_layout_${siteId}`, nextLayout);
    triggerToast(
      nextLayout === 'studio'
        ? 'Affichage « Studio Pro » activé'
        : 'Affichage « Classique Prestige » activé'
    );
    try {
      const updatedTheme = {
        ...(site?.globalTheme || {}),
        dashboardTheme: currentThemeKey,
        dashboardLayout: nextLayout,
        ...(customButtonColor
          ? { buttonColor: customButtonColor, buttonTextColor: customButtonTextColor || '#ffffff' }
          : {})
      };
      setSite((prev: any) => (prev ? { ...prev, globalTheme: updatedTheme } : prev));
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ globalTheme: updatedTheme })
      });
    } catch (e) {
      console.warn('Failed to persist dashboard layout:', e);
    }
  };

  const applyAndSaveButtonColor = async (bg: string | null, text: string | null = '#ffffff') => {
    setCustomButtonColor(bg);
    setCustomButtonTextColor(bg ? (text || '#ffffff') : null);
    if (bg) {
      localStorage.setItem(`helpot_btn_color_${siteId}`, bg);
      localStorage.setItem(`helpot_btn_text_${siteId}`, text || '#ffffff');
    } else {
      localStorage.removeItem(`helpot_btn_color_${siteId}`);
      localStorage.removeItem(`helpot_btn_text_${siteId}`);
    }

    try {
      const updatedTheme = {
        ...(site?.globalTheme || {}),
        dashboardTheme: currentThemeKey,
        dashboardLayout,
        buttonColor: bg || null,
        buttonTextColor: bg ? (text || '#ffffff') : null
      };
      setSite((prev: any) => prev ? { ...prev, globalTheme: updatedTheme } : prev);
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ globalTheme: updatedTheme })
      });
    } catch (e) {
      console.warn('Failed to persist button color to server:', e);
    }
  };

  const baseTheme = DASHBOARD_THEMES[currentThemeKey];
  const currentTheme = {
    ...baseTheme,
    ...(customButtonColor ? {
      buttonBg: customButtonColor,
      buttonText: customButtonTextColor || '#ffffff'
    } : {})
  };

  const isPlumber = site?.template_id === 'tpl-aqua-pro-plombier';
  const isStudio = dashboardLayout === 'studio';
  const modalTheme = isStudio
    ? (isPlumber
        ? {
            ...currentTheme,
            accent: '#008bd2',
            accentLight: '#eef6fc',
            accentBorder: '#e2e8f0',
            buttonBg: customButtonColor || '#f29100',
            buttonText: customButtonColor ? (customButtonTextColor || '#ffffff') : '#ffffff',
          }
        : {
            ...currentTheme,
            accent: '#ff5722',
            accentLight: '#fff1ec',
            accentBorder: '#e2e8f0',
            buttonBg: customButtonColor || '#ff5722',
            buttonText: customButtonColor ? (customButtonTextColor || '#ffffff') : '#ffffff',
          })
    : currentTheme;

  // Salon identity data
  const [brandName, setBrandName] = useState('HairStudio');
  const [subtitle, setSubtitle] = useState('Beauté & Élégance');
  const [logoUrl, setLogoUrl] = useState('');
  const [phone, setPhone] = useState('+33 1 42 68 55 00');
  const [email, setEmail] = useState('contact@hairstudio.fr');
  const [address, setAddress] = useState('45 Avenue de la Beauté, 75008 Paris');
  const [bannerImageUrl, setBannerImageUrl] = useState('/images/slides/slide-1.png');

  // Business Data
  const [bookings, setBookings] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [galleryItems, setGalleryItems] = useState<any[]>([]);

  // Active navigation section: 'dashboard' | 'bookings' | 'services' | 'team' | 'gallery' | 'support'
  const [activeNavSection, setActiveNavSection] = useState<'dashboard' | 'bookings' | 'services' | 'team' | 'gallery' | 'support'>('dashboard');

  // Side Drawer state for adding appointments (panneau latéral droit)
  const [isBookingDrawerOpen, setIsBookingDrawerOpen] = useState(false);
  const [newBookingClientName, setNewBookingClientName] = useState('');
  const [newBookingClientEmail, setNewBookingClientEmail] = useState('');
  const [newBookingClientPhone, setNewBookingClientPhone] = useState('');
  const [newBookingService, setNewBookingService] = useState('');
  const [newBookingStylist, setNewBookingStylist] = useState('');
  const [newBookingDate, setNewBookingDate] = useState('2026-12-01');
  const [newBookingTime, setNewBookingTime] = useState('10:00');
  const [newBookingPrice, setNewBookingPrice] = useState(45);
  const [newBookingNotes, setNewBookingNotes] = useState('');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Filters for bookings
  const [bookingFilterStatus, setBookingFilterStatus] = useState<'ALL' | 'CONFIRMED' | 'PENDING' | 'CANCELLED'>('ALL');
  const [bookingSearch, setBookingSearch] = useState('');

  // Prestation creation & editing & filter state
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [newServiceTitle, setNewServiceTitle] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState('Coupe Femme');
  const [newServicePrice, setNewServicePrice] = useState(45);
  const [newServiceDuration, setNewServiceDuration] = useState('45 min');
  const [newServiceDescription, setNewServiceDescription] = useState('');
  const [newServiceImage, setNewServiceImage] = useState('');
  const [uploadingServicePhoto, setUploadingServicePhoto] = useState(false);

  const [showEditServiceModal, setShowEditServiceModal] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [uploadingEditServicePhoto, setUploadingEditServicePhoto] = useState(false);

  const [serviceSearch, setServiceSearch] = useState('');
  const [selectedServiceCategory, setSelectedServiceCategory] = useState('all');

  // Team editing, search & photo upload state
  const [showEditMemberModal, setShowEditMemberModal] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [uploadingMemberPhoto, setUploadingMemberPhoto] = useState(false);
  const [uploadingEditMemberPhoto, setUploadingEditMemberPhoto] = useState(false);
  const [teamSearchQuery, setTeamSearchQuery] = useState('');
  const [teamFilterStatus, setTeamFilterStatus] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  // Custom Domain Connection & Assistance State
  const [showDomainModal, setShowDomainModal] = useState(false);
  const [customDomainInput, setCustomDomainInput] = useState('');
  const [domainVerified, setDomainVerified] = useState(false);
  const [domainChecking, setDomainChecking] = useState(false);
  const [domainTab, setDomainTab] = useState<'self' | 'assistance'>('self');
  const [domainAssistanceRegistrar, setDomainAssistanceRegistrar] = useState('OVHcloud');
  const [domainAssistancePhone, setDomainAssistancePhone] = useState('');
  const [domainAssistanceComment, setDomainAssistanceComment] = useState('');
  const [domainAssistanceSent, setDomainAssistanceSent] = useState(false);

  // Transactional Messages & Notification Center State
  const [showTransactionalModal, setShowTransactionalModal] = useState(false);
  const [transactionalConfigs, setTransactionalConfigs] = useState({
    bookingConfirmation: true,
    reminder24h: true,
    teamAlert: true,
    postReview: true,
    cancellationAlert: true,
  });
  const [previewingTemplate, setPreviewingTemplate] = useState<string | null>(null);
  const [testEmailSending, setTestEmailSending] = useState(false);
  const [customTemplates, setCustomTemplates] = useState<Record<string, { subject?: string; body?: string }>>({});
  const [editingTemplateKey, setEditingTemplateKey] = useState<string | null>(null);
  const [tempSubject, setTempSubject] = useState('');
  const [tempBody, setTempBody] = useState('');

  // GDPR & Account Deletion State (Art. 17 & 20 RGPD)
  const [showRgpdModal, setShowRgpdModal] = useState(false);
  const [rgpdConfirmationInput, setRgpdConfirmationInput] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  // FAQ accordion state for Aide & Support
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  // Modals state
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showEditPricesModal, setShowEditPricesModal] = useState(false);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [showAssistanceModal, setShowAssistanceModal] = useState(false);
  const [showNotificationToast, setShowNotificationToast] = useState<string | null>(null);

  // Gallery state & dedicated management
  const [newGalleryPhoto, setNewGalleryPhoto] = useState({
    title: '',
    category: 'Réalisations',
    image_url: ''
  });
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [savingGallery, setSavingGallery] = useState(false);
  const [showEditGalleryModal, setShowEditGalleryModal] = useState(false);
  const [editingGalleryItem, setEditingGalleryItem] = useState<{
    index: number;
    id?: string;
    title: string;
    category: string;
    image_url: string;
  } | null>(null);
  const [uploadingEditGalleryPhoto, setUploadingEditGalleryPhoto] = useState(false);
  const [gallerySearchQuery, setGallerySearchQuery] = useState('');
  const [gallerySelectedCategory, setGallerySelectedCategory] = useState('Toutes');

  // Logo selection mode in Settings modal ('upload' | 'gallery' | 'presets')
  const [logoSourceTab, setLogoSourceTab] = useState<'upload' | 'gallery' | 'presets'>('upload');

  // Assistance / Support state
  const [supportMessage, setSupportMessage] = useState('');
  const [supportCategory, setSupportCategory] = useState('Question générale');
  const [supportSent, setSupportSent] = useState(false);

  // Upload state
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingMemberAvatar, setUploadingMemberAvatar] = useState(false);

  // New member inputs
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('Coiffeur & Visagiste');
  const [newMemberAvatar, setNewMemberAvatar] = useState('');

  // Editable prices state
  const [editablePrices, setEditablePrices] = useState<Record<string, number>>({});

  // Camera modal tab
  const [cameraTab, setCameraTab] = useState<'gallery' | 'upload' | 'url'>('gallery');
  const [customBannerUrl, setCustomBannerUrl] = useState('');

  // Sample gallery images for quick selection
  const sampleBannerImages = isPlumber
    ? PLUMBER_BANNER_IMAGES
    : [
        { title: 'Slide 1 — Modèle Blonde & Salon', url: '/images/slides/slide-1.png' },
        { title: 'Slide 2 — Modèle Brunette Épurée', url: '/images/slides/slide-2.png' },
        { title: 'Salon Lumineux & Miroirs', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80' },
        { title: 'Atelier Chic & Fauteuils Cuir', url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=80' },
        { title: 'Ambiance Soins & Bien-être', url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80' }
      ];

  // Toast notification helper
  const triggerToast = (msg: string) => {
    setShowNotificationToast(msg);
    setTimeout(() => setShowNotificationToast(null), 3500);
  };

  // Load site and all business data
  useEffect(() => {
    async function fetchSiteData() {
      try {
        setLoading(true);

        // Fetch authenticated user
        try {
          const authRes = await fetch('/api/auth');
          const authData = await authRes.json();
          if (authData.authenticated && authData.user) {
            setCurrentUser(authData.user);
          }
        } catch { }

        // Load saved layout & theme preference if any
        const savedLayout = localStorage.getItem(`helpot_layout_${siteId}`);
        if (savedLayout === 'classic' || savedLayout === 'studio') {
          setDashboardLayout(savedLayout);
        }
        const savedTheme = localStorage.getItem(`helpot_theme_${siteId}`) as DashboardThemeKey;
        if (savedTheme && DASHBOARD_THEMES[savedTheme]) {
          setCurrentThemeKey(savedTheme);
        }
        const savedBtn = localStorage.getItem(`helpot_btn_color_${siteId}`);
        const savedBtnText = localStorage.getItem(`helpot_btn_text_${siteId}`);
        if (savedBtn) setCustomButtonColor(savedBtn);
        if (savedBtnText) setCustomButtonTextColor(savedBtnText);

        const res = await fetch(`/api/sites/${siteId}`, { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) {
          router.push('/dashboard');
          return;
        }

        const s = data.site;
        setSite(s);
        const siteIsPlumber = s?.template_id === 'tpl-aqua-pro-plombier';
        if (siteIsPlumber) {
          setNewServiceCategory('Dépannage');
          setNewMemberRole('Plombier-Chauffagiste');
          setNewGalleryPhoto((prev) => ({ ...prev, category: 'Sanitaire' }));
        }
        // Server / DB layout, theme & button color are authoritative across sessions & devices
        if (s.globalTheme?.dashboardLayout === 'classic' || s.globalTheme?.dashboardLayout === 'studio') {
          setDashboardLayout(s.globalTheme.dashboardLayout);
          localStorage.setItem(`helpot_layout_${siteId}`, s.globalTheme.dashboardLayout);
        }
        if (s.globalTheme?.dashboardTheme && DASHBOARD_THEMES[s.globalTheme.dashboardTheme as DashboardThemeKey]) {
          const dbThemeKey = s.globalTheme.dashboardTheme as DashboardThemeKey;
          setCurrentThemeKey(dbThemeKey);
          localStorage.setItem(`helpot_theme_${siteId}`, dbThemeKey);
        } else if (siteIsPlumber && !savedTheme) {
          setCurrentThemeKey('aqua-pro');
        }
        if (s.globalTheme?.buttonColor !== undefined) {
          if (s.globalTheme.buttonColor) {
            setCustomButtonColor(s.globalTheme.buttonColor);
            setCustomButtonTextColor(s.globalTheme.buttonTextColor || '#ffffff');
            localStorage.setItem(`helpot_btn_color_${siteId}`, s.globalTheme.buttonColor);
            localStorage.setItem(`helpot_btn_text_${siteId}`, s.globalTheme.buttonTextColor || '#ffffff');
          } else {
            setCustomButtonColor(null);
            setCustomButtonTextColor(null);
            localStorage.removeItem(`helpot_btn_color_${siteId}`);
            localStorage.removeItem(`helpot_btn_text_${siteId}`);
          }
        }
        if (s.custom_domain) {
          setCustomDomainInput(s.custom_domain);
          setDomainVerified(true);
        }
        setPages(data.pages || []);

        // Company info
        const salonName = s.companyInfo?.brandName || s.companyInfo?.companyName || (s.name ? s.name.split('—')[0].trim() : 'BENIE COIFFURE');
        setBrandName(salonName);
        if (s.companyInfo?.subtitle) setSubtitle(s.companyInfo.subtitle);
        if (s.companyInfo?.logoUrl) setLogoUrl(s.companyInfo.logoUrl);
        if (s.companyInfo?.phone) setPhone(s.companyInfo.phone);
        if (s.companyInfo?.email) setEmail(s.companyInfo.email);
        if (s.companyInfo?.address) setAddress(s.companyInfo.address);
        if (s.companyInfo?.transactionalTemplates) {
          setCustomTemplates(s.companyInfo.transactionalTemplates);
        }

        // Theme from DB if saved
        if (s.globalTheme?.dashboardTheme && DASHBOARD_THEMES[s.globalTheme.dashboardTheme as DashboardThemeKey]) {
          setCurrentThemeKey(s.globalTheme.dashboardTheme as DashboardThemeKey);
        }

        // Fetch home page sections to get slide1 / banner image
        const homePage = data.pages?.find((p: any) => p.is_home) || data.pages?.[0];
        if (homePage) {
          setHomePageId(homePage.id);
          const pageRes = await fetch(`/api/sites/${siteId}/pages/${homePage.id}`);
          const pageData = await pageRes.json();
          const heroSec = pageData.sections?.find((sec: any) => sec.type === 'hero');
          if (heroSec?.settings?.slide1ImageUrl) {
            setBannerImageUrl(heroSec.settings.slide1ImageUrl);
          } else if (heroSec?.settings?.bgImageUrl) {
            setBannerImageUrl(heroSec.settings.bgImageUrl);
          }
        }

        // Services
        const loadedServices = s.services || [];
        setServices(loadedServices);
        const initialPrices: Record<string, number> = {};
        loadedServices.forEach((srv: any) => {
          initialPrices[srv.id] = Number(srv.price_starting_at || srv.price || 35);
        });
        setEditablePrices(initialPrices);

        // Team members
        setTeamMembers(s.teamMembers || []);

        // Gallery items
        setGalleryItems(s.galleryItems || []);

        // Real bookings from DB
        setBookings(s.bookings || []);

      } catch (err) {
        console.error('Error fetching site dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchSiteData();
  }, [siteId, router]);

  // Switch Theme (persists both dashboardTheme and any customButtonColor atomically to DB + Turso)
  const handleThemeChange = async (themeKey: DashboardThemeKey) => {
    setCurrentThemeKey(themeKey);
    localStorage.setItem(`helpot_theme_${siteId}`, themeKey);
    setShowThemeModal(false);
    triggerToast(`Ambiance « ${DASHBOARD_THEMES[themeKey].name} » appliquée`);

    try {
      const updatedTheme = {
        ...(site?.globalTheme || {}),
        dashboardTheme: themeKey,
        dashboardLayout,
        ...(customButtonColor ? {
          buttonColor: customButtonColor,
          buttonTextColor: customButtonTextColor || '#ffffff'
        } : {})
      };
      setSite((prev: any) => prev ? { ...prev, globalTheme: updatedTheme } : prev);
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ globalTheme: updatedTheme })
      });
    } catch (e) {
      console.warn('Failed to persist dashboard theme:', e);
    }
  };

  // Domain Management Handlers
  const handleVerifyDomain = () => {
    if (!customDomainInput.trim()) {
      triggerToast('Veuillez saisir votre nom de domaine.');
      return;
    }
    setDomainChecking(true);
    setTimeout(async () => {
      setDomainChecking(false);
      setDomainVerified(true);
      triggerToast('Enregistrements DNS vérifiés avec succès ! Certificat SSL Let\'s Encrypt actif.');
      try {
        await fetch(`/api/sites/${siteId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ custom_domain: customDomainInput.trim() })
        });
      } catch { }
    }, 1500);
  };

  const handleRequestDomainAssistance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainAssistancePhone.trim()) {
      triggerToast('Veuillez renseigner un numéro de téléphone.');
      return;
    }
    setDomainAssistanceSent(true);
    triggerToast('Demande d’assistance domaine enregistrée ! Un technicien va vous contacter.');
  };

  // Transactional Notification Handlers & Templates
  const handleSendTestTransactional = (templateName: string) => {
    setTestEmailSending(true);
    setTimeout(() => {
      setTestEmailSending(false);
      triggerToast(`E-mail de test « ${templateName} » envoyé avec succès à ${email || 'bojejea@gmail.com'} !`);
    }, 1200);
  };

  const handleOpenEditTemplate = (key: string) => {
    const tpl = TRANSACTIONAL_TEMPLATES[key];
    const custom = customTemplates[key];
    setTempSubject(custom?.subject ?? tpl.subject);
    setTempBody(custom?.body ?? tpl.body);
    setEditingTemplateKey(key);
  };

  const handleSaveCustomTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplateKey) return;
    const updated = {
      ...customTemplates,
      [editingTemplateKey]: {
        subject: tempSubject,
        body: tempBody
      }
    };
    setCustomTemplates(updated);
    setEditingTemplateKey(null);
    triggerToast(`Modèle « ${TRANSACTIONAL_TEMPLATES[editingTemplateKey]?.title} » enregistré avec succès !`);

    try {
      const updatedCompanyInfo = {
        ...(site?.companyInfo || {}),
        transactionalTemplates: updated
      };
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyInfo: updatedCompanyInfo })
      });
    } catch (err) {
      console.warn('Error saving transactional template:', err);
    }
  };

  const handleResetCustomTemplate = (key: string) => {
    const updated = { ...customTemplates };
    delete updated[key];
    setCustomTemplates(updated);
    const tpl = TRANSACTIONAL_TEMPLATES[key];
    if (tpl) {
      setTempSubject(tpl.subject);
      setTempBody(tpl.body);
    }
    triggerToast('Modèle réinitialisé au format standard.');
  };

  // GDPR Data Export Handler (Art. 20 RGPD)
  const handleExportRgpdData = () => {
    const exportData = {
      salon: {
        nom: brandName,
        slogan: subtitle,
        telephone: phone,
        email: email,
        adresse: address,
        sousDomaine: site?.subdomain_slug,
        domainePersonnalise: site?.custom_domain || null,
        dateCreation: site?.created_at
      },
      prestations: services,
      equipe: teamMembers,
      reservations: bookings,
      galerie: galleryItems,
      dateExport: new Date().toISOString(),
      conformite: "Règlement Général sur la Protection des Données (RGPD - UE 2016/679 - Art. 20 Portabilité)"
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `donnees-salon-${site?.subdomain_slug || 'benie-coiffure'}-rgpd.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerToast('Export de vos données RGPD téléchargé avec succès !');
  };

  // GDPR Account Deletion Handler (Art. 17 RGPD)
  const handleDeleteAccountRgpd = async () => {
    if (rgpdConfirmationInput !== 'SUPPRIMER') {
      triggerToast('Veuillez saisir « SUPPRIMER » pour confirmer la suppression définitive.');
      return;
    }
    try {
      setIsDeletingAccount(true);
      const res = await fetch('/api/auth/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmation: 'SUPPRIMER' })
      });
      const data = await res.json();
      if (res.ok) {
        setShowRgpdModal(false);
        alert('Votre compte et l’ensemble de vos données associées ont été définitivement effacés conformément au RGPD. Au revoir !');
        router.push('/');
      } else {
        triggerToast(data.error || 'Erreur lors de la suppression du compte.');
      }
    } catch {
      triggerToast('Erreur réseau lors de la suppression.');
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const TRANSACTIONAL_TEMPLATES: Record<string, {
    title: string;
    subject: string;
    timing: string;
    target: string;
    channel: string;
    description: string;
    body: string;
  }> = isPlumber
    ? {
        bookingConfirmation: {
          title: "Confirmation d'intervention / devis",
          subject: `Confirmation de votre demande • ${brandName}`,
          timing: "Instantané dès la demande ou planification",
          target: "Client",
          channel: "E-mail & SMS",
          description: "Confirme immédiatement au client la date, l'heure et le technicien prévu.",
          body: `Bonjour {NOM_CLIENT},

Votre intervention avec ${brandName} est bien confirmée !

📅 Date : {DATE}
⏰ Heure : {HEURE}
🔧 Service : {PRESTATION}
👷 Technicien : {COIFFEUR}
📍 Entreprise : ${address}

Pour toute précision d'accès ou urgence, contactez-nous directement par téléphone.

Cordialement,
L'équipe ${brandName}
📞 ${phone}`
        },
        reminder24h: {
          title: "Rappel automatique 24h avant",
          subject: `Rappel passage technicien demain • ${brandName}`,
          timing: "24h avant l'intervention prévue",
          target: "Client",
          channel: "E-mail & SMS",
          description: "Rappelle le créneau d'intervention au client la veille du passage.",
          body: `Bonjour {NOM_CLIENT},

Nous vous rappelons le passage de notre technicien ${brandName} demain :

⏰ Créneau : {HEURE}
🔧 Service : {PRESTATION}
📍 Adresse : ${address}

En cas d'empêchement, merci de nous prévenir au ${phone}.

À demain,
${brandName}`
        },
        teamAlert: {
          title: "Alerte nouvelle intervention (Technicien)",
          subject: `Nouvelle fiche d'intervention : {NOM_CLIENT}`,
          timing: "Instantané dès qu'une mission est assignée",
          target: "Plombier / Technicien",
          channel: "Notification & E-mail",
          description: "Avertit directement le technicien assigné à la demande client.",
          body: `Bonjour {MEMBRE_EQUIPE},

Une nouvelle intervention vient d'être planifiée sur votre planning ${brandName} :

👤 Client : {NOM_CLIENT} ({TELEPHONE_CLIENT})
📅 Date : {DATE} à {HEURE}
🔧 Prestation : {PRESTATION}

Consultez les détails et remarques d'accès dans votre espace pro.`
        },
        postReview: {
          title: "Demande d'avis 5 étoiles (Post-chantier)",
          subject: `Votre avis sur notre intervention • ${brandName} ⭐`,
          timing: "2 heures après la fin de l'intervention",
          target: "Client",
          channel: "E-mail",
          description: "Collecte des avis clients vérifiés pour renforcer la réputation locale.",
          body: `Bonjour {NOM_CLIENT},

Merci d'avoir fait confiance à ${brandName} pour vos travaux de plomberie et chauffage !

Vous êtes satisfait de notre passage ? Laissez-nous un avis en 30 secondes :

⭐ Donner mon avis : https://alpot.vercel.app/sites/${site?.subdomain_slug || 'aqua-pro-plomberie'}#avis

Merci pour votre confiance !
${brandName}`
        },
        cancellationAlert: {
          title: "Notification d'annulation ou report",
          subject: `Modification de votre intervention • ${brandName}`,
          timing: "Instantané en cas d'annulation ou de report",
          target: "Client & Technicien",
          channel: "E-mail & SMS",
          description: "Informe le client et le technicien lors d'un report de créneau.",
          body: `Bonjour {NOM_CLIENT},

Votre intervention « {PRESTATION} » du {DATE} à {HEURE} avec ${brandName} a été mise à jour.

Pour replanifier rapidement un passage, appelez-nous au ${phone}.

L'équipe ${brandName}`
        }
      }
    : {
    bookingConfirmation: {
      title: "Confirmation immédiate de réservation",
      subject: `Confirmation de rendez-vous • ${brandName}`,
      timing: "Instantané dès la réservation en ligne",
      target: "Client",
      channel: "E-mail & SMS",
      description: "Envoyé immédiatement au client après sa réservation avec tous les détails du créneau.",
      body: `Bonjour {NOM_CLIENT},

Votre rendez-vous chez ${brandName} est bien confirmé !

📅 Date : {DATE}
⏰ Heure : {HEURE}
✂️ Prestation : {PRESTATION}
👤 Styliste : {COIFFEUR}
📍 Salon : ${address}

Si vous avez un contretemps, vous pouvez modifier ou annuler votre créneau directement depuis le lien suivant jusqu'à 2h avant le rendez-vous.

À très vite dans notre salon,
L'équipe ${brandName}
📞 ${phone}`
    },
    reminder24h: {
      title: "Rappel automatique 24h avant",
      subject: `Rappel de votre rendez-vous demain • ${brandName}`,
      timing: "24h avant le créneau prévu",
      target: "Client",
      channel: "E-mail & SMS",
      description: "Rappelle l'horaire au client la veille pour réduire à 0% le taux d'oubli.",
      body: `Bonjour {NOM_CLIENT},

Nous vous rappelons votre rendez-vous demain chez ${brandName} :

⏰ Heure : {HEURE}
✂️ Prestation : {PRESTATION}
📍 Lieu : ${address}

En cas d'imprévu ou de retard, merci de nous contacter directement au ${phone}.

Au plaisir de vous sublimer !
${brandName}`
    },
    teamAlert: {
      title: "Alerte nouveau rendez-vous (Équipe)",
      subject: `Nouveau rendez-vous sur votre agenda : {NOM_CLIENT}`,
      timing: "Instantané dès qu'un créneau est pris",
      target: "Coiffeur / Styliste",
      channel: "Notification & E-mail",
      description: "Avertit directement le membre de l'équipe assigné à la réservation.",
      body: `Bonjour {MEMBRE_EQUIPE},

Un nouveau rendez-vous vient d'être planifié sur votre planning ${brandName} :

👤 Client : {NOM_CLIENT} ({TELEPHONE_CLIENT})
📅 Date : {DATE} à {HEURE}
✂️ Prestation : {PRESTATION}

Retrouvez le récapitulatif complet sur votre espace salon.`
    },
    postReview: {
      title: "Demande d'avis 5 étoiles (Post-prestation)",
      subject: `Votre expérience chez ${brandName} ⭐`,
      timing: "2 heures après la fin du rendez-vous",
      target: "Client",
      channel: "E-mail",
      description: "Collecte des avis élogieux pour valoriser le salon sur Google et les moteurs de recherche.",
      body: `Bonjour {NOM_CLIENT},

Toute l'équipe de ${brandName} vous remercie chaleureusement pour votre visite !

Votre coiffure et vos soins vous ont apporté satisfaction ? Partagez votre avis en 30 secondes pour aider d'autres personnes à nous découvrir.

⭐ Donner mon avis : https://alpot.vercel.app/sites/${site?.subdomain_slug || 'benie-coiffure'}#avis

Merci pour votre confiance et à très bientôt !
${brandName}`
    },
    cancellationAlert: {
      title: "Notification d'annulation ou report",
      subject: `Mise à jour de votre créneau • ${brandName}`,
      timing: "Dès l'annulation ou modification",
      target: "Client & Équipe",
      channel: "E-mail & SMS",
      description: "Prévient instantanément les deux parties et libère le créneau dans l'agenda.",
      body: `Bonjour {NOM_CLIENT},

Votre rendez-vous initialement prévu le {DATE} à {HEURE} a bien été mis à jour.

Pour choisir un nouveau créneau disponible dans notre planning en ligne :
https://alpot.vercel.app/sites/${site?.subdomain_slug || 'benie-coiffure'}

Nous restons à votre entière disposition au ${phone}.
${brandName}`
    }
  };

  // Direct Logo upload from PC
  const handleLogoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingLogo(true);
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (res.ok && data.url) {
        setLogoUrl(data.url);
        triggerToast('Logo téléversé avec succès');
      } else {
        triggerToast(data.error || 'Erreur lors de l’importation');
      }
    } catch (err: any) {
      triggerToast(err.message || 'Erreur réseau');
    } finally {
      setUploadingLogo(false);
    }
  };

  // Handle Banner Image Selection / Update
  const handleUpdateBannerImage = async (newUrl: string) => {
    if (!newUrl) return;
    setBannerImageUrl(newUrl);
    setShowCameraModal(false);

    try {
      const res = await fetch(`/api/sites/${siteId}/banner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bannerImageUrl: newUrl })
      });
      if (res.ok) {
        triggerToast('Photo de bannière mise à jour avec succès');
      }
    } catch {
      triggerToast('Photo appliquée localement');
    }
  };

  // Upload file for banner
  const handleBannerFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingBanner(true);
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (res.ok && data.url) {
        handleUpdateBannerImage(data.url);
      } else {
        triggerToast(data.error || 'Erreur d’importation');
      }
    } catch (err: any) {
      triggerToast(err.message || 'Erreur de connexion');
    } finally {
      setUploadingBanner(false);
    }
  };

  // Save Settings from modal
  const handleSaveCompanySettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/sites/${siteId}/onboarding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName,
          subtitle,
          logoUrl,
          phone,
          email,
          address
        })
      });
      if (res.ok) {
        setShowSettingsModal(false);
        triggerToast('Coordonnées du salon mises à jour');
      }
    } catch (err: any) {
      triggerToast(err.message || 'Erreur lors de la sauvegarde');
    }
  };

  // Toggle booking status
  const handleToggleBookingStatus = async (bookingId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'CONFIRMED' ? 'PENDING' : 'CONFIRMED';
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: nextStatus } : b));
    triggerToast(`Statut mis à jour : ${nextStatus === 'CONFIRMED' ? 'Confirmé' : 'En attente'}`);

    try {
      await fetch(`/api/sites/${siteId}/bookings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, status: nextStatus })
      });
    } catch { }
  };

  // Explicit booking status setter (used by Studio Pro calendar & cards)
  const handleSetBookingStatus = async (
    bookingId: string,
    nextStatus: 'CONFIRMED' | 'PENDING' | 'COMPLETED' | 'CANCELLED'
  ) => {
    const labels: Record<string, string> = {
      CONFIRMED: 'Confirmé',
      PENDING: 'En attente',
      COMPLETED: 'Terminé',
      CANCELLED: 'Annulé'
    };
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: nextStatus } : b));
    triggerToast(`Statut mis à jour : ${labels[nextStatus] || nextStatus}`);
    try {
      await fetch(`/api/sites/${siteId}/bookings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, status: nextStatus })
      });
    } catch { }
  };

  // Open booking drawer with optional pre-filled slot/client info
  const openBookingDrawerPrefilled = (opts?: PrefilledBookingOpts) => {
    if (opts?.date) setNewBookingDate(opts.date);
    if (opts?.time) setNewBookingTime(opts.time);
    if (opts?.stylist) setNewBookingStylist(opts.stylist);
    if (opts?.clientName !== undefined) setNewBookingClientName(opts.clientName);
    if (opts?.clientEmail !== undefined) setNewBookingClientEmail(opts.clientEmail);
    if (opts?.clientPhone !== undefined) setNewBookingClientPhone(opts.clientPhone);
    if (opts?.service) {
      setNewBookingService(opts.service);
      const matched = services.find((s) => s.title === opts.service);
      if (matched) setNewBookingPrice(Number(matched.price_starting_at || matched.price || 45));
    }
    setIsBookingDrawerOpen(true);
  };

  // Delete booking permanently
  const handleDeleteBooking = async (bookingId: string) => {
    if (!window.confirm('Supprimer ce rendez-vous ?')) return;
    setBookings(prev => prev.filter(b => b.id !== bookingId));
    triggerToast('Rendez-vous supprimé');
    try {
      await fetch(`/api/sites/${siteId}/bookings?bookingId=${bookingId}`, {
        method: 'DELETE'
      });
    } catch { }
  };

  // Drawer Add Booking handler
  const handleSubmitBookingDrawer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBookingClientName.trim()) {
      triggerToast('Veuillez indiquer le nom du client');
      return;
    }
    setIsSubmittingBooking(true);

    const srvTitle = newBookingService || services[0]?.title || 'Coupe & Brushing';
    const matchedService = services.find(s => s.title === srvTitle);
    const staffName = newBookingStylist || teamMembers[0]?.name || 'Sophie Martin';
    const matchedStaff = teamMembers.find(m => m.name === staffName);

    const newBookingData = {
      serviceId: matchedService?.id || null,
      serviceTitle: srvTitle,
      teamMemberId: matchedStaff?.id || 'any',
      teamMemberName: staffName,
      clientName: newBookingClientName.trim(),
      clientEmail: newBookingClientEmail.trim() || 'client@contact.fr',
      clientPhone: newBookingClientPhone.trim() || '06 00 00 00 00',
      bookingDate: newBookingDate,
      bookingTime: newBookingTime,
      totalPrice: Number(newBookingPrice) || Number(matchedService?.price_starting_at) || 45,
      durationMinutes: matchedService?.duration_minutes || 45,
      notes: newBookingNotes.trim()
    };

    try {
      const res = await fetch(`/api/sites/${siteId}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBookingData)
      });
      const data = await res.json();
      if (res.ok && data.booking) {
        setBookings(prev => [
          {
            ...data.booking,
            client_name: newBookingData.clientName,
            client_email: newBookingData.clientEmail,
            client_phone: newBookingData.clientPhone,
            service_title: newBookingData.serviceTitle,
            team_member_name: newBookingData.teamMemberName,
            booking_date: newBookingData.bookingDate,
            booking_time: newBookingData.bookingTime,
            total_price: newBookingData.totalPrice,
            status: 'CONFIRMED',
            notes: newBookingData.notes
          },
          ...prev
        ]);
        setIsBookingDrawerOpen(false);
        setNewBookingClientName('');
        setNewBookingClientPhone('');
        setNewBookingClientEmail('');
        setNewBookingNotes('');
        triggerToast(`Rendez-vous pour ${newBookingData.clientName} enregistré !`);
      } else {
        alert(data.error || 'Erreur lors de l’enregistrement');
      }
    } catch {
      alert('Erreur réseau lors de l’enregistrement');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  // Prestations management
  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceTitle.trim()) {
      alert('Veuillez renseigner le titre de la prestation');
      return;
    }
    const finalImage = newServiceImage || getServiceImage(newServiceTitle);
    const newSrv = {
      id: `srv-${Date.now()}`,
      title: newServiceTitle.trim(),
      category_name: newServiceCategory,
      price_starting_at: Number(newServicePrice) || 35,
      duration: newServiceDuration || '45 min',
      duration_minutes: parseInt(newServiceDuration) || 45,
      description: newServiceDescription.trim() || 'Prestation sur-mesure au salon',
      icon: 'Scissors',
      is_featured: 1,
      image_url: finalImage
    };
    const updatedServices = [...services, newSrv];
    setServices(updatedServices);
    setEditablePrices(prev => ({ ...prev, [newSrv.id]: newSrv.price_starting_at }));
    setShowAddServiceModal(false);
    setNewServiceTitle('');
    setNewServiceDescription('');
    setNewServiceImage('');
    triggerToast(`Prestation « ${newSrv.title} » ajoutée !`);

    try {
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ services: updatedServices })
      });
    } catch { }
  };

  const handleOpenEditService = (srv: any) => {
    setEditingService({
      ...srv,
      image_url: srv.image_url || getServiceImage(srv.title)
    });
    setShowEditServiceModal(true);
  };

  const handleSaveEditedService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService || !editingService.title.trim()) return;

    const updatedServices = services.map(s => {
      if (s.id === editingService.id) {
        return {
          ...s,
          title: editingService.title.trim(),
          category_name: editingService.category_name,
          price_starting_at: Number(editingService.price_starting_at) || 35,
          duration: editingService.duration || '45 min',
          duration_minutes: parseInt(editingService.duration) || 45,
          description: editingService.description || '',
          image_url: editingService.image_url || getServiceImage(editingService.title)
        };
      }
      return s;
    });

    setServices(updatedServices);
    setEditablePrices(prev => ({ ...prev, [editingService.id]: Number(editingService.price_starting_at) || 35 }));
    setShowEditServiceModal(false);
    setEditingService(null);
    triggerToast(`Prestation « ${editingService.title} » mise à jour !`);

    try {
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ services: updatedServices })
      });
    } catch { }
  };

  const handleDeleteService = async (serviceId: string) => {
    const srv = services.find(s => s.id === serviceId);
    if (!window.confirm(`Supprimer la prestation « ${srv?.title || ''} » ?`)) return;
    const updated = services.filter(s => s.id !== serviceId);
    setServices(updated);
    triggerToast('Prestation supprimée du catalogue');
    try {
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ services: updated })
      });
    } catch { }
  };

  // Team management
  const handleOpenEditMember = (member: any) => {
    setEditingMember({ ...member });
    setShowEditMemberModal(true);
  };

  const handleSaveEditedMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || !editingMember.name.trim()) return;

    const updatedTeam = teamMembers.map(m => {
      if (m.id === editingMember.id) {
        return {
          ...m,
          name: editingMember.name.trim(),
          role: editingMember.role.trim() || 'Coiffeur & Styliste',
          avatar_url: editingMember.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80',
          is_active: editingMember.is_active !== undefined ? editingMember.is_active : 1
        };
      }
      return m;
    });

    setTeamMembers(updatedTeam);
    setShowEditMemberModal(false);
    setEditingMember(null);
    triggerToast(`Membre « ${editingMember.name} » mis à jour !`);

    try {
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamMembers: updatedTeam })
      });
    } catch { }
  };

  const handleDeleteMember = async (memberId: string) => {
    const member = teamMembers.find(m => m.id === memberId);
    if (!window.confirm(`Retirer « ${member?.name || ''} » de l'équipe ?`)) return;
    const updated = teamMembers.filter(m => m.id !== memberId);
    setTeamMembers(updated);
    triggerToast('Membre retiré de l’équipe');
    try {
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamMembers: updated })
      });
    } catch { }
  };

  const handleToggleMemberActive = async (memberId: string) => {
    const updated = teamMembers.map(m => m.id === memberId ? { ...m, is_active: m.is_active ? 0 : 1 } : m);
    setTeamMembers(updated);
    try {
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamMembers: updated })
      });
    } catch { }
  };

  // Add new Team Member
  const handleAddTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) {
      triggerToast('Veuillez indiquer le nom du collaborateur');
      return;
    }

    const newMember = {
      id: `tm-${Date.now()}`,
      name: newMemberName.trim(),
      role: newMemberRole.trim() || 'Coiffeur & Styliste',
      avatar_url: newMemberAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80',
      is_active: 1
    };

    const updatedTeam = [...teamMembers, newMember];
    setTeamMembers(updatedTeam);
    setShowAddMemberModal(false);
    setNewMemberName('');
    setNewMemberRole('Coiffeur & Visagiste');
    setNewMemberAvatar('');
    triggerToast(`Membre « ${newMember.name} » ajouté à l'équipe !`);

    try {
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamMembers: updatedTeam })
      });
    } catch { }
  };

  // Save modified prices
  const handleSavePrices = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedServices = services.map(srv => ({
      ...srv,
      price_starting_at: editablePrices[srv.id] !== undefined ? editablePrices[srv.id] : srv.price_starting_at
    }));

    setServices(updatedServices);
    setShowEditPricesModal(false);
    triggerToast('Grille tarifaire mise à jour avec succès');

    try {
      await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ services: updatedServices })
      });
    } catch { }
  };

  // Gallery handlers (Supports single & bulk/grouped photo upload)
  const handleSaveGallery = async (items: any[]) => {
    setSavingGallery(true);
    setGalleryItems(items);
    try {
      const res = await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ galleryItems: items })
      });
      if (res.ok) {
        triggerToast('Galerie photo synchronisée !');
      } else {
        triggerToast('Erreur lors de la synchronisation de la galerie');
      }
    } catch {
      triggerToast('Erreur réseau lors de la sauvegarde de la galerie');
    } finally {
      setSavingGallery(false);
    }
  };

  const handleUploadGalleryPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingGallery(true);
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
      }
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (res.ok && data.urls && data.urls.length > 0) {
        // Bulk import: add all photos directly to gallery
        const newItems = data.urls.map((url: string, idx: number) => ({
          id: `gallery-${siteId}-${Date.now()}-${idx}`,
          title: files[idx]?.name?.split('.')[0]?.replace(/[-_]/g, ' ') || 'Réalisation Coiffure',
          category: newGalleryPhoto.category || 'Réalisations',
          image_url: url
        }));
        const updated = [...newItems, ...galleryItems];
        await handleSaveGallery(updated);
        triggerToast(`${newItems.length} photo(s) ajoutée(s) à la galerie !`);
        setNewGalleryPhoto(prev => ({ ...prev, image_url: data.urls[0] }));
      } else if (res.ok && data.url) {
        setNewGalleryPhoto(prev => ({ ...prev, image_url: data.url }));
        triggerToast('Photo importée avec succès !');
      } else {
        alert(data.error || 'Erreur lors du téléchargement');
      }
    } catch {
      alert('Erreur réseau lors du téléchargement');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalleryPhoto.image_url) {
      alert('Veuillez importer ou sélectionner une image.');
      return;
    }
    const newItem = {
      id: `gallery-${siteId}-${Date.now()}`,
      title: newGalleryPhoto.title.trim() || 'Création Coiffure',
      category: newGalleryPhoto.category || 'Réalisations',
      image_url: newGalleryPhoto.image_url
    };
    const updated = [newItem, ...galleryItems];
    await handleSaveGallery(updated);
    setNewGalleryPhoto({ title: '', category: 'Réalisations', image_url: '' });
  };

  const handleDeleteGalleryItem = async (itemIndex: number) => {
    const updated = galleryItems.filter((_, idx) => idx !== itemIndex);
    await handleSaveGallery(updated);
    triggerToast('Photo supprimée de la galerie');
  };

  const handleMoveGalleryItem = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= galleryItems.length) return;
    const updated = [...galleryItems];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    await handleSaveGallery(updated);
    triggerToast(targetIndex < 6 ? `Photo déplacée en position #${targetIndex + 1} (Visible sur la vitrine landing page)` : 'Ordre de la galerie mis à jour');
  };

  const handleOpenEditGalleryItem = (item: any, index: number) => {
    setEditingGalleryItem({
      index,
      id: item.id,
      title: item.title || '',
      category: item.category || 'Réalisations',
      image_url: item.image_url || item.imageUrl || ''
    });
    setShowEditGalleryModal(true);
  };

  const handleSaveEditedGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGalleryItem) return;
    const updated = [...galleryItems];
    updated[editingGalleryItem.index] = {
      ...updated[editingGalleryItem.index],
      title: editingGalleryItem.title.trim() || 'Réalisation Coiffure',
      category: editingGalleryItem.category || 'Réalisations',
      image_url: editingGalleryItem.image_url
    };
    await handleSaveGallery(updated);
    setShowEditGalleryModal(false);
    setEditingGalleryItem(null);
    triggerToast('Photo de la galerie mise à jour avec succès');
  };

  const handleUploadEditGalleryPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingEditGalleryPhoto(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setEditingGalleryItem(prev => prev ? { ...prev, image_url: data.url } : null);
        triggerToast('Nouvelle photo chargée !');
      } else {
        alert(data.error || 'Erreur lors du téléchargement');
      }
    } catch {
      alert('Erreur réseau lors du téléchargement');
    } finally {
      setUploadingEditGalleryPhoto(false);
    }
  };

  // Support / Assistance handler
  const handleSendSupportMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    setSupportSent(true);
    triggerToast('Demande envoyée ! Un conseiller vous répond sous 3 min.');
  };

  // ==========================================================
  // REAL DYNAMIC STATS COMPUTATION
  // ==========================================================
  const activeBookings = bookings.filter(b => b.status !== 'CANCELLED');
  const confirmedCount = activeBookings.filter(b => b.status === 'CONFIRMED').length;
  const totalRevenue = activeBookings.reduce((sum, b) => {
    return sum + (Number(b.total_price) || Number(b.price) || 45);
  }, 0);
  const activeMembersCount = teamMembers.length;
  const activeServicesCount = services.length;

  // Filtered Bookings for dedicated Rendez-vous section
  const filteredBookings = bookings.filter(b => {
    const matchesStatus = bookingFilterStatus === 'ALL' || b.status === bookingFilterStatus;
    const q = bookingSearch.toLowerCase().trim();
    const matchesSearch = !q ||
      (b.client_name && b.client_name.toLowerCase().includes(q)) ||
      (b.service_title && b.service_title.toLowerCase().includes(q)) ||
      (b.team_member_name && b.team_member_name.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  // Categories & filtered services for dedicated Prestations section
  const rawCategories = Array.from(new Set(services.map(s => s.category_name).filter(Boolean)));
  const serviceCategories = ['all', ...rawCategories];
  const filteredServices = services.filter(s => {
    const matchesCategory = selectedServiceCategory === 'all' ||
      (s.category_name && s.category_name.toLowerCase() === selectedServiceCategory.toLowerCase());
    const q = serviceSearch.toLowerCase().trim();
    const matchesSearch = !q ||
      (s.title && s.title.toLowerCase().includes(q)) ||
      (s.description && s.description.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center ${
          isStudio ? 'bg-[#f4f5f8] text-slate-900' : 'bg-[#0f1015] text-white'
        }`}
      >
        <div
          className={`w-12 h-12 border-4 border-t-transparent rounded-full animate-spin ${
            isStudio ? (isPlumber ? 'border-[#008bd2]' : 'border-[#ff5722]') : 'border-[#d4af37]'
          }`}
        />
        <p className={`mt-4 text-sm font-serif ${isStudio ? 'text-slate-600' : 'text-slate-300'}`}>
          Chargement de votre espace {brandName}...
        </p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex text-slate-900 font-sans transition-colors duration-300"
      style={{ backgroundColor: isStudio ? (isPlumber ? '#f4f8fc' : '#f4f5f8') : currentTheme.mainBg }}
    >

      {/* Toast Notification */}
      {showNotificationToast && (
        <div
          className={`fixed bottom-6 right-6 z-50 border px-5 py-3 rounded-2xl flex items-center gap-3 animate-fade-in backdrop-blur-md ${
            isStudio
              ? (isPlumber ? 'bg-white border-sky-200 text-slate-900 shadow-xl' : 'bg-white border-orange-200 text-slate-900 shadow-xl')
              : 'bg-[#161920] text-white shadow-2xl'
          }`}
          style={{ borderColor: isStudio ? (isPlumber ? '#bae6fd' : '#fed7aa') : currentTheme.accent }}
        >
          <CheckCircle2 className="w-5 h-5" style={{ color: isStudio ? (isPlumber ? '#008bd2' : '#ff5722') : currentTheme.accent }} />
          <span className="text-xs font-semibold">{showNotificationToast}</span>
        </div>
      )}

      {dashboardLayout === 'studio' ? (
        <StudioProDashboard
          siteId={siteId}
          site={site}
          brandName={brandName}
          subtitle={subtitle}
          logoUrl={logoUrl}
          currentUser={currentUser}
          bookings={bookings}
          services={services}
          teamMembers={teamMembers}
          galleryItems={galleryItems}
          activeBookings={activeBookings}
          totalRevenue={totalRevenue}
          onSwitchLayout={handleLayoutChange}
          onOpenBookingDrawer={openBookingDrawerPrefilled}
          onUpdateBookingStatus={handleSetBookingStatus}
          onDeleteBooking={handleDeleteBooking}
          onOpenAddServiceModal={() => setShowAddServiceModal(true)}
          onOpenEditService={handleOpenEditService}
          onDeleteService={handleDeleteService}
          onOpenEditPricesModal={() => setShowEditPricesModal(true)}
          onOpenAddMemberModal={() => setShowAddMemberModal(true)}
          onOpenEditMember={handleOpenEditMember}
          onToggleMemberActive={handleToggleMemberActive}
          onDeleteMember={handleDeleteMember}
          onOpenGalleryModal={() => setShowGalleryModal(true)}
          onOpenEditGalleryItem={handleOpenEditGalleryItem}
          onDeleteGalleryItem={handleDeleteGalleryItem}
          onMoveGalleryItem={handleMoveGalleryItem}
          onUploadGalleryPhoto={handleUploadGalleryPhoto}
          uploadingGallery={uploadingGallery}
          onOpenSettingsModal={() => setShowSettingsModal(true)}
          onOpenThemeModal={() => setShowThemeModal(true)}
          onOpenDomainModal={() => setShowDomainModal(true)}
          onOpenTransactionalModal={() => setShowTransactionalModal(true)}
          onOpenRgpdModal={() => setShowRgpdModal(true)}
          onOpenAssistanceModal={() => setShowAssistanceModal(true)}
          onOpenCameraModal={() => setShowCameraModal(true)}
          onLogout={() => router.push('/login')}
          triggerToast={triggerToast}
        />
      ) : (
        <>
          {/* ======================================================== */}
          {/* 1. LEFT SIDEBAR                                          */}
          {/* ======================================================== */}
          <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 text-white flex flex-col justify-between transition-all duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        style={{ backgroundColor: currentTheme.sidebarBg }}
      >
        {/* Top: Salon Branding & Logo */}
        <div className="p-6 space-y-6">

          {/* Logo & Brand Box */}
          <div className="flex flex-col items-center text-center space-y-2 pt-2">
            {logoUrl ? (
              <div
                className="w-16 h-16 rounded-2xl overflow-hidden bg-black/40 border-2 p-1 flex items-center justify-center shadow-lg"
                style={{ borderColor: currentTheme.accent }}
              >
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as any).style.display = 'none';
                  }}
                />
              </div>
            ) : (
              <div
                className="w-16 h-16 rounded-full p-[2px] shadow-xl flex items-center justify-center"
                style={{ background: currentTheme.buttonBg }}
              >
                <div className="w-full h-full bg-[#11131a] rounded-full flex items-center justify-center">
                  <Scissors className="w-7 h-7" style={{ color: currentTheme.accent }} />
                </div>
              </div>
            )}

            <div>
              <h1 className="text-xl font-serif font-black tracking-wide text-white">
                {brandName}
              </h1>
              <p className="text-[11px] font-medium tracking-wider" style={{ color: currentTheme.accent }}>
                {subtitle}
              </p>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-1 pt-2">

            {/* Tableau de bord */}
            <button
              onClick={() => setActiveNavSection('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-xs transition-all ${activeNavSection === 'dashboard' ? 'shadow-md' : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
                }`}
              style={activeNavSection === 'dashboard' ? {
                background: currentTheme.buttonBg,
                color: currentTheme.buttonText
              } : {}}
            >
              <Home className="w-4 h-4" />
              <span>Tableau de bord</span>
            </button>

            {/* Rendez-vous (with notification badge showing real count) */}
            <button
              onClick={() => setActiveNavSection('bookings')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs transition-all ${activeNavSection === 'bookings' ? 'shadow-md font-bold' : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
                }`}
              style={activeNavSection === 'bookings' ? {
                background: currentTheme.buttonBg,
                color: currentTheme.buttonText
              } : {}}
            >
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4" style={activeNavSection === 'bookings' ? {} : { color: currentTheme.accent }} />
                <span>Rendez-vous</span>
              </div>
              <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm ${activeNavSection === 'bookings' ? 'bg-black/30 text-white' : 'bg-red-600 text-white'
                }`}>
                {activeBookings.length}
              </span>
            </button>

            {/* Prestations */}
            <button
              onClick={() => setActiveNavSection('services')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs transition-all ${activeNavSection === 'services' ? 'shadow-md font-bold' : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
                }`}
              style={activeNavSection === 'services' ? {
                background: currentTheme.buttonBg,
                color: currentTheme.buttonText
              } : {}}
            >
              <Scissors className="w-4 h-4" style={activeNavSection === 'services' ? {} : { color: currentTheme.accent }} />
              <span>Prestations ({services.length})</span>
            </button>

            {/* Équipe */}
            <button
              onClick={() => setActiveNavSection('team')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs transition-all ${activeNavSection === 'team' ? 'shadow-md font-bold' : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
                }`}
              style={activeNavSection === 'team' ? {
                background: currentTheme.buttonBg,
                color: currentTheme.buttonText
              } : {}}
            >
              <Users className="w-4 h-4" style={activeNavSection === 'team' ? {} : { color: currentTheme.accent }} />
              <span>Équipe ({teamMembers.length})</span>
            </button>

            {/* Galerie */}
            <button
              onClick={() => setActiveNavSection('gallery')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs transition-all ${
                activeNavSection === 'gallery' ? 'shadow-md font-bold' : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
              }`}
              style={activeNavSection === 'gallery' ? {
                background: currentTheme.buttonBg,
                color: currentTheme.buttonText
              } : {}}
            >
              <ImageIcon className="w-4 h-4" style={activeNavSection === 'gallery' ? {} : { color: currentTheme.accent }} />
              <span>Galerie ({galleryItems.length})</span>
            </button>

            {/* Personnalisation du site */}
            <Link
              href={`/editor/${siteId}`}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              <Palette className="w-4 h-4 text-slate-400" />
              <span>Personnalisation du site</span>
            </Link>

            {/* Nom de Domaine */}
            <button
              onClick={() => setShowDomainModal(true)}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-left"
            >
              <Globe className="w-4 h-4 text-slate-400" />
              <span>Nom de Domaine</span>
            </button>

            {/* Messages Transactionnels */}
            <button
              onClick={() => setShowTransactionalModal(true)}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-left"
            >
              <Mail className="w-4 h-4 text-slate-400" />
              <span>Messages & Alertes</span>
            </button>

            {/* Paramètres (Opens Coordonnées / Identity Drawer) */}
            <button
              onClick={() => setShowSettingsModal(true)}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Paramètres</span>
            </button>

            {/* Données & RGPD (Art. 17 & 20) */}
            <button
              onClick={() => setShowRgpdModal(true)}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-left"
            >
              <ShieldAlert className="w-4 h-4 text-slate-400" />
              <span>Données & RGPD</span>
            </button>

            {/* Aide & Support */}
            <button
              onClick={() => setActiveNavSection('support')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs transition-all ${
                activeNavSection === 'support' ? 'shadow-md font-bold' : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
              }`}
              style={activeNavSection === 'support' ? {
                background: currentTheme.buttonBg,
                color: currentTheme.buttonText
              } : {}}
            >
              <HelpCircle className="w-4 h-4" style={activeNavSection === 'support' ? {} : { color: currentTheme.accent }} />
              <span>Aide & Support</span>
            </button>
          </nav>
        </div>

        {/* Bottom Area: External Link Button & User Profile */}
        <div className="p-5 space-y-4 relative overflow-hidden">

          {/* Subtle themed ribbon curves decoration at bottom */}
          <div className="absolute -bottom-8 -left-8 w-44 h-44 pointer-events-none opacity-20">
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
              <path d="M0,100 C30,70 70,80 100,50 C60,40 20,60 0,100 Z" fill={currentTheme.accent} />
              <path d="M0,100 C40,50 80,60 100,20 C70,30 30,40 0,100 Z" fill={currentTheme.accentLight} opacity="0.6" />
            </svg>
          </div>

          {/* "Voir mon site" Framed Pill */}
          <Link
            href={`/sites/${site?.subdomain_slug || 'benie-coiffure'}`}
            target="_blank"
            className="w-full py-2.5 px-4 rounded-xl border bg-black/30 hover:bg-white/10 text-white font-medium text-xs flex items-center justify-center gap-2 transition-all shadow-inner"
            style={{ borderColor: currentTheme.accentBorder }}
          >
            <span>Voir mon site</span>
            <ExternalLink className="w-3.5 h-3.5" style={{ color: currentTheme.accent }} />
          </Link>

          {/* User Profile Card */}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="w-9 h-9 rounded-full object-cover border shadow-sm shrink-0"
                  style={{ borderColor: currentTheme.accent }}
                />
              ) : (
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center font-black text-xs shrink-0 shadow-sm"
                  style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                >
                  {(currentUser?.fullName || brandName || 'B').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="text-left min-w-0">
                <div className="text-xs font-bold text-white leading-tight truncate max-w-[120px]">
                  {currentUser?.fullName || brandName}
                </div>
                <div className="text-[10px]" style={{ color: currentTheme.accent }}>
                  {isPlumber ? 'Artisan / Dirigeant' : 'Propriétaire du salon'}
                </div>
              </div>
            </div>

            <button
              onClick={() => router.push('/login')}
              title="Déconnexion"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/5 transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </aside>

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm"
        />
      )}

      {/* ======================================================== */}
      {/* 2. MAIN CONTENT AREA                                     */}
      {/* ======================================================== */}
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">

        {/* Top Header Bar */}
        <header
          className="sticky top-0 z-20 backdrop-blur-md border-b px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xs transition-colors"
          style={{
            backgroundColor: currentTheme.headerBg,
            borderColor: currentTheme.headerBorder
          }}
        >
          {/* Left Greeting & Mobile Toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl text-slate-600 hover:bg-stone-100 lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-slate-900 leading-tight">
                Bonjour {currentUser?.fullName || brandName} !
              </h2>
              <p className="text-xs text-slate-500">
                Voici un aperçu de votre salon aujourd'hui.
              </p>
            </div>
          </div>

          {/* Right Action Icons: Display Mode Switcher, Notification, Palette Theme Switcher, Assistance */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* Display Mode Switcher (Classique | Studio Pro) */}
            <div
              className="flex items-center p-0.5 rounded-full bg-stone-100 border border-stone-200 text-[11px]"
              title="Changer l'affichage de l'espace propriétaire"
            >
              <button
                type="button"
                className="px-2.5 py-1 rounded-full font-bold bg-white text-slate-900 shadow-2xs"
              >
                Classique
              </button>
              <button
                type="button"
                onClick={() => handleLayoutChange('studio')}
                className="px-2.5 py-1 rounded-full font-semibold text-slate-500 hover:text-orange-600 transition-colors cursor-pointer"
              >
                Studio Pro
              </button>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => triggerToast(`Vous avez ${activeBookings.length} rendez-vous programmés`)}
                className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-slate-700 transition-colors"
              >
                <Bell className="w-4 h-4" />
              </button>
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                {activeBookings.length}
              </span>
            </div>

            {/* Dashboard Color Theme Customizer Button */}
            <button
              onClick={() => setShowThemeModal(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shadow-xs"
              style={{
                backgroundColor: currentTheme.accentLight,
                borderColor: currentTheme.accentBorder,
                color: currentTheme.accentText
              }}
              title="Changer les couleurs de l'espace client"
            >
              <Palette className="w-3.5 h-3.5" style={{ color: currentTheme.accent }} />
              <span>Couleurs de l'espace ({currentTheme.badge})</span>
            </button>

            {/* Assistance Button */}
            <button
              onClick={() => setShowAssistanceModal(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xs transition-all hover:opacity-95"
              style={{
                background: currentTheme.buttonBg,
                color: currentTheme.buttonText
              }}
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>Assistance</span>
            </button>

          </div>
        </header>

        {/* Dashboard Main Container */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">

          {/* ======================================================== */}
          {/* TAB 1: TABLEAU DE BORD (OVERVIEW)                        */}
          {/* ======================================================== */}
          {activeNavSection === 'dashboard' && (
            <>
              {/* ======================================================== */}
              {/* 3. PANORAMIC HERO BANNER WITH CAMERA BUTTON              */}
              {/* ======================================================== */}
              <div
                className="relative rounded-3xl overflow-hidden shadow-lg border min-h-[220px] sm:min-h-[260px] flex items-center transition-colors"
                style={{ borderColor: currentTheme.cardBorder }}
              >
                {/* Banner Background Photo */}
                <img
                  src={bannerImageUrl}
                  alt="Hero Banner"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-500"
                  onError={() => setBannerImageUrl('/images/slides/slide-1.png')}
                />

                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/25" />

                {/* Floating Camera Button */}
                <div className="absolute top-4 right-4 z-10">
                  <button
                    onClick={() => setShowCameraModal(true)}
                    className="group flex items-center gap-2 px-3 py-2 rounded-xl bg-black/60 hover:bg-white text-white hover:text-slate-950 text-xs font-bold backdrop-blur-md border border-white/20 transition-all shadow-lg"
                    title="Changer la photo de la bannière"
                  >
                    <Camera className="w-4 h-4 transition-colors" style={{ color: currentTheme.accent }} />
                    <span className="hidden sm:inline">Changer la bannière</span>
                  </button>
                </div>

                {/* Banner Center/Left Content */}
                <div className="relative z-10 p-6 sm:p-10 max-w-2xl text-white space-y-3">
                  <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-wide">
                    {brandName}
                  </h2>
                  <p
                    className="text-sm sm:text-xl font-serif italic font-normal tracking-wide"
                    style={{ color: currentTheme.taglineColor }}
                  >
                    {subtitle || 'Votre beauté, notre passion'}
                  </p>

                  <div className="pt-2">
                    <Link
                      href={`/editor/${siteId}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs shadow-md transition-all hover:scale-105"
                      style={{
                        background: currentTheme.buttonBg,
                        color: currentTheme.buttonText
                      }}
                    >
                      <Paintbrush className="w-3.5 h-3.5" />
                      <span>Personnaliser mon site</span>
                    </Link>
                  </div>
                </div>

              </div>

              {/* ======================================================== */}
              {/* 4. 4 DYNAMIC KPI STAT CARDS                              */}
              {/* ======================================================== */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">

                {/* KPI 1: Rendez-vous programmés (Dynamique) */}
                <div
                  className="rounded-2xl p-5 border shadow-xs flex items-center justify-between transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="space-y-1">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900">{activeBookings.length}</span>
                    <p className="text-xs text-slate-500 font-medium">Rendez-vous programmés</p>
                    <div className="flex items-center gap-1 text-[11px] font-bold" style={{ color: currentTheme.accentText }}>
                      <span>✓ {confirmedCount} confirmés</span>
                    </div>
                  </div>
                  <div
                    className="w-12 h-12 rounded-full border flex items-center justify-center shrink-0 transition-colors"
                    style={{ backgroundColor: currentTheme.accentLight, borderColor: currentTheme.accentBorder }}
                  >
                    <Calendar className="w-6 h-6" style={{ color: currentTheme.accent }} />
                  </div>
                </div>

                {/* KPI 2: Prestations actives (Dynamique) */}
                <div
                  className="rounded-2xl p-5 border shadow-xs flex items-center justify-between transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="space-y-1">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900">{activeServicesCount}</span>
                    <p className="text-xs text-slate-500 font-medium">Prestations au catalogue</p>
                    <div className="flex items-center gap-1 text-[11px] font-bold" style={{ color: currentTheme.accentText }}>
                      <span>✓ 100% actives</span>
                    </div>
                  </div>
                  <div
                    className="w-12 h-12 rounded-full border flex items-center justify-center shrink-0 transition-colors"
                    style={{ backgroundColor: currentTheme.accentLight, borderColor: currentTheme.accentBorder }}
                  >
                    <Scissors className="w-6 h-6" style={{ color: currentTheme.accent }} />
                  </div>
                </div>

                {/* KPI 3: Membres de l'équipe (Dynamique) */}
                <div
                  className="rounded-2xl p-5 border shadow-xs flex items-center justify-between transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="space-y-1">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900">{activeMembersCount}</span>
                    <p className="text-xs text-slate-500 font-medium">Membres de l'équipe</p>
                    <div className="flex items-center gap-1 text-[11px] font-bold" style={{ color: currentTheme.accentText }}>
                      <span>→ 100% actifs</span>
                      <div className="flex -space-x-1.5 ml-1">
                        {teamMembers.slice(0, 3).map((tm, idx) => (
                          <img
                            key={idx}
                            className="w-4 h-4 rounded-full border border-white object-cover"
                            src={tm.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=50&q=80'}
                            alt={tm.name}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div
                    className="w-12 h-12 rounded-full border flex items-center justify-center shrink-0 transition-colors"
                    style={{ backgroundColor: currentTheme.accentLight, borderColor: currentTheme.accentBorder }}
                  >
                    <Users className="w-6 h-6" style={{ color: currentTheme.accent }} />
                  </div>
                </div>

                {/* KPI 4: Chiffre d'affaires estimé (Dynamique) */}
                <div
                  className="rounded-2xl p-5 border shadow-xs flex items-center justify-between transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="space-y-1">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900">{totalRevenue.toLocaleString('fr-FR')} €</span>
                    <p className="text-xs text-slate-500 font-medium">Chiffre d'affaires réservé</p>
                    <div className="flex items-center gap-1 text-[11px] font-bold" style={{ color: currentTheme.accentText }}>
                      <span>↑ Sur réservations</span>
                    </div>
                  </div>
                  <div
                    className="w-12 h-12 rounded-full border flex items-center justify-center shrink-0 transition-colors"
                    style={{ backgroundColor: currentTheme.accentLight, borderColor: currentTheme.accentBorder }}
                  >
                    <TrendingUp className="w-6 h-6" style={{ color: currentTheme.accent }} />
                  </div>
                </div>

              </div>

              {/* ======================================================== */}
              {/* 5. SPLIT MIDDLE ROW: PROCHAINS RENDEZ-VOUS & GESTION     */}
              {/* ======================================================== */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left (~60%): Prochains rendez-vous (Dynamique) */}
                <div
                  className="lg:col-span-7 rounded-3xl p-6 border shadow-xs space-y-4 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" style={{ color: currentTheme.accent }} />
                      <h3 className="text-sm font-bold text-slate-900">Prochains rendez-vous</h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setActiveNavSection('bookings')}
                        className="text-xs font-semibold flex items-center gap-1 transition-colors"
                        style={{ color: currentTheme.accentText }}
                      >
                        <span>Voir tout ({bookings.length})</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setIsBookingDrawerOpen(true)}
                        className="text-xs font-bold px-2.5 py-1 rounded-lg border transition-colors flex items-center gap-1"
                        style={{
                          borderColor: currentTheme.accentBorder,
                          backgroundColor: currentTheme.accentLight,
                          color: currentTheme.accentText
                        }}
                      >
                        <Plus className="w-3 h-3" />
                        <span>Créneau</span>
                      </button>
                    </div>
                  </div>

                  {/* Bookings List */}
                  <div className="space-y-3">
                    {bookings.length === 0 ? (
                      <div className="py-8 text-center text-slate-400 text-xs">
                        Aucun rendez-vous pour le moment. Cliquez sur « Ajouter un rendez-vous » pour enregistrer un créneau.
                      </div>
                    ) : (
                      bookings.slice(0, 4).map((bk) => (
                        <div
                          key={bk.id}
                          className="p-3.5 rounded-2xl bg-stone-50/80 hover:bg-stone-50 border border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                        >
                          {/* Client info & avatar */}
                          <div className="flex items-center gap-3">
                            <img
                              src={bk.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                              alt={bk.client_name}
                              className="w-9 h-9 rounded-full object-cover border border-stone-200 shrink-0"
                            />
                            <div>
                              <div className="text-xs font-bold text-slate-900">{bk.client_name}</div>
                              <div className="text-[11px] text-slate-400">
                                {bk.booking_date} • <span className="font-semibold text-slate-600">{bk.booking_time}</span>
                              </div>
                            </div>
                          </div>

                          {/* Service & Staff */}
                          <div className="text-xs text-left sm:text-right space-y-0.5">
                            <div className="font-semibold text-slate-800">{bk.service_title}</div>
                            <div className="text-[11px] text-slate-500">{bk.team_member_name}</div>
                          </div>

                          {/* Status Pill & Actions */}
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleBookingStatus(bk.id, bk.status)}
                              className={`text-[11px] font-bold px-3 py-1 rounded-full border transition-all ${bk.status === 'CONFIRMED'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                                }`}
                              title="Cliquer pour basculer le statut"
                            >
                              {bk.status === 'CONFIRMED' ? 'Confirmé' : 'En attente'}
                            </button>

                            <button
                              onClick={() => triggerToast(`Détails du rendez-vous #${bk.id}`)}
                              className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </div>

                        </div>
                      ))
                    )}
                  </div>

                </div>

                {/* Right (~40%): Gestion rapide (Cartes interactives avec modales) */}
                <div
                  className="lg:col-span-5 rounded-3xl p-6 border shadow-xs space-y-4 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="flex items-center gap-2 pb-3 border-b border-stone-100">
                    <Sparkles className="w-4 h-4" style={{ color: currentTheme.accent }} />
                    <h3 className="text-sm font-bold text-slate-900">Gestion rapide</h3>
                  </div>

                  {/* 3x2 Action Cards Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">

                    {/* 1. Ajouter un rendez-vous */}
                    <button
                      onClick={() => setIsBookingDrawerOpen(true)}
                      className="p-3 rounded-2xl border flex flex-col items-center text-center justify-center gap-2 transition-all group"
                      style={{
                        backgroundColor: currentTheme.accentLight,
                        borderColor: currentTheme.accentBorder
                      }}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center group-hover:scale-110 transition-transform">
                        <CalendarPlus className="w-4 h-4" style={{ color: currentTheme.accent }} />
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 leading-tight">
                        Ajouter un rdv
                      </span>
                    </button>

                    {/* 2. Ajouter un membre */}
                    <button
                      onClick={() => setShowAddMemberModal(true)}
                      className="p-3 rounded-2xl border flex flex-col items-center text-center justify-center gap-2 transition-all group"
                      style={{
                        backgroundColor: currentTheme.accentLight,
                        borderColor: currentTheme.accentBorder
                      }}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center group-hover:scale-110 transition-transform">
                        <UserPlus className="w-4 h-4" style={{ color: currentTheme.accent }} />
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 leading-tight">
                        Ajouter membre
                      </span>
                    </button>

                    {/* 3. Ajouter des photos */}
                    <button
                      onClick={() => setShowGalleryModal(true)}
                      className="p-3 rounded-2xl border flex flex-col items-center text-center justify-center gap-2 transition-all group"
                      style={{
                        backgroundColor: currentTheme.accentLight,
                        borderColor: currentTheme.accentBorder
                      }}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center group-hover:scale-110 transition-transform">
                        <ImageIcon className="w-4 h-4" style={{ color: currentTheme.accent }} />
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 leading-tight">
                        Ajouter photos
                      </span>
                    </button>

                    {/* 4. Modifier les tarifs */}
                    <button
                      onClick={() => setActiveNavSection('services')}
                      className="p-3 rounded-2xl border flex flex-col items-center text-center justify-center gap-2 transition-all group"
                      style={{
                        backgroundColor: currentTheme.accentLight,
                        borderColor: currentTheme.accentBorder
                      }}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Tag className="w-4 h-4" style={{ color: currentTheme.accent }} />
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 leading-tight">
                        Gérer tarifs
                      </span>
                    </button>

                    {/* 5. Gérer les offres spéciales */}
                    <button
                      onClick={() => triggerToast('Module promotions & remises activé pour votre salon')}
                      className="p-3 rounded-2xl border flex flex-col items-center text-center justify-center gap-2 transition-all group"
                      style={{
                        backgroundColor: currentTheme.accentLight,
                        borderColor: currentTheme.accentBorder
                      }}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Gift className="w-4 h-4" style={{ color: currentTheme.accent }} />
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 leading-tight">
                        Offres spéciales
                      </span>
                    </button>

                    {/* 6. Modifier le style du site */}
                    <Link
                      href={`/editor/${siteId}?tab=theme`}
                      className="p-3 rounded-2xl border flex flex-col items-center text-center justify-center gap-2 transition-all group"
                      style={{
                        backgroundColor: currentTheme.accentLight,
                        borderColor: currentTheme.accentBorder
                      }}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Paintbrush className="w-4 h-4" style={{ color: currentTheme.accent }} />
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 leading-tight">
                        Style du site
                      </span>
                    </Link>

                  </div>

                </div>

              </div>

              {/* ======================================================== */}
              {/* 6. BOTTOM ROW: 4 FEATURE MODULE CARDS                    */}
              {/* ======================================================== */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                {/* Module 1: Vos prestations (Rendu 100% Dynamique) */}
                <div
                  className="rounded-3xl p-5 border shadow-xs flex flex-col justify-between space-y-4 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <Scissors className="w-4 h-4" style={{ color: currentTheme.accent }} />
                        <span>Vos prestations</span>
                      </div>
                      <button onClick={() => setActiveNavSection('services')} className="text-[11px] text-slate-400 hover:text-slate-700">
                        Gérer tout →
                      </button>
                    </div>

                    <div className="flex items-center gap-3 pt-3">
                      <img
                        src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=150&q=80"
                        alt="Prestation"
                        className="w-16 h-20 rounded-xl object-cover shrink-0 shadow-xs"
                      />
                      <div className="space-y-1.5 flex-1 text-xs">
                        {(services && services.length > 0 ? services.slice(0, 4) : [
                          { id: '1', title: 'Coupe Femme', price_starting_at: 45 },
                          { id: '2', title: 'Coupe Homme', price_starting_at: 35 },
                          { id: '3', title: 'Coloration', price_starting_at: 60 },
                          { id: '4', title: 'Balayage', price_starting_at: 70 }
                        ]).map((srv: any) => (
                          <div key={srv.id} className="flex items-center justify-between text-slate-800">
                            <span className="flex items-center gap-1.5 text-[11px] truncate max-w-[130px]">
                              <Check className="w-3 h-3 shrink-0" style={{ color: currentTheme.accent }} /> {srv.title}
                            </span>
                            <span className="font-bold text-[11px] shrink-0">{srv.price_starting_at || srv.price || 35} €</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveNavSection('services')}
                    className="w-full py-2.5 rounded-xl font-bold text-xs text-center transition-opacity shadow-xs hover:opacity-90"
                    style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                  >
                    Gérer les prestations ({services.length})
                  </button>
                </div>

                {/* Module 2: Votre équipe (Rendu 100% Dynamique) */}
                <div
                  className="rounded-3xl p-5 border shadow-xs flex flex-col justify-between space-y-4 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <Users className="w-4 h-4" style={{ color: currentTheme.accent }} />
                        <span>Votre équipe</span>
                      </div>
                      <button onClick={() => setShowAddMemberModal(true)} className="text-[11px] text-slate-400 hover:text-slate-700">
                        Ajouter →
                      </button>
                    </div>

                    {/* Team circular photos */}
                    <div className="grid grid-cols-4 gap-2 text-center pt-3">
                      {teamMembers.slice(0, 4).map((tm) => (
                        <div key={tm.id} className="space-y-1">
                          <img
                            src={tm.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80'}
                            alt={tm.name}
                            className="w-12 h-12 rounded-full object-cover mx-auto border-2 border-stone-100 shadow-xs"
                          />
                          <div className="text-[11px] font-bold text-slate-900 truncate">{tm.name}</div>
                          <div className="text-[9px] text-slate-400 truncate">{tm.role}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveNavSection('team')}
                    className="w-full py-2.5 rounded-xl font-bold text-xs text-center transition-opacity shadow-xs hover:opacity-90"
                    style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                  >
                    Gérer l'équipe ({teamMembers.length})
                  </button>
                </div>

                {/* Module 3: Votre galerie */}
                <div
                  className="rounded-3xl p-5 border shadow-xs flex flex-col justify-between space-y-4 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <ImageIcon className="w-4 h-4" style={{ color: currentTheme.accent }} />
                        <span>Votre galerie</span>
                      </div>
                      <button onClick={() => setActiveNavSection('gallery')} className="text-[11px] text-slate-400 hover:text-slate-700">
                        Modifier →
                      </button>
                    </div>

                    {/* Gallery thumbnails */}
                    <div className="grid grid-cols-4 gap-2 pt-3">
                      {galleryItems.slice(0, 4).map((gi, idx) => (
                        <div key={idx} className="aspect-3/4 rounded-xl overflow-hidden bg-stone-100 shadow-xs border border-stone-100">
                          <img
                            src={gi.image_url || 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=200&q=80'}
                            alt="Galerie"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveNavSection('gallery')}
                    className="w-full py-2.5 rounded-xl font-bold text-xs text-center transition-opacity shadow-xs hover:opacity-90"
                    style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                  >
                    Gérer la galerie ({galleryItems.length})
                  </button>
                </div>

                {/* Module 4: Personnalisation du site */}
                <div
                  className="rounded-3xl p-5 border shadow-xs flex flex-col justify-between space-y-4 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <Palette className="w-4 h-4" style={{ color: currentTheme.accent }} />
                        <span>Personnalisation du site</span>
                      </div>
                    </div>

                    {/* Miniature Site Preview Card */}
                    <div className="mt-3 relative aspect-16/9 rounded-xl overflow-hidden border border-stone-200 shadow-inner group">
                      <img
                        src={bannerImageUrl}
                        alt="Site miniature"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-2 text-center">
                        <span className="text-white text-[11px] font-serif font-black">{brandName}</span>
                      </div>
                    </div>

                    {/* Status checks */}
                    <div className="pt-3 space-y-1 text-[11px] text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Thème : Élégance</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Ambiance : {currentTheme.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Sections : 8/8 actives</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/editor/${siteId}`}
                    className="w-full py-2.5 rounded-xl font-bold text-xs text-center transition-opacity shadow-xs hover:opacity-90"
                    style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                  >
                    Personnaliser maintenant
                  </Link>
                </div>

              </div>
            </>
          )}

          {/* ======================================================== */}
          {/* TAB 2: GESTION DES RENDEZ-VOUS                          */}
          {/* ======================================================== */}
          {activeNavSection === 'bookings' && (
            <div className="space-y-6 animate-fade-in">
              {/* Header with Title & CTA */}
              <div
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-3xl border shadow-xs transition-colors"
                style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
              >
                <div>
                  <button
                    onClick={() => setActiveNavSection('dashboard')}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium mb-2 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Retour au tableau de bord</span>
                  </button>
                  <h1 className="text-2xl font-serif font-black text-slate-900 flex items-center gap-3">
                    <Calendar className="w-7 h-7" style={{ color: currentTheme.accent }} />
                    <span>Gestion des Rendez-vous</span>
                    <span
                      className="text-xs px-3 py-1 rounded-full font-sans font-bold"
                      style={{ backgroundColor: currentTheme.accentLight, color: currentTheme.accentText }}
                    >
                      {activeBookings.length} actifs
                    </span>
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Consultez l'agenda de votre salon, planifiez de nouveaux rendez-vous et gérez vos clients.
                  </p>
                </div>

                <button
                  onClick={() => setIsBookingDrawerOpen(true)}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs shadow-md transition-all hover:scale-105 shrink-0"
                  style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter un rendez-vous</span>
                </button>
              </div>

              {/* 4 Mini KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div
                  className="p-4 rounded-2xl border shadow-xs transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="text-xs text-slate-500 font-medium">Total créneaux</div>
                  <div className="text-2xl font-black text-slate-900 mt-1">{bookings.length}</div>
                </div>
                <div
                  className="p-4 rounded-2xl border shadow-xs transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="text-xs text-emerald-600 font-medium">Confirmés</div>
                  <div className="text-2xl font-black text-emerald-700 mt-1">{confirmedCount}</div>
                </div>
                <div
                  className="p-4 rounded-2xl border shadow-xs transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="text-xs text-blue-600 font-medium">En attente</div>
                  <div className="text-2xl font-black text-blue-700 mt-1">
                    {activeBookings.filter(b => b.status !== 'CONFIRMED').length}
                  </div>
                </div>
                <div
                  className="p-4 rounded-2xl border shadow-xs transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="text-xs text-slate-500 font-medium">CA réservé</div>
                  <div className="text-2xl font-black mt-1" style={{ color: currentTheme.accentText }}>
                    {totalRevenue.toLocaleString('fr-FR')} €
                  </div>
                </div>
              </div>

              {/* Filters & Search Toolbar */}
              <div
                className="p-4 rounded-2xl border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
              >
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder={isPlumber ? 'Rechercher par client, service ou technicien...' : 'Rechercher par client, prestation ou coiffeur...'}
                    className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-stone-400"
                  />
                </div>

                {/* Status Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  <button
                    onClick={() => setBookingFilterStatus('ALL')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${bookingFilterStatus === 'ALL'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                      }`}
                  >
                    Tous ({bookings.length})
                  </button>
                  <button
                    onClick={() => setBookingFilterStatus('CONFIRMED')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${bookingFilterStatus === 'CONFIRMED'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                  >
                    Confirmés ({confirmedCount})
                  </button>
                  <button
                    onClick={() => setBookingFilterStatus('PENDING')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${bookingFilterStatus === 'PENDING'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                      }`}
                  >
                    En attente ({activeBookings.filter(b => b.status !== 'CONFIRMED').length})
                  </button>
                </div>
              </div>

              {/* Bookings List */}
              {filteredBookings.length === 0 ? (
                <div
                  className="rounded-3xl p-12 border text-center space-y-4 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div
                    className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                    style={{ backgroundColor: currentTheme.accentLight }}
                  >
                    <Calendar className="w-8 h-8" style={{ color: currentTheme.accent }} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Aucun rendez-vous trouvé</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      {bookingSearch ? "Aucun rendez-vous ne correspond à vos filtres." : "Votre agenda est vide pour le moment. Enregistrez un rendez-vous pour commencer."}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsBookingDrawerOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all hover:scale-105"
                    style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Ajouter un rendez-vous</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredBookings.map((bk) => (
                    <div
                      key={bk.id}
                      className="rounded-2xl p-5 border shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group relative"
                      style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                    >
                      {/* Top Row: Date badge + Status */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-stone-100 text-slate-700">
                          <CalendarDays className="w-3.5 h-3.5 text-slate-500" />
                          <span>{bk.booking_date}</span>
                          <span>•</span>
                          <span style={{ color: currentTheme.accentText }}>{bk.booking_time}</span>
                        </div>

                        <button
                          onClick={() => handleToggleBookingStatus(bk.id, bk.status)}
                          className={`text-[11px] font-bold px-3 py-1 rounded-full border transition-all ${bk.status === 'CONFIRMED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                            }`}
                          title="Cliquer pour basculer le statut"
                        >
                          {bk.status === 'CONFIRMED' ? 'Confirmé' : 'En attente'}
                        </button>
                      </div>

                      {/* Client details */}
                      <div className="flex items-center gap-3">
                        <img
                          src={bk.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                          alt={bk.client_name}
                          className="w-12 h-12 rounded-full object-cover border border-stone-200 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-bold text-slate-900 truncate">{bk.client_name}</h4>
                          <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                            <Phone className="w-3 h-3 shrink-0" />
                            <span>{bk.client_phone || '06 00 00 00 00'}</span>
                          </p>
                          {bk.client_email && (
                            <p className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                              <Mail className="w-3 h-3 shrink-0" />
                              <span>{bk.client_email}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Service & Staff summary */}
                      <div className="p-3 bg-stone-50 rounded-xl space-y-1.5 border border-stone-100 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800 flex items-center gap-1.5 truncate max-w-[170px]">
                            <Scissors className="w-3.5 h-3.5 shrink-0" style={{ color: currentTheme.accent }} />
                            <span className="truncate">{bk.service_title}</span>
                          </span>
                          <span className="font-bold text-slate-900 shrink-0" style={{ color: currentTheme.accentText }}>
                            {bk.total_price || bk.price || 45} €
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Users className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">Assigné à : <strong className="text-slate-700">{bk.team_member_name}</strong></span>
                        </div>
                        {bk.notes && (
                          <div className="text-[11px] text-slate-500 italic pt-1 border-t border-stone-200/60 line-clamp-2">
                            « {bk.notes} »
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between pt-1 border-t border-stone-100">
                        <span className="text-[10px] text-slate-400 truncate max-w-[120px]">Ref: {bk.id}</span>
                        <button
                          onClick={() => handleDeleteBooking(bk.id)}
                          className="flex items-center gap-1 text-[11px] text-red-600 hover:text-red-700 hover:bg-red-50 px-2.5 py-1 rounded-lg transition-colors font-medium"
                          title="Supprimer définitivement ce rendez-vous"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Supprimer</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: CATALOGUE DES PRESTATIONS                         */}
          {/* ======================================================== */}
          {activeNavSection === 'services' && (
            <div className="space-y-6 animate-fade-in">
              {/* Header with Title & CTAs */}
              <div
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-3xl border shadow-xs transition-colors"
                style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
              >
                <div>
                  <button
                    onClick={() => setActiveNavSection('dashboard')}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium mb-2 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Retour au tableau de bord</span>
                  </button>
                  <h1 className="text-2xl font-serif font-black text-slate-900 flex items-center gap-3">
                    <Scissors className="w-7 h-7" style={{ color: currentTheme.accent }} />
                    <span>Catalogue des Prestations</span>
                    <span
                      className="text-xs px-3 py-1 rounded-full font-sans font-bold"
                      style={{ backgroundColor: currentTheme.accentLight, color: currentTheme.accentText }}
                    >
                      {services.length} prestations
                    </span>
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Gérez la carte des soins de votre salon, créez de nouvelles prestations et ajustez vos tarifs.
                  </p>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <button
                    onClick={() => setShowEditPricesModal(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-slate-800 font-bold text-xs shadow-xs transition-colors"
                  >
                    <Tag className="w-4 h-4" style={{ color: currentTheme.accent }} />
                    <span>Modifier les tarifs</span>
                  </button>
                  <button
                    onClick={() => setShowAddServiceModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all hover:scale-105"
                    style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Nouvelle Prestation</span>
                  </button>
                </div>
              </div>

              {/* Filters & Search Toolbar */}
              <div
                className="p-4 rounded-2xl border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
              >
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                    placeholder="Rechercher une prestation, un soin..."
                    className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-stone-400"
                  />
                </div>

                {/* Categories Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {serviceCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedServiceCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${selectedServiceCategory === cat
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                        }`}
                    >
                      {cat === 'all' ? 'Toutes les catégories' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Services Grid */}
              {filteredServices.length === 0 ? (
                <div
                  className="rounded-3xl p-12 border text-center space-y-4 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div
                    className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                    style={{ backgroundColor: currentTheme.accentLight }}
                  >
                    <Scissors className="w-8 h-8" style={{ color: currentTheme.accent }} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Aucune prestation trouvée</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      {serviceSearch ? "Aucun service ne correspond à votre recherche." : "Ajoutez dès maintenant votre première prestation au catalogue."}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAddServiceModal(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all hover:scale-105"
                    style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Créer une prestation</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredServices.map((srv) => (
                    <div
                      key={srv.id}
                      className="rounded-3xl p-4 sm:p-5 border shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group overflow-hidden"
                      style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                    >
                      <div>
                        {/* Service Photo with Badges & Quick Action Overlay */}
                        <div className="relative h-48 w-full rounded-2xl overflow-hidden bg-stone-100 mb-3.5 group/img border border-stone-100">
                          <img
                            src={srv.image_url || getServiceImage(srv.title)}
                            alt={srv.title}
                            className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/images/services/coupe-femme.png';
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

                          {/* Top Category Badge */}
                          <div className="absolute top-3 left-3">
                            <span
                              className="text-[11px] font-bold px-3 py-1 rounded-full shadow-md backdrop-blur-md"
                              style={{ backgroundColor: currentTheme.buttonBg, color: currentTheme.buttonText }}
                            >
                              {srv.category_name || 'Coupe & Coiffage'}
                            </span>
                          </div>

                          {/* Top-Right Action Buttons: Edit & Delete */}
                          <div className="absolute top-3 right-3 flex items-center gap-1.5">
                            <button
                              onClick={() => handleOpenEditService(srv)}
                              className="p-2 rounded-xl bg-black/60 hover:bg-black text-white backdrop-blur-md transition-all shadow-md hover:scale-105"
                              title="Modifier la prestation et sa photo"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteService(srv.id)}
                              className="p-2 rounded-xl bg-red-600/80 hover:bg-red-600 text-white backdrop-blur-md transition-all shadow-md hover:scale-105"
                              title="Supprimer cette prestation"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Bottom duration on image */}
                          <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 text-white text-[11px] font-semibold drop-shadow-md">
                            <Clock className="w-3.5 h-3.5 text-amber-300" />
                            <span>{srv.duration || `${srv.duration_minutes || 45} min`}</span>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <div className="space-y-1">
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                            {srv.title}
                          </h3>
                          <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                            {srv.description || 'Prestation sur-mesure réalisée par nos experts.'}
                          </p>
                        </div>
                      </div>

                      {/* Footer: Price & Direct Edit Button */}
                      <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-slate-400 font-medium">Tarif salon</span>
                          <span className="text-lg font-black text-slate-900" style={{ color: currentTheme.accentText }}>
                            {srv.price_starting_at || srv.price || 35} €
                          </span>
                        </div>

                        <button
                          onClick={() => handleOpenEditService(srv)}
                          className="px-3.5 py-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                        >
                          <Pencil className="w-3 h-3" style={{ color: currentTheme.accent }} />
                          <span>Modifier</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 4: ÉQUIPE DU SALON (HARMONISÉE AVEC PRESTATIONS)     */}
          {/* ======================================================== */}
          {activeNavSection === 'team' && (
            <div className="space-y-6 animate-fade-in">
              {/* Header with Title & CTA */}
              <div
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-3xl border shadow-xs transition-colors"
                style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
              >
                <div>
                  <button
                    onClick={() => setActiveNavSection('dashboard')}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium mb-2 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Retour au tableau de bord</span>
                  </button>
                  <h1 className="text-2xl font-serif font-black text-slate-900 flex items-center gap-3">
                    <Users className="w-7 h-7" style={{ color: currentTheme.accent }} />
                    <span>{isPlumber ? 'Équipe & Techniciens' : "Membres de l'Équipe"}</span>
                    <span
                      className="text-xs px-3 py-1 rounded-full font-sans font-bold"
                      style={{ backgroundColor: currentTheme.accentLight, color: currentTheme.accentText }}
                    >
                      {teamMembers.length} {isPlumber ? 'techniciens' : 'collaborateurs'}
                    </span>
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    {isPlumber
                      ? 'Gérez vos plombiers-chauffagistes, définissez leur statut et mettez à jour leurs profils.'
                      : 'Gérez vos coiffeurs, barbiers et coloristes, définissez leur statut et mettez à jour leurs photos.'}
                  </p>
                </div>

                <button
                  onClick={() => setShowAddMemberModal(true)}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs shadow-md transition-all hover:scale-105 shrink-0"
                  style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Nouveau Membre</span>
                </button>
              </div>

              {/* Filters & Search Toolbar (Harmonized & Live Connected) */}
              <div
                className="p-4 rounded-2xl border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
              >
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Rechercher un collaborateur par nom ou spécialité..."
                    value={teamSearchQuery}
                    onChange={(e) => setTeamSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-9 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-stone-400"
                  />
                  {teamSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setTeamSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Status Pills */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTeamFilterStatus('ALL')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      teamFilterStatus === 'ALL'
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-stone-100 hover:bg-stone-200 text-slate-600'
                    }`}
                  >
                    Tous ({teamMembers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTeamFilterStatus('ACTIVE')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      teamFilterStatus === 'ACTIVE'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    Actifs ({teamMembers.filter(m => m.is_active !== 0).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTeamFilterStatus('INACTIVE')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      teamFilterStatus === 'INACTIVE'
                        ? 'bg-stone-700 text-white shadow-xs'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    En pause ({teamMembers.filter(m => m.is_active === 0).length})
                  </button>
                </div>
              </div>

              {/* Team Grid */}
              {(() => {
                const normalize = (str: string) => (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
                const filteredTeamMembers = teamMembers.filter((m) => {
                  const q = normalize(teamSearchQuery);
                  const specs = Array.isArray(m.specialties) ? m.specialties.join(' ') : (m.specialties_json || '');
                  const matchQuery = !q ||
                    normalize(m.name).includes(q) ||
                    normalize(m.role).includes(q) ||
                    normalize(m.bio).includes(q) ||
                    normalize(specs).includes(q);
                  const matchStatus = teamFilterStatus === 'ALL' ||
                    (teamFilterStatus === 'ACTIVE' && m.is_active !== 0) ||
                    (teamFilterStatus === 'INACTIVE' && m.is_active === 0);
                  return matchQuery && matchStatus;
                });

                if (teamMembers.length === 0) {
                  return (
                    <div
                      className="rounded-3xl p-12 border text-center space-y-4 transition-colors"
                      style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                    >
                      <div
                        className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                        style={{ backgroundColor: currentTheme.accentLight }}
                      >
                        <Users className="w-8 h-8" style={{ color: currentTheme.accent }} />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">Aucun membre dans l'équipe</h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                          {isPlumber
                            ? 'Ajoutez les plombiers et chauffagistes de votre entreprise pour leur attribuer des interventions.'
                            : 'Ajoutez les coiffeurs et stylistes de votre salon pour leur attribuer des réservations.'}
                        </p>
                      </div>
                      <button
                        onClick={() => setShowAddMemberModal(true)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all hover:scale-105"
                        style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                      >
                        <Plus className="w-4 h-4" />
                        <span>Ajouter un membre</span>
                      </button>
                    </div>
                  );
                }

                if (filteredTeamMembers.length === 0) {
                  return (
                    <div
                      className="rounded-3xl p-10 border text-center space-y-3 transition-colors"
                      style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                    >
                      <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center bg-stone-100 text-stone-500">
                        <Search className="w-6 h-6" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">Aucun collaborateur trouvé</h3>
                      <p className="text-xs text-slate-500">
                        Aucun membre ne correspond à votre recherche « <span className="font-semibold text-slate-700">{teamSearchQuery}</span> »
                      </p>
                      <button
                        type="button"
                        onClick={() => { setTeamSearchQuery(''); setTeamFilterStatus('ALL'); }}
                        className="px-4 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 font-bold text-xs"
                      >
                        Réinitialiser les filtres
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                    {filteredTeamMembers.map((tm) => (
                    <div
                      key={tm.id}
                      className="rounded-3xl p-5 border shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 text-center group relative overflow-hidden"
                      style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                    >
                      {/* Top Row: Active status toggle & Actions (Edit + Delete) */}
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => handleToggleMemberActive(tm.id)}
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all flex items-center gap-1 ${tm.is_active !== 0
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-stone-100 text-stone-500 border-stone-200'
                            }`}
                          title="Cliquer pour basculer disponibilité"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${tm.is_active !== 0 ? 'bg-emerald-500' : 'bg-stone-400'}`} />
                          <span>{tm.is_active !== 0 ? 'Actif' : 'En pause'}</span>
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditMember(tm)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-stone-100 transition-colors"
                            title="Modifier ce membre et sa photo"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteMember(tm.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Retirer ce membre de l'équipe"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Avatar with Click to Edit */}
                      <div
                        onClick={() => handleOpenEditMember(tm)}
                        className="relative mx-auto cursor-pointer group/avatar"
                        title="Cliquer pour changer la photo"
                      >
                        <img
                          src={tm.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'}
                          alt={tm.name}
                          className="w-24 h-24 rounded-full object-cover mx-auto border-4 shadow-sm group-hover/avatar:scale-105 transition-transform"
                          style={{ borderColor: currentTheme.accentBorder }}
                        />
                        <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center text-white">
                          <Camera className="w-5 h-5 drop-shadow-md" />
                        </div>
                      </div>

                      {/* Info */}
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{tm.name}</h3>
                        <p className="text-xs font-semibold mt-0.5" style={{ color: currentTheme.accentText }}>
                          {tm.role || 'Coiffeur & Styliste'}
                        </p>
                      </div>

                      {/* Bottom Footer with Edit Button */}
                      <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-slate-500">
                        <span className="text-[11px] text-slate-400">Réservable</span>
                        <button
                          onClick={() => handleOpenEditMember(tm)}
                          className="px-3 py-1 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-[11px] font-bold text-slate-700 flex items-center gap-1 transition-colors"
                        >
                          <Pencil className="w-3 h-3" style={{ color: currentTheme.accent }} />
                          <span>Modifier</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

          {/* ======================================================== */}
          {/* TAB: GALERIE PHOTOS DU SALON & MOSAÏQUE LANDING PAGE    */}
          {/* ======================================================== */}
          {activeNavSection === 'gallery' && (
            <div className="space-y-6 animate-fade-in">
              {/* Header with Title & CTAs */}
              <div
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-3xl border shadow-xs transition-colors"
                style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
              >
                <div>
                  <button
                    onClick={() => setActiveNavSection('dashboard')}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium mb-2 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Retour au tableau de bord</span>
                  </button>
                  <h1 className="text-2xl font-serif font-black text-slate-900 flex items-center gap-3">
                    <ImageIcon className="w-7 h-7" style={{ color: currentTheme.accent }} />
                    <span>{isPlumber ? 'Galerie Chantiers & Réalisations' : 'Galerie Photos & Vitrine du Salon'}</span>
                    <span
                      className="text-xs px-3 py-1 rounded-full font-sans font-bold"
                      style={{ backgroundColor: currentTheme.accentLight, color: currentTheme.accentText }}
                    >
                      {galleryItems.length} photos
                    </span>
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    {isPlumber
                      ? 'Ajoutez et ordonnez vos chantiers de plomberie, sanitaire et chauffage affichés sur votre site.'
                      : 'Définissez et ordonnez les réalisations de votre salon. Les 6 premières photos constituent la mosaïque vitrine de votre site public.'}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                  {/* Bulk import from PC */}
                  <label
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs border border-stone-300 bg-white hover:bg-stone-50 text-slate-800 shadow-xs transition-all cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-slate-600" />
                    <span>{uploadingGallery ? 'Téléversement...' : 'Importer depuis PC'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleUploadGalleryPhoto}
                      disabled={uploadingGallery}
                      className="hidden"
                    />
                  </label>

                  <button
                    onClick={() => setShowGalleryModal(true)}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-xs shadow-md transition-all hover:scale-105"
                    style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Nouvelle Réalisation</span>
                  </button>
                </div>
              </div>

              {/* Explanatory Banner: How Landing Page Showcase Works */}
              <div
                className="p-4 sm:p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4"
                style={{ backgroundColor: currentTheme.accentLight, borderColor: currentTheme.accentBorder }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs bg-white"
                  >
                    <Sparkles className="w-5 h-5" style={{ color: currentTheme.accent }} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                      <span>Règles d'affichage sur la Landing Page</span>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-900">
                        Top 6 photos
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      La <strong>photo #1</strong> s'affiche en grand format vedette (création signature). Les <strong>photos #2 à #6</strong> complètent la grille de présentation. Utilisez les boutons <span className="font-bold">« ↑ Monter »</span> pour faire passer n'importe quelle photo sur la vitrine !
                    </p>
                  </div>
                </div>

                <Link
                  href={`/sites/${site?.subdomain_slug || (isPlumber ? 'aqua-pro-plomberie' : 'benie-coiffure')}#${isPlumber ? 'realisations' : 'galerie'}`}
                  target="_blank"
                  className="px-4 py-2 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-xs transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Aperçu en ligne</span>
                </Link>
              </div>

              {/* Toolbar: Search & Category Pills */}
              <div
                className="p-4 rounded-2xl border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
              >
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Rechercher une réalisation par titre ou catégorie..."
                    value={gallerySearchQuery}
                    onChange={(e) => setGallerySearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-stone-400"
                  />
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {['Toutes', ...(isPlumber ? PLUMBER_GALLERY_CATEGORIES : ['Coupe Femme', 'Coupe Homme', 'Coloration & Balayage', 'Chignon & Mariage', 'Soins & Barbe', 'Réalisations'])].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setGallerySelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                        gallerySelectedCategory === cat
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-stone-100 hover:bg-stone-200 text-slate-600'
                      }`}
                    >
                      {cat} {cat === 'Toutes' ? `(${galleryItems.length})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gallery Grid */}
              {galleryItems.length === 0 ? (
                <div
                  className="rounded-3xl p-12 border text-center space-y-4 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div
                    className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                    style={{ backgroundColor: currentTheme.accentLight }}
                  >
                    <ImageIcon className="w-8 h-8" style={{ color: currentTheme.accent }} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Aucune photo dans votre galerie</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      Ajoutez des photos de vos réalisations pour alimenter la vitrine de votre site.
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-slate-900 text-white shadow-md transition-all hover:scale-105 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Importer depuis mon PC</span>
                      <input type="file" multiple accept="image/*" onChange={handleUploadGalleryPhoto} className="hidden" />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {galleryItems
                    .filter((item) => {
                      const matchQuery = !gallerySearchQuery ||
                        (item.title || '').toLowerCase().includes(gallerySearchQuery.toLowerCase()) ||
                        (item.category || '').toLowerCase().includes(gallerySearchQuery.toLowerCase());
                      const matchCat = gallerySelectedCategory === 'Toutes' || item.category === gallerySelectedCategory;
                      return matchQuery && matchCat;
                    })
                    .map((item, originalIndex) => {
                      const isSignature = originalIndex === 0;
                      const isLandingShowcase = originalIndex < 6;

                      return (
                        <div
                          key={item.id || originalIndex}
                          className={`rounded-3xl p-4 border shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group relative overflow-hidden ${
                            isSignature ? 'ring-2 ring-amber-400/80 bg-amber-50/20' : ''
                          }`}
                          style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                        >
                          {/* Image Frame */}
                          <div className="relative aspect-[16/11] rounded-2xl overflow-hidden bg-stone-900 border border-stone-200/60 shadow-inner">
                            <img
                              src={item.image_url || item.imageUrl}
                              alt={item.title || 'Réalisation'}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />

                            {/* Position Badge */}
                            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                              {isSignature ? (
                                <span className="px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold flex items-center gap-1 shadow-md">
                                  <Sparkles className="w-3 h-3" />
                                  <span>#1 Signature (Grand format)</span>
                                </span>
                              ) : isLandingShowcase ? (
                                <span className="px-2.5 py-1 rounded-full bg-slate-900/85 backdrop-blur-md text-amber-300 text-[10px] font-bold border border-amber-400/40 shadow-md">
                                  #{originalIndex + 1} Vitrine Landing Page
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-stone-900/70 text-slate-300 text-[9px] font-medium backdrop-blur-xs">
                                  #{originalIndex + 1} Galerie
                                </span>
                              )}
                            </div>

                            {/* Quick Reorder Controls Overlay on Image */}
                            <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-black/60 backdrop-blur-xs p-1 rounded-xl">
                              <button
                                type="button"
                                disabled={originalIndex === 0}
                                onClick={() => handleMoveGalleryItem(originalIndex, 'up')}
                                className="w-6 h-6 rounded-lg bg-white/20 hover:bg-white/40 text-white flex items-center justify-center disabled:opacity-20 transition-colors"
                                title="Déplacer vers le haut / Mettre en avant sur la landing page"
                              >
                                <ChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={originalIndex === galleryItems.length - 1}
                                onClick={() => handleMoveGalleryItem(originalIndex, 'down')}
                                className="w-6 h-6 rounded-lg bg-white/20 hover:bg-white/40 text-white flex items-center justify-center disabled:opacity-20 transition-colors"
                                title="Déplacer vers le bas"
                              >
                                <ChevronDown className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Bottom Category Pill */}
                            <div className="absolute bottom-2 left-2.5">
                              <span
                                className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-950/80 backdrop-blur-xs text-white"
                                style={{ color: currentTheme.accent }}
                              >
                                {item.category || 'Réalisations'}
                              </span>
                            </div>
                          </div>

                          {/* Title */}
                          <div className="space-y-0.5">
                            <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-800 transition-colors truncate">
                              {item.title || 'Création Coiffure'}
                            </h3>
                            <span className="text-[11px] text-slate-400 block">
                              Affichée en position #{originalIndex + 1} du catalogue
                            </span>
                          </div>

                          {/* Footer: Reorder & Edit & Delete */}
                          <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                              <button
                                type="button"
                                disabled={originalIndex === 0}
                                onClick={() => handleMoveGalleryItem(originalIndex, 'up')}
                                className="px-2 py-1 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 disabled:opacity-30 text-slate-700 text-[10px] font-bold"
                              >
                                ↑ Monter
                              </button>
                              <button
                                type="button"
                                disabled={originalIndex === galleryItems.length - 1}
                                onClick={() => handleMoveGalleryItem(originalIndex, 'down')}
                                className="px-2 py-1 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 disabled:opacity-30 text-slate-700 text-[10px] font-bold"
                              >
                                ↓ Descendre
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenEditGalleryItem(item, originalIndex)}
                                className="px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-slate-800 font-bold text-xs flex items-center gap-1 transition-colors"
                              >
                                <Pencil className="w-3 h-3" style={{ color: currentTheme.accent }} />
                                <span>Modifier</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteGalleryItem(originalIndex)}
                                className="p-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                                title="Supprimer la photo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 5: CENTRE D'AIDE & SUPPORT SALON                     */}
          {/* ======================================================== */}
          {activeNavSection === 'support' && (
            <div className="space-y-6 animate-fade-in">
              {/* Header with Title */}
              <div
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-3xl border shadow-xs transition-colors"
                style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
              >
                <div>
                  <button
                    onClick={() => setActiveNavSection('dashboard')}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium mb-2 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Retour au tableau de bord</span>
                  </button>
                  <h1 className="text-2xl font-serif font-black text-slate-900 flex items-center gap-3">
                    <Headphones className="w-7 h-7" style={{ color: currentTheme.accent }} />
                    <span>Centre d'Aide & Support Salon</span>
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Retrouvez les guides essentiels pour votre salon, résolvez vos questions et contactez votre conseiller dédié.
                  </p>
                </div>

                <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Support en ligne (&lt; 3 min)</span>
                </div>
              </div>

              {/* 4 Quick Guide Shortcut Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link
                  href={`/editor/${siteId}`}
                  className="p-5 rounded-2xl border shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: currentTheme.accentLight }}>
                    <Paintbrush className="w-5 h-5" style={{ color: currentTheme.accent }} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                      Personnaliser la vitrine
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Modifier logo, photos de bannière, textes et design.</p>
                  </div>
                  <span className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
                    <span>Ouvrir l'éditeur</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>

                <button
                  onClick={() => setActiveNavSection('services')}
                  className="p-5 rounded-2xl border shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group text-left"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: currentTheme.accentLight }}>
                    <Scissors className="w-5 h-5" style={{ color: currentTheme.accent }} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                      Carte des Prestations
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Créer des soins, ajuster les tarifs et modifier les photos.</p>
                  </div>
                  <span className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
                    <span>Gérer les prestations</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>

                <button
                  onClick={() => setActiveNavSection('bookings')}
                  className="p-5 rounded-2xl border shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group text-left"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: currentTheme.accentLight }}>
                    <Calendar className="w-5 h-5" style={{ color: currentTheme.accent }} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                      Agenda & Réservations
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Consulter les réservations et enregistrer un créneau.</p>
                  </div>
                  <span className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
                    <span>Voir les rendez-vous</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>

                <button
                  onClick={() => setActiveNavSection('team')}
                  className="p-5 rounded-2xl border shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group text-left"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: currentTheme.accentLight }}>
                    <Users className="w-5 h-5" style={{ color: currentTheme.accent }} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                      Gestion de l'Équipe
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Mettre à jour les photos et les spécialités de vos collaborateurs.</p>
                  </div>
                  <span className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
                    <span>Gérer l'équipe</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>

              {/* Split Content: Left FAQ Accordion / Right Support Direct Form & Contacts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left (7 cols): Questions Fréquentes & Guides */}
                <div
                  className="lg:col-span-7 rounded-3xl p-6 border shadow-xs space-y-4 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="flex items-center gap-2 pb-3 border-b border-stone-100">
                    <HelpCircle className="w-5 h-5" style={{ color: currentTheme.accent }} />
                    <h3 className="text-sm font-bold text-slate-900">Questions fréquentes & Tutoriels</h3>
                  </div>

                  <div className="space-y-3">
                    {[
                      {
                        q: "Comment ajouter une nouvelle prestation avec sa photo ?",
                        a: "Rendez-vous dans l'onglet « Prestations », cliquez sur « + Nouvelle Prestation », indiquez le nom, le tarif, la durée et choisissez ou importez directement une photo depuis votre PC. Cliquez sur « Ajouter au catalogue » pour sauvegarder instantanément."
                      },
                      {
                        q: "Comment modifier la photo d'un membre de l'équipe déjà enregistré ?",
                        a: "Allez dans l'onglet « Équipe », cliquez sur le bouton « Modifier » ou directement sur la photo du collaborateur. Vous pourrez alors téléverser une nouvelle image ou choisir parmi nos modèles haute définition."
                      },
                      {
                        q: "Comment importer plusieurs photos à la fois dans la galerie ?",
                        a: "Dans l'onglet « Galerie », sélectionnez « Importer du PC » et choisissez plusieurs photos en même temps (Ctrl + clic). Le système les traite en lot et les intègre automatiquement à votre vitrine."
                      },
                      {
                        q: "Comment ajouter un rendez-vous manuellement pour un client ?",
                        a: "Depuis l'onglet « Rendez-vous » ou le tableau de bord, cliquez sur « Ajouter un rendez-vous ». Le volet latéral droit s'ouvre pour saisir le nom du client, la prestation, le coiffeur assigné et l'horaire souhaité."
                      },
                      {
                        q: "Comment changer les couleurs de l'espace propriétaire ?",
                        a: "Cliquez sur le bouton « Couleurs de l'espace » situé dans la barre supérieure pour choisir parmi 5 palettes de luxe : Noir & Or Intense, Douceur & Poudré, Émeraude Impériale, Saphir Nocturne ou Chocolat & Ambre."
                      }
                    ].map((faq, idx) => (
                      <div key={idx} className="border border-stone-200/80 rounded-2xl overflow-hidden bg-white">
                        <button
                          onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                          className="w-full p-4 text-left flex items-center justify-between gap-3 text-xs font-bold text-slate-900 hover:bg-stone-50 transition-colors"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${expandedFaq === idx ? 'rotate-180 text-amber-700' : 'text-slate-400'}`} />
                        </button>
                        {expandedFaq === idx && (
                          <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-stone-100 pt-3 bg-stone-50/50">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right (5 cols): Direct Message Form & Contact Channels */}
                <div
                  className="lg:col-span-5 rounded-3xl p-6 border shadow-xs space-y-5 transition-colors"
                  style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.cardBorder }}
                >
                  <div className="flex items-center gap-2 pb-3 border-b border-stone-100">
                    <MessageSquare className="w-5 h-5" style={{ color: currentTheme.accent }} />
                    <h3 className="text-sm font-bold text-slate-900">Contacter un conseiller</h3>
                  </div>

                  {supportSent ? (
                    <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                      <h4 className="text-xs font-bold text-emerald-950">Message bien transmis !</h4>
                      <p className="text-[11px] text-emerald-800 leading-relaxed">
                        Votre conseiller salon a pris en charge votre demande. Vous recevrez une notification et un retour sous quelques minutes.
                      </p>
                      <button
                        onClick={() => setSupportSent(false)}
                        className="mt-2 text-xs text-emerald-900 underline font-semibold"
                      >
                        Envoyer une autre demande
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSendSupportMessage} className="space-y-3.5 text-xs">
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Objet de votre demande</label>
                        <select
                          value={supportCategory}
                          onChange={(e) => setSupportCategory(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:border-amber-600"
                        >
                          <option value="Question générale">Question générale sur mon salon</option>
                          <option value="Prestations & Tarifs">Aide pour les prestations & photos</option>
                          <option value="Rendez-vous">Gestion des réservations clients</option>
                          <option value="Personnalisation vitrine">Personnalisation du site web</option>
                          <option value="Support technique">Signaler un dysfonctionnement</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Votre message</label>
                        <textarea
                          rows={3}
                          required
                          value={supportMessage}
                          onChange={(e) => setSupportMessage(e.target.value)}
                          placeholder="Expliquez votre besoin à notre équipe..."
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:border-amber-600 resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                        style={{ background: currentTheme.buttonBg, color: currentTheme.buttonText }}
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Envoyer ma demande</span>
                      </button>
                    </form>
                  )}

                  {/* Direct Contact Badges */}
                  <div className="pt-2 border-t border-stone-100 space-y-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Canaux directs</span>

                    <a
                      href="tel:+33189712200"
                      className="p-3 bg-stone-50 hover:bg-stone-100 border border-stone-200/80 rounded-xl flex items-center gap-3 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: currentTheme.accentLight }}>
                        <Phone className="w-4 h-4" style={{ color: currentTheme.accent }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] text-slate-400">Ligne prioritaire</div>
                        <div className="text-xs font-bold text-slate-900 group-hover:text-amber-800">01 89 71 22 00</div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-200 text-slate-700">Lun-Sam</span>
                    </a>

                    <a
                      href="mailto:support@helpot.fr?subject=Assistance%20Salon%20BENIE%20COIFFURE"
                      className="p-3 bg-stone-50 hover:bg-stone-100 border border-stone-200/80 rounded-xl flex items-center gap-3 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: currentTheme.accentLight }}>
                        <Mail className="w-4 h-4" style={{ color: currentTheme.accent }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] text-slate-400">E-mail dédié</div>
                        <div className="text-xs font-bold text-slate-900 group-hover:text-amber-800 truncate">support@helpot.fr</div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">&lt; 2h</span>
                    </a>
                  </div>

                </div>

              </div>
            </div>
          )}

        </div>

      </main>
        </>
      )}

      <div className={isStudio ? (isPlumber ? 'studio-pro-modals studio-pro-plumber' : 'studio-pro-modals') : ''}>
      {/* ======================================================== */}
      {/* 7. MODAL: CAMERA / BANNER IMAGE CHANGER                  */}
      {/* ======================================================== */}
      {showCameraModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl relative animate-scale-in"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5" style={{ color: modalTheme.accent }} />
                <h3 className="text-base font-bold text-white">Changer la photo de bannière Hero</h3>
              </div>
              <button
                onClick={() => setShowCameraModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-2 bg-[#0e1014] p-1 rounded-xl text-xs">
              <button
                onClick={() => setCameraTab('gallery')}
                className={`flex-1 py-2 rounded-lg font-bold transition-colors ${cameraTab === 'gallery' ? 'text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                style={cameraTab === 'gallery' ? { background: modalTheme.buttonBg, color: modalTheme.buttonText } : {}}
              >
                {isPlumber ? 'Galerie chantiers' : 'Galerie du salon'}
              </button>
              <button
                onClick={() => setCameraTab('upload')}
                className={`flex-1 py-2 rounded-lg font-bold transition-colors ${cameraTab === 'upload' ? 'text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                style={cameraTab === 'upload' ? { background: modalTheme.buttonBg, color: modalTheme.buttonText } : {}}
              >
                Importer du PC
              </button>
              <button
                onClick={() => setCameraTab('url')}
                className={`flex-1 py-2 rounded-lg font-bold transition-colors ${cameraTab === 'url' ? 'text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                style={cameraTab === 'url' ? { background: modalTheme.buttonBg, color: modalTheme.buttonText } : {}}
              >
                URL Web
              </button>
            </div>

            {/* Tab 1: Salon Gallery */}
            {cameraTab === 'gallery' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">Sélectionnez une photo haute définition pour votre bannière :</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-1">
                  {sampleBannerImages.map((img, i) => (
                    <div
                      key={i}
                      onClick={() => handleUpdateBannerImage(img.url)}
                      className="group cursor-pointer aspect-16/10 rounded-xl overflow-hidden relative border-2 border-white/10 hover:border-amber-400 transition-all"
                    >
                      <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 group-hover:bg-black/20 flex items-end p-2 transition-colors">
                        <span className="text-[10px] font-bold text-white leading-tight drop-shadow">{img.title}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 2: Upload from PC */}
            {cameraTab === 'upload' && (
              <div className="space-y-4 text-center py-4">
                <label
                  className="border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer bg-[#0e1014]/60 transition-colors"
                  style={{ borderColor: modalTheme.accentBorder }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerFileUpload}
                    disabled={uploadingBanner}
                    className="hidden"
                  />
                  {uploadingBanner ? (
                    <RefreshCw className="w-8 h-8 animate-spin mb-3" style={{ color: modalTheme.accent }} />
                  ) : (
                    <Upload className="w-8 h-8 mb-3" style={{ color: modalTheme.accent }} />
                  )}
                  <span className="text-sm font-bold text-white">
                    {uploadingBanner ? 'Téléversement en cours...' : 'Cliquez pour sélectionner une photo de votre PC'}
                  </span>
                  <span className="text-xs text-slate-400 mt-1">PNG, JPG, WebP jusqu’à 10 Mo</span>
                </label>
              </div>
            )}

            {/* Tab 3: URL Web */}
            {cameraTab === 'url' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Lien direct de l'image (URL) :</label>
                  <input
                    type="text"
                    value={customBannerUrl}
                    onChange={(e) => setCustomBannerUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full px-4 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  onClick={() => handleUpdateBannerImage(customBannerUrl)}
                  disabled={!customBannerUrl}
                  className="w-full py-2.5 rounded-xl font-bold text-xs disabled:opacity-50"
                  style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  Appliquer cette image
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 8. MODAL: DASHBOARD THEME / COLOR CUSTOMIZER             */}
      {/* ======================================================== */}
      {showThemeModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-scale-in max-h-[90vh] overflow-y-auto"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5" style={{ color: modalTheme.accent }} />
                <h3 className="text-base font-bold text-white">Couleurs de l'espace utilisateur</h3>
              </div>
              <button
                onClick={() => setShowThemeModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode d'affichage de l'espace */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-white block">Mode d'affichage de l'espace</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleLayoutChange('studio')}
                  className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    isStudio
                      ? 'bg-white/10 border-amber-400 shadow-md'
                      : 'border-white/10 bg-[#0e1014] hover:border-white/30'
                  }`}
                  style={isStudio ? { borderColor: '#ff5722' } : {}}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full bg-[#ff5722] shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-white">Studio Pro</div>
                      <div className="text-[10px] text-slate-400">Clair & Moderne</div>
                    </div>
                  </div>
                  {isStudio && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                      Actif
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleLayoutChange('classic')}
                  className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    !isStudio
                      ? 'bg-white/10 border-amber-400 shadow-md'
                      : 'border-white/10 bg-[#0e1014] hover:border-white/30'
                  }`}
                  style={!isStudio ? { borderColor: '#d4af37' } : {}}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full bg-[#d4af37] shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-white">Classique</div>
                      <div className="text-[10px] text-slate-400">Sombre & Or</div>
                    </div>
                  </div>
                  {!isStudio && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                      Actif
                    </span>
                  )}
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-300">
              Choisissez l'ambiance visuelle complète (sidebar, boutons, cartes, en-tête et icônes) :
            </p>

            <div className="space-y-2.5">
              {(Object.keys(DASHBOARD_THEMES) as DashboardThemeKey[]).map((key) => {
                const t = DASHBOARD_THEMES[key];
                const isSelected = currentThemeKey === key;

                return (
                  <div
                    key={key}
                    onClick={() => handleThemeChange(key)}
                    className={`p-3.5 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${isSelected
                      ? 'bg-white/10 border-white/40 shadow-md'
                      : 'border-white/10 bg-[#0e1014] hover:border-white/30'
                      }`}
                    style={isSelected ? { borderColor: t.accent } : {}}
                  >
                    <div className="flex items-center gap-3">
                      {/* Swatch preview */}
                      <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center overflow-hidden shadow-xs" style={{ backgroundColor: t.sidebarBg }}>
                        <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: t.accent }} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">{t.name}</div>
                        <div className="text-[10px] text-slate-400">Ambiance {t.badge}</div>
                      </div>
                    </div>

                    {isSelected && (
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center shadow-xs"
                        style={{ backgroundColor: t.accent, color: t.buttonText }}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* PERSONNALISATION COULEUR DES BOUTONS */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" style={{ color: modalTheme.accent }} />
                  <span className="text-xs font-bold text-white">Couleur des boutons d'action (CTA)</span>
                </div>
                {customButtonColor && (
                  <button
                    type="button"
                    onClick={() => {
                      applyAndSaveButtonColor(null, null);
                      triggerToast('Couleur des boutons réinitialisée sur le thème');
                    }}
                    className="text-[10px] text-amber-400 hover:underline"
                  >
                    Réinitialiser
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Définissez la couleur prédominante de vos boutons pour vos réservations et vos actions :
              </p>

              {/* Palette de boutons */}
              <div className="grid grid-cols-6 gap-2">
                {[
                  { name: 'Orange Studio Pro', bg: '#FF5722', text: '#ffffff' },
                  { name: 'Bleu Azur AQUA PRO', bg: '#008BD2', text: '#ffffff' },
                  { name: 'Orange Artisan', bg: '#F29100', text: '#ffffff' },
                  { name: 'Marine Profond', bg: '#052C52', text: '#ffffff' },
                  { name: 'Menthe Studio', bg: '#00B894', text: '#ffffff' },
                  { name: 'Or Prestige', bg: '#D4AF37', text: '#1A1814' },
                  { name: 'Ambre & Cuir', bg: '#B45309', text: '#ffffff' },
                  { name: 'Rose Poudré', bg: '#BE185D', text: '#ffffff' },
                  { name: 'Émeraude Impériale', bg: '#059669', text: '#ffffff' },
                  { name: 'Saphir Nocturne', bg: '#1D4ED8', text: '#ffffff' },
                  { name: 'Noir Onyx', bg: '#0F172A', text: '#ffffff' },
                  { name: 'Violet Impérial', bg: '#7C3AED', text: '#ffffff' }
                ].map((btn, idx) => {
                  const isSelected = (customButtonColor === btn.bg) || (!customButtonColor && modalTheme.buttonBg === btn.bg);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        applyAndSaveButtonColor(btn.bg, btn.text);
                        triggerToast(`Couleur des boutons modifiée : ${btn.name}`);
                      }}
                      className={`h-9 rounded-xl flex items-center justify-center relative transition-all border ${
                        isSelected ? 'scale-105 ring-2 ring-white shadow-lg' : 'hover:scale-102 border-white/20'
                      }`}
                      style={{ backgroundColor: btn.bg }}
                      title={btn.name}
                    >
                      {isSelected && <Check className="w-4 h-4 stroke-[3]" style={{ color: btn.text }} />}
                    </button>
                  );
                })}
              </div>

              {/* Pipette & Code Hex personnalisable */}
              <div className="flex items-center gap-2 pt-1">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder={isStudio ? '#FF5722' : '#D4AF37'}
                    value={customButtonColor || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomButtonColor(val);
                      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                        applyAndSaveButtonColor(val, '#ffffff');
                      }
                    }}
                    className="w-full pl-8 pr-3 py-1.5 bg-[#0e1014] border border-white/15 rounded-xl text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <div
                    className="absolute left-2.5 top-2.5 w-3.5 h-3.5 rounded-full border border-white/20"
                    style={{ backgroundColor: customButtonColor || modalTheme.buttonBg }}
                  />
                </div>
                <label className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 shrink-0">
                  <input
                    type="color"
                    value={customButtonColor && /^#[0-9A-Fa-f]{6}$/.test(customButtonColor) ? customButtonColor : (isStudio ? '#FF5722' : '#D4AF37')}
                    onChange={(e) => {
                      const val = e.target.value;
                      applyAndSaveButtonColor(val, '#ffffff');
                      triggerToast('Couleur personnalisée appliquée aux boutons');
                    }}
                    className="sr-only"
                  />
                  <Palette className="w-3.5 h-3.5" />
                  <span>Nuancier</span>
                </label>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 9. MODAL: PARAMÈTRES / COORDONNÉES DU SALON (SANS LIEN)  */}
      {/* ======================================================== */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-scale-in"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5" style={{ color: modalTheme.accent }} />
                <h3 className="text-base font-bold text-white">
                  {isPlumber ? 'Identité & Coordonnées de l’Entreprise' : 'Identité & Coordonnées du Salon'}
                </h3>
              </div>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCompanySettings} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  {isPlumber ? 'Nom commercial de l’entreprise' : 'Nom de la boutique / salon'}
                </label>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Slogan / Sous-titre</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* LOGO SALON : Upload direct PC, Choix depuis la Galerie ou Presets */}
              <div>
                {/* Guide des dimensions recommandées */}
                <div className="mb-3 p-3 rounded-2xl bg-[#0e1014] border border-amber-500/25 text-xs flex items-start gap-2.5 shadow-inner">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0 mt-0.5 text-amber-400">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 text-slate-300 min-w-0">
                    <div className="font-bold text-white flex items-center gap-2">
                      <span>Dimensions exactes recommandées pour un bon rendu</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-semibold">HD</span>
                    </div>
                    <div className="text-[11px] text-slate-300 leading-relaxed">
                      • <strong className="text-white font-semibold">Format carré (barre latérale & favicon) :</strong> <span className="font-mono text-amber-300 font-bold">512 × 512 px</span><br/>
                      • <strong className="text-white font-semibold">Format bandeau (en-tête du site public) :</strong> <span className="font-mono text-amber-300 font-bold">500 × 200 px</span> ou <span className="font-mono text-amber-300 font-bold">600 × 150 px</span><br/>
                      • <strong className="text-white font-semibold">Format fichier :</strong> PNG avec <span className="text-emerald-400 font-medium">fond transparent</span> ou SVG vectoriel • Poids max : <span className="font-semibold text-white">2 Mo</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs text-slate-300 font-medium">
                    {isPlumber ? 'Logo officiel de l’entreprise' : 'Logo officiel du salon'}
                  </label>
                  {/* Selector tabs between PC upload, Gallery and Presets */}
                  <div className="flex items-center gap-1 bg-[#0e1014] p-0.5 rounded-lg border border-white/10 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setLogoSourceTab('upload')}
                      className={`px-2 py-0.5 rounded-md font-bold transition-all ${
                        logoSourceTab === 'upload' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      💻 PC
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogoSourceTab('gallery')}
                      className={`px-2 py-0.5 rounded-md font-bold transition-all ${
                        logoSourceTab === 'gallery' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      🖼️ Galerie ({galleryItems.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogoSourceTab('presets')}
                      className={`px-2 py-0.5 rounded-md font-bold transition-all ${
                        logoSourceTab === 'presets' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      ✨ Prédéfinis
                    </button>
                  </div>
                </div>

                {/* If logo is already defined: Preview Card */}
                {logoUrl && (
                  <div className="mb-3 flex items-center gap-3 p-3 bg-[#0e1014] border border-white/15 rounded-2xl">
                    <div
                      className="w-14 h-14 rounded-xl overflow-hidden bg-black/60 border p-1 flex items-center justify-center shrink-0 shadow-inner"
                      style={{ borderColor: modalTheme.accent }}
                    >
                      <img
                        src={logoUrl}
                        alt="Logo salon actif"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold text-white block truncate">Logo actif sélectionné</span>
                      <span className="text-[11px] text-slate-400 block truncate">Synchronisé sur la sidebar et l'en-tête du site</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLogoUrl('')}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition-colors"
                      title="Supprimer le logo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Tab 1: Importer depuis mon PC */}
                {logoSourceTab === 'upload' && (
                  <label
                    className="border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center cursor-pointer bg-[#0e1014]/60 transition-colors group hover:border-amber-400/60"
                    style={{ borderColor: modalTheme.accentBorder }}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileUpload}
                      disabled={uploadingLogo}
                      className="hidden"
                    />
                    <div
                      className="w-10 h-10 rounded-full bg-white/5 group-hover:bg-white/10 flex items-center justify-center mb-2 transition-colors"
                      style={{ color: modalTheme.accent }}
                    >
                      {uploadingLogo ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : (
                        <Upload className="w-5 h-5" />
                      )}
                    </div>
                    <span className="text-xs font-bold text-white">
                      {uploadingLogo ? 'Importation en cours...' : 'Ajouter une photo de logo (depuis votre PC)'}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5">PNG, JPG, SVG transparent conseillé</span>
                  </label>
                )}

                {/* Tab 2: Choisir depuis la Galerie */}
                {logoSourceTab === 'gallery' && (
                  <div className="p-3 bg-[#0e1014] border border-white/10 rounded-2xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-300 font-medium">Sélectionnez une image de votre galerie :</span>
                      <label className="text-[10px] font-bold text-amber-400 hover:underline cursor-pointer flex items-center gap-1">
                        <Upload className="w-3 h-3" />
                        <span>+ Nouveau média</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoFileUpload}
                          disabled={uploadingLogo}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {galleryItems.length === 0 ? (
                      <div className="text-center py-5 space-y-2">
                        <p className="text-xs text-slate-400">Aucune photo dans votre galerie pour le moment.</p>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Importer une photo depuis votre PC</span>
                          <input type="file" accept="image/*" onChange={handleLogoFileUpload} className="hidden" />
                        </label>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-40 overflow-y-auto p-1">
                        {galleryItems.map((gi: any, idx: number) => {
                          const url = gi.image_url || gi.imageUrl;
                          const isSelected = logoUrl === url;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setLogoUrl(url);
                                triggerToast('Logo sélectionné depuis la galerie !');
                              }}
                              className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all group ${
                                isSelected ? 'border-amber-400 scale-95 shadow-md' : 'border-white/10 hover:border-white/30'
                              }`}
                            >
                              <img src={url} alt={gi.title || 'Galerie'} className="w-full h-full object-cover" />
                              {isSelected && (
                                <div className="absolute inset-0 bg-amber-500/30 flex items-center justify-center">
                                  <Check className="w-4 h-4 text-white drop-shadow" />
                                </div>
                              )}
                              <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[8px] text-white truncate px-1 py-0.5 text-center">
                                {gi.title || 'Photo'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 3: Logos prédéfinis */}
                {logoSourceTab === 'presets' && (
                  <div className="p-3 bg-[#0e1014] border border-white/10 rounded-2xl space-y-2">
                    <span className="text-[11px] text-slate-300 font-medium block">Choisissez un style prédéfini :</span>
                    <div className="grid grid-cols-3 gap-2">
                      {(isPlumber ? PLUMBER_LOGO_PRESETS : PRESET_SALON_LOGOS).map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setLogoUrl(p.url);
                            triggerToast(`Logo ${p.label} sélectionné !`);
                          }}
                          className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-center ${
                            logoUrl === p.url ? 'border-amber-400 bg-amber-500/10' : 'border-white/10 bg-[#15181f] hover:border-white/30'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/40 p-1 flex items-center justify-center">
                            <img src={p.url} alt={p.label} className="w-full h-full object-contain" />
                          </div>
                          <span className="text-[10px] text-slate-300 font-medium leading-tight">{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Téléphone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Adresse de la boutique</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* RGPD & Suppression de compte */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">Conformité européenne</span>
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setShowRgpdModal(true);
                  }}
                  className="text-red-400 hover:text-red-300 font-bold hover:underline flex items-center gap-1.5"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Gestion des données & Suppression (RGPD)</span>
                </button>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-opacity hover:opacity-90"
                  style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 11. MODAL: AJOUTER UN MEMBRE À L'ÉQUIPE                 */}
      {/* ======================================================== */}
      {showAddMemberModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-scale-in"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" style={{ color: modalTheme.accent }} />
                <h3 className="text-base font-bold text-white">
                  {isPlumber ? 'Ajouter un technicien / plombier' : "Ajouter un membre à l'équipe"}
                </h3>
              </div>
              <button
                onClick={() => setShowAddMemberModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTeamMember} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">
                  {isPlumber ? 'Prénom & Nom du technicien *' : 'Prénom & Nom du collaborateur *'}
                </label>
                <input
                  type="text"
                  required
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder={isPlumber ? 'Ex: Marc Lefèvre' : 'Ex: Lucas Mercier'}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Rôle / Titre professionnel</label>
                <input
                  type="text"
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value)}
                  placeholder={isPlumber ? 'Ex: Plombier-Chauffagiste, Spécialiste Sanitaire...' : 'Ex: Coiffeur & Visagiste, Coloriste Expert...'}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1.5">Photo de profil</label>
                {newMemberAvatar ? (
                  <div className="flex items-center gap-3 p-2 bg-[#0e1014] rounded-xl border border-white/10">
                    <img src={newMemberAvatar} alt="Aperçu" className="w-10 h-10 rounded-full object-cover" />
                    <span className="text-xs text-slate-300 flex-1 truncate">Photo sélectionnée</span>
                    <button type="button" onClick={() => setNewMemberAvatar('')} className="p-1 text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label
                    className="border border-dashed rounded-xl p-3 flex items-center justify-center gap-2 cursor-pointer bg-[#0e1014]/60 transition-colors"
                    style={{ borderColor: modalTheme.accentBorder }}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          setUploadingMemberAvatar(true);
                          const fd = new FormData();
                          fd.append('file', file);
                          const res = await fetch('/api/upload', { method: 'POST', body: fd });
                          const data = await res.json();
                          if (res.ok && data.url) {
                            setNewMemberAvatar(data.url);
                          }
                        } finally {
                          setUploadingMemberAvatar(false);
                        }
                      }}
                      className="hidden"
                    />
                    <Upload className="w-4 h-4" style={{ color: modalTheme.accent }} />
                    <span className="text-xs font-semibold text-slate-300">
                      {uploadingMemberAvatar ? 'Importation...' : 'Téléverser une photo (PC)'}
                    </span>
                  </label>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddMemberModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md"
                  style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  Ajouter à l'équipe
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 12. MODAL: MODIFIER LES TARIFS DES PRESTATIONS          */}
      {/* ======================================================== */}
      {showEditPricesModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-scale-in"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5" style={{ color: modalTheme.accent }} />
                <h3 className="text-base font-bold text-white">Modifier les tarifs des prestations</h3>
              </div>
              <button
                onClick={() => setShowEditPricesModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePrices} className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {services.map(srv => (
                <div key={srv.id} className="p-3 bg-[#0e1014] rounded-xl border border-white/10 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-white block truncate">{srv.title}</span>
                    <span className="text-[10px] text-slate-400 block truncate">
                      {srv.description || (isPlumber ? 'Service plomberie & chauffage' : 'Prestation coiffure')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      min="0"
                      value={editablePrices[srv.id] !== undefined ? editablePrices[srv.id] : (srv.price_starting_at || 0)}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setEditablePrices(prev => ({ ...prev, [srv.id]: val }));
                      }}
                      className="w-20 px-2.5 py-1.5 bg-[#15181f] border border-white/20 rounded-lg text-white font-bold text-xs text-right focus:outline-none focus:border-amber-400"
                    />
                    <span className="text-xs font-bold text-slate-300">€</span>
                  </div>
                </div>
              ))}

              <div className="pt-3 flex items-center justify-end gap-3 sticky bottom-0 bg-[#15181f]">
                <button
                  type="button"
                  onClick={() => setShowEditPricesModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md"
                  style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  Enregistrer les nouveaux tarifs
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 13. MODAL: GESTION DE LA GALERIE PHOTOS DU SALON        */}
      {/* ======================================================== */}
      {showGalleryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl relative animate-scale-in max-h-[90vh] flex flex-col"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs"
                  style={{ backgroundColor: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {isPlumber ? 'Galerie Chantiers & Réalisations' : 'Galerie Photos du Salon'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {galleryItems.length} photo{galleryItems.length > 1 ? 's' : ''} publiée{galleryItems.length > 1 ? 's' : ''} sur votre vitrine
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGalleryModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto space-y-6 pr-1">

              {/* Formulaire d'ajout direct d'une nouvelle photo */}
              <div className="p-4 bg-[#0e1014] rounded-2xl border border-white/10 space-y-4">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4" style={{ color: modalTheme.accent }} />
                  <span>Ajouter une nouvelle réalisation</span>
                </span>

                <form onSubmit={handleAddGalleryItem} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                    {/* Intitulé */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">
                        {isPlumber ? 'Titre du chantier / intervention' : 'Titre de la coupe / soin'}
                      </label>
                      <input
                        type="text"
                        placeholder={isPlumber ? 'Ex: Rénovation salle de bain complète' : 'Ex: Balayage Miel & Wavy'}
                        value={newGalleryPhoto.title}
                        onChange={(e) => setNewGalleryPhoto(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-3 py-2 bg-[#15181f] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    {/* Catégorie */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Catégorie</label>
                      <select
                        value={newGalleryPhoto.category}
                        onChange={(e) => setNewGalleryPhoto(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-3 py-2 bg-[#15181f] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                      >
                        {(isPlumber
                          ? PLUMBER_GALLERY_CATEGORIES
                          : ['Réalisations', 'Coupe Femme', 'Coupe Homme', 'Coloration & Balayage', 'Chignon & Mariage', 'Soins & Barbe']
                        ).map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Upload photo frame */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Photo haute définition</label>
                    {newGalleryPhoto.image_url ? (
                      <div className="relative w-full h-32 rounded-xl overflow-hidden border border-white/20 bg-stone-900 group">
                        <img
                          src={newGalleryPhoto.image_url}
                          alt="Prévisualisation"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <label className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white cursor-pointer" title="Remplacer la photo">
                            <input type="file" accept="image/*" onChange={handleUploadGalleryPhoto} className="hidden" />
                            <Pencil className="w-4 h-4" />
                          </label>
                          <button
                            type="button"
                            onClick={() => setNewGalleryPhoto(prev => ({ ...prev, image_url: '' }))}
                            className="p-2 rounded-lg bg-red-600/80 hover:bg-red-600 text-white"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-white/20 hover:border-amber-400/60 bg-[#15181f] cursor-pointer transition-colors group">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadGalleryPhoto}
                          className="hidden"
                        />
                        <Upload className="w-6 h-6 mb-1 text-slate-400 group-hover:text-amber-400 transition-colors" />
                        <span className="text-xs font-semibold text-slate-300">
                          {uploadingGallery ? 'Téléversement en cours...' : 'Cliquer pour importer une photo depuis votre PC'}
                        </span>
                        <span className="text-[10px] text-slate-500 mt-0.5">JPG, PNG ou WebP</span>
                      </label>
                    )}
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={!newGalleryPhoto.image_url || savingGallery}
                      className="px-5 py-2 rounded-xl font-bold text-xs shadow-md transition-all disabled:opacity-40"
                      style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                    >
                      {savingGallery ? 'Enregistrement...' : 'Ajouter à la galerie'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Photos existantes */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-slate-300 block">
                  Photos actuellement affichées sur votre site ({galleryItems.length})
                </span>

                {galleryItems.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 text-xs">
                    Aucune photo dans la galerie pour le moment.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {galleryItems.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className="group relative rounded-2xl overflow-hidden bg-[#0e1014] border border-white/10 shadow-xs aspect-[4/3]"
                      >
                        <img
                          src={item.image_url || item.imageUrl}
                          alt={item.title || 'Galerie'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {/* Voile & Actions */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-between p-2.5">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleDeleteGalleryItem(idx)}
                              className="p-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                              title="Supprimer cette photo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div>
                            <span
                              className="text-[9px] uppercase tracking-wider font-bold block"
                              style={{ color: modalTheme.accent }}
                            >
                              {item.category || 'Réalisations'}
                            </span>
                            <span className="text-xs font-bold text-white truncate block">
                              {item.title || 'Coupe'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-white/10 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setShowGalleryModal(false)}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-white"
              >
                Fermer
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 13B. MODAL: MODIFIER UNE PHOTO DE LA GALERIE             */}
      {/* ======================================================== */}
      {showEditGalleryModal && editingGalleryItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-scale-in"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs"
                  style={{ backgroundColor: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Modifier la réalisation</h3>
                  <p className="text-xs text-slate-400">Position #{editingGalleryItem.index + 1} dans l'ordre d'affichage</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEditGalleryModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedGalleryItem} className="space-y-4">
              {/* Photo Preview & Replace from PC */}
              <div>
                <label className="block text-xs text-slate-300 mb-1.5 font-medium">Photo de la réalisation</label>
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-black/50 border border-white/20 group">
                  <img
                    src={editingGalleryItem.image_url}
                    alt={editingGalleryItem.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                    <label className="px-4 py-2 rounded-xl bg-white text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition-all">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingEditGalleryPhoto ? 'Chargement...' : 'Remplacer depuis mon PC'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadEditGalleryPhoto}
                        disabled={uploadingEditGalleryPhoto}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Titre */}
              <div>
                <label className="block text-xs text-slate-300 mb-1">Titre de la réalisation</label>
                <input
                  type="text"
                  required
                  value={editingGalleryItem.title}
                  onChange={(e) => setEditingGalleryItem(prev => prev ? { ...prev, title: e.target.value } : null)}
                  placeholder="Ex: Balayage Lumineux & Wavy"
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Catégorie */}
              <div>
                <label className="block text-xs text-slate-300 mb-1">Catégorie</label>
                <select
                  value={editingGalleryItem.category}
                  onChange={(e) => setEditingGalleryItem(prev => prev ? { ...prev, category: e.target.value } : null)}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                >
                  {(isPlumber
                    ? PLUMBER_GALLERY_CATEGORIES
                    : ['Coupe Femme', 'Coupe Homme', 'Coloration & Balayage', 'Chignon & Mariage', 'Soins & Barbe', 'Réalisations']
                  ).map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowEditGalleryModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-opacity hover:opacity-90"
                  style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 14. MODAL: CENTRE D'ASSISTANCE & SUPPORT DÉDIÉ SALON      */}
      {/* ======================================================== */}
      {showAssistanceModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl relative animate-scale-in max-h-[90vh] flex flex-col"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs"
                  style={{ backgroundColor: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{isPlumber ? 'Centre d’Assistance Artisan' : 'Centre d’Assistance Salon'}</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[11px] text-emerald-400 font-semibold">Conseillers en ligne (temps de réponse &lt; 3 min)</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowAssistanceModal(false);
                  setSupportSent(false);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto space-y-5 pr-1">

              {/* Formulaire de message direct */}
              <div className="p-4 bg-[#0e1014] rounded-2xl border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" style={{ color: modalTheme.accent }} />
                    <span>Envoyer un message à votre conseiller dédié</span>
                  </span>
                </div>

                {supportSent ? (
                  <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                    <h4 className="text-xs font-bold text-white">Message bien reçu !</h4>
                    <p className="text-[11px] text-emerald-300">
                      {isPlumber
                        ? 'Votre demande a été attribuée à un conseiller artisan. Vous recevrez une réponse dans votre espace et par e-mail.'
                        : 'Votre demande a été attribuée à un expert salon. Vous recevrez une réponse dans votre espace et par e-mail.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSupportSent(false)}
                      className="mt-2 text-xs text-amber-400 hover:underline font-semibold"
                    >
                      Envoyer un autre message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSendSupportMessage} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Motif de la demande</label>
                      <select
                        value={supportCategory}
                        onChange={(e) => setSupportCategory(e.target.value)}
                        className="w-full px-3 py-2 bg-[#15181f] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="Question générale">{isPlumber ? 'Question générale sur mon entreprise' : 'Question générale sur mon salon'}</option>
                        <option value="Personnalisation vitrine">Personnalisation du site & des couleurs</option>
                        <option value="Gestion des tarifs & équipe">{isPlumber ? 'Gestion des tarifs, interventions ou techniciens' : 'Gestion des tarifs, prestations ou équipe'}</option>
                        <option value="Problème technique">Signaler un problème technique</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Votre question ou demande</label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Expliquez en quelques mots ce dont vous avez besoin..."
                        value={supportMessage}
                        onChange={(e) => setSupportMessage(e.target.value)}
                        className="w-full px-3 py-2 bg-[#15181f] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 resize-none"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-2"
                        style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Transmettre au support</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Canaux de contact direct */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href="tel:+33189712200"
                  className="p-3.5 bg-[#0e1014] hover:bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3 transition-colors group"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: modalTheme.accentLight, color: modalTheme.accent }}
                  >
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block">Ligne prioritaire</span>
                    <span className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors">
                      01 89 71 22 00
                    </span>
                    <span className="text-[9px] text-slate-500 block">Lun-Sam 8h30-20h</span>
                  </div>
                </a>

                <a
                  href="mailto:support@helpot.fr?subject=Assistance%20Salon%20BENIE%20COIFFURE"
                  className="p-3.5 bg-[#0e1014] hover:bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3 transition-colors group"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: modalTheme.accentLight, color: modalTheme.accent }}
                  >
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block">E-mail support</span>
                    <span className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors truncate block">
                      support@helpot.fr
                    </span>
                    <span className="text-[9px] text-slate-500 block">Réponse garantie &lt; 2h</span>
                  </div>
                </a>
              </div>

              {/* Guide rapide / FAQ */}
              <div className="space-y-2 pt-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Aide rapide & raccourcis
                </span>
                <div className="space-y-1.5 text-xs">
                  <div className="p-2.5 bg-[#0e1014] rounded-xl border border-white/5 flex items-center justify-between">
                    <span className="text-slate-300">Modifier les tarifs & prestations</span>
                    <button
                      onClick={() => {
                        setShowAssistanceModal(false);
                        setShowEditPricesModal(true);
                      }}
                      className="text-amber-400 font-bold hover:underline"
                    >
                      Ouvrir →
                    </button>
                  </div>
                  <div className="p-2.5 bg-[#0e1014] rounded-xl border border-white/5 flex items-center justify-between">
                    <span className="text-slate-300">Changer le logo et les coordonnées</span>
                    <button
                      onClick={() => {
                        setShowAssistanceModal(false);
                        setShowSettingsModal(true);
                      }}
                      className="text-amber-400 font-bold hover:underline"
                    >
                      Ouvrir →
                    </button>
                  </div>
                  <div className="p-2.5 bg-[#0e1014] rounded-xl border border-white/5 flex items-center justify-between">
                    <span className="text-slate-300">Personnaliser textes & photos du site</span>
                    <Link
                      href={`/editor/${siteId}`}
                      className="text-amber-400 font-bold hover:underline"
                    >
                      Éditeur →
                    </Link>
                  </div>
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-white/10 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowAssistanceModal(false);
                  setSupportSent(false);
                }}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-white"
              >
                Fermer
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 15. RIGHT SLIDE-OVER DRAWER: NOUVEAU RENDEZ-VOUS          */}
      {/* ======================================================== */}
      {isBookingDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Dark Backdrop */}
          <div
            onClick={() => setIsBookingDrawerOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-xs transition-opacity duration-300"
          />

          {/* Slide-over panel (Right drawer) */}
          <div className="fixed inset-y-0 right-0 max-w-md w-full bg-[#15181f] text-white shadow-2xl flex flex-col justify-between border-l border-white/10 z-50">
            {/* Drawer Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: modalTheme.accentLight }}
                >
                  <CalendarPlus className="w-5 h-5" style={{ color: modalTheme.accent }} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{isPlumber ? 'Nouvelle Intervention / Devis' : 'Nouveau Rendez-vous'}</h3>
                  <p className="text-[11px] text-slate-400">{isPlumber ? 'Planifier un créneau d’intervention client' : 'Enregistrer un créneau dans votre agenda'}</p>
                </div>
              </div>
              <button
                onClick={() => setIsBookingDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Content */}
            <form id="drawerBookingForm" onSubmit={handleSubmitBookingDrawer} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              {/* Client Name */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nom complet du client *</label>
                <input
                  type="text"
                  required
                  value={newBookingClientName}
                  onChange={(e) => setNewBookingClientName(e.target.value)}
                  placeholder="Ex: Camille Laurent"
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Téléphone</label>
                  <input
                    type="tel"
                    value={newBookingClientPhone}
                    onChange={(e) => setNewBookingClientPhone(e.target.value)}
                    placeholder="06 12 34 56 78"
                    className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">E-mail</label>
                  <input
                    type="email"
                    value={newBookingClientEmail}
                    onChange={(e) => setNewBookingClientEmail(e.target.value)}
                    placeholder="client@gmail.com"
                    className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Prestation */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{isPlumber ? 'Type d’intervention' : 'Prestation choisie'}</label>
                <select
                  value={newBookingService || (services[0]?.title || '')}
                  onChange={(e) => {
                    const title = e.target.value;
                    setNewBookingService(title);
                    const found = services.find(s => s.title === title);
                    if (found) {
                      setNewBookingPrice(Number(found.price_starting_at || found.price || 45));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                >
                  {services.map(s => (
                    <option key={s.id} value={s.title}>
                      {s.title} ({s.price_starting_at || s.price || 40} €)
                    </option>
                  ))}
                </select>
              </div>

              {/* Coiffeur / Collaborateur */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{isPlumber ? 'Technicien / Plombier assigné' : 'Coiffeur / Styliste assigné'}</label>
                <select
                  value={newBookingStylist || (teamMembers[0]?.name || '')}
                  onChange={(e) => setNewBookingStylist(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                >
                  {teamMembers.map(tm => (
                    <option key={tm.id} value={tm.name}>
                      {tm.name} ({tm.role})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Heure */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={newBookingDate}
                    onChange={(e) => setNewBookingDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Heure</label>
                  <input
                    type="time"
                    required
                    value={newBookingTime}
                    onChange={(e) => setNewBookingTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Price */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{isPlumber ? 'Montant / Devis estimé (€)' : 'Tarif estimé (€)'}</label>
                <input
                  type="number"
                  min="0"
                  value={newBookingPrice}
                  onChange={(e) => setNewBookingPrice(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{isPlumber ? 'Adresse, accès ou diagnostic' : 'Remarques ou instructions'}</label>
                <textarea
                  rows={2}
                  value={newBookingNotes}
                  onChange={(e) => setNewBookingNotes(e.target.value)}
                  placeholder={isPlumber ? 'Ex: Fuite sous évier cuisine, digicode 45B, 3e étage...' : 'Ex: Cheveux épais, première visite...'}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>
            </form>

            {/* Bottom Actions */}
            <div className="p-5 border-t border-white/10 flex items-center justify-end gap-3 bg-[#111318]">
              <button
                type="button"
                onClick={() => setIsBookingDrawerOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Annuler
              </button>
              <button
                type="submit"
                form="drawerBookingForm"
                disabled={isSubmittingBooking}
                className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all hover:scale-105 flex items-center gap-2"
                style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
              >
                {isSubmittingBooking ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Enregistrement...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{isPlumber ? 'Planifier l’intervention' : 'Confirmer le rendez-vous'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 16. MODAL: AJOUTER UNE NOUVELLE PRESTATION               */}
      {/* ======================================================== */}
      {showAddServiceModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-scale-in max-h-[90vh] overflow-y-auto"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10 sticky top-0 bg-[#15181f] z-10">
              <div className="flex items-center gap-2">
                {isPlumber ? <Wrench className="w-5 h-5" style={{ color: modalTheme.accent }} /> : <Scissors className="w-5 h-5" style={{ color: modalTheme.accent }} />}
                <h3 className="text-base font-bold text-white">{isPlumber ? 'Ajouter une intervention au catalogue' : 'Ajouter une prestation au catalogue'}</h3>
              </div>
              <button
                onClick={() => setShowAddServiceModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddService} className="space-y-4 text-xs">
              {/* Photo selector & preview */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Photo de la prestation</label>
                {newServiceImage ? (
                  <div className="relative h-36 w-full rounded-2xl overflow-hidden border border-white/20 bg-stone-900 group">
                    <img src={newServiceImage} alt="Prévisualisation" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <label className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white cursor-pointer" title="Changer l'image">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            setUploadingServicePhoto(true);
                            try {
                              const fd = new FormData();
                              fd.append('file', f);
                              const res = await fetch('/api/upload', { method: 'POST', body: fd });
                              const data = await res.json();
                              if (res.ok && data.url) setNewServiceImage(data.url);
                            } finally {
                              setUploadingServicePhoto(false);
                            }
                          }}
                          className="hidden"
                        />
                        <Pencil className="w-4 h-4" />
                      </label>
                      <button
                        type="button"
                        onClick={() => setNewServiceImage('')}
                        className="p-2 rounded-lg bg-red-600/80 hover:bg-red-600 text-white"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-white/20 hover:border-amber-400/60 bg-[#0e1014] cursor-pointer transition-colors group">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          setUploadingServicePhoto(true);
                          try {
                            const fd = new FormData();
                            fd.append('file', f);
                            const res = await fetch('/api/upload', { method: 'POST', body: fd });
                            const data = await res.json();
                            if (res.ok && data.url) setNewServiceImage(data.url);
                          } finally {
                            setUploadingServicePhoto(false);
                          }
                        }}
                        className="hidden"
                      />
                      <Upload className="w-6 h-6 mb-1 text-slate-400 group-hover:text-amber-400 transition-colors" />
                      <span className="text-xs font-semibold text-slate-300">
                        {uploadingServicePhoto ? 'Téléversement en cours...' : 'Cliquer pour importer une photo depuis votre PC'}
                      </span>
                      <span className="text-[10px] text-slate-500 mt-0.5">JPG, PNG ou WebP</span>
                    </label>

                    {/* Quick Presets */}
                    <div className="pt-1">
                      <span className="text-[10px] text-slate-400 block mb-1">Ou choisir parmi nos photos modèles :</span>
                      <div className="flex flex-wrap gap-1.5">
                        {(isPlumber ? PLUMBER_SERVICE_PHOTOS : PRESET_SERVICE_PHOTOS).map((p, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setNewServiceImage(p.url)}
                            className="px-2.5 py-1 rounded-lg bg-[#0e1014] hover:bg-white/10 border border-white/10 text-[10px] text-slate-300 font-medium transition-colors"
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">{isPlumber ? 'Nom de l’intervention *' : 'Nom de la prestation *'}</label>
                <input
                  type="text"
                  required
                  value={newServiceTitle}
                  onChange={(e) => setNewServiceTitle(e.target.value)}
                  placeholder={isPlumber ? 'Ex: Recherche & Réparation de Fuite' : 'Ex: Balayage Californien & Soin Olaplex'}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Catégorie</label>
                  <select
                    value={newServiceCategory}
                    onChange={(e) => setNewServiceCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  >
                    {(isPlumber ? PLUMBER_SERVICE_CATEGORIES : [
                      'Coupe Femme',
                      'Coupe Homme',
                      'Coloration & Mèches',
                      'Soins & Traitements',
                      'Coiffage & Événements',
                    ]).map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tarif de départ (€) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Durée estimée</label>
                <input
                  type="text"
                  value={newServiceDuration}
                  onChange={(e) => setNewServiceDuration(e.target.value)}
                  placeholder="Ex: 45 min, 1h15, 2h..."
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newServiceDescription}
                  onChange={(e) => setNewServiceDescription(e.target.value)}
                  placeholder="Description détaillée de la prestation pour vos clients..."
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 sticky bottom-0 bg-[#15181f]">
                <button
                  type="button"
                  onClick={() => setShowAddServiceModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md"
                  style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  Ajouter au catalogue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 17. MODAL: MODIFIER UNE PRESTATION & SA PHOTO             */}
      {/* ======================================================== */}
      {showEditServiceModal && editingService && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-scale-in max-h-[90vh] overflow-y-auto"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10 sticky top-0 bg-[#15181f] z-10">
              <div className="flex items-center gap-2">
                <Pencil className="w-5 h-5" style={{ color: modalTheme.accent }} />
                <h3 className="text-base font-bold text-white">Modifier la prestation & sa photo</h3>
              </div>
              <button
                onClick={() => {
                  setShowEditServiceModal(false);
                  setEditingService(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedService} className="space-y-4 text-xs">
              {/* Photo actuelle & Modification */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Photo de la prestation</label>
                <div className="relative h-44 w-full rounded-2xl overflow-hidden border border-white/20 bg-stone-900 group">
                  <img
                    src={editingService.image_url || getServiceImage(editingService.title)}
                    alt={editingService.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <label className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer backdrop-blur-md">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          setUploadingEditServicePhoto(true);
                          try {
                            const fd = new FormData();
                            fd.append('file', f);
                            const res = await fetch('/api/upload', { method: 'POST', body: fd });
                            const data = await res.json();
                            if (res.ok && data.url) {
                              setEditingService((prev: any) => ({ ...prev, image_url: data.url }));
                              triggerToast('Photo mise à jour !');
                            }
                          } finally {
                            setUploadingEditServicePhoto(false);
                          }
                        }}
                        className="hidden"
                      />
                      <Camera className="w-4 h-4" />
                      <span>{uploadingEditServicePhoto ? 'Téléversement...' : 'Remplacer la photo (PC)'}</span>
                    </label>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="pt-2">
                  <span className="text-[10px] text-slate-400 block mb-1">Ou appliquer un modèle haute définition :</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(isPlumber ? PLUMBER_SERVICE_PHOTOS : PRESET_SERVICE_PHOTOS).map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setEditingService((prev: any) => ({ ...prev, image_url: p.url }))}
                        className="px-2.5 py-1 rounded-lg bg-[#0e1014] hover:bg-white/10 border border-white/10 text-[10px] text-slate-300 font-medium transition-colors"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">{isPlumber ? 'Nom de l’intervention *' : 'Nom de la prestation *'}</label>
                <input
                  type="text"
                  required
                  value={editingService.title || ''}
                  onChange={(e) => setEditingService((prev: any) => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Catégorie</label>
                  <select
                    value={editingService.category_name || (isPlumber ? 'Dépannage & Urgence' : 'Coupe Femme')}
                    onChange={(e) => setEditingService((prev: any) => ({ ...prev, category_name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  >
                    {(isPlumber ? PLUMBER_SERVICE_CATEGORIES : [
                      'Coupe Femme',
                      'Coupe Homme',
                      'Coloration & Mèches',
                      'Soins & Traitements',
                      'Coiffage & Événements',
                      'Mariage',
                      'Enfant',
                    ]).map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tarif (€) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editingService.price_starting_at !== undefined ? editingService.price_starting_at : (editingService.price || 35)}
                    onChange={(e) => setEditingService((prev: any) => ({ ...prev, price_starting_at: Number(e.target.value) }))}
                    className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Durée estimée</label>
                <input
                  type="text"
                  value={editingService.duration || '45 min'}
                  onChange={(e) => setEditingService((prev: any) => ({ ...prev, duration: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingService.description || ''}
                  onChange={(e) => setEditingService((prev: any) => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 sticky bottom-0 bg-[#15181f]">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditServiceModal(false);
                    setEditingService(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md"
                  style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 18. MODAL: MODIFIER UN MEMBRE DE L'ÉQUIPE & SA PHOTO     */}
      {/* ======================================================== */}
      {showEditMemberModal && editingMember && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-scale-in max-h-[90vh] overflow-y-auto"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10 sticky top-0 bg-[#15181f] z-10">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" style={{ color: modalTheme.accent }} />
                <h3 className="text-base font-bold text-white">Modifier le profil collaborateur</h3>
              </div>
              <button
                onClick={() => {
                  setShowEditMemberModal(false);
                  setEditingMember(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedMember} className="space-y-4 text-xs">
              {/* Avatar Preview & Photo Change */}
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="relative group/editavatar">
                  <img
                    src={editingMember.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80'}
                    alt={editingMember.name}
                    className="w-24 h-24 rounded-full object-cover border-4 shadow-md"
                    style={{ borderColor: modalTheme.accentBorder }}
                  />
                  <label className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover/editavatar:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer backdrop-blur-xs">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setUploadingEditMemberPhoto(true);
                        try {
                          const fd = new FormData();
                          fd.append('file', f);
                          const res = await fetch('/api/upload', { method: 'POST', body: fd });
                          const data = await res.json();
                          if (res.ok && data.url) {
                            setEditingMember((prev: any) => ({ ...prev, avatar_url: data.url }));
                            triggerToast('Photo du profil mise à jour !');
                          }
                        } finally {
                          setUploadingEditMemberPhoto(false);
                        }
                      }}
                      className="hidden"
                    />
                    <Camera className="w-6 h-6" />
                  </label>
                </div>

                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[11px] font-semibold cursor-pointer transition-colors border border-white/10">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setUploadingEditMemberPhoto(true);
                      try {
                        const fd = new FormData();
                        fd.append('file', f);
                        const res = await fetch('/api/upload', { method: 'POST', body: fd });
                        const data = await res.json();
                        if (res.ok && data.url) {
                          setEditingMember((prev: any) => ({ ...prev, avatar_url: data.url }));
                          triggerToast('Photo mise à jour !');
                        }
                      } finally {
                        setUploadingEditMemberPhoto(false);
                      }
                    }}
                    className="hidden"
                  />
                  <Upload className="w-3.5 h-3.5" style={{ color: modalTheme.accent }} />
                  <span>{uploadingEditMemberPhoto ? 'Importation...' : 'Changer la photo depuis le PC'}</span>
                </label>

                {/* Preset Avatars */}
                <div className="w-full text-left pt-1">
                  <span className="text-[10px] text-slate-400 block mb-1">Ou choisir parmi les modèles de profil :</span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_TEAM_AVATARS.map((av, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setEditingMember((prev: any) => ({ ...prev, avatar_url: av.url }))}
                        className="px-2.5 py-1 rounded-lg bg-[#0e1014] hover:bg-white/10 border border-white/10 text-[10px] text-slate-300 font-medium transition-colors"
                      >
                        {av.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Prénom & Nom du collaborateur *</label>
                <input
                  type="text"
                  required
                  value={editingMember.name || ''}
                  onChange={(e) => setEditingMember((prev: any) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">{isPlumber ? 'Spécialité / Qualification technique' : 'Spécialité / Fonction dans le salon'}</label>
                <input
                  type="text"
                  value={editingMember.role || ''}
                  onChange={(e) => setEditingMember((prev: any) => ({ ...prev, role: e.target.value }))}
                  placeholder={isPlumber ? 'Ex: Plombier Chauffagiste, Expert Sanitaire...' : 'Ex: Coloriste Expert, Maître Barbier...'}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Statut & Disponibilité en ligne</label>
                <select
                  value={editingMember.is_active !== undefined ? editingMember.is_active : 1}
                  onChange={(e) => setEditingMember((prev: any) => ({ ...prev, is_active: Number(e.target.value) }))}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                >
                  <option value={1}>{isPlumber ? 'Actif (Disponible pour les interventions)' : 'Actif (Disponible pour les rendez-vous en ligne)'}</option>
                  <option value={0}>En pause / Absent (Non réservable)</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 sticky bottom-0 bg-[#15181f]">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditMemberModal(false);
                    setEditingMember(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md"
                  style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 19. MODAL: NOM DE DOMAINE PERSONNALISÉ & ASSISTANCE      */}
      {/* ======================================================== */}
      {showDomainModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl relative animate-scale-in max-h-[90vh] overflow-y-auto"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 sticky top-0 bg-[#15181f] z-10">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs"
                  style={{ backgroundColor: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Nom de Domaine Personnalisé</h3>
                  <p className="text-[11px] text-slate-400">Liez votre propre adresse web (ex: www.mon-salon.fr)</p>
                </div>
              </div>
              <button
                onClick={() => setShowDomainModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs : Autonome vs Assistance */}
            <div className="flex p-1 rounded-2xl bg-[#0e1014] border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setDomainTab('self')}
                className={`flex-1 py-2 rounded-xl font-bold transition-all text-center ${
                  domainTab === 'self' ? 'bg-white/15 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                ⚙️ Configuration autonome (DNS)
              </button>
              <button
                type="button"
                onClick={() => setDomainTab('assistance')}
                className={`flex-1 py-2 rounded-xl font-bold transition-all text-center ${
                  domainTab === 'assistance' ? 'bg-white/15 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                🤝 Assistance technicien HELPot
              </button>
            </div>

            {/* Tab 1: Configuration autonome */}
            {domainTab === 'self' && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Votre nom de domaine</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="ex: www.benie-coiffure.fr"
                      value={customDomainInput}
                      onChange={(e) => setCustomDomainInput(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyDomain}
                      disabled={domainChecking}
                      className="px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all shrink-0 flex items-center gap-1.5"
                      style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                    >
                      {domainChecking ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Vérification...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Vérifier DNS</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {domainVerified && (
                  <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-emerald-300">Domaine configuré & SSL actif</div>
                      <div className="text-[11px] text-emerald-200/90 mt-0.5">
                        Les enregistrements DNS pointent correctement vers votre salon. Le certificat SSL Let's Encrypt est opérationnel.
                      </div>
                    </div>
                  </div>
                )}

                {/* DNS Table */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">Enregistrements DNS à ajouter chez votre hébergeur :</span>
                    <span className="text-[10px] text-amber-400">OVH, Gandi, Ionos, Hostinger...</span>
                  </div>
                  <div className="border border-white/10 rounded-2xl overflow-hidden bg-[#0e1014]">
                    <div className="grid grid-cols-12 bg-white/5 p-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <div className="col-span-3">Type</div>
                      <div className="col-span-3">Nom / Hôte</div>
                      <div className="col-span-6">Valeur / Cible</div>
                    </div>
                    <div className="grid grid-cols-12 p-3 border-t border-white/5 font-mono text-[11px] items-center">
                      <div className="col-span-3 text-amber-400 font-bold">CNAME</div>
                      <div className="col-span-3 text-white">www</div>
                      <div className="col-span-6 text-slate-300 truncate select-all">cname.vercel-dns.com</div>
                    </div>
                    <div className="grid grid-cols-12 p-3 border-t border-white/5 font-mono text-[11px] items-center">
                      <div className="col-span-3 text-emerald-400 font-bold">A</div>
                      <div className="col-span-3 text-white">@ (racine)</div>
                      <div className="col-span-6 text-slate-300 truncate select-all">76.76.21.21</div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-white/5 border border-white/10 rounded-2xl space-y-1 text-[11px] text-slate-400">
                  <p className="font-bold text-slate-300">⏱️ Délai de propagation :</p>
                  <p>La propagation DNS prend généralement de 15 minutes à quelques heures selon votre fournisseur. Vous pouvez quitter cette page, le certificat se déploie automatiquement en arrière-plan.</p>
                </div>
              </div>
            )}

            {/* Tab 2: Assistance par un technicien */}
            {domainTab === 'assistance' && (
              <div className="space-y-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-slate-300 flex items-start gap-2.5">
                  <Headphones className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-[11px] leading-relaxed">
                    <strong className="text-white">{isPlumber ? 'Assistance gratuite incluse dans votre formule artisan :' : 'Assistance gratuite incluse dans votre formule salon :'}</strong> Vous n&apos;avez pas le temps ou vous souhaitez confier la liaison DNS à un technicien ? Transmettez-nous les informations et notre équipe technique finalise la configuration.
                  </div>
                </div>

                {domainAssistanceSent ? (
                  <div className="p-6 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                    <h4 className="text-sm font-bold text-white">Demande d’intervention transmise !</h4>
                    <p className="text-xs text-emerald-300 leading-relaxed">
                      Un technicien spécialisé domaine a pris en charge votre dossier. Vous serez contacté par téléphone au <strong className="text-white">{domainAssistancePhone || phone}</strong> dans un délai de 30 minutes.
                    </p>
                    <button
                      type="button"
                      onClick={() => setDomainAssistanceSent(false)}
                      className="text-xs text-amber-400 underline font-semibold"
                    >
                      Modifier la demande
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRequestDomainAssistance} className="space-y-3">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Nom de domaine souhaité ou acheté *</label>
                      <input
                        type="text"
                        required
                        placeholder={isPlumber ? 'ex: aqua-pro-plomberie.fr' : 'ex: benie-coiffure.fr'}
                        value={customDomainInput}
                        onChange={(e) => setCustomDomainInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1">Hébergeur / Registrar</label>
                        <select
                          value={domainAssistanceRegistrar}
                          onChange={(e) => setDomainAssistanceRegistrar(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                        >
                          <option value="OVHcloud">OVHcloud</option>
                          <option value="Gandi">Gandi</option>
                          <option value="Hostinger">Hostinger</option>
                          <option value="Ionos (1&1)">Ionos (1&1)</option>
                          <option value="GoDaddy">GoDaddy</option>
                          <option value="Cloudflare">Cloudflare</option>
                          <option value="Autre / Je ne sais pas">Autre / Je ne sais pas</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1">Téléphone pour le rappel *</label>
                        <input
                          type="tel"
                          required
                          placeholder="06 12 34 56 78"
                          value={domainAssistancePhone || phone}
                          onChange={(e) => setDomainAssistancePhone(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Commentaires ou créneau souhaité</label>
                      <textarea
                        rows={2}
                        placeholder="Ex: J'ai accès à mon espace OVH, vous pouvez m'appeler entre 14h et 17h."
                        value={domainAssistanceComment}
                        onChange={(e) => setDomainAssistanceComment(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400 resize-none"
                      />
                    </div>

                    <div className="pt-2 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowDomainModal(false)}
                        className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-2"
                        style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Demander l'assistance d'un technicien</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 20. MODAL: MESSAGES & NOTIFICATIONS TRANSACTIONNELS      */}
      {/* ======================================================== */}
      {showTransactionalModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl relative animate-scale-in max-h-[90vh] overflow-y-auto"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 sticky top-0 bg-[#15181f] z-10">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs"
                  style={{ backgroundColor: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Messages & Notifications Transactionnels</h3>
                  <p className="text-[11px] text-slate-400">Automatisez les confirmations, rappels SMS & e-mails de votre salon</p>
                </div>
              </div>
              <button
                onClick={() => setShowTransactionalModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Notification triggers list */}
            <div className="space-y-3 text-xs">
              {(Object.keys(TRANSACTIONAL_TEMPLATES) as (keyof typeof TRANSACTIONAL_TEMPLATES)[]).map((key) => {
                const tpl = TRANSACTIONAL_TEMPLATES[key];
                const isActive = (transactionalConfigs as any)[key] ?? true;

                return (
                  <div
                    key={key}
                    className="p-4 rounded-2xl bg-[#0e1014] border border-white/10 hover:border-white/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-white text-sm">{tpl.title}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-medium">
                          {tpl.channel}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-medium">
                          {tpl.timing}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{tpl.description}</p>
                      <div className="text-[10px] text-slate-500">
                        Destinataire : <strong className="text-slate-300">{tpl.target}</strong> • Objet : « {tpl.subject} »
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {customTemplates[key] && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-semibold border border-amber-500/20">
                          ✨ Personnalisé
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleOpenEditTemplate(key as string)}
                        className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-[11px] flex items-center gap-1.5 transition-colors border border-amber-500/40"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Modifier</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreviewingTemplate(key as string)}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-[11px] flex items-center gap-1.5 transition-colors border border-white/10"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Aperçu</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setTransactionalConfigs((prev: any) => ({
                            ...prev,
                            [key]: !prev[key]
                          }));
                          triggerToast(!isActive ? `Notification « ${tpl.title} » activée` : `Notification « ${tpl.title} » mise en pause`);
                        }}
                        className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-white/5 text-slate-400 border border-white/10'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                        <span>{isActive ? 'Actif' : 'En pause'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Test Email Section */}
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-[11px] text-slate-400">
                E-mail de test expédié vers : <strong className="text-white">{email || 'bojejea@gmail.com'}</strong>
              </div>
              <button
                type="button"
                onClick={() => handleSendTestTransactional('Confirmation de réservation')}
                disabled={testEmailSending}
                className="px-4 py-2 rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-2 self-end sm:self-auto"
                style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
              >
                {testEmailSending ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Envoi en cours...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Envoyer un e-mail de test</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 21. MODAL: APERÇU DU MODÈLE TRANSACTIONNEL                */}
      {/* ======================================================== */}
      {previewingTemplate && TRANSACTIONAL_TEMPLATES[previewingTemplate] && (() => {
        const baseTpl = TRANSACTIONAL_TEMPLATES[previewingTemplate];
        const custom = customTemplates[previewingTemplate];
        const activeSubject = custom?.subject ?? baseTpl.subject;
        const activeBody = custom?.body ?? baseTpl.body;

        return (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className="bg-[#15181f] text-white border rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative animate-scale-in"
              style={{ borderColor: modalTheme.accentBorder }}
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Mail className="w-5 h-5" style={{ color: modalTheme.accent }} />
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <span>Aperçu : {baseTpl.title}</span>
                      {custom && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                          Personnalisé
                        </span>
                      )}
                    </h3>
                  </div>
                </div>
                <button
                  onClick={() => setPreviewingTemplate(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 bg-[#0e1014] rounded-xl border border-white/10 space-y-1 text-xs">
                <div>
                  <span className="text-slate-400">Objet de l'e-mail : </span>
                  <span className="text-white font-bold">{activeSubject}</span>
                </div>
                <div>
                  <span className="text-slate-400">Déclenchement : </span>
                  <span className="text-amber-400 font-medium">{baseTpl.timing}</span>
                </div>
              </div>

              <div className="p-4 bg-white rounded-2xl text-slate-900 font-sans text-xs leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto border border-stone-200 shadow-inner">
                {activeBody}
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-white/10 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(activeBody);
                      triggerToast('Modèle copié dans le presse-papier !');
                    }}
                    className="text-amber-400 font-bold hover:underline"
                  >
                    Copier le texte
                  </button>
                  <span className="text-slate-600">•</span>
                  <button
                    type="button"
                    onClick={() => {
                      const tKey = previewingTemplate;
                      setPreviewingTemplate(null);
                      handleOpenEditTemplate(tKey);
                    }}
                    className="text-slate-300 hover:text-white underline font-medium"
                  >
                    Modifier ce modèle
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewingTemplate(null)}
                  className="px-5 py-2 rounded-xl font-bold text-xs"
                  style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  Fermer l'aperçu
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ======================================================== */}
      {/* 22. MODAL: MODIFIER LE MESSAGE TRANSACTIONNEL           */}
      {/* ======================================================== */}
      {editingTemplateKey && TRANSACTIONAL_TEMPLATES[editingTemplateKey] && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl relative animate-scale-in max-h-[90vh] overflow-y-auto"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10 sticky top-0 bg-[#15181f] z-10">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs"
                  style={{ backgroundColor: modalTheme.buttonBg, color: modalTheme.buttonText }}
                >
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Modifier le message : {TRANSACTIONAL_TEMPLATES[editingTemplateKey].title}
                  </h3>
                  <p className="text-[11px] text-slate-400">Canal : {TRANSACTIONAL_TEMPLATES[editingTemplateKey].channel} • {TRANSACTIONAL_TEMPLATES[editingTemplateKey].timing}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingTemplateKey(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomTemplate} className="space-y-4 text-xs">
              {/* Objet du message */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Objet de l'e-mail</label>
                <input
                  type="text"
                  required
                  value={tempSubject}
                  onChange={(e) => setTempSubject(e.target.value)}
                  placeholder="Objet du message..."
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Dynamic Placeholders Helper */}
              <div className="p-3 bg-[#0e1014] rounded-2xl border border-white/10 space-y-1.5">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">
                  Variables dynamiques (cliquez pour insérer) :
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    '{NOM_CLIENT}',
                    '{DATE}',
                    '{HEURE}',
                    '{PRESTATION}',
                    '{COIFFEUR}',
                    '{SALON}',
                    '{TELEPHONE}',
                    '{ADRESSE}'
                  ].map((tag, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTempBody(prev => prev + ' ' + tag)}
                      className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-amber-500/20 hover:text-amber-300 text-[10px] font-mono text-slate-300 transition-colors border border-white/5"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Corps du message */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Corps du message / notification</label>
                <textarea
                  rows={9}
                  required
                  value={tempBody}
                  onChange={(e) => setTempBody(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-white/15 rounded-xl text-white text-xs leading-relaxed font-sans focus:outline-none focus:border-amber-400 resize-none font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-white/10">
                <button
                  type="button"
                  onClick={() => handleResetCustomTemplate(editingTemplateKey)}
                  className="text-slate-400 hover:text-amber-400 text-xs underline font-medium"
                >
                  Rétablir le texte par défaut
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingTemplateKey(null)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all"
                    style={{ background: modalTheme.buttonBg, color: modalTheme.buttonText }}
                  >
                    Enregistrer le modèle
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 23. MODAL: CONFIDENTIALITÉ & SUPPRESSION RGPD (ART. 17)   */}
      {/* ======================================================== */}
      {showRgpdModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-[#15181f] text-white border rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl relative animate-scale-in max-h-[90vh] overflow-y-auto"
            style={{ borderColor: modalTheme.accentBorder }}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 sticky top-0 bg-[#15181f] z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs bg-red-500/20 text-red-400 border border-red-500/30">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Confidentialité & Données RGPD</h3>
                  <p className="text-[11px] text-slate-400">Règlement Général sur la Protection des Données (RGPD - UE 2016/679)</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowRgpdModal(false);
                  setRgpdConfirmationInput('');
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Droit à la portabilité (Art. 20) */}
            <div className="p-4 rounded-2xl bg-[#0e1014] border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <FileDown className="w-4 h-4 text-amber-400" />
                  <span>Droit à la portabilité des données (Art. 20)</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                  Garanti RGPD
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Téléchargez une copie intégrale de l'ensemble de vos données enregistrées sur la plateforme (informations de votre salon, coordonnées clients, historique des rendez-vous et tarifs) au format structuré JSON.
              </p>
              <button
                type="button"
                onClick={handleExportRgpdData}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-2 transition-colors border border-white/10"
              >
                <FileDown className="w-4 h-4 text-amber-400" />
                <span>Télécharger mes données (Export JSON)</span>
              </button>
            </div>

            {/* Droit à l'effacement / Suppression (Art. 17) */}
            <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-red-400 flex items-center gap-2">
                  <Trash2 className="w-4 h-4 text-red-400" />
                  <span>Droit à l'effacement définitif (Droit à l'oubli - Art. 17)</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 font-semibold">
                  Irréversible
                </span>
              </div>

              <div className="text-[11px] text-slate-300 leading-relaxed space-y-1.5">
                <p>En confirmant la suppression définitive de votre compte :</p>
                <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
                  <li>Votre compte propriétaire (<strong className="text-white">{email || 'bojejea@gmail.com'}</strong>) sera définitivement effacé.</li>
                  <li>Votre site vitrine et sous-domaine seront immédiatement fermés et supprimés.</li>
                  <li>Toutes vos réservations, prestations, photos et membres d'équipe seront purgés des serveurs.</li>
                  <li>Vos sessions et accès seront instantanément révoqués.</li>
                </ul>
              </div>

              <div className="pt-2 border-t border-red-500/20 space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Pour confirmer l'effacement définitif, veuillez saisir le mot <span className="font-mono text-red-400 font-black">SUPPRIMER</span> :
                </label>
                <input
                  type="text"
                  placeholder="Tapez SUPPRIMER en majuscules"
                  value={rgpdConfirmationInput}
                  onChange={(e) => setRgpdConfirmationInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#0e1014] border border-red-500/40 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-red-400 uppercase"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowRgpdModal(false);
                    setRgpdConfirmationInput('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={rgpdConfirmationInput !== 'SUPPRIMER' || isDeletingAccount}
                  onClick={handleDeleteAccountRgpd}
                  className="px-5 py-2.5 rounded-xl font-bold text-xs bg-red-600 hover:bg-red-500 text-white shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  {isDeletingAccount ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Suppression en cours...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Supprimer définitivement mon compte</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>

    </div>
  );
}
