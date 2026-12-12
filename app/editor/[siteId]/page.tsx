'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
  RotateCw,
  RefreshCw,
  Save,
  Send,
  Plus,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  ChevronUp,
  ChevronDown,
  Sliders,
  Check,
  Layers,
  Palette,
  ExternalLink,
  Sparkles,
  X,
  FileText,
  AlertCircle,
  Scissors,
  Wrench,
  Calendar,
  Clock,
  User,
  Settings,
  Globe,
  Share2,
  Type,
  Layout,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Maximize2,
  ChevronRight,
  PlusCircle,
  CheckCircle,
  ShieldCheck,
  Star,
  Pencil,
  ShoppingBag,
  Mail,
  Home,
  Phone
} from 'lucide-react';
import SectionRenderer from '@/components/editor/SectionRenderer';
import ImageFrameControl from '@/components/editor/ImageFrameControl';
import ButtonLinkControl from '@/components/editor/ButtonLinkControl';
import StorefrontCartShell from '@/components/ecommerce/StorefrontCartShell';
import {
  FAHRRAD_DEFAULT_HERO_SLIDES,
  FAHRRAD_DEFAULT_CATEGORIES,
  CYCLE_STORE_HERO_SLIDE_2
} from '@/lib/fahrrad-catalog';

type ActiveNavTab = 'layouts' | 'pages' | 'theme' | 'salon' | 'settings';

const EDITOR_FONT_OPTIONS = [
  { value: 'Playfair Display', label: 'Playfair Display (Serif Luxe)' },
  { value: 'Cormorant Garamond', label: 'Cormorant Garamond (Prestige)' },
  { value: 'Lora', label: 'Lora (Éditorial)' },
  { value: 'Montserrat', label: 'Montserrat (Moderne & Artisan)' },
  { value: 'Outfit', label: 'Outfit (Contemporain)' },
  { value: 'Poppins', label: 'Poppins (Géométrique)' },
  { value: 'Inter', label: 'Inter (Sans-Serif Épuré)' },
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Design Clean)' }
];

const DEFAULT_PLUMBER_SERVICES = [
  {
    id: 'srv-plumb-1',
    title: 'Dépannage plomberie',
    icon: 'Wrench',
    price_starting_at: 79,
    duration: 'Intervention 1h',
    description: 'Fuites, canalisations et réparations.',
    image_url: '/images/plombier/service-depannage.png'
  },
  {
    id: 'srv-plumb-2',
    title: 'Installation sanitaire',
    icon: 'Droplets',
    price_starting_at: 120,
    duration: '2h',
    description: 'Lavabos, douches et robinetterie.',
    image_url: '/images/plombier/service-sanitaire.png'
  },
  {
    id: 'srv-plumb-3',
    title: 'Chauffe-eau',
    icon: 'Flame',
    price_starting_at: 290,
    duration: 'Demi-journée',
    description: 'Installation et remplacement.',
    image_url: '/images/plombier/service-chauffe-eau.png'
  },
  {
    id: 'srv-plumb-4',
    title: 'Chauffage',
    icon: 'Thermometer',
    price_starting_at: 110,
    duration: '1h 30',
    description: 'Entretien et installation.',
    image_url: '/images/plombier/service-chauffage.png'
  }
];

const DEFAULT_PLUMBER_REVIEWS = [
  {
    id: 'rev-plumb-1',
    author_name: 'Sophie Martin',
    rating: 5,
    comment: 'Intervention rapide et travail impeccable. Je recommande vivement !',
    avatar_url: '/images/plombier/client-house.png'
  },
  {
    id: 'rev-plumb-2',
    author_name: 'Thomas Dubois',
    rating: 5,
    comment: 'Très professionnel, prix raisonnable et conseils au top.',
    avatar_url: '/images/plombier/client-house.png'
  },
  {
    id: 'rev-plumb-3',
    author_name: 'Isabelle Bernard',
    rating: 5,
    comment: 'Un vrai professionnel, à l’écoute et très efficace.',
    avatar_url: '/images/plombier/client-house.png'
  }
];

const DEFAULT_SALON_REVIEWS = [
  {
    id: 'rev-salon-1',
    author_name: 'Marie D.',
    rating: 5,
    comment: 'Un salon exceptionnel ! Une équipe au top et un résultat magnifique.',
    avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'rev-salon-2',
    author_name: 'Thomas R.',
    rating: 5,
    comment: 'Accueil chaleureux et coiffure parfaite. Je recommande vivement !',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'rev-salon-3',
    author_name: 'Isabelle L.',
    rating: 5,
    comment: 'Le meilleur salon de la ville. Merci pour votre professionnalisme.',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
  }
];

function VisualEditorContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const siteId = params.siteId as string;
  const initialPageId = searchParams.get('pageId');

  // Loading & site state
  const [loading, setLoading] = useState(true);
  const [site, setSite] = useState<any>(null);
  const isPlumberSite = site?.template_id === 'tpl-aqua-pro-plombier';
  const isFahrradSite = site?.template_id === 'tpl-fahrrad-franke';
  const [pages, setPages] = useState<any[]>([]);
  const [currentPageId, setCurrentPageId] = useState<string>('');

  // Sections AST state for active page
  const [sections, setSections] = useState<any[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);

  // Responsive mode & Zoom (like screenshot: 1450 PX / 100%)
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [isPreviewOnly, setIsPreviewOnly] = useState<boolean>(false);

  // Left dock navigation
  const [activeNavTab, setActiveNavTab] = useState<ActiveNavTab>('layouts');
  const [layoutsSubTab, setLayoutsSubTab] = useState<'layouts' | 'pages'>('layouts');
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const globalSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const themeSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Palette Inspector sub-tab: 'design' | 'content' | 'settings' | 'global'
  const [inspectorTab, setInspectorTab] = useState<'design' | 'content' | 'settings' | 'global'>('content');

  // Salon module subtab: 'services' | 'team' | 'hours' | 'bookings'
  const [salonModuleTab, setSalonModuleTab] = useState<'services' | 'team' | 'hours' | 'bookings'>('services');

  // Undo / Redo history stacks
  const [history, setHistory] = useState<any[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Save & Autosave status
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'dirty'>('saved');
  const [lastSavedSections, setLastSavedSections] = useState<any[]>([]);
  const [savedCheckpoints, setSavedCheckpoints] = useState<any[]>([]);
  const [lastPublishedInfo, setLastPublishedInfo] = useState<any>(null);
  const [isSavesMenuOpen, setIsSavesMenuOpen] = useState(false);
  const [isRestoringSave, setIsRestoringSave] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const autosaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const latestSectionsRef = useRef<any[]>([]);
  latestSectionsRef.current = sections;
  const latestSiteRef = useRef<any>(null);
  latestSiteRef.current = site;

  // Modals
  const [isAddPageModalOpen, setIsAddPageModalOpen] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');

  // Advanced Per-Page Settings & SEO Editor state
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [pageEditDraft, setPageEditDraft] = useState<{
    title: string;
    slug: string;
    is_published: boolean;
    seo_title: string;
    seo_description: string;
  }>({ title: '', slug: '', is_published: true, seo_title: '', seo_description: '' });
  const [savingPageMeta, setSavingPageMeta] = useState(false);

  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [publishSuccessData, setPublishSuccessData] = useState<any>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Initial Load of Site & Pages
  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        const res = await fetch(`/api/sites/${siteId}`, {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' }
        });
        const data = await res.json();
        if (!res.ok) {
          router.push('/dashboard');
          return;
        }

        latestSiteRef.current = data.site;
        setSite(data.site);
        setPages(data.pages || []);

        const targetPage = initialPageId && data.pages.some((p: any) => p.id === initialPageId)
          ? initialPageId
          : data.pages[0]?.id;

        if (targetPage) {
          setCurrentPageId(targetPage);
          await loadPageSections(targetPage);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [siteId, router, initialPageId]);

  // Load sections & saved checkpoints for selected page (always bypass cache to ensure latest saved version)
  const loadPageSections = async (pageId: string) => {
    try {
      const res = await fetch(`/api/sites/${siteId}/pages/${pageId}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' }
      });
      const data = await res.json();
      if (res.ok) {
        const secs = data.sections || [];
        const saves = Array.isArray(data.saves) ? data.saves : [];
        latestSectionsRef.current = secs;
        setSections(secs);
        setSavedCheckpoints(saves);
        setLastPublishedInfo(data.lastPublished || null);
        setCloudSyncError(data.cloudSync?.error || null);
        // Set lastSavedSections to the most recent explicit checkpoint (or loaded sections if none)
        const latestCheckpointSecs = saves[0]?.sections || secs;
        setLastSavedSections(JSON.parse(JSON.stringify(latestCheckpointSecs)));
        setHistory([secs]);
        setHistoryIndex(0);
        setSelectedSectionId(secs[0]?.id || null);
        setSaveStatus('saved');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSwitchPage = async (pageId: string) => {
    if (pageId === currentPageId) return;
    if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);
    setIsSavesMenuOpen(false);
    setCurrentPageId(pageId);
    await loadPageSections(pageId);
  };

  // State mutator with history tracking and autosave debounce (autosave saves draft WITHOUT overwriting manual checkpoints)
  const updateSectionsState = (newSections: any[], saveImmediately = false) => {
    latestSectionsRef.current = newSections;
    setSections(newSections);
    setSaveStatus('dirty');

    const newHist = history.slice(0, historyIndex + 1);
    newHist.push(newSections);
    setHistory(newHist);
    setHistoryIndex(newHist.length - 1);

    if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);

    if (saveImmediately) {
      savePageSections(newSections, 'autosave');
    } else {
      autosaveTimeoutRef.current = setTimeout(() => {
        savePageSections(newSections, 'autosave');
      }, 1200);
    }
  };

  // Save sections to backend ('manual' creates a real checkpoint for "Dernière sauvegarde"; 'autosave' saves working draft only)
  const savePageSections = async (
    secsToSave?: any[],
    mode: 'manual' | 'autosave' | 'restore' = 'manual',
    customLabel?: string,
    overrideTheme?: any
  ): Promise<boolean> => {
    const dataToSave = secsToSave || latestSectionsRef.current || sections;
    if (!currentPageId || !dataToSave) return false;
    setSaveStatus('saving');
    try {
      const currentTheme = overrideTheme || latestSiteRef.current?.globalTheme;
      const res = await fetch(`/api/sites/${siteId}/pages/${currentPageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sections: dataToSave,
          mode,
          label: customLabel,
          globalTheme: mode !== 'autosave' ? currentTheme : undefined
        })
      });
      const data = await res.json();
      if (res.ok) {
        setSaveStatus('saved');
        if (data.cloudSync !== undefined) {
          setCloudSyncError(data.cloudSync?.error || null);
        }
        if (Array.isArray(data.saves)) {
          setSavedCheckpoints(data.saves);
          if (data.saves[0]?.sections) {
            setLastSavedSections(JSON.parse(JSON.stringify(data.saves[0].sections)));
          }
        } else if (mode === 'manual') {
          setLastSavedSections(JSON.parse(JSON.stringify(dataToSave)));
        }
        if (mode === 'manual') {
          showToast('Modifications enregistrées !');
        }
        return true;
      } else {
        setSaveStatus('dirty');
        showToast(data.error || 'Erreur lors de l’enregistrement');
        return false;
      }
    } catch {
      setSaveStatus('dirty');
      showToast('Erreur réseau lors de l’enregistrement');
      return false;
    }
  };

  // Explicit manual save (sequentially saves global theme/company/SEO AND current page checkpoint without SQLite transaction lock collisions)
  const handleManualSave = async () => {
    if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);
    if (themeSaveTimeoutRef.current) clearTimeout(themeSaveTimeoutRef.current);
    if (globalSaveTimeoutRef.current) clearTimeout(globalSaveTimeoutRef.current);
    const currentSecs = latestSectionsRef.current || sections;
    const currentSite = latestSiteRef.current || site;
    const metaOk = await saveSiteData(
      currentSite?.globalTheme,
      currentSite?.companyInfo,
      undefined,
      currentSite?.seoMeta,
      currentSite?.name,
      true
    );
    const secOk = await savePageSections(
      currentSecs,
      'manual',
      'Sauvegarde manuelle',
      currentSite?.globalTheme
    );
    if (metaOk && secOk) {
      showToast('Sauvegarde enregistrée ! Vous pourrez y revenir à tout moment.');
    }
  };

  // Helper to compare two section arrays cleanly
  const areSectionsEqual = (a: any[], b: any[]) => {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    const normalize = (arr: any[]) =>
      arr.map((s) => ({
        id: s.id,
        type: s.type,
        name: s.name,
        is_hidden: Boolean(s.is_hidden),
        settings: s.settings || {},
        styles: s.styles || {}
      }));
    return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
  };

  // Restore a specific checkpoint (persisted both in canvas AND in DB/Turso!)
  const handleRestoreCheckpoint = async (checkpoint: any) => {
    if (!checkpoint || !Array.isArray(checkpoint.sections) || checkpoint.sections.length === 0) {
      showToast('Sauvegarde invalide ou vide');
      return;
    }

    setIsRestoringSave(true);
    try {
      if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);
      const restored = JSON.parse(JSON.stringify(checkpoint.sections));
      latestSectionsRef.current = restored;
      setSections(restored);
      setHistory([restored]);
      setHistoryIndex(0);
      if (restored[0]?.id && !restored.some((s: any) => s.id === selectedSectionId)) {
        setSelectedSectionId(restored[0].id);
      }

      // Restore global theme if recorded in that checkpoint
      let restoredTheme = latestSiteRef.current?.globalTheme;
      if (checkpoint.globalTheme && typeof checkpoint.globalTheme === 'object') {
        restoredTheme = checkpoint.globalTheme;
        const updatedSite = { ...(latestSiteRef.current || site), globalTheme: restoredTheme };
        latestSiteRef.current = updatedSite;
        setSite(updatedSite);
      }

      // Persist the restored version immediately to DB & Turso
      const ok = await savePageSections(restored, 'restore', undefined, restoredTheme);
      setIsSavesMenuOpen(false);
      if (ok) {
        const formattedTime = checkpoint.created_at
          ? new Date(checkpoint.created_at).toLocaleString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          })
          : '';
        showToast(`Sauvegarde « ${checkpoint.label || 'Dernière sauvegarde'} »${formattedTime ? ` (${formattedTime})` : ''} rétablie !`);
      }
    } finally {
      setIsRestoringSave(false);
    }
  };

  // Quick revert to the most relevant previous saved checkpoint
  const handleRevertToLastSave = async () => {
    const currentSecs = latestSectionsRef.current || sections;
    let targetCheckpoint: any = null;

    if (savedCheckpoints.length > 0) {
      // If current canvas differs from the latest save, revert to savedCheckpoints[0]
      // Otherwise revert to savedCheckpoints[1] (the save before the current one)
      if (!areSectionsEqual(currentSecs, savedCheckpoints[0].sections)) {
        targetCheckpoint = savedCheckpoints[0];
      } else if (savedCheckpoints.length > 1) {
        targetCheckpoint = savedCheckpoints[1];
      } else {
        targetCheckpoint = savedCheckpoints[0];
      }
    } else if (lastSavedSections && lastSavedSections.length > 0) {
      targetCheckpoint = {
        id: 'local-last-save',
        label: 'Dernière sauvegarde',
        sections: lastSavedSections,
        created_at: null
      };
    }

    if (!targetCheckpoint) {
      showToast('Aucune sauvegarde disponible pour cette page');
      return;
    }

    if (areSectionsEqual(currentSecs, targetCheckpoint.sections)) {
      showToast('Vous êtes déjà sur la dernière version sauvegardée.');
      setIsSavesMenuOpen(false);
      return;
    }

    await handleRestoreCheckpoint(targetCheckpoint);
  };

  // Save Global Theme / Salon Business Data (never wipes services unless explicitly passed)
  const saveSiteData = async (
    updatedTheme?: any,
    updatedCompany?: any,
    updatedServices?: any,
    updatedSeo?: any,
    updatedName?: string,
    silent = false
  ): Promise<boolean> => {
    try {
      const currentSite = latestSiteRef.current || site;
      if (!silent) setSaveStatus('saving');
      const payload: Record<string, any> = {
        globalTheme: updatedTheme || currentSite?.globalTheme,
        companyInfo: updatedCompany || currentSite?.companyInfo,
        seoMeta: updatedSeo || currentSite?.seoMeta,
        name: updatedName || currentSite?.name
      };
      if (Array.isArray(updatedServices)) {
        payload.services = updatedServices;
      }
      const res = await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (data?.cloudSync !== undefined) {
        setCloudSyncError(data.cloudSync?.error || null);
      }
      if (res.ok) {
        if (!silent) {
          setSaveStatus('saved');
          showToast('Paramètres enregistrés avec succès !');
        }
        return true;
      }
      setSaveStatus('dirty');
      showToast(data?.error || 'Erreur lors de la sauvegarde des paramètres');
      return false;
    } catch {
      setSaveStatus('dirty');
      showToast('Erreur réseau lors de la sauvegarde des paramètres');
      return false;
    }
  };

  // Undo action
  const handleUndo = () => {
    if (historyIndex > 0) {
      const targetSecs = history[historyIndex - 1];
      latestSectionsRef.current = targetSecs;
      setSections(targetSecs);
      setHistoryIndex(historyIndex - 1);
      savePageSections(targetSecs, 'autosave');
    }
  };

  // Redo action
  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const targetSecs = history[historyIndex + 1];
      latestSectionsRef.current = targetSecs;
      setSections(targetSecs);
      setHistoryIndex(historyIndex + 1);
      savePageSections(targetSecs, 'autosave');
    }
  };

  // Section actions
  const moveSection = (index: number, direction: 'up' | 'down') => {
    const current = latestSectionsRef.current || sections;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= current.length) return;

    const copy = [...current];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    updateSectionsState(copy, true);
  };

  const toggleHideSection = (secId: string) => {
    const current = latestSectionsRef.current || sections;
    const updated = current.map((s: any) => s.id === secId ? { ...s, is_hidden: !s.is_hidden } : s);
    updateSectionsState(updated);
  };

  const duplicateSection = (secId: string) => {
    const current = latestSectionsRef.current || sections;
    const idx = current.findIndex((s: any) => s.id === secId);
    if (idx === -1) return;
    const original = current[idx];
    const cloned = {
      ...original,
      id: `sec-${currentPageId}-${Date.now()}`,
      name: `${original.name} (Copie)`,
      settings: JSON.parse(JSON.stringify(original.settings || {})),
      styles: JSON.parse(JSON.stringify(original.styles || {}))
    };
    const copy = [...current];
    copy.splice(idx + 1, 0, cloned);
    updateSectionsState(copy, true);
    handleSelectSection(cloned.id);
    showToast('Section dupliquée !');
  };

  const deleteSection = (secId: string) => {
    const current = latestSectionsRef.current || sections;
    if (current.length <= 1) {
      alert('Une page doit comporter au moins une section.');
      return;
    }
    const updated = current.filter((s: any) => s.id !== secId);
    updateSectionsState(updated, true);
    if (updated[0]?.id) {
      handleSelectSection(updated[0].id);
    } else {
      setSelectedSectionId(null);
    }
    showToast('Section supprimée.');
  };

  const handleAddSection = (type: string, name: string, defaultSettings: any, defaultStyles: any) => {
    const current = latestSectionsRef.current || sections;
    const newSection = {
      id: `sec-${currentPageId}-${Date.now()}`,
      type,
      name,
      is_hidden: false,
      settings: defaultSettings,
      styles: defaultStyles
    };
    const updated = [...current, newSection];
    updateSectionsState(updated, true);
    handleSelectSection(newSection.id);
    showToast(`Section « ${name} » ajoutée !`);
  };

  // Select a section and automatically open the inspector palette (Contenu/Design/Bloc/Thème)
  const handleSelectSection = (secId: string, preferredTab?: 'content' | 'design' | 'settings' | 'global') => {
    setSelectedSectionId(secId);
    setActiveNavTab('theme');
    if (preferredTab) {
      setInspectorTab(preferredTab);
    } else if (inspectorTab === 'global' || inspectorTab === 'settings') {
      setInspectorTab('content');
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsMobileDrawerOpen(true);
    }
  };

  // Unified Global Identity mutator (single source of truth for brandName, logo, phone, email, address, socials & SEO title)
  const updateGlobalIdentity = (updates: Record<string, any>, saveImmediately = false) => {
    const currentSite = latestSiteRef.current || site;
    if (!currentSite) return;

    const prevCompany = currentSite.companyInfo || {};
    const nextCompany = {
      ...prevCompany,
      ...updates,
      ...(updates.brandName !== undefined ? { companyName: updates.brandName } : {})
    };

    const nextName = updates.brandName !== undefined
      ? updates.brandName
      : currentSite.name;

    // Keep SEO title aligned if it was empty or still using the previous brand name
    const prevBrand = prevCompany.brandName || prevCompany.companyName || (currentSite.name ? currentSite.name.split('—')[0].trim() : '');
    let nextSeo = currentSite.seoMeta || {};
    if (updates.brandName !== undefined) {
      const currentSeoTitle = nextSeo.title || '';
      if (!currentSeoTitle || (prevBrand && currentSeoTitle.startsWith(prevBrand))) {
        nextSeo = {
          ...nextSeo,
          title: updates.brandName
            ? `${updates.brandName}${nextCompany.subtitle ? ` — ${nextCompany.subtitle}` : ''}`
            : ''
        };
      }
    }

    const updatedSite = {
      ...currentSite,
      name: nextName,
      companyInfo: nextCompany,
      seoMeta: nextSeo
    };
    latestSiteRef.current = updatedSite;
    setSite(updatedSite);
    setSaveStatus('dirty');

    // Sync Header & Footer blocks in canvas when global brandName / logoUrl / subtitle change
    if (
      updates.brandName !== undefined ||
      updates.logoUrl !== undefined ||
      updates.subtitle !== undefined
    ) {
      const currentSecs = latestSectionsRef.current || sections;
      const syncedSecs = currentSecs.map((sec: any) => {
        if (sec.type === 'header' || sec.type === 'salon_footer' || sec.type === 'footer') {
          const nextSettings = { ...(sec.settings || {}) };
          if (updates.brandName !== undefined && (nextSettings.brandName === undefined || nextSettings.brandName === prevBrand || nextSettings.brandName === 'HairStudio' || nextSettings.brandName === 'L’Atelier BARON')) {
            nextSettings.brandName = updates.brandName;
          }
          if (updates.logoUrl !== undefined) {
            nextSettings.logoUrl = updates.logoUrl;
          }
          if (updates.subtitle !== undefined && (nextSettings.subtitle === undefined || nextSettings.subtitle === prevCompany.subtitle || nextSettings.subtitle === 'Salon de coiffure')) {
            nextSettings.subtitle = updates.subtitle;
          }
          return { ...sec, settings: nextSettings };
        }
        return sec;
      });
      latestSectionsRef.current = syncedSecs;
      setSections(syncedSecs);
    }

    if (globalSaveTimeoutRef.current) clearTimeout(globalSaveTimeoutRef.current);
    const persist = () => {
      saveSiteData(updatedSite.globalTheme, updatedSite.companyInfo, undefined, updatedSite.seoMeta, updatedSite.name, true);
      if (updates.brandName !== undefined || updates.logoUrl !== undefined || updates.subtitle !== undefined) {
        savePageSections(latestSectionsRef.current, 'autosave');
      }
    };
    if (saveImmediately) {
      persist();
    } else {
      globalSaveTimeoutRef.current = setTimeout(persist, 900);
    }
  };

  // Unified Global Theme mutator (synchronizes latestSiteRef immediately and debounces color picker drags)
  const updateGlobalTheme = (updates: Record<string, any>, saveImmediately = false) => {
    const currentSite = latestSiteRef.current || site;
    if (!currentSite) return;

    const updatedTheme = {
      ...(currentSite.globalTheme || {}),
      ...updates
    };
    const updatedSite = {
      ...currentSite,
      globalTheme: updatedTheme
    };
    latestSiteRef.current = updatedSite;
    setSite(updatedSite);
    setSaveStatus('dirty');

    if (themeSaveTimeoutRef.current) clearTimeout(themeSaveTimeoutRef.current);
    const persistTheme = async () => {
      const ok = await saveSiteData(
        updatedTheme,
        updatedSite.companyInfo,
        undefined,
        updatedSite.seoMeta,
        updatedSite.name,
        !saveImmediately
      );
      if (ok && saveImmediately === false) {
        setSaveStatus('saved');
      }
    };

    if (saveImmediately) {
      persistTheme();
    } else {
      themeSaveTimeoutRef.current = setTimeout(persistTheme, 450);
    }
  };

  const openGlobalIdentityTab = () => {
    setActiveNavTab('settings');
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsMobileDrawerOpen(true);
    }
  };

  // Reusable Navigation Menu Editor for Header (navLinks) and Footer (footerLinks)
  const NAV_LINK_PRESETS = isFahrradSite
    ? [
      ...pages.map((p: any) => ({
        label: `Page : ${p.title}`,
        url: p.is_home || !p.slug ? '/' : `/${p.slug}`
      })),
      { label: 'Catalogue : E-Bikes', url: '/boutique?category=E-Bikes' },
      { label: 'Catalogue : Mountainbikes', url: '/boutique?category=Mountainbikes' },
      { label: 'Section : Produits phares', url: '#fahrrad-products' }
    ]
    : isPlumberSite
      ? [
        ...pages.map((p: any) => ({
          label: `Page : ${p.title}`,
          url: p.is_home || !p.slug ? '/' : `/${p.slug}`
        })),
        { label: 'Section : Nos services', url: '#prestations' },
        { label: 'Section : À propos', url: '#a-propos' },
        { label: 'Section : Avis clients', url: '#avis' },
        { label: 'Section : Contact / Devis', url: '#contact' },
        { label: 'Action : Demander un devis', url: '/contact' }
      ]
      : [
        ...pages.map((p: any) => ({
          label: `Page : ${p.title}`,
          url: p.is_home || !p.slug ? '/' : `/${p.slug}`
        })),
        { label: 'Section : Prestations', url: '#prestations' },
        { label: 'Section : Notre équipe', url: '#equipe' },
        { label: 'Section : Galerie', url: '#galerie' },
        { label: 'Section : Avis', url: '#avis' },
        { label: 'Section : Contact', url: '#contact' },
        { label: 'Action : Réserver', url: '/reservation' }
      ];

  const renderNavLinksEditor = (
    settingKey: 'navLinks' | 'footerLinks',
    defaultLinks: Array<{ label: string; url: string }>,
    title: string
  ) => {
    if (!selectedSection) return null;
    const links: Array<{ label: string; url: string }> = Array.isArray(selectedSection.settings?.[settingKey])
      ? selectedSection.settings[settingKey]
      : defaultLinks;

    const commitLinks = (nextLinks: Array<{ label: string; url: string }>) => {
      updateSelectedSetting(settingKey, nextLinks);
    };

    return (
      <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
        <div className="flex items-center justify-between border-b border-stone-200 pb-2">
          <span className="text-xs font-bold text-stone-900">{title}</span>
          <span className="text-[10px] font-bold text-stone-500 bg-white px-2 py-0.5 rounded-full border border-stone-200">
            {links.length} lien{links.length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="space-y-2">
          {links.map((link, idx) => (
            <div key={idx} className="p-2 bg-white border border-stone-200 rounded-xl space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={link.label || ''}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...next[idx], label: e.target.value };
                    commitLinks(next);
                  }}
                  placeholder="Libellé du menu..."
                  className="flex-1 min-w-0 bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px] font-semibold text-stone-900 outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => {
                    const next = [...links];
                    const [moved] = next.splice(idx, 1);
                    next.splice(idx - 1, 0, moved);
                    commitLinks(next);
                  }}
                  className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-25 rounded"
                  title="Monter"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === links.length - 1}
                  onClick={() => {
                    const next = [...links];
                    const [moved] = next.splice(idx, 1);
                    next.splice(idx + 1, 0, moved);
                    commitLinks(next);
                  }}
                  className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-25 rounded"
                  title="Descendre"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = links.filter((_, i) => i !== idx);
                    commitLinks(next);
                  }}
                  className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                  title="Supprimer ce lien"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <select
                  value={NAV_LINK_PRESETS.some(p => p.url === link.url) ? link.url : '__custom__'}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') return;
                    const preset = NAV_LINK_PRESETS.find(p => p.url === e.target.value);
                    const next = [...links];
                    next[idx] = {
                      label: next[idx].label || preset?.label || '',
                      url: e.target.value
                    };
                    commitLinks(next);
                  }}
                  className="w-24 bg-stone-50 border border-stone-200 rounded-lg px-1.5 py-1 text-[10px] font-semibold text-stone-700 outline-none"
                >
                  {NAV_LINK_PRESETS.map((p) => (
                    <option key={p.url} value={p.url}>{p.label}</option>
                  ))}
                  <option value="__custom__">Lien libre</option>
                </select>
                <input
                  type="text"
                  value={link.url || ''}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...next[idx], url: e.target.value };
                    commitLinks(next);
                  }}
                  placeholder="#section ou https://..."
                  className="flex-1 min-w-0 bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[10px] font-mono text-stone-600 outline-none focus:border-amber-500"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => commitLinks([...links, { label: 'Nouveau lien', url: '#prestations' }])}
          className="w-full py-2 rounded-xl border border-dashed border-amber-400 bg-amber-50/60 hover:bg-amber-100/70 text-amber-800 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ajouter un lien de menu</span>
        </button>
      </div>
    );
  };

  // Selected section properties mutation - Atomic updates
  const selectedSection = sections.find(s => s.id === selectedSectionId);

  const updateSelectedSectionProps = (
    updates: { settings?: Record<string, any>; styles?: Record<string, any> },
    saveImmediately = false
  ) => {
    if (!selectedSectionId) return;
    const current = latestSectionsRef.current || sections;
    const updated = current.map((s: any) => {
      if (s.id === selectedSectionId) {
        return {
          ...s,
          settings: updates.settings ? { ...s.settings, ...updates.settings } : s.settings,
          styles: updates.styles ? { ...s.styles, ...updates.styles } : s.styles,
        };
      }
      return s;
    });
    updateSectionsState(updated, saveImmediately);
  };

  const updateSelectedSetting = (key: string, value: any, saveImmediately = false) => {
    updateSelectedSectionProps({ settings: { [key]: value } }, saveImmediately);
  };

  const updateSelectedSettings = (updates: Record<string, any>, saveImmediately = false) => {
    updateSelectedSectionProps({ settings: updates }, saveImmediately);
  };

  const updateSelectedStyle = (key: string, value: any, saveImmediately = false) => {
    updateSelectedSectionProps({ styles: { [key]: value } }, saveImmediately);
  };

  // Page Management
  const handleCreatePage = async () => {
    if (!newPageTitle.trim()) return;
    try {
      const res = await fetch(`/api/sites/${siteId}/pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newPageTitle, slug: newPageSlug })
      });
      const data = await res.json();
      if (res.ok) {
        setPages([...pages, data.page]);
        setCurrentPageId(data.page.id);
        await loadPageSections(data.page.id);
        setIsAddPageModalOpen(false);
        setNewPageTitle('');
        setNewPageSlug('');
        showToast('Nouvelle page créée avec succès !');
      } else {
        alert(data.error || 'Erreur lors de la création de la page');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeletePage = async (pageIdToDelete: string) => {
    if (pages.length <= 1) {
      alert('Un site doit comporter au moins une page.');
      return;
    }
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette page ?')) return;

    try {
      const res = await fetch(`/api/sites/${siteId}/pages/${pageIdToDelete}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        const remaining = pages.filter(p => p.id !== pageIdToDelete);
        setPages(remaining);
        if (editingPageId === pageIdToDelete) setEditingPageId(null);
        if (currentPageId === pageIdToDelete) {
          setCurrentPageId(remaining[0].id);
          await loadPageSections(remaining[0].id);
        }
        showToast('Page supprimée.');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const openPageSettings = (p: any) => {
    if (editingPageId === p.id) {
      setEditingPageId(null);
      return;
    }
    setEditingPageId(p.id);
    setPageEditDraft({
      title: p.title || '',
      slug: p.slug || '',
      is_published: p.is_published !== 0,
      seo_title: p.seo_title || '',
      seo_description: p.seo_description || ''
    });
  };

  const handleUpdatePageMeta = async (targetPageId: string) => {
    if (!pageEditDraft.title.trim()) return;
    setSavingPageMeta(true);
    try {
      const res = await fetch(`/api/sites/${siteId}/pages/${targetPageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: pageEditDraft.title.trim(),
          slug: pageEditDraft.slug.trim(),
          is_published: pageEditDraft.is_published,
          seo_title: pageEditDraft.seo_title.trim(),
          seo_description: pageEditDraft.seo_description.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Erreur lors de la mise à jour de la page');
        return;
      }
      setPages(prev => prev.map(p => p.id === targetPageId ? { ...p, ...data.page } : p));
      setEditingPageId(null);
      showToast('Paramètres et SEO de la page enregistrés !');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingPageMeta(false);
    }
  };

  const handleSetHomePage = async (targetPageId: string) => {
    setSavingPageMeta(true);
    try {
      const res = await fetch(`/api/sites/${siteId}/pages/${targetPageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_home: true })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Impossible de définir la page d’accueil');
        return;
      }
      setPages(prev => prev.map(p => ({ ...p, is_home: p.id === targetPageId ? 1 : 0 })));
      showToast('Page d’accueil mise à jour !');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingPageMeta(false);
    }
  };

  const handleMovePage = async (idx: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= pages.length) return;
    const reordered = [...pages];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);
    setPages(reordered);
    try {
      await fetch(`/api/sites/${siteId}/pages`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pages: reordered })
      });
      showToast('Ordre des pages enregistré.');
    } catch { }
  };

  const handleDuplicatePage = async (sourcePage: any) => {
    try {
      const uniqueSuffix = Date.now().toString().slice(-4);
      const baseSlug = (sourcePage.slug || 'accueil').replace(/[^a-z0-9-]+/gi, '-');
      const res = await fetch(`/api/sites/${siteId}/pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${sourcePage.title} (copie)`,
          slug: `${baseSlug}-copie-${uniqueSuffix}`,
          duplicateFromPageId: sourcePage.id
        })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Erreur lors de la duplication');
        return;
      }
      setPages(prev => [...prev, data.page]);
      setCurrentPageId(data.page.id);
      await loadPageSections(data.page.id);
      showToast('Page dupliquée avec succès !');
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Open live draft preview (flushes latest edits sequentially first so preview always reflects current canvas)
  const handleOpenPreview = async () => {
    if (!site?.subdomain_slug) return;
    if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);
    if (themeSaveTimeoutRef.current) clearTimeout(themeSaveTimeoutRef.current);
    if (globalSaveTimeoutRef.current) clearTimeout(globalSaveTimeoutRef.current);
    const currentSecs = latestSectionsRef.current || sections;
    const currentSite = latestSiteRef.current || site;
    await saveSiteData(currentSite?.globalTheme, currentSite?.companyInfo, undefined, currentSite?.seoMeta, currentSite?.name, true);
    await savePageSections(currentSecs, 'autosave');
    window.open(`/sites/${site.subdomain_slug}?draft=1&t=${Date.now()}`, '_blank', 'noopener,noreferrer');
  };

  // Publication Trigger (Sequentially persists & atomically commits current page sections + theme + immutable snapshot)
  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);
      if (themeSaveTimeoutRef.current) clearTimeout(themeSaveTimeoutRef.current);
      if (globalSaveTimeoutRef.current) clearTimeout(globalSaveTimeoutRef.current);
      const currentSecs = latestSectionsRef.current || sections;
      const currentSite = latestSiteRef.current || site;
      // Persist business data then sections sequentially to avoid SQLite transaction collisions
      const metaOk = await saveSiteData(currentSite?.globalTheme, currentSite?.companyInfo, undefined, currentSite?.seoMeta, currentSite?.name, true);
      const savedOk = await savePageSections(currentSecs, 'autosave');
      if (!metaOk || savedOk === false) {
        throw new Error('Impossible d’enregistrer les dernières modifications avant publication');
      }
      // Send live state directly inside the publish payload so serverless containers always snapshot the exact latest version
      const res = await fetch(`/api/sites/${siteId}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageId: currentPageId,
          sections: currentSecs,
          globalTheme: currentSite?.globalTheme,
          companyInfo: currentSite?.companyInfo,
          seoMeta: currentSite?.seoMeta,
          name: currentSite?.name
        })
      });
      const data = await res.json();
      if (res.ok) {
        setPublishSuccessData(data);
        if (data.cloudSync !== undefined) {
          setCloudSyncError(data.cloudSync?.error || null);
        }
        setLastPublishedInfo({
          version: data.version,
          published_at: data.publishedAt || new Date().toISOString()
        });
        // Refresh checkpoints so the new "Version publiée vN" appears immediately in "Dernière sauvegarde"
        if (currentPageId) {
          try {
            const pRes = await fetch(`/api/sites/${siteId}/pages/${currentPageId}`, { cache: 'no-store' });
            const pData = await pRes.json();
            if (pRes.ok && Array.isArray(pData.saves)) {
              setSavedCheckpoints(pData.saves);
              if (pData.saves[0]?.sections) {
                setLastSavedSections(JSON.parse(JSON.stringify(pData.saves[0].sections)));
              }
            }
          } catch { }
        }
      } else {
        alert(data.error || 'Erreur lors de la publication');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  if (loading || !site) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 text-white">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-sm font-semibold text-slate-300">Initialisation du studio HELPot...</p>
      </div>
    );
  }

  const currentPage = pages.find(p => p.id === currentPageId) || pages[0];

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden select-none font-sans">

      {/* 1. TOP CONTROL BAR (Identique à la maquette) */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-30 shadow-sm">

        {/* Left: Back button, Mobile Inspector Toggle & Site Name */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center shadow-sm transition-all shrink-0"
            title="Revenir au tableau de bord"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </Link>

          {/* Bouton panneau éditeur sur écran mobile (< md) */}
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen((prev) => !prev)}
            className={`md:hidden px-2.5 h-9 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${isMobileDrawerOpen
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-slate-100 text-slate-800 border-slate-200'
              }`}
            title="Afficher ou masquer le panneau d'édition"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Éditer</span>
          </button>

          <div className="h-6 w-px bg-slate-200 hidden sm:block" />

          <div className="hidden sm:flex items-center gap-2 min-w-0">
            <span className="font-extrabold text-sm text-slate-900 tracking-tight truncate max-w-[180px] lg:max-w-[260px]">
              {site.companyInfo?.brandName || site.name?.split('—')[0]?.trim() || site.name}
            </span>
            <span
              className={`hidden xl:inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${isFahrradSite
                ? 'bg-orange-50 text-orange-700 border-orange-200'
                : isPlumberSite
                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
            >
              {isFahrradSite ? 'E-Commerce Studio' : isPlumberSite ? 'Artisan Studio' : 'Salon Studio'}
            </span>
          </div>
        </div>

        {/* Center: Viewport Switcher & Dimension Indicator (1450 PX / 100%) */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewportMode('desktop')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${viewportMode === 'desktop'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
                }`}
              title="Vue Ordinateur (100%)"
            >
              <Monitor className="w-4 h-4" />
            </button>

            <button
              onClick={() => setViewportMode('tablet')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${viewportMode === 'tablet'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
                }`}
              title="Vue Tablette (768px)"
            >
              <Tablet className="w-4 h-4" />
            </button>

            <button
              onClick={() => setViewportMode('mobile')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${viewportMode === 'mobile'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
                }`}
              title="Vue Mobile (375px)"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          {/* Width & Zoom indicators matching the image: [1450 PX] / [100%] */}
          <div className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs">
            <span className="font-mono text-slate-800">
              {viewportMode === 'desktop' ? '1450 PX' : viewportMode === 'tablet' ? '768 PX' : '375 PX'}
            </span>
            <span className="text-slate-300">/</span>
            <span className="font-mono text-slate-500">{zoomPercent} %</span>
          </div>
        </div>

        {/* Right: Actions, Undo/Redo, Autosave, Preview & Publish */}
        <div className="flex items-center gap-3">

          {/* Undo / Redo */}
          <div className="hidden md:flex items-center text-slate-400">
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className="p-1.5 hover:text-slate-800 disabled:opacity-25 transition-colors"
              title="Annuler (Ctrl+Z)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className="p-1.5 hover:text-slate-800 disabled:opacity-25 transition-colors"
              title="Rétablir (Ctrl+Y)"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          </div>

          {/* Bouton & Menu Dernière sauvegarde (accès aux checkpoints enregistrés & versions publiées) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsSavesMenuOpen((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all shadow-xs ${isSavesMenuOpen
                ? 'border-amber-400 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              title="Accéder à la dernière sauvegarde et à l'historique des versions enregistrées"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden lg:inline">Dernière sauvegarde</span>
              {savedCheckpoints.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                  {savedCheckpoints.length}
                </span>
              )}
            </button>

            {isSavesMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsSavesMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden text-left">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-900">Dernière sauvegarde & Historique</h4>
                      <p className="text-[11px] text-slate-500">
                        Restaurez une version enregistrée ou publiée en un clic.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsSavesMenuOpen(false)}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Quick 1-click revert action */}
                  <div className="p-3 border-b border-slate-100 bg-amber-50/50">
                    <button
                      type="button"
                      disabled={isRestoringSave || savedCheckpoints.length === 0}
                      onClick={handleRevertToLastSave}
                      className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${isRestoringSave ? 'animate-spin' : ''}`} />
                      <span>
                        {isRestoringSave
                          ? 'Restauration en cours...'
                          : 'Revenir à la dernière sauvegarde'}
                      </span>
                    </button>
                  </div>

                  {/* Checkpoints list */}
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {savedCheckpoints.length === 0 ? (
                      <div className="p-5 text-center text-xs text-slate-400">
                        Aucune sauvegarde enregistrée pour cette page. Cliquez sur « Enregistrer » pour créer un point de restauration.
                      </div>
                    ) : (
                      savedCheckpoints.map((cp: any, idx: number) => {
                        const isCurrent = areSectionsEqual(sections, cp.sections || []);
                        const formattedDate = cp.created_at
                          ? new Date(cp.created_at).toLocaleString('fr-FR', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                          : 'Version de référence';
                        return (
                          <div
                            key={cp.id || idx}
                            className={`px-4 py-3 flex items-center justify-between gap-3 transition-colors ${isCurrent ? 'bg-emerald-50/50' : 'hover:bg-slate-50'
                              }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-800 truncate">
                                  {cp.label || 'Sauvegarde manuelle'}
                                </span>
                                {isCurrent && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[9px] font-extrabold uppercase shrink-0">
                                    Actuelle
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                                <Clock className="w-3 h-3" />
                                <span>{formattedDate}</span>
                                <span>•</span>
                                <span>{(cp.sections || []).length} blocs</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={isRestoringSave || isCurrent}
                              onClick={() => handleRestoreCheckpoint(cp)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all shrink-0 ${isCurrent
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'bg-slate-900 hover:bg-slate-800 text-white cursor-pointer'
                                }`}
                            >
                              Restaurer
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {lastPublishedInfo && (
                    <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1.5 font-medium">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        En ligne : v{lastPublishedInfo.version}
                      </span>
                      <a
                        href={`/sites/${site.subdomain_slug}?t=${Date.now()}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline font-bold"
                      >
                        Voir en ligne
                      </a>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Bouton Enregistrer Manuel */}
          <button
            type="button"
            onClick={handleManualSave}
            disabled={saveStatus === 'saving'}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs border ${saveStatus === 'saved'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : saveStatus === 'saving'
                ? 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
              }`}
            title="Enregistrer manuellement les modifications et créer un point de sauvegarde"
          >
            {saveStatus === 'saving' ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-600" />
                <span>Enregistrement...</span>
              </>
            ) : saveStatus === 'saved' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Enregistré</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5 text-slate-600" />
                <span>Enregistrer</span>
              </>
            )}
          </button>

          {/* Share preview link */}
          <a
            href={`/sites/${site.subdomain_slug}?t=${Date.now()}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            title="Ouvrir le site publié dans un nouvel onglet"
          >
            <Share2 className="w-4 h-4" />
          </a>

          {/* Prévisualiser les dernières modifications (mode brouillon) dans un nouvel onglet */}
          <button
            type="button"
            onClick={handleOpenPreview}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Prévisualiser vos dernières modifications dans un nouvel onglet"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden md:inline">Prévisualiser</span>
          </button>

          {/* Publish Trigger Button (Solid Blue like in reference image) */}
          <button
            onClick={() => setIsPublishModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/25 transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publish</span>
          </button>
        </div>

      </header>

      {cloudSyncError && (
        <div className="bg-amber-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between gap-3 z-30 shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Synchronisation Cloud (Turso) inactive :</strong> {cloudSyncError}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCloudSyncError(null)}
            className="p-1 hover:bg-white/15 rounded-md shrink-0"
            title="Masquer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. MAIN WORKSPACE (Zone Gauche, Zone Centre, Zone Droite) */}
      <div className="flex-1 flex overflow-hidden relative">

        {/* ========================================================================= */}
        {/* ZONE GAUCHE : DOCK VERTICAL ÉTROIT + TIROIR DE NAVIGATION (MOBILE-READY)  */}
        {/* ========================================================================= */}
        {!isPreviewOnly && (
          <>
            {/* Backdrop mobile lorsque le panneau est ouvert sur téléphone */}
            {isMobileDrawerOpen && (
              <div
                onClick={() => setIsMobileDrawerOpen(false)}
                className="md:hidden fixed inset-0 top-16 bg-slate-950/50 backdrop-blur-[1px] z-30"
              />
            )}
            <div className={`${isMobileDrawerOpen ? 'fixed inset-y-0 top-16 left-0 z-40 flex' : 'hidden md:flex'} z-20 shadow-md max-w-[92vw]`}>

              {/* Slim Icon Dock Strip (Far Left - 52px) */}
              <nav className="w-13 bg-white border-r border-slate-200 flex flex-col items-center py-3 space-y-3 shrink-0">

                <button
                  onClick={() => {
                    setActiveNavTab('layouts');
                    setLayoutsSubTab('layouts');
                  }}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${activeNavTab === 'layouts' && layoutsSubTab === 'layouts'
                    ? 'bg-blue-50 text-blue-600 border border-blue-200 shadow-sm'
                    : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  title="Bibliothèque de Blocs & Layouts"
                >
                  <Plus className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    setActiveNavTab('layouts');
                    setLayoutsSubTab('layouts');
                  }}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${activeNavTab === 'layouts'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  title="Composants & Blocs"
                >
                  <Layout className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    setActiveNavTab('pages');
                    setLayoutsSubTab('pages');
                  }}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${activeNavTab === 'pages'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  title="Gestionnaire des Pages"
                >
                  <Layers className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setActiveNavTab('theme')}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${activeNavTab === 'theme'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  title="Identité Visuelle & Couleurs"
                >
                  <Palette className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setActiveNavTab('salon')}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${activeNavTab === 'salon'
                    ? (isFahrradSite
                      ? 'bg-orange-600 text-white shadow-sm'
                      : isPlumberSite
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'bg-amber-600 text-white shadow-sm')
                    : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  title={
                    isFahrradSite
                      ? 'Modules E-Commerce (Produits, Commandes, Boutique)'
                      : isPlumberSite
                        ? 'Modules Artisan (Interventions, Techniciens, Horaires, Devis)'
                        : 'Modules Salon (Prestations, Équipe, Horaires, RDV)'
                  }
                >
                  {isFahrradSite ? (
                    <ShoppingBag className="w-4 h-4" />
                  ) : isPlumberSite ? (
                    <Wrench className="w-4 h-4" />
                  ) : (
                    <Scissors className="w-4 h-4" />
                  )}
                </button>

                <div className="flex-1" />

                <button
                  onClick={() => setActiveNavTab('settings')}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${activeNavTab === 'settings'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  title="Réglages globaux : Identité, Logo, Coordonnées & SEO"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </nav>

              {/* Sub-Sidebar Drawer Panel (Responsive: 280px sur mobile, 260px sur desktop) */}
              <aside className="w-[270px] sm:w-[265px] bg-white border-r border-slate-200 flex flex-col shrink-0 z-10 shadow-sm">
                {/* Barre de fermeture mobile */}
                <div className="md:hidden px-3 py-2 bg-slate-900 text-white flex items-center justify-between text-xs font-bold">
                  <span>Panneau d’édition</span>
                  <button
                    type="button"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
                    title="Fermer le panneau"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* TOP TABS IN DRAWER FOR LAYOUTS & PAGES */}
                {(activeNavTab === 'layouts' || activeNavTab === 'pages') && (
                  <div className="p-3 border-b border-slate-200 bg-slate-50/50 flex gap-2">
                    <button
                      onClick={() => {
                        setActiveNavTab('layouts');
                        setLayoutsSubTab('layouts');
                      }}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${activeNavTab === 'layouts'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                        : 'text-slate-500 hover:text-slate-900'
                        }`}
                    >
                      Layouts
                    </button>
                    <button
                      onClick={() => {
                        setActiveNavTab('pages');
                        setLayoutsSubTab('pages');
                      }}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${activeNavTab === 'pages'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                        : 'text-slate-500 hover:text-slate-900'
                        }`}
                    >
                      Pages
                    </button>
                  </div>
                )}

                {/* DRAWER CONTENT A: CATEGORIZED BLOCS / LAYOUTS (Strictement isolés par thème) */}
                {activeNavTab === 'layouts' && (
                  <div className="flex-1 overflow-y-auto p-2.5 space-y-3.5 text-xs">
                    {isFahrradSite ? (
                      <>
                        <div className="space-y-1.5">
                          <span className="font-extrabold text-[10px] uppercase tracking-wider text-slate-400 block">
                            Blocs E-Commerce Fahrrad
                          </span>

                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              onClick={() => handleAddSection(
                                'hero',
                                'Hero Slider 3 Slides',
                                { layoutVariant: 'fahrrad', enableCarousel: true, slides: FAHRRAD_DEFAULT_HERO_SLIDES, accentColor: '#F59E0B' },
                                { bgColor: '#09090b', buttonColor: '#F59E0B', buttonTextColor: '#0c0a09' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shadow-xs">
                                <Layout className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Hero Slider</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">3 slides cinématiques</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'features',
                                'Barre de Confiance',
                                {
                                  layoutVariant: 'fahrrad',
                                  accentColor: '#F28611',
                                  items: [
                                    { icon: 'Truck', title: 'Livraison gratuite dès 150 €', description: 'Transporteur sécurisé sur RDV' },
                                    { icon: 'ShieldCheck', title: 'Montage atelier certifié', description: 'Vérifié & prêt à rouler' },
                                    { icon: 'CreditCard', title: 'Paiement 100 % sécurisé', description: 'CB, PayPal, Klarna, Apple Pay' },
                                    { icon: 'RotateCcw', title: '30 jours satisfait ou remboursé', description: 'Garantie constructeur 2 ans' }
                                  ]
                                },
                                { bgColor: '#ffffff', paddingTop: '24px', paddingBottom: '24px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shadow-xs">
                                <ShieldCheck className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Confiance</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">4 garanties livraison</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'categories_grid',
                                'Explorateur de Catégories',
                                {
                                  layoutVariant: 'fahrrad',
                                  tagline: 'DÉCOUVRIR LE CATALOGUE',
                                  heading: 'Parcourir par catégorie',
                                  ctaButtonText: 'Voir tous les vélos',
                                  ctaButtonLink: '/boutique',
                                  items: FAHRRAD_DEFAULT_CATEGORIES
                                },
                                { bgColor: '#fafaf9', paddingTop: '56px', paddingBottom: '48px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shadow-xs">
                                <Layers className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Catégories</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">6 univers cycles</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'products_grid',
                                'Catalogue Produits',
                                {
                                  layoutVariant: 'fahrrad',
                                  tagline: 'SÉLECTION 2026',
                                  heading: 'Nos modèles phares',
                                  description: 'Filtrez par univers et ajoutez directement au panier.',
                                  maxItems: 8,
                                  showTabs: true,
                                  showSearch: true,
                                  showWishlist: true,
                                  buttonText: 'Voir tout le catalogue',
                                  buttonLink: '/boutique'
                                },
                                { bgColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '56px', paddingBottom: '64px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shadow-xs">
                                <ShoppingBag className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Produits</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Grille + panier live</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'promo_banners',
                                'Bannières Offres',
                                {
                                  layoutVariant: 'fahrrad',
                                  items: [
                                    {
                                      badge: 'BOSCH SMART SYSTEM',
                                      title: 'Jusqu’à -15 % sur la gamme E-Bikes 2026',
                                      subtitle: 'Batteries 625 Wh à 800 Wh et garantie incluse.',
                                      buttonText: 'Profiter des offres',
                                      buttonLink: '/boutique?category=E-Bikes',
                                      imageUrl: CYCLE_STORE_HERO_SLIDE_2,
                                      bgColor: '#0B131E'
                                    },
                                    {
                                      badge: 'PRÉPARATION ATELIER',
                                      title: 'Livrés 100 % montés & réglés',
                                      subtitle: 'Inspection sur 24 points avant expédition.',
                                      buttonText: 'Livraison & Atelier',
                                      buttonLink: '/livraison',
                                      imageUrl: '/images/fahrrad/slide-3.jpg',
                                      bgColor: '#1c1917'
                                    }
                                  ]
                                },
                                { bgColor: '#fafaf9', paddingTop: '48px', paddingBottom: '48px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shadow-xs">
                                <Sparkles className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Bannières Promo</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">2 offres mises en avant</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'newsletter',
                                'Newsletter & Promos',
                                {
                                  layoutVariant: 'fahrrad',
                                  title: 'Recevez nos offres exclusives 2026',
                                  description: 'Ventes privées et nouveautés vélos directement par email.',
                                  placeholder: 'Votre adresse e-mail...',
                                  buttonText: 'S’inscrire'
                                },
                                { bgColor: '#fafaf9', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '48px', paddingBottom: '48px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shadow-xs">
                                <Mail className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Newsletter</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Capture d’abonnés</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'testimonials',
                                'Avis Clients',
                                {
                                  layoutVariant: 'fahrrad',
                                  heading: 'Ils roulent avec nos vélos',
                                  description: 'Des centaines de cyclistes satisfaits.',
                                  maxItems: 3,
                                  showStars: true,
                                  showAvatars: true
                                },
                                { bgColor: '#ffffff', paddingTop: '56px', paddingBottom: '56px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shadow-xs">
                                <Star className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Avis Cyclistes</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Témoignages vérifiés</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'contact_form',
                                'Formulaire Contact',
                                { tagline: 'CONSEIL ATELIER', heading: 'Contactez nos experts vélos', description: 'Une question sur une taille de cadre ou une livraison ?', buttonText: 'Envoyer le message', showContactInfo: true },
                                { bgColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '56px', paddingBottom: '56px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shadow-xs">
                                <Phone className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Contact SAV</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Formulaire + adresse</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'product_detail',
                                'Fiche Produit Complète',
                                {
                                  layoutVariant: 'fahrrad',
                                  demoProductSlug: '',
                                  showFrameSizes: true,
                                  frameSizes: ['S (155–168 cm)', 'M (168–178 cm)', 'L (178–188 cm)', 'XL (188–200 cm)'],
                                  showColors: true,
                                  showSpecs: true,
                                  showShippingGuarantee: true,
                                  shippingNote: 'Livraison offerte dès 150 € · Monté et réglé sur 24 points en atelier',
                                  warrantyNote: 'Garantie cadre & motorisation 2 ans · Retour sous 30 jours',
                                  addToCartText: 'Ajouter au panier',
                                  showRelatedProducts: true,
                                  relatedHeading: 'Modèles similaires'
                                },
                                { bgColor: '#ffffff', buttonColor: '#F28611', buttonTextColor: '#ffffff', paddingTop: '36px', paddingBottom: '64px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group col-span-2"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-600 shadow-xs">
                                <ShoppingBag className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Fiche Produit (Single Product)</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Galerie, tailles, coloris, specs & panier</span>
                            </button>
                          </div>
                        </div>
                      </>
                    ) : isPlumberSite ? (
                      <>
                        <div className="space-y-1.5">
                          <span className="font-extrabold text-[10px] uppercase tracking-wider text-slate-400 block">
                            Blocs Spécifiques Artisan
                          </span>

                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              onClick={() => handleAddSection(
                                'services_featured',
                                'Nos Services Plomberie',
                                { layoutVariant: 'plumber', tagline: '', heading: 'Nos services de plomberie', description: 'Des solutions sur mesure pour votre maison', maxItems: 4, showPrices: false, cardClickLink: '/contact' },
                                { bgColor: '#ffffff', paddingTop: '64px', paddingBottom: '64px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-sky-600 shadow-xs group-hover:scale-105">
                                <Wrench className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Services</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">4 interventions clés</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'features',
                                'Pourquoi nous choisir ?',
                                {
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
                                { bgColor: '#edf6fc', paddingTop: '56px', paddingBottom: '56px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-sky-600 shadow-xs group-hover:scale-105">
                                <ShieldCheck className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Engagements</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">4 garanties</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'contact_form',
                                'Demande de Devis',
                                { tagline: 'DEVIS GRATUIT', heading: 'Décrivez votre besoin', description: 'Un artisan vous rappelle rapidement pour fixer un créneau d’intervention.', buttonText: 'Envoyer ma demande de devis', showContactInfo: true },
                                { bgColor: '#ffffff', paddingTop: '64px', paddingBottom: '64px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left flex items-center gap-2 transition-all group col-span-2"
                            >
                              <div className="w-7 h-7 rounded-lg bg-[#008bd2] text-white flex items-center justify-center shadow-xs shrink-0">
                                <Mail className="w-3.5 h-3.5" />
                              </div>
                              <div className="truncate">
                                <div className="font-bold text-slate-900 text-[10px] truncate">Formulaire Devis Rapide</div>
                                <span className="text-[9px] text-slate-500 block truncate">Intervention & dépannage</span>
                              </div>
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <span className="font-extrabold text-[10px] uppercase tracking-wider text-slate-400 block">
                            Blocs Principaux
                          </span>

                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              onClick={() => handleAddSection(
                                'header',
                                'En-tête Artisan',
                                { layoutVariant: 'plumber', brandName: site?.companyInfo?.brandName || site?.name?.split('—')[0]?.trim() || 'AQUA PRO', phoneSubtext: 'Appel gratuit', ctaButtonText: 'Demander un devis', ctaButtonLink: '/contact' },
                                { bgColor: '#ffffff', textColor: '#052c52' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs">
                                <Layout className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">En-tête</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Logo & devis</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'hero',
                                'Bannière Artisan',
                                { layoutVariant: 'plumber', titlePrefix: 'Votre confort,', titleAccent: 'notre priorité', subtitle: 'Un artisan plombier à votre service pour tous vos travaux.', ctaPrimaryText: 'Appeler maintenant', ctaSecondaryText: 'Demander un devis', ctaSecondaryLink: '/contact', bgImageUrl: '/images/plombier/hero-faucet.png', accentColor: '#008bd2' },
                                { bgColor: '#052c52', paddingTop: '60px', paddingBottom: '60px', textColor: '#ffffff' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-sky-600 shadow-xs">
                                <Sparkles className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Hero Artisan</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Bannière vague</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'presentation',
                                'Un artisan de confiance',
                                {
                                  layoutVariant: 'plumber',
                                  tagline: '',
                                  heading: 'Un artisan de confiance',
                                  description: 'Fort de plusieurs années d’expérience, nous intervenons rapidement en neuf comme en rénovation.',
                                  buttonText: 'En savoir plus',
                                  buttonLink: '/a-propos',
                                  imageUrl: '/images/plombier/about-bathroom.png',
                                  highlights: [
                                    { icon: 'Check', title: 'Intervention rapide', desc: '' },
                                    { icon: 'Check', title: 'Matériel de qualité', desc: '' },
                                    { icon: 'Check', title: 'Respect des délais', desc: '' }
                                  ]
                                },
                                { bgColor: '#ffffff', paddingTop: '64px', paddingBottom: '64px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs">
                                <FileText className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">À propos</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Confiance & chantier</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'gallery',
                                'Nos Réalisations',
                                { tagline: 'CHANTIERS RÉCENTS', heading: 'Nos dernières réalisations' },
                                { bgColor: '#ffffff', paddingTop: '64px', paddingBottom: '64px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs">
                                <Maximize2 className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Réalisations</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Photos chantiers</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'testimonials',
                                'Ils nous font confiance',
                                { layoutVariant: 'plumber', heading: 'Ils nous font confiance' },
                                { bgColor: '#f8fafc', paddingTop: '64px', paddingBottom: '64px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-amber-500 shadow-xs">
                                <Star className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Avis Clients</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Notes & maisons</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'cta_banner',
                                'Bandeau Urgence',
                                { layoutVariant: 'plumber', title: 'Besoin d’un plombier rapidement ?', subtitle: 'Contactez-nous dès maintenant pour un devis gratuit.', buttonText: site?.companyInfo?.phone || '06 12 34 56 78', buttonLink: 'tel:0612345678' },
                                { bgColor: '#052c52', textColor: '#ffffff', paddingTop: '32px', paddingBottom: '32px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-500 shadow-xs">
                                <Send className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Bandeau Urgence</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Appel rapide</span>
                            </button>

                            <button
                              onClick={() => handleAddSection(
                                'salon_footer',
                                'Pied de Page Artisan',
                                { layoutVariant: 'plumber', tagline: 'Votre artisan plombier de confiance.', serviceArea: 'Toute la région', copyright: `© ${new Date().getFullYear()} ${site?.companyInfo?.brandName || site?.name?.split('—')[0]?.trim() || 'AQUA PRO'}. Tous droits réservés.` },
                                { bgColor: '#052647', textColor: '#e2e8f0' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group col-span-2"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs">
                                <Clock className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Pied de Page Artisan</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Zone d’intervention & contact</span>
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Category: Blocs Salon & Rituels */}
                        <div className="space-y-1.5">
                          <span className="font-extrabold text-[10px] uppercase tracking-wider text-slate-400 block">
                            Blocs Spécifiques Salon
                          </span>

                          <div className="grid grid-cols-2 gap-1.5">
                            {/* 04 Prestations Vedettes */}
                            <button
                              onClick={() => handleAddSection(
                                'services_featured',
                                'Prestations Vedettes',
                                { tagline: 'CARTE DES SOINS', heading: 'Nos Prestations Vedettes', description: 'Chaque soin inclut un shampoing massant relaxant.' },
                                { bgColor: '#ffffff', paddingTop: '80px', paddingBottom: '80px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-amber-700 shadow-xs group-hover:scale-105">
                                <Scissors className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Prestations</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Tarifs & durées</span>
                            </button>

                            {/* 06 Notre Équipe */}
                            <button
                              onClick={() => handleAddSection(
                                'team',
                                'Notre Équipe',
                                { tagline: 'EXPERTS PASSIONNÉS', heading: 'Rencontrez Nos Maîtres Artisans', description: 'Une équipe de coiffeurs et barbiers dévoués.' },
                                { bgColor: '#ffffff', paddingTop: '80px', paddingBottom: '80px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-blue-600 shadow-xs group-hover:scale-105">
                                <User className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] leading-tight truncate w-full">Notre Équipe</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Profils coiffeurs</span>
                            </button>

                            {/* 10 Booking Engine */}
                            <button
                              onClick={() => handleAddSection(
                                'booking_engine',
                                'Réservation en Ligne',
                                { badgeText: 'Réservation en Temps Réel', heading: 'Réservez votre créneau en ligne', subtitle: 'Sélectionnez votre prestation, votre coiffeur et confirmez votre créneau.' },
                                { bgColor: '#faf8f5', paddingTop: '60px', paddingBottom: '80px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex items-center gap-2 transition-all group col-span-2"
                            >
                              <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
                                <Calendar className="w-3.5 h-3.5" />
                              </div>
                              <div className="truncate">
                                <div className="font-bold text-slate-900 text-[10px] truncate">Module Réservation</div>
                                <span className="text-[9px] text-slate-500 block truncate">Parcours en 4 étapes</span>
                              </div>
                            </button>
                          </div>
                        </div>

                        {/* Category: Blocs Essentiels */}
                        <div className="space-y-1.5">
                          <span className="font-extrabold text-[10px] uppercase tracking-wider text-slate-400 block">
                            Blocs Principaux
                          </span>

                          <div className="grid grid-cols-2 gap-1.5">
                            {/* 01 Header */}
                            <button
                              onClick={() => handleAddSection(
                                'header',
                                'En-tête & Menu',
                                { brandName: site?.name?.split('—')[0]?.trim() || 'Mon Salon', ctaButtonText: 'Prendre Rendez-vous' },
                                { bgColor: '#ffffff', textColor: '#0f172a' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs">
                                <Layout className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">En-tête</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Logo & menu</span>
                            </button>

                            {/* 02 Hero */}
                            <button
                              onClick={() => handleAddSection(
                                'hero',
                                'Hero Bannière',
                                { title: 'Titre de votre salon', subtitle: 'Une atmosphère exclusive pour sublimer votre style.', ctaPrimaryText: 'Réserver un créneau', bgImageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=80', overlayOpacity: 55 },
                                { paddingTop: '90px', paddingBottom: '90px', textColor: '#ffffff' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs">
                                <Sparkles className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Bannière Hero</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Grande photo</span>
                            </button>

                            {/* 03 Présentation Salon */}
                            <button
                              onClick={() => handleAddSection(
                                'presentation',
                                'Présentation du Salon',
                                { tagline: 'NOTRE MAISON', heading: 'Un savoir-faire d’artisanat', description: 'Une passion du geste juste et des finitions soignées.', imageUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80' },
                                { bgColor: '#f8fafc', paddingTop: '80px', paddingBottom: '80px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs">
                                <FileText className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Présentation</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Histoire & photo</span>
                            </button>

                            {/* 05 Galerie */}
                            <button
                              onClick={() => handleAddSection(
                                'gallery',
                                'Galerie Photos',
                                { tagline: 'RÉALISATIONS', heading: 'Nos Coupes & Réalisations' },
                                { bgColor: '#ffffff', paddingTop: '80px', paddingBottom: '80px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs">
                                <Maximize2 className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Galerie</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Photos réalisations</span>
                            </button>

                            {/* 07 Témoignages */}
                            <button
                              onClick={() => handleAddSection(
                                'testimonials',
                                'Avis & Témoignages',
                                { tagline: 'AVIS CERTIFIÉS', heading: 'Ce que pensent nos clients', items: [{ author: 'Julien B.', content: 'Coupe remarquable et détente absolue.', rating: 5 }] },
                                { bgColor: '#f8fafc', paddingTop: '80px', paddingBottom: '80px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-amber-500 shadow-xs">
                                <Star className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Témoignages</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Avis clients 5*</span>
                            </button>

                            {/* 09 Footer & Horaires */}
                            <button
                              onClick={() => handleAddSection(
                                'salon_footer',
                                'Pied de Page & Horaires',
                                { copyright: `© ${new Date().getFullYear()} ${site?.companyInfo?.brandName || site?.name?.split('—')[0]?.trim() || 'Mon Salon'}.` },
                                { bgColor: '#121214', textColor: '#94a3b8' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs">
                                <Clock className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Pied de Page</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Horaires & contact</span>
                            </button>

                            {/* 08 CTA Banner */}
                            <button
                              onClick={() => handleAddSection(
                                'cta_banner',
                                'Bannière Appel à l’Action',
                                { title: 'Prenez rendez-vous dès aujourd’hui', subtitle: 'Offrez-vous une expérience beauté unique.', buttonText: 'Réserver maintenant', buttonLink: '/reservation', imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80' },
                                { bgColor: '#121214', textColor: '#ffffff', paddingTop: '60px', paddingBottom: '60px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-amber-600 shadow-xs">
                                <Send className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Bannière CTA</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Appel à l’action</span>
                            </button>

                            {/* Hero Simple (sous-pages) */}
                            <button
                              onClick={() => handleAddSection(
                                'hero_simple',
                                'Bannière Simple',
                                { tagline: 'NOTRE MAISON', title: 'Titre de la page', subtitle: 'Une présentation claire et élégante pour vos visiteurs.', ctaPrimaryText: 'Prendre rendez-vous', ctaPrimaryLink: '/reservation', bgImageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=80', overlayOpacity: 55 },
                                { bgColor: '#0f172a', textColor: '#ffffff', paddingTop: '70px', paddingBottom: '70px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shadow-xs">
                                <Type className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Bannière Simple</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">En-tête de page</span>
                            </button>

                            {/* Points Clés / Engagements */}
                            <button
                              onClick={() => handleAddSection(
                                'features',
                                'Points Clés & Valeurs',
                                {
                                  tagline: 'NOS ENGAGEMENTS',
                                  heading: 'Pourquoi nous choisir',
                                  description: 'Des standards de qualité reconnus au service de votre image.',
                                  items: [
                                    { icon: 'ShieldCheck', title: 'Qualité Certifiée', description: 'Des produits rigoureusement sélectionnés.' },
                                    { icon: 'Sparkles', title: 'Savoir-Faire', description: 'Des techniques actuelles et sur-mesure.' },
                                    { icon: 'Award', title: 'Satisfaction', description: 'Votre confort avant tout.' }
                                  ]
                                },
                                { bgColor: '#ffffff', paddingTop: '70px', paddingBottom: '70px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-emerald-600 shadow-xs">
                                <ShieldCheck className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Points Clés</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Valeurs & atouts</span>
                            </button>

                            {/* Grille Produits Boutique */}
                            <button
                              onClick={() => handleAddSection(
                                'products_grid',
                                'Catalogue Produits',
                                { tagline: 'E-BOUTIQUE', heading: 'Nos Produits & Soins', description: 'Découvrez notre sélection disponible en boutique.', maxItems: 8 },
                                { bgColor: '#faf8f5', paddingTop: '70px', paddingBottom: '70px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-violet-600 shadow-xs">
                                <ShoppingBag className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Produits</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Grille boutique</span>
                            </button>

                            {/* Formulaire de Contact */}
                            <button
                              onClick={() => handleAddSection(
                                'contact_form',
                                'Formulaire de Contact',
                                { tagline: 'CONTACT DIRECT', heading: 'Envoyez-nous un message', description: 'Notre équipe vous répond rapidement.', buttonText: 'Envoyer le message', showContactInfo: true },
                                { bgColor: '#ffffff', paddingTop: '70px', paddingBottom: '70px' }
                              )}
                              className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left flex flex-col items-start gap-1 transition-all group"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-sky-600 shadow-xs">
                                <Mail className="w-3.5 h-3.5" />
                              </div>
                              <div className="font-bold text-slate-800 text-[10px] truncate w-full">Formulaire</div>
                              <span className="text-[9px] text-slate-400 block leading-none truncate w-full">Contact & devis</span>
                            </button>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Arborescence des sections actives sur la page */}
                    <div className="pt-4 border-t border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-500">
                          Sections sur cette page
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {sections.length}
                        </span>
                      </div>

                      <div className="space-y-1">
                        {sections.map((sec, idx) => {
                          const isSelected = sec.id === selectedSectionId;
                          return (
                            <div
                              key={sec.id}
                              onClick={() => handleSelectSection(sec.id)}
                              className={`rounded-xl p-2 text-xs font-semibold flex items-center justify-between cursor-pointer transition-all border ${isSelected
                                ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs'
                                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                                } ${sec.is_hidden ? 'opacity-40' : ''}`}
                            >
                              <div className="flex items-center gap-2 truncate pr-2">
                                <span className="w-4 h-4 rounded-md bg-slate-100 text-[10px] text-slate-500 flex items-center justify-center font-mono">
                                  {idx + 1}
                                </span>
                                <span className="truncate">{sec.name || sec.type}</span>
                              </div>

                              <div className="flex items-center gap-0.5">
                                <button
                                  onClick={(e) => { e.stopPropagation(); moveSection(idx, 'up'); }}
                                  disabled={idx === 0}
                                  className="p-1 hover:text-blue-600 disabled:opacity-20"
                                  title="Monter"
                                >
                                  <ChevronUp className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => { e.stopPropagation(); moveSection(idx, 'down'); }}
                                  disabled={idx === sections.length - 1}
                                  className="p-1 hover:text-blue-600 disabled:opacity-20"
                                  title="Descendre"
                                >
                                  <ChevronDown className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => { e.stopPropagation(); toggleHideSection(sec.id); }}
                                  className="p-1 hover:text-amber-600"
                                  title={sec.is_hidden ? 'Afficher' : 'Masquer'}
                                >
                                  {sec.is_hidden ? <EyeOff className="w-3 h-3 text-amber-500" /> : <Eye className="w-3 h-3" />}
                                </button>
                                <button
                                  onClick={(e) => { e.stopPropagation(); deleteSection(sec.id); }}
                                  className="p-1 hover:text-red-600"
                                  title="Supprimer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                )}

                {/* DRAWER CONTENT B: GESTIONNAIRE AVANCÉ DES PAGES */}
                {activeNavTab === 'pages' && (
                  <div className="flex-1 overflow-y-auto p-2.5 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[10px] uppercase tracking-wider text-slate-400">
                        Pages du Site ({pages.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsAddPageModalOpen(true)}
                        className="px-2 py-0.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] flex items-center gap-1 shadow-xs"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Ajouter</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {pages.map((p, idx) => {
                        const isActive = p.id === currentPageId;
                        const isEditingMeta = editingPageId === p.id;
                        const isPublished = p.is_published !== 0;

                        return (
                          <div
                            key={p.id}
                            className={`rounded-xl border transition-all overflow-hidden ${isActive
                              ? 'bg-blue-50/70 border-blue-500 shadow-xs'
                              : 'bg-white border-slate-200'
                              }`}
                          >
                            <div
                              onClick={() => handleSwitchPage(p.id)}
                              className="p-2 flex items-center justify-between gap-1.5 cursor-pointer hover:bg-slate-50/60"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="font-bold flex items-center gap-1 text-[11px] text-slate-900">
                                  <span className="truncate">{p.title}</span>
                                  {p.is_home === 1 && (
                                    <span className="text-[8px] font-extrabold px-1 py-0.5 bg-blue-100 text-blue-800 rounded shrink-0">
                                      ACCUEIL
                                    </span>
                                  )}
                                  {!isPublished && (
                                    <span className="text-[8px] font-extrabold px-1 py-0.5 bg-amber-100 text-amber-800 rounded shrink-0">
                                      MASQUÉE
                                    </span>
                                  )}
                                </div>
                                <span className="text-[9px] text-slate-400 font-mono truncate block">
                                  /{p.slug}
                                </span>
                              </div>

                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={(e) => { e.stopPropagation(); handleMovePage(idx, 'up'); }}
                                  className="p-1 hover:text-blue-600 text-slate-400 disabled:opacity-20"
                                  title="Monter"
                                >
                                  <ChevronUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === pages.length - 1}
                                  onClick={(e) => { e.stopPropagation(); handleMovePage(idx, 'down'); }}
                                  className="p-1 hover:text-blue-600 text-slate-400 disabled:opacity-20"
                                  title="Descendre"
                                >
                                  <ChevronDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); handleDuplicatePage(p); }}
                                  className="p-1 hover:text-emerald-600 text-slate-400"
                                  title="Dupliquer cette page"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); openPageSettings(p); }}
                                  className={`p-1 rounded ${isEditingMeta ? 'bg-blue-600 text-white' : 'hover:text-blue-600 text-slate-400'}`}
                                  title="Paramètres & SEO de la page"
                                >
                                  <Settings className="w-3 h-3" />
                                </button>
                                {!p.is_home && (
                                  <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); handleDeletePage(p.id); }}
                                    className="p-1 hover:text-red-600 text-slate-400"
                                    title="Supprimer cette page"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {isEditingMeta && (
                              <div className="p-2.5 bg-white border-t border-slate-200 space-y-2.5">
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-600 mb-1">Titre de la page</label>
                                  <input
                                    type="text"
                                    value={pageEditDraft.title}
                                    onChange={(e) => setPageEditDraft(prev => ({ ...prev, title: e.target.value }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold outline-none focus:border-blue-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-600 mb-1">URL (Slug)</label>
                                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
                                    <span className="text-[10px] text-slate-400 font-mono">/</span>
                                    <input
                                      type="text"
                                      value={pageEditDraft.slug}
                                      onChange={(e) => setPageEditDraft(prev => ({ ...prev, slug: e.target.value }))}
                                      placeholder="laisse vide pour accueil"
                                      className="flex-1 bg-transparent font-mono text-[11px] outline-none pl-0.5"
                                    />
                                  </div>
                                </div>

                                <div className="flex items-center justify-between pt-0.5">
                                  <span className="text-[10px] font-bold text-slate-600">Page publiée</span>
                                  <input
                                    type="checkbox"
                                    checked={pageEditDraft.is_published}
                                    onChange={(e) => setPageEditDraft(prev => ({ ...prev, is_published: e.target.checked }))}
                                    className="w-3.5 h-3.5 accent-blue-600 cursor-pointer"
                                  />
                                </div>

                                {!p.is_home && (
                                  <button
                                    type="button"
                                    onClick={() => handleSetHomePage(p.id)}
                                    disabled={savingPageMeta}
                                    className="w-full py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-[10px] font-bold flex items-center justify-center gap-1 border border-slate-200"
                                  >
                                    <Home className="w-3 h-3" />
                                    <span>Définir comme page d’accueil</span>
                                  </button>
                                )}

                                <div className="pt-1.5 border-t border-slate-100 space-y-2">
                                  <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 block">
                                    Référencement SEO de cette page
                                  </span>
                                  <div>
                                    <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Titre SEO (onglet Google)</label>
                                    <input
                                      type="text"
                                      value={pageEditDraft.seo_title}
                                      onChange={(e) => setPageEditDraft(prev => ({ ...prev, seo_title: e.target.value }))}
                                      placeholder={`${p.title} — ${site?.companyInfo?.brandName || 'Salon'}`}
                                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] outline-none focus:border-blue-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Meta Description SEO</label>
                                    <textarea
                                      rows={2}
                                      value={pageEditDraft.seo_description}
                                      onChange={(e) => setPageEditDraft(prev => ({ ...prev, seo_description: e.target.value }))}
                                      placeholder="Résumé affiché dans les résultats Google..."
                                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] outline-none focus:border-blue-500 resize-y"
                                    />
                                  </div>
                                </div>

                                <div className="flex gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingPageId(null)}
                                    className="flex-1 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-bold"
                                  >
                                    Fermer
                                  </button>
                                  <button
                                    type="button"
                                    disabled={savingPageMeta || !pageEditDraft.title.trim()}
                                    onClick={() => handleUpdatePageMeta(p.id)}
                                    className="flex-1 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold disabled:opacity-40"
                                  >
                                    {savingPageMeta ? '...' : 'Enregistrer'}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* DRAWER CONTENT C: IDENTITÉ VISUELLE, DESIGN, CONTENU & BLOC */}
                {activeNavTab === 'theme' && (
                  <div className="flex-1 flex flex-col overflow-hidden">

                    {/* Top Sub-tabs matching user request: [Design] [Contenu] [Bloc] [Thème] (Compact grid) */}
                    <div className="p-1.5 border-b border-slate-200 bg-slate-50/80 grid grid-cols-4 gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setInspectorTab('design')}
                        className={`py-1 text-[10px] font-bold rounded-lg transition-all text-center ${inspectorTab === 'design'
                          ? 'bg-white text-blue-600 shadow-xs border border-slate-200'
                          : 'text-slate-500 hover:text-slate-900'
                          }`}
                      >
                        Design
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectorTab('content')}
                        className={`py-1 text-[10px] font-bold rounded-lg transition-all text-center ${inspectorTab === 'content'
                          ? 'bg-white text-blue-600 shadow-xs border border-slate-200'
                          : 'text-slate-500 hover:text-slate-900'
                          }`}
                      >
                        Contenu
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectorTab('settings')}
                        className={`py-1 text-[10px] font-bold rounded-lg transition-all text-center ${inspectorTab === 'settings'
                          ? 'bg-white text-blue-600 shadow-xs border border-slate-200'
                          : 'text-slate-500 hover:text-slate-900'
                          }`}
                      >
                        Bloc
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectorTab('global')}
                        className={`py-1 text-[10px] font-bold rounded-lg transition-all text-center ${inspectorTab === 'global'
                          ? 'bg-white text-blue-600 shadow-xs border border-slate-200'
                          : 'text-slate-500 hover:text-slate-900'
                          }`}
                        title="Identité globale du salon"
                      >
                        Thème
                      </button>
                    </div>

                    {/* Sub-tab Content Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">

                      {/* SUB-TAB 1: DESIGN (Align, Spacing, Typography, Colors) */}
                      {inspectorTab === 'design' && (
                        <div className="space-y-5">
                          {selectedSection ? (
                            <>
                              {/* Selected Section Indicator */}
                              <div className="p-2.5 bg-blue-50/80 border border-blue-200/80 rounded-2xl flex items-center justify-between">
                                <div className="truncate pr-2">
                                  <span className="text-[10px] uppercase font-extrabold text-blue-600 tracking-wider block">
                                    Section Sélectionnée
                                  </span>
                                  <span className="font-bold text-slate-900 text-xs truncate block">
                                    {selectedSection.name || selectedSection.type}
                                  </span>
                                </div>
                                <span className="text-[9px] font-mono bg-blue-600 text-white px-2 py-0.5 rounded-full shrink-0 font-bold">
                                  {selectedSection.type}
                                </span>
                              </div>

                              {/* Align Icons */}
                              <div className="space-y-1.5">
                                <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 block">
                                  Alignement du contenu
                                </span>
                                <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
                                  <button
                                    type="button"
                                    onClick={() => updateSelectedSetting('alignment', 'left')}
                                    className={`flex-1 p-1.5 rounded-lg flex items-center justify-center transition-all ${selectedSection.settings?.alignment === 'left' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'
                                      }`}
                                    title="Aligner à gauche"
                                  >
                                    <AlignLeft className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateSelectedSetting('alignment', 'center')}
                                    className={`flex-1 p-1.5 rounded-lg flex items-center justify-center transition-all ${(selectedSection.settings?.alignment || 'center') === 'center' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'
                                      }`}
                                    title="Centrer"
                                  >
                                    <AlignCenter className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateSelectedSetting('alignment', 'right')}
                                    className={`flex-1 p-1.5 rounded-lg flex items-center justify-center transition-all ${selectedSection.settings?.alignment === 'right' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'
                                      }`}
                                    title="Aligner à droite"
                                  >
                                    <AlignRight className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateSelectedSetting('alignment', 'justify')}
                                    className={`flex-1 p-1.5 rounded-lg flex items-center justify-center transition-all ${selectedSection.settings?.alignment === 'justify' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'
                                      }`}
                                    title="Justifier"
                                  >
                                    <AlignJustify className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              {/* Spacing / Padding */}
                              <div className="space-y-2">
                                <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 block">
                                  Espacement & Marges (Padding)
                                </span>
                                <div>
                                  <div className="flex justify-between text-slate-500 mb-1">
                                    <span>Hauteur / padding vertical</span>
                                    <span className="font-mono font-bold text-slate-800">{selectedSection.styles?.paddingTop || '80px'}</span>
                                  </div>
                                  <input
                                    type="range"
                                    min="20"
                                    max="140"
                                    step="10"
                                    value={parseInt(selectedSection.styles?.paddingTop || '80')}
                                    onChange={(e) => {
                                      const v = `${e.target.value}px`;
                                      updateSelectedSectionProps({ styles: { paddingTop: v, paddingBottom: v } });
                                    }}
                                    className="w-full cursor-pointer accent-blue-600"
                                  />
                                </div>
                              </div>

                              {/* Typography */}
                              <div className="space-y-2">
                                <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 block">
                                  Typographie du bloc
                                </span>
                                <div>
                                  <select
                                    value={selectedSection.styles?.fontFamily || 'Inherit'}
                                    onChange={(e) => updateSelectedStyle('fontFamily', e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold outline-none"
                                  >
                                    <option value="Inherit">Police par défaut ({site?.globalTheme?.fontFamily || (isPlumberSite ? 'Montserrat' : 'Playfair Display')})</option>
                                    {EDITOR_FONT_OPTIONS.map((f) => (
                                      <option key={f.value} value={f.value}>{f.label}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              {/* Background Color & Image Overlay */}
                              <div className="space-y-2.5">
                                <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 block">
                                  Couleurs du Bloc
                                </span>

                                <div className="flex items-center justify-between">
                                  <span className="text-slate-600 font-medium">Couleur d'arrière-plan</span>
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="color"
                                      value={selectedSection.styles?.bgColor || '#ffffff'}
                                      onChange={(e) => updateSelectedStyle('bgColor', e.target.value)}
                                      className="w-7 h-7 rounded-lg cursor-pointer border border-slate-200"
                                    />
                                    <span className="font-mono text-[11px] text-slate-600">
                                      {selectedSection.styles?.bgColor || '#ffffff'}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between">
                                  <span className="text-slate-600 font-medium">Couleur du texte</span>
                                  <div className="flex items-center gap-2">
                                    {selectedSection.styles?.textColor && (
                                      <button
                                        type="button"
                                        onClick={() => updateSelectedStyle('textColor', undefined)}
                                        className="text-[10px] text-amber-600 hover:underline cursor-pointer"
                                      >
                                        Défaut
                                      </button>
                                    )}
                                    <input
                                      type="color"
                                      value={selectedSection.styles?.textColor || (isPlumberSite ? '#052c52' : '#0f172a')}
                                      onChange={(e) => updateSelectedStyle('textColor', e.target.value)}
                                      className="w-7 h-7 rounded-lg cursor-pointer border border-slate-200"
                                    />
                                    <span className="font-mono text-[11px] text-slate-600">
                                      {selectedSection.styles?.textColor || 'Auto'}
                                    </span>
                                  </div>
                                </div>

                                {selectedSection.settings?.overlayOpacity !== undefined && (
                                  <div>
                                    <div className="flex justify-between text-slate-500 mb-1">
                                      <span>Filtre d'assombrissement</span>
                                      <span className="font-mono">{selectedSection.settings.overlayOpacity} %</span>
                                    </div>
                                    <input
                                      type="range"
                                      min="0"
                                      max="90"
                                      value={selectedSection.settings.overlayOpacity || 50}
                                      onChange={(e) => updateSelectedSetting('overlayOpacity', parseInt(e.target.value))}
                                      className="w-full cursor-pointer accent-blue-600"
                                    />
                                  </div>
                                )}

                                {/* Image de fond BG du Hero dans l'onglet Design */}
                                {selectedSection.type === 'hero' && (
                                  <div className="pt-2 border-t border-slate-200/80">
                                    <ImageFrameControl
                                      label={isPlumberSite ? 'Photo principale Hero' : 'Image Background'}
                                      value={selectedSection.settings?.bgImageUrl === '/images/slides/slide-1.png' ? '' : (selectedSection.settings?.bgImageUrl || '')}
                                      onChange={(url) => updateSelectedSettings({ bgImageUrl: url, slide1BgImageUrl: url }, true)}
                                      aspectRatio="video"
                                      quickOptions={isPlumberSite
                                        ? [
                                          { label: 'Robinet Chrome', url: '/images/plombier/hero-faucet.png' },
                                          { label: 'Salle de Bain', url: '/images/plombier/about-bathroom.png' },
                                          { label: 'Sanitaire', url: '/images/plombier/service-sanitaire.png' }
                                        ]
                                        : [
                                          { label: 'Salon Chic', url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1920&q=80' },
                                          { label: 'Salon Lumineux', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1920&q=80' },
                                          { label: 'Minimaliste', url: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1920&q=80' }
                                        ]}
                                    />
                                  </div>
                                )}
                                {/* Button Color for this Section */}
                                <div className="pt-3 border-t border-slate-200/80 space-y-2.5">
                                  <div className="flex items-center justify-between">
                                    <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-500 block">
                                      Couleur des boutons de ce bloc
                                    </span>
                                    {selectedSection.styles?.buttonColor && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          updateSelectedSectionProps({
                                            styles: { buttonColor: undefined, buttonTextColor: undefined }
                                          });
                                        }}
                                        className="text-[10px] text-amber-600 hover:underline"
                                      >
                                        Défaut
                                      </button>
                                    )}
                                  </div>

                                  {/* Swatches */}
                                  <div className="grid grid-cols-6 gap-1.5">
                                    {(isPlumberSite
                                      ? [
                                        { name: 'Orange Artisan', bg: '#f29100', text: '#ffffff' },
                                        { name: 'Bleu Azur', bg: '#008bd2', text: '#ffffff' },
                                        { name: 'Marine Pro', bg: '#052c52', text: '#ffffff' },
                                        { name: 'Émeraude', bg: '#059669', text: '#ffffff' },
                                        { name: 'Saphir Nocturne', bg: '#1D4ED8', text: '#ffffff' },
                                        { name: 'Noir Onyx', bg: '#0F172A', text: '#ffffff' },
                                        { name: 'Cuivre Artisan', bg: '#C2410C', text: '#ffffff' },
                                        { name: 'Ambre', bg: '#B45309', text: '#ffffff' },
                                        { name: 'Cyan', bg: '#0891B2', text: '#ffffff' },
                                        { name: 'Indigo', bg: '#4F46E5', text: '#ffffff' },
                                        { name: 'Rouge Carmin', bg: '#DC2626', text: '#ffffff' },
                                        { name: 'Blanc Pur', bg: '#FFFFFF', text: '#052c52' }
                                      ]
                                      : [
                                        { name: 'Or Prestige', bg: '#c5a880', text: '#1c1917' },
                                        { name: 'Ambre & Miel', bg: '#B45309', text: '#ffffff' },
                                        { name: 'Chocolat Intense', bg: '#78350F', text: '#ffffff' },
                                        { name: 'Rose Poudré', bg: '#BE185D', text: '#ffffff' },
                                        { name: 'Framboise', bg: '#9D174D', text: '#ffffff' },
                                        { name: 'Émeraude', bg: '#059669', text: '#ffffff' },
                                        { name: 'Saphir Nocturne', bg: '#1D4ED8', text: '#ffffff' },
                                        { name: 'Noir Onyx', bg: '#0F172A', text: '#ffffff' },
                                        { name: 'Terracotta', bg: '#C2410C', text: '#ffffff' },
                                        { name: 'Violet Impérial', bg: '#7C3AED', text: '#ffffff' },
                                        { name: 'Rouge Carmin', bg: '#DC2626', text: '#ffffff' },
                                        { name: 'Blanc Pur', bg: '#FFFFFF', text: '#1c1917' }
                                      ]
                                    ).map((b, idx) => {
                                      const isSel = (selectedSection.styles?.buttonColor === b.bg) || (!selectedSection.styles?.buttonColor && (site?.globalTheme?.buttonColor || site?.globalTheme?.primaryColor || '#c5a880') === b.bg);
                                      return (
                                        <button
                                          key={idx}
                                          type="button"
                                          onClick={() => {
                                            updateSelectedSectionProps({
                                              styles: { buttonColor: b.bg, buttonTextColor: b.text }
                                            });
                                          }}
                                          className={`h-7 rounded-lg border transition-all flex items-center justify-center ${isSel ? 'ring-2 ring-amber-500 border-white scale-105 shadow-sm' : 'border-slate-300 hover:scale-102'
                                            }`}
                                          style={{ backgroundColor: b.bg }}
                                          title={b.name}
                                        >
                                          {isSel && <Check className="w-3 h-3 stroke-[3]" style={{ color: b.text }} />}
                                        </button>
                                      );
                                    })}
                                  </div>

                                  <div className="flex items-center justify-between pt-1">
                                    <span className="text-slate-600 font-medium text-[11px]">Nuancier personnalisé</span>
                                    <div className="flex items-center gap-2">
                                      <input
                                        type="color"
                                        value={selectedSection.styles?.buttonColor || site?.globalTheme?.buttonColor || site?.globalTheme?.primaryColor || '#c5a880'}
                                        onChange={(e) => updateSelectedStyle('buttonColor', e.target.value)}
                                        className="w-7 h-7 rounded-lg cursor-pointer border border-slate-200"
                                      />
                                      <span className="font-mono text-[11px] text-slate-600">
                                        {selectedSection.styles?.buttonColor || site?.globalTheme?.buttonColor || site?.globalTheme?.primaryColor || '#c5a880'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </>
                          ) : (
                            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 space-y-1">
                              <span className="font-bold block">💡 Aucun bloc sélectionné</span>
                              <p className="text-[11px] text-amber-700 leading-relaxed">
                                Cliquez sur n'importe quel bloc dans la prévisualisation centrale pour personnaliser son design, son espacement et ses couleurs.
                              </p>
                            </div>
                          )}

                          {/* Quick Theme Colors Shortcut */}
                          <div className="pt-4 border-t border-slate-200 space-y-3">
                            <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 block">
                              Couleurs Générales du Thème
                            </span>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-600">{isPlumberSite ? 'Couleur Principale (Azur)' : 'Couleur Principale (Or / Cuir)'}</span>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="color"
                                    value={site?.globalTheme?.primaryColor || '#c5a880'}
                                    onChange={(e) => updateGlobalTheme({ primaryColor: e.target.value }, false)}
                                    className="w-7 h-7 rounded-lg cursor-pointer border border-slate-200"
                                  />
                                  <span className="font-mono text-[11px] text-slate-700">
                                    {site?.globalTheme?.primaryColor || '#c5a880'}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-slate-600 font-semibold text-amber-900">Couleur des boutons (Site Global)</span>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="color"
                                    value={site?.globalTheme?.buttonColor || site?.globalTheme?.primaryColor || '#c5a880'}
                                    onChange={(e) => updateGlobalTheme({ buttonColor: e.target.value }, false)}
                                    className="w-7 h-7 rounded-lg cursor-pointer border border-slate-200"
                                  />
                                  <span className="font-mono text-[11px] text-slate-700 font-bold">
                                    {site?.globalTheme?.buttonColor || site?.globalTheme?.primaryColor || '#c5a880'}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-slate-600">Arrière-plan Sombre</span>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="color"
                                    value={site?.globalTheme?.secondaryColor || '#0f172a'}
                                    onChange={(e) => updateGlobalTheme({ secondaryColor: e.target.value }, false)}
                                    className="w-7 h-7 rounded-lg cursor-pointer border border-slate-200"
                                  />
                                  <span className="font-mono text-[11px] text-slate-700">
                                    {site?.globalTheme?.secondaryColor || '#0f172a'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                        </div>
                      )}

                      {/* SUB-TAB 2: CONTENU (Titres, Sous-titres, Images, Boutons CTA) */}
                      {inspectorTab === 'content' && (
                        <div className="space-y-4">
                          {selectedSection ? (
                            <>
                              <div className="p-2.5 bg-blue-50/80 border border-blue-200/80 rounded-2xl flex items-center justify-between">
                                <div className="truncate pr-2">
                                  <span className="text-[10px] uppercase font-extrabold text-blue-600 tracking-wider block">
                                    Contenu du Bloc
                                  </span>
                                  <span className="font-bold text-slate-900 text-xs truncate block">
                                    {selectedSection.name || selectedSection.type}
                                  </span>
                                </div>
                              </div>

                              {/* DÉDIÉ 01. EN-TÊTE & NAVIGATION : LOGO, NOM COMMERCIAL, MENUS, BOUTON, TOP BAR */}
                              {selectedSection.type === 'header' ? (
                                <div className="space-y-4">
                                  {/* Section 1 : Logo & Identité Visuelle */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3.5">
                                    <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">Logo & Identité</span>
                                      <button
                                        type="button"
                                        onClick={openGlobalIdentityTab}
                                        className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
                                      >
                                        Réglages globaux
                                      </button>
                                    </div>

                                    {/* Logo Image avec aperçu de l'icône par défaut, taille sélectionnable et spécifications */}
                                    <div className="space-y-2">
                                      {!(selectedSection.settings?.logoUrl || site?.companyInfo?.logoUrl) && (
                                        <div className={`p-2.5 bg-white border rounded-xl flex items-center gap-2.5 ${isPlumberSite ? 'border-sky-200/80' : 'border-amber-200/80'}`}>
                                          <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${isPlumberSite ? 'bg-[#052c52] text-[#38bdf8]' : 'bg-stone-900'}`}>
                                            {isPlumberSite ? (
                                              <Wrench className="w-4 h-4" />
                                            ) : (
                                              <img src="/favicon-salon.svg" alt="Icône par défaut" className="w-7 h-7 object-contain" />
                                            )}
                                          </div>
                                          <div className="min-w-0 flex-1">
                                            <span className="text-[11px] font-bold text-stone-800 block leading-tight">
                                              {isPlumberSite ? 'Emblème AQUA PRO par défaut actif' : 'Icône par défaut active'}
                                            </span>
                                            <span className="text-[10px] text-stone-500 block leading-tight mt-0.5">
                                              Importez votre image ci-dessous pour la remplacer.
                                            </span>
                                          </div>
                                        </div>
                                      )}

                                      <ImageFrameControl
                                        label={isPlumberSite ? 'Logo officiel de l’entreprise (image)' : 'Logo officiel du salon (image)'}
                                        value={(selectedSection.settings?.logoUrl && selectedSection.settings.logoUrl.trim() !== '') ? selectedSection.settings.logoUrl : (site?.companyInfo?.logoUrl || '')}
                                        onChange={(url) => {
                                          updateSelectedSetting('logoUrl', url, true);
                                          updateGlobalIdentity({ logoUrl: url }, true);
                                        }}
                                        aspectRatio="square"
                                        placeholderText="Importer votre logo (PNG, SVG, JPG)"
                                      />

                                      {/* Sélecteur de taille du logo dans l'en-tête */}
                                      <div>
                                        <label className="block text-[10px] font-bold text-stone-600 mb-1">
                                          Taille du logo dans l’en-tête
                                        </label>
                                        <div className="grid grid-cols-3 gap-1.5">
                                          {[
                                            { id: 'sm', label: 'Compact (44px)' },
                                            { id: 'md', label: 'Standard (56px)' },
                                            { id: 'lg', label: 'Grand (64px)' }
                                          ].map((sz) => {
                                            const currentSz = selectedSection.settings?.logoSize || site?.companyInfo?.headerLogoSize || 'md';
                                            return (
                                              <button
                                                key={sz.id}
                                                type="button"
                                                onClick={() => {
                                                  updateSelectedSetting('logoSize', sz.id);
                                                  updateGlobalIdentity({ headerLogoSize: sz.id });
                                                }}
                                                className={`py-1.5 px-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${currentSz === sz.id
                                                  ? 'bg-slate-900 text-white border-slate-900'
                                                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                                                  }`}
                                              >
                                                {sz.label}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>

                                      {!(selectedSection.settings?.logoUrl || site?.companyInfo?.logoUrl) && (
                                        <label className="flex items-center justify-between gap-2 text-[11px] font-medium text-stone-600 cursor-pointer pt-0.5">
                                          <span>Masquer l’icône par défaut</span>
                                          <input
                                            type="checkbox"
                                            checked={selectedSection.settings?.hideDefaultIcon === true || site?.companyInfo?.hideDefaultIcon === true}
                                            onChange={(e) => {
                                              updateSelectedSetting('hideDefaultIcon', e.target.checked);
                                              updateGlobalIdentity({ hideDefaultIcon: e.target.checked });
                                            }}
                                            className="w-4 h-4 rounded accent-amber-600 cursor-pointer"
                                          />
                                        </label>
                                      )}

                                      <p className="text-[10px] text-stone-500 bg-white border border-stone-200/80 rounded-lg px-2.5 py-1.5 leading-snug">
                                        <strong className="text-stone-700">Taille recommandée :</strong> 400 × 120 px (horizontal) ou 256 × 256 px (carré) — PNG / SVG transparent, max 2 Mo.
                                      </p>
                                    </div>

                                    {/* Nom commercial / Marque */}
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Nom affiché dans l’en-tête
                                      </label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.brandName !== undefined ? selectedSection.settings.brandName : (site?.companyInfo?.brandName || site?.name?.split('—')[0]?.trim() || '')}
                                        onChange={(e) => updateSelectedSetting('brandName', e.target.value)}
                                        placeholder="Laissez vide pour afficher uniquement le logo..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 font-semibold text-stone-900"
                                      />
                                    </div>

                                    {/* Slogan / Sous-titre */}
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Sous-titre / Slogan
                                      </label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.subtitle !== undefined ? selectedSection.settings.subtitle : (site?.companyInfo?.subtitle || '')}
                                        onChange={(e) => updateSelectedSetting('subtitle', e.target.value)}
                                        placeholder="Laissez vide pour masquer le slogan..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 text-stone-700"
                                      />
                                    </div>

                                    {isPlumberSite && (
                                      <div className="space-y-2.5 pt-1 border-t border-stone-200/80">
                                        <label className="flex items-center justify-between gap-2 text-[11px] font-semibold text-stone-700 cursor-pointer">
                                          <span>Afficher le téléphone dans l’en-tête</span>
                                          <input
                                            type="checkbox"
                                            checked={selectedSection.settings?.showPhone !== false}
                                            onChange={(e) => updateSelectedSetting('showPhone', e.target.checked)}
                                            className="w-4 h-4 accent-sky-600 cursor-pointer"
                                          />
                                        </label>
                                        <div>
                                          <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                            Téléphone affiché
                                          </label>
                                          <input
                                            type="text"
                                            value={selectedSection.settings?.phone !== undefined ? selectedSection.settings.phone : (site?.companyInfo?.phone || '')}
                                            onChange={(e) => {
                                              updateSelectedSetting('phone', e.target.value);
                                              updateGlobalIdentity({ phone: e.target.value });
                                            }}
                                            placeholder="Ex: 06 12 34 56 78"
                                            className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500 font-semibold text-stone-800"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                            Sous-texte téléphone
                                          </label>
                                          <input
                                            type="text"
                                            value={selectedSection.settings?.phoneSubtext !== undefined ? selectedSection.settings.phoneSubtext : 'Appel gratuit'}
                                            onChange={(e) => updateSelectedSetting('phoneSubtext', e.target.value)}
                                            placeholder="Ex: Appel gratuit"
                                            className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500 text-stone-700"
                                          />
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  {/* Section 2 : Menus de navigation de l'En-tête */}
                                  {renderNavLinksEditor(
                                    'navLinks',
                                    isPlumberSite
                                      ? [
                                        { label: 'Accueil', url: '/' },
                                        { label: 'Services', url: '/services' },
                                        { label: 'À propos', url: '/a-propos' },
                                        { label: 'Réalisations', url: '/realisations' },
                                        { label: 'Avis clients', url: '/#avis' },
                                        { label: 'Contact', url: '/contact' }
                                      ]
                                      : [
                                        { label: 'Accueil', url: '/' },
                                        { label: 'Prestations', url: '#prestations' },
                                        { label: 'Notre équipe', url: '#equipe' },
                                        { label: 'Galerie', url: '#galerie' },
                                        { label: 'Avis', url: '#avis' },
                                        { label: 'Contact', url: '#contact' }
                                      ],
                                    'Menu de navigation (En-tête)'
                                  )}

                                  {/* Section 3 : Bouton de réservation */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">Bouton d’action</span>
                                    </div>
                                    <ButtonLinkControl
                                      label="Bouton"
                                      pages={pages}
                                      buttonText={selectedSection.settings?.ctaButtonText !== undefined ? selectedSection.settings.ctaButtonText : (isPlumberSite ? 'Demander un devis' : 'Prendre rendez-vous')}
                                      buttonLink={selectedSection.settings?.ctaButtonLink !== undefined ? selectedSection.settings.ctaButtonLink : (isPlumberSite ? '/contact' : '#reservation')}
                                      onTextChange={(text) => updateSelectedSetting('ctaButtonText', text)}
                                      onLinkChange={(link) => updateSelectedSetting('ctaButtonLink', link)}
                                      placeholderText="Texte du bouton..."
                                      placeholderLink={isPlumberSite ? '/contact' : '#reservation'}
                                    />
                                    <div className="flex items-center justify-between pt-1 border-t border-stone-200/80">
                                      <span className="text-[11px] text-stone-600 font-medium">Couleur du bouton En-tête</span>
                                      <div className="flex items-center gap-2">
                                        <input
                                          type="color"
                                          value={selectedSection.styles?.buttonColor || selectedSection.settings?.buttonColor || site?.globalTheme?.buttonColor || (isPlumberSite ? '#f29100' : '#c5a880')}
                                          onChange={(e) => {
                                            updateSelectedSectionProps({
                                              styles: { buttonColor: e.target.value },
                                              settings: { buttonColor: e.target.value }
                                            });
                                          }}
                                          className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                        />
                                        <span className="font-mono text-[10px] text-stone-600">
                                          {selectedSection.styles?.buttonColor || selectedSection.settings?.buttonColor || site?.globalTheme?.buttonColor || (isPlumberSite ? '#f29100' : '#c5a880')}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Section 4 : Bandeau Supérieur (Top Bar — synchronisé avec les Réglages globaux) */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                                      <label
                                        className="flex items-center gap-2 cursor-pointer select-none group"
                                        onClick={() => {
                                          const current = selectedSection.settings?.showTopBar !== false;
                                          updateSelectedSetting('showTopBar', !current);
                                        }}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={selectedSection.settings?.showTopBar !== false}
                                          onChange={() => { }}
                                          className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-stone-300 cursor-pointer accent-amber-600"
                                        />
                                        <span className="text-xs font-bold text-stone-900 group-hover:text-amber-700 transition-colors">
                                          Bandeau coordonnées (Top Bar)
                                        </span>
                                      </label>
                                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${selectedSection.settings?.showTopBar !== false
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-stone-100 text-stone-500 border border-stone-200'
                                        }`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${selectedSection.settings?.showTopBar !== false ? 'bg-emerald-500' : 'bg-stone-400'
                                          }`} />
                                        <span>{selectedSection.settings?.showTopBar !== false ? 'Activé' : 'Masqué'}</span>
                                      </span>
                                    </div>

                                    {selectedSection.settings?.showTopBar !== false && (
                                      <div className="p-2.5 bg-white border border-stone-200 rounded-xl space-y-2">
                                        <p className="text-[11px] text-stone-600 leading-relaxed">
                                          Le téléphone, l’e-mail et les réseaux sociaux du bandeau noir sont synchronisés automatiquement avec vos <strong>Réglages globaux</strong> (en-tête + pied de page).
                                        </p>
                                        <div className="text-[10px] text-stone-500 space-y-0.5 font-mono bg-stone-50 p-2 rounded-lg">
                                          <div>Tél : {site?.companyInfo?.phone || 'Non renseigné'}</div>
                                          <div className="truncate">Email : {site?.companyInfo?.email || 'Non renseigné'}</div>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={openGlobalIdentityTab}
                                          className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors cursor-pointer"
                                        >
                                          Modifier les coordonnées globales
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ) : selectedSection.type === 'hero' ? (() => {
                                const defaultTitleHex = isPlumberSite || isFahrradSite
                                  ? '#ffffff'
                                  : (selectedSection.settings?.slide1BgImageUrl || selectedSection.settings?.bgImageUrl ? '#ffffff' : '#1c1917');
                                const defaultAccentHex = isFahrradSite
                                  ? '#F59E0B'
                                  : isPlumberSite
                                    ? '#f59e0b'
                                    : (site?.globalTheme?.primaryColor || '#c5a880');
                                const defaultSubtitleHex = isFahrradSite ? '#e7e5e4' : isPlumberSite ? '#e0f2fe' : '#57534e';
                                const heroContrastSwatches = ['#ffffff', '#0f172a', '#1c1917', '#052c52', '#c5a880', '#f29100'];

                                const renderHeroTypographyColorsCard = () => (
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">
                                        Typographie & Couleurs du texte
                                      </span>
                                      {(selectedSection.settings?.titleFont ||
                                        selectedSection.settings?.subtitleFont ||
                                        selectedSection.settings?.titleColor ||
                                        selectedSection.settings?.titleAccentColor ||
                                        selectedSection.settings?.subtitleColor) && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              updateSelectedSettings({
                                                titleFont: undefined,
                                                subtitleFont: undefined,
                                                titleColor: undefined,
                                                titleAccentColor: undefined,
                                                subtitleColor: undefined
                                              })
                                            }
                                            className="text-[10px] font-bold text-amber-600 hover:underline cursor-pointer"
                                          >
                                            Réinitialiser
                                          </button>
                                        )}
                                    </div>

                                    {/* Police du titre */}
                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">
                                        Police du titre principal
                                      </label>
                                      <select
                                        value={selectedSection.settings?.titleFont || 'Inherit'}
                                        onChange={(e) => updateSelectedSetting('titleFont', e.target.value)}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                      >
                                        <option value="Inherit">
                                          Par défaut ({site?.globalTheme?.fontFamily || (isPlumberSite || isFahrradSite ? 'Montserrat' : 'Playfair Display')})
                                        </option>
                                        {EDITOR_FONT_OPTIONS.map((f) => (
                                          <option key={f.value} value={f.value}>{f.label}</option>
                                        ))}
                                      </select>
                                    </div>

                                    {/* Police du sous-titre */}
                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">
                                        Police du sous-titre
                                      </label>
                                      <select
                                        value={selectedSection.settings?.subtitleFont || 'Inherit'}
                                        onChange={(e) => updateSelectedSetting('subtitleFont', e.target.value)}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                      >
                                        <option value="Inherit">Par défaut (Corps du thème)</option>
                                        {EDITOR_FONT_OPTIONS.map((f) => (
                                          <option key={f.value} value={f.value}>{f.label}</option>
                                        ))}
                                      </select>
                                    </div>

                                    {/* Couleur Titre Principal */}
                                    <div className="space-y-1.5 pt-1 border-t border-stone-200/80">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-semibold text-stone-700">Couleur titre principal</span>
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            type="color"
                                            value={selectedSection.settings?.titleColor || defaultTitleHex}
                                            onChange={(e) => updateSelectedSetting('titleColor', e.target.value)}
                                            className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                          />
                                          <span className="font-mono text-[10px] text-stone-600">
                                            {selectedSection.settings?.titleColor || 'Auto'}
                                          </span>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        {heroContrastSwatches.map((hex) => (
                                          <button
                                            key={hex}
                                            type="button"
                                            onClick={() => updateSelectedSetting('titleColor', hex)}
                                            className={`w-5 h-5 rounded-full border cursor-pointer ${selectedSection.settings?.titleColor === hex
                                              ? 'ring-2 ring-amber-500 border-white'
                                              : 'border-stone-300'
                                              }`}
                                            style={{ backgroundColor: hex }}
                                            title={hex}
                                          />
                                        ))}
                                      </div>
                                    </div>

                                    {/* Couleur Mot mis en valeur */}
                                    <div className="space-y-1.5 pt-1 border-t border-stone-200/80">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-semibold text-stone-700">Couleur mot mis en valeur</span>
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            type="color"
                                            value={selectedSection.settings?.titleAccentColor || defaultAccentHex}
                                            onChange={(e) => updateSelectedSetting('titleAccentColor', e.target.value)}
                                            className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                          />
                                          <span className="font-mono text-[10px] text-stone-600">
                                            {selectedSection.settings?.titleAccentColor || 'Auto'}
                                          </span>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        {heroContrastSwatches.map((hex) => (
                                          <button
                                            key={hex}
                                            type="button"
                                            onClick={() => updateSelectedSetting('titleAccentColor', hex)}
                                            className={`w-5 h-5 rounded-full border cursor-pointer ${selectedSection.settings?.titleAccentColor === hex
                                              ? 'ring-2 ring-amber-500 border-white'
                                              : 'border-stone-300'
                                              }`}
                                            style={{ backgroundColor: hex }}
                                            title={hex}
                                          />
                                        ))}
                                      </div>
                                    </div>

                                    {/* Couleur Sous-titre */}
                                    <div className="space-y-1.5 pt-1 border-t border-stone-200/80">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-semibold text-stone-700">Couleur sous-titre</span>
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            type="color"
                                            value={selectedSection.settings?.subtitleColor || defaultSubtitleHex}
                                            onChange={(e) => updateSelectedSetting('subtitleColor', e.target.value)}
                                            className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                          />
                                          <span className="font-mono text-[10px] text-stone-600">
                                            {selectedSection.settings?.subtitleColor || 'Auto'}
                                          </span>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        {heroContrastSwatches.map((hex) => (
                                          <button
                                            key={hex}
                                            type="button"
                                            onClick={() => updateSelectedSetting('subtitleColor', hex)}
                                            className={`w-5 h-5 rounded-full border cursor-pointer ${selectedSection.settings?.subtitleColor === hex
                                              ? 'ring-2 ring-amber-500 border-white'
                                              : 'border-stone-300'
                                              }`}
                                            style={{ backgroundColor: hex }}
                                            title={hex}
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                );

                                return (
                                  <div className="space-y-4">
                                    {isFahrradSite ? (() => {
                                      const slidesList =
                                        Array.isArray(selectedSection.settings?.slides) && selectedSection.settings.slides.length > 0
                                          ? selectedSection.settings.slides
                                          : FAHRRAD_DEFAULT_HERO_SLIDES;
                                      const activeIdx = Number(selectedSection.settings?.activeSlideIndex || 0) % slidesList.length;
                                      const currSlide = slidesList[activeIdx] || slidesList[0];

                                      const updateSlideField = (field: string, value: any) => {
                                        const nextSlides = slidesList.map((sl: any, i: number) =>
                                          i === activeIdx ? { ...sl, [field]: value } : sl
                                        );
                                        updateSelectedSetting('slides', nextSlides);
                                      };

                                      return (
                                        <>
                                          <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                                              <span className="text-xs font-bold text-stone-900">Hero Slider E-Commerce (3 Slides)</span>
                                              <label className="flex items-center gap-1.5 text-[10px] font-bold text-stone-600 cursor-pointer">
                                                <input
                                                  type="checkbox"
                                                  checked={selectedSection.settings?.enableCarousel !== false}
                                                  onChange={(e) => updateSelectedSetting('enableCarousel', e.target.checked)}
                                                  className="w-3.5 h-3.5 accent-orange-500"
                                                />
                                                Auto-Slide
                                              </label>
                                            </div>

                                            {/* Slide selector */}
                                            <div className="grid grid-cols-3 gap-1.5">
                                              {slidesList.map((_: any, idx: number) => (
                                                <button
                                                  key={idx}
                                                  type="button"
                                                  onClick={() => updateSelectedSetting('activeSlideIndex', idx)}
                                                  className={`py-1.5 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${idx === activeIdx
                                                    ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                                                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                                                    }`}
                                                >
                                                  Slide {idx + 1}
                                                </button>
                                              ))}
                                            </div>

                                            <ImageFrameControl
                                              label={`Image Slide ${activeIdx + 1}`}
                                              value={currSlide.image || '/images/fahrrad/slide-1.png'}
                                              onChange={(url) => updateSlideField('image', url)}
                                              aspectRatio="video"
                                              quickOptions={[
                                                { label: 'Hero 1', url: '/images/fahrrad/slide-1.png' },
                                                { label: 'Hero 2', url: CYCLE_STORE_HERO_SLIDE_2 },
                                                { label: 'Hero 3', url: '/images/fahrrad/slide-3.jpg' }
                                              ]}
                                            />

                                            <div>
                                              <label className="block text-[10px] font-bold text-stone-600 mb-1">Badge / Eyebrow</label>
                                              <input
                                                type="text"
                                                value={currSlide.eyebrow || ''}
                                                onChange={(e) => updateSlideField('eyebrow', e.target.value)}
                                                className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-orange-500"
                                              />
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                              <div>
                                                <label className="block text-[10px] font-bold text-stone-600 mb-1">Titre principal</label>
                                                <input
                                                  type="text"
                                                  value={currSlide.titleWhite || ''}
                                                  onChange={(e) => updateSlideField('titleWhite', e.target.value)}
                                                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs font-bold outline-none focus:border-orange-500"
                                                />
                                              </div>
                                              <div>
                                                <label className="block text-[10px] font-bold text-stone-600 mb-1">Titre accenturé</label>
                                                <input
                                                  type="text"
                                                  value={currSlide.titleGold || ''}
                                                  onChange={(e) => updateSlideField('titleGold', e.target.value)}
                                                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs font-bold outline-none focus:border-orange-500"
                                                />
                                              </div>
                                            </div>

                                            <div>
                                              <label className="block text-[10px] font-bold text-stone-600 mb-1">Description</label>
                                              <textarea
                                                rows={2}
                                                value={currSlide.description || ''}
                                                onChange={(e) => updateSlideField('description', e.target.value)}
                                                className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-orange-500 resize-y"
                                              />
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                              <div>
                                                <label className="block text-[10px] font-bold text-stone-600 mb-1">Bouton 1 (Texte)</label>
                                                <input
                                                  type="text"
                                                  value={currSlide.ctaPrimaryText || ''}
                                                  onChange={(e) => updateSlideField('ctaPrimaryText', e.target.value)}
                                                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-orange-500"
                                                />
                                              </div>
                                              <div>
                                                <label className="block text-[10px] font-bold text-stone-600 mb-1">Bouton 1 (Lien)</label>
                                                <input
                                                  type="text"
                                                  value={currSlide.ctaPrimaryLink || ''}
                                                  onChange={(e) => updateSlideField('ctaPrimaryLink', e.target.value)}
                                                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-orange-500"
                                                />
                                              </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                              <div>
                                                <label className="block text-[10px] font-bold text-stone-600 mb-1">Bouton 2 (Texte)</label>
                                                <input
                                                  type="text"
                                                  value={currSlide.ctaSecondaryText || ''}
                                                  onChange={(e) => updateSlideField('ctaSecondaryText', e.target.value)}
                                                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-orange-500"
                                                />
                                              </div>
                                              <div>
                                                <label className="block text-[10px] font-bold text-stone-600 mb-1">Bouton 2 (Lien)</label>
                                                <input
                                                  type="text"
                                                  value={currSlide.ctaSecondaryLink || ''}
                                                  onChange={(e) => updateSlideField('ctaSecondaryLink', e.target.value)}
                                                  className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-orange-500"
                                                />
                                              </div>
                                            </div>

                                            <div>
                                              <label className="block text-[10px] font-bold text-stone-600 mb-1">Bandeau tags bas de slide</label>
                                              <input
                                                type="text"
                                                value={currSlide.tags || ''}
                                                onChange={(e) => updateSlideField('tags', e.target.value)}
                                                className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-orange-500"
                                              />
                                            </div>
                                          </div>
                                          {renderHeroTypographyColorsCard()}
                                        </>
                                      );
                                    })() : isPlumberSite ? (
                                      <>
                                        <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3.5">
                                          <div className="border-b border-stone-200 pb-2">
                                            <span className="text-xs font-bold text-stone-900">Bannière Principale</span>
                                          </div>

                                          <div>
                                            <label className="block text-[11px] font-bold text-stone-700 mb-1">Titre ligne 1</label>
                                            <input
                                              type="text"
                                              value={selectedSection.settings?.titlePrefix !== undefined ? selectedSection.settings.titlePrefix : (selectedSection.settings?.title || '')}
                                              onChange={(e) => updateSelectedSetting('titlePrefix', e.target.value)}
                                              placeholder="Ex: Votre confort,"
                                              className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500 font-semibold text-stone-900"
                                            />
                                          </div>

                                          <div>
                                            <label className="block text-[11px] font-bold text-stone-700 mb-1">Titre ligne 2 (accent)</label>
                                            <input
                                              type="text"
                                              value={selectedSection.settings?.titleAccent !== undefined ? selectedSection.settings.titleAccent : ''}
                                              onChange={(e) => updateSelectedSetting('titleAccent', e.target.value)}
                                              placeholder="Ex: notre priorité"
                                              className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500 font-bold text-amber-600"
                                            />
                                          </div>

                                          <div>
                                            <label className="block text-[11px] font-bold text-stone-700 mb-1">Sous-titre</label>
                                            <textarea
                                              rows={3}
                                              value={selectedSection.settings?.subtitle !== undefined ? selectedSection.settings.subtitle : ''}
                                              onChange={(e) => updateSelectedSetting('subtitle', e.target.value)}
                                              placeholder="Décrivez votre savoir-faire..."
                                              className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs leading-relaxed outline-none focus:border-sky-500 text-stone-700 resize-y"
                                            />
                                          </div>

                                          <ButtonLinkControl
                                            label="Bouton Principal (Appeler)"
                                            pages={pages}
                                            buttonText={selectedSection.settings?.ctaPrimaryText !== undefined ? selectedSection.settings.ctaPrimaryText : 'Appeler maintenant'}
                                            buttonLink={selectedSection.settings?.ctaPrimaryLink !== undefined ? selectedSection.settings.ctaPrimaryLink : 'tel:0612345678'}
                                            onTextChange={(t) => updateSelectedSetting('ctaPrimaryText', t)}
                                            onLinkChange={(l) => updateSelectedSetting('ctaPrimaryLink', l)}
                                          />

                                          <ButtonLinkControl
                                            label="Bouton Secondaire (Devis)"
                                            pages={pages}
                                            buttonText={selectedSection.settings?.ctaSecondaryText !== undefined ? selectedSection.settings.ctaSecondaryText : 'Demander un devis'}
                                            buttonLink={selectedSection.settings?.ctaSecondaryLink !== undefined ? selectedSection.settings.ctaSecondaryLink : '/contact'}
                                            onTextChange={(t) => updateSelectedSetting('ctaSecondaryText', t)}
                                            onLinkChange={(l) => updateSelectedSetting('ctaSecondaryLink', l)}
                                          />

                                          <ImageFrameControl
                                            label="Photo de droite (Robinet / Chantier)"
                                            value={selectedSection.settings?.bgImageUrl || selectedSection.settings?.slide1BgImageUrl || selectedSection.settings?.slide1ImageUrl || '/images/plombier/hero-faucet.png'}
                                            onChange={(url) => updateSelectedSettings({ bgImageUrl: url, slide1BgImageUrl: url }, true)}
                                            aspectRatio="video"
                                            quickOptions={[
                                              { label: 'Robinet Chrome', url: '/images/plombier/hero-faucet.png' },
                                              { label: 'Salle de Bain', url: '/images/plombier/about-bathroom.png' },
                                              { label: 'Sanitaire', url: '/images/plombier/service-sanitaire.png' }
                                            ]}
                                          />

                                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-stone-200/80">
                                            <div>
                                              <span className="text-[10px] font-bold text-stone-600 block mb-1">Fond Marine</span>
                                              <div className="flex items-center gap-1">
                                                <input
                                                  type="color"
                                                  value={selectedSection.styles?.bgColor || '#052c52'}
                                                  onChange={(e) => updateSelectedStyle('bgColor', e.target.value)}
                                                  className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                                />
                                                <span className="font-mono text-[9px] text-stone-600 truncate">{selectedSection.styles?.bgColor || '#052c52'}</span>
                                              </div>
                                            </div>
                                            <div>
                                              <span className="text-[10px] font-bold text-stone-600 block mb-1">Vague Azur</span>
                                              <div className="flex items-center gap-1">
                                                <input
                                                  type="color"
                                                  value={selectedSection.settings?.accentColor || '#008bd2'}
                                                  onChange={(e) => updateSelectedSetting('accentColor', e.target.value)}
                                                  className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                                />
                                                <span className="font-mono text-[9px] text-stone-600 truncate">{selectedSection.settings?.accentColor || '#008bd2'}</span>
                                              </div>
                                            </div>
                                            <div>
                                              <span className="text-[10px] font-bold text-stone-600 block mb-1">Bouton CTA</span>
                                              <div className="flex items-center gap-1">
                                                <input
                                                  type="color"
                                                  value={selectedSection.styles?.buttonColor || selectedSection.settings?.buttonColor || site?.globalTheme?.buttonColor || '#f29100'}
                                                  onChange={(e) => {
                                                    updateSelectedSectionProps({
                                                      styles: { buttonColor: e.target.value },
                                                      settings: { buttonColor: e.target.value }
                                                    });
                                                  }}
                                                  className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                                />
                                                <span className="font-mono text-[9px] text-stone-600 truncate">{selectedSection.styles?.buttonColor || selectedSection.settings?.buttonColor || '#f29100'}</span>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                        {renderHeroTypographyColorsCard()}
                                      </>
                                    ) : (
                                      <>
                                        {/* Option Carrousel épurée : Case à cocher + Badge Activé/Désactivé */}
                                        <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl flex items-center justify-between">
                                          <label
                                            className="flex items-center gap-2 cursor-pointer select-none group"
                                            onClick={() => {
                                              const current = selectedSection.settings?.enableCarousel !== false;
                                              updateSelectedSetting('enableCarousel', !current);
                                            }}
                                          >
                                            <input
                                              type="checkbox"
                                              checked={selectedSection.settings?.enableCarousel !== false}
                                              onChange={() => { }}
                                              className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-stone-300 cursor-pointer accent-amber-600"
                                            />
                                            <span className="text-xs font-bold text-stone-900 group-hover:text-amber-700 transition-colors">
                                              Carrousel
                                            </span>
                                          </label>

                                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 transition-all ${selectedSection.settings?.enableCarousel !== false
                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                            : 'bg-stone-100 text-stone-500 border border-stone-200'
                                            }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${selectedSection.settings?.enableCarousel !== false ? 'bg-emerald-500' : 'bg-stone-400'
                                              }`} />
                                            <span>{selectedSection.settings?.enableCarousel !== false ? 'Activé' : 'Désactivé'}</span>
                                          </span>
                                        </div>

                                        {/* Onglets Slide 1 & Slide 2 */}
                                        {selectedSection.settings?.enableCarousel !== false && (
                                          <div className="flex items-center gap-1.5 p-1 bg-stone-200/80 rounded-xl">
                                            <button
                                              type="button"
                                              onClick={() => updateSelectedSetting('activeSlideIndex', 0)}
                                              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${(selectedSection.settings?.activeSlideIndex ?? 0) === 0
                                                ? 'bg-white text-stone-900 shadow-xs'
                                                : 'text-stone-600 hover:text-stone-900'
                                                }`}
                                            >
                                              Slide 1
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => updateSelectedSetting('activeSlideIndex', 1)}
                                              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${(selectedSection.settings?.activeSlideIndex ?? 0) === 1
                                                ? 'bg-white text-stone-900 shadow-xs'
                                                : 'text-stone-600 hover:text-stone-900'
                                                }`}
                                            >
                                              Slide 2
                                            </button>
                                          </div>
                                        )}

                                        {/* Slide 1 Configuration */}
                                        {((selectedSection.settings?.activeSlideIndex ?? 0) === 0 || selectedSection.settings?.enableCarousel === false) && (
                                          <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3.5">
                                            <div className="border-b border-stone-200 pb-2">
                                              <span className="text-xs font-bold text-stone-900">Slide 1</span>
                                            </div>

                                            {/* Titre */}
                                            <div>
                                              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                                Titre principal
                                              </label>
                                              <input
                                                type="text"
                                                value={selectedSection.settings?.titlePrefix !== undefined ? selectedSection.settings.titlePrefix : (selectedSection.settings?.title || '')}
                                                onChange={(e) => updateSelectedSetting('titlePrefix', e.target.value)}
                                                placeholder="Ex: Révélez votre..."
                                                className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 font-semibold text-stone-900"
                                              />
                                            </div>

                                            {/* Mot mis en valeur (italique doré) */}
                                            <div>
                                              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                                Mot mis en valeur (italique doré)
                                              </label>
                                              <input
                                                type="text"
                                                value={selectedSection.settings?.titleAccent !== undefined ? selectedSection.settings.titleAccent : ''}
                                                onChange={(e) => updateSelectedSetting('titleAccent', e.target.value)}
                                                placeholder="Ex: beauté"
                                                className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 font-serif italic text-amber-700 font-bold"
                                              />
                                            </div>

                                            {/* Sous-titre agrandi et redimensionnable */}
                                            <div>
                                              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                                Sous-titre
                                              </label>
                                              <textarea
                                                rows={4}
                                                value={selectedSection.settings?.subtitle !== undefined ? selectedSection.settings.subtitle : ''}
                                                onChange={(e) => updateSelectedSetting('subtitle', e.target.value)}
                                                placeholder="Décrivez votre salon en quelques mots..."
                                                className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs leading-relaxed outline-none focus:border-amber-500 text-stone-700 resize-y min-h-[78px]"
                                              />
                                            </div>

                                            {/* Bouton avec popover de linking et validation Entrée */}
                                            <ButtonLinkControl
                                              label="Bouton"
                                              pages={pages}
                                              buttonText={selectedSection.settings?.ctaPrimaryText !== undefined ? selectedSection.settings.ctaPrimaryText : ''}
                                              buttonLink={selectedSection.settings?.ctaPrimaryLink !== undefined ? selectedSection.settings.ctaPrimaryLink : ''}
                                              onTextChange={(text) => updateSelectedSetting('ctaPrimaryText', text)}
                                              onLinkChange={(link) => updateSelectedSetting('ctaPrimaryLink', link)}
                                              placeholderText="Texte du bouton..."
                                              placeholderLink="/reservation"
                                            />

                                            <div className="flex items-center justify-between pt-1 border-t border-stone-200/80">
                                              <span className="text-[11px] text-stone-600 font-medium">Couleur du bouton Hero</span>
                                              <div className="flex items-center gap-2">
                                                <input
                                                  type="color"
                                                  value={selectedSection.styles?.buttonColor || selectedSection.settings?.buttonColor || selectedSection.settings?.slide1ButtonColor || site?.globalTheme?.buttonColor || '#c5a880'}
                                                  onChange={(e) => {
                                                    updateSelectedSectionProps({
                                                      styles: { buttonColor: e.target.value },
                                                      settings: { buttonColor: e.target.value, slide1ButtonColor: e.target.value }
                                                    });
                                                  }}
                                                  className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                                />
                                                <span className="font-mono text-[10px] text-stone-600">
                                                  {selectedSection.styles?.buttonColor || selectedSection.settings?.buttonColor || selectedSection.settings?.slide1ButtonColor || site?.globalTheme?.buttonColor || '#c5a880'}
                                                </span>
                                              </div>
                                            </div>

                                            {/* Image Background du Slide 1 */}
                                            <div className="space-y-2 pt-1 border-t border-stone-200/60">
                                              <ImageFrameControl
                                                label="Image Background"
                                                value={selectedSection.settings?.slide1BgImageUrl !== undefined ? selectedSection.settings.slide1BgImageUrl : (selectedSection.settings?.bgImageUrl || '')}
                                                onChange={(url) => {
                                                  updateSelectedSettings({
                                                    slide1BgImageUrl: url,
                                                    bgImageUrl: url
                                                  }, true);
                                                }}
                                                aspectRatio="video"
                                                placeholderText="URL de l'image d'arrière-plan (ex: https://...)"
                                                quickOptions={[
                                                  { label: 'Salon Lumineux', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1920&q=80' },
                                                  { label: 'Salon Chic', url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1920&q=80' },
                                                  { label: 'Minimaliste', url: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1920&q=80' }
                                                ]}
                                              />

                                              {/* Filtre assombrissant si Image Background active */}
                                              {Boolean(selectedSection.settings?.slide1BgImageUrl || selectedSection.settings?.bgImageUrl) && (
                                                <div className="pt-1.5 border-t border-stone-200/80 space-y-1">
                                                  <div className="flex justify-between text-stone-600 text-[10px] font-semibold">
                                                    <span>Filtre d'assombrissement</span>
                                                    <span className="font-mono">{selectedSection.settings?.overlayOpacity ?? 45} %</span>
                                                  </div>
                                                  <input
                                                    type="range"
                                                    min="0"
                                                    max="90"
                                                    value={selectedSection.settings?.overlayOpacity ?? 45}
                                                    onChange={(e) => updateSelectedSetting('overlayOpacity', parseInt(e.target.value))}
                                                    className="w-full cursor-pointer accent-amber-600"
                                                  />
                                                </div>
                                              )}
                                            </div>

                                            {/* Image Hero du Slide 1 */}
                                            <div className="pt-1 border-t border-stone-200/60">
                                              <ImageFrameControl
                                                label="Image Hero"
                                                value={selectedSection.settings?.slide1ImageUrl !== undefined ? selectedSection.settings.slide1ImageUrl : (selectedSection.settings?.heroImageUrl || '')}
                                                onChange={(url) => {
                                                  updateSelectedSettings({
                                                    slide1ImageUrl: url,
                                                    heroImageUrl: url
                                                  }, true);
                                                }}
                                                aspectRatio="portrait"
                                                placeholderText="URL du visuel (ex: /images/slides/slide-1.png)"
                                                quickOptions={[
                                                  { label: 'Slide 1 (Blonde)', url: '/images/slides/slide-1.png' },
                                                  { label: 'Slide 2 (Brunette)', url: '/images/slides/slide-2.png' },
                                                  { label: 'Coupe Femme', url: '/images/services/coupe-femme.png' },
                                                  { label: 'Balayage', url: '/images/services/balayage.png' }
                                                ]}
                                              />
                                            </div>
                                          </div>

                                        )}

                                        {/* Slide 2 Configuration (activé si enableCarousel !== false et onglet Slide 2 actif) */}
                                        {selectedSection.settings?.enableCarousel !== false && (selectedSection.settings?.activeSlideIndex ?? 0) === 1 && (
                                          <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3.5">
                                            <div className="border-b border-stone-200 pb-2">
                                              <span className="text-xs font-bold text-stone-900">Slide 2</span>
                                            </div>

                                            {/* Titre Slide 2 */}
                                            <div>
                                              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                                Titre principal
                                              </label>
                                              <input
                                                type="text"
                                                value={selectedSection.settings?.slide2TitlePrefix !== undefined ? selectedSection.settings.slide2TitlePrefix : ''}
                                                onChange={(e) => updateSelectedSetting('slide2TitlePrefix', e.target.value)}
                                                placeholder="Ex: L’Excellence du Soin..."
                                                className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 font-semibold text-stone-900"
                                              />
                                            </div>

                                            {/* Mot mis en valeur (italique doré) Slide 2 */}
                                            <div>
                                              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                                Mot mis en valeur (italique doré)
                                              </label>
                                              <input
                                                type="text"
                                                value={selectedSection.settings?.slide2TitleAccent !== undefined ? selectedSection.settings.slide2TitleAccent : ''}
                                                onChange={(e) => updateSelectedSetting('slide2TitleAccent', e.target.value)}
                                                placeholder="Ex: & de l’Élégance"
                                                className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 font-serif italic text-amber-700 font-bold"
                                              />
                                            </div>

                                            {/* Sous-titre Slide 2 agrandi et redimensionnable */}
                                            <div>
                                              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                                Sous-titre
                                              </label>
                                              <textarea
                                                rows={4}
                                                value={selectedSection.settings?.slide2Subtitle !== undefined ? selectedSection.settings.slide2Subtitle : ''}
                                                onChange={(e) => updateSelectedSetting('slide2Subtitle', e.target.value)}
                                                placeholder="Sous-titre du slide 2..."
                                                className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs leading-relaxed outline-none focus:border-amber-500 text-stone-700 resize-y min-h-[78px]"
                                              />
                                            </div>

                                            {/* Bouton avec popover de linking et validation Entrée */}
                                            <ButtonLinkControl
                                              label="Bouton"
                                              pages={pages}
                                              buttonText={selectedSection.settings?.slide2CtaText !== undefined ? selectedSection.settings.slide2CtaText : ''}
                                              buttonLink={selectedSection.settings?.slide2CtaLink !== undefined ? selectedSection.settings.slide2CtaLink : ''}
                                              onTextChange={(text) => updateSelectedSetting('slide2CtaText', text)}
                                              onLinkChange={(link) => updateSelectedSetting('slide2CtaLink', link)}
                                              placeholderText="Texte du bouton..."
                                              placeholderLink="#prestations"
                                            />

                                            {/* Image Background du Slide 2 */}
                                            <div className="space-y-2 pt-1 border-t border-stone-200/60">
                                              <ImageFrameControl
                                                label="Image Background"
                                                value={selectedSection.settings?.slide2BgImageUrl || ''}
                                                onChange={(url) => updateSelectedSettings({ slide2BgImageUrl: url }, true)}
                                                aspectRatio="video"
                                                placeholderText="URL de l'image d'arrière-plan (ex: https://...)"
                                                quickOptions={[
                                                  { label: 'Salon Lumineux', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1920&q=80' },
                                                  { label: 'Salon Chic', url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1920&q=80' },
                                                  { label: 'Atelier Moderne', url: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1920&q=80' },
                                                  { label: 'Slide 2 (Brunette)', url: '/images/slides/slide-2.png' }
                                                ]}
                                              />
                                              {/* Filtre assombrissant si Image Background Slide 2 active */}
                                              {Boolean(selectedSection.settings?.slide2BgImageUrl) && (
                                                <div className="pt-1.5 border-t border-stone-200/80 space-y-1">
                                                  <div className="flex justify-between text-stone-600 text-[10px] font-semibold">
                                                    <span>Filtre d'assombrissement</span>
                                                    <span className="font-mono">{selectedSection.settings?.overlayOpacity ?? 45} %</span>
                                                  </div>
                                                  <input
                                                    type="range"
                                                    min="0"
                                                    max="90"
                                                    value={selectedSection.settings?.overlayOpacity ?? 45}
                                                    onChange={(e) => updateSelectedSetting('overlayOpacity', parseInt(e.target.value))}
                                                    className="w-full cursor-pointer accent-amber-600"
                                                  />
                                                </div>
                                              )}
                                            </div>

                                            {/* Image Hero du Slide 2 */}
                                            <div className="pt-1 border-t border-stone-200/60">
                                              <ImageFrameControl
                                                label="Image Hero"
                                                value={selectedSection.settings?.slide2ImageUrl !== undefined ? selectedSection.settings.slide2ImageUrl : ''}
                                                onChange={(url) => updateSelectedSettings({ slide2ImageUrl: url }, true)}
                                                aspectRatio="portrait"
                                                placeholderText="URL du visuel (ex: /images/slides/slide-2.png)"
                                                quickOptions={[
                                                  { label: 'Slide 2 (Brunette)', url: '/images/slides/slide-2.png' },
                                                  { label: 'Slide 1 (Blonde)', url: '/images/slides/slide-1.png' },
                                                  { label: 'Coiffure de Mariée', url: '/images/services/coiffure-de-mariee.png' },
                                                  { label: 'Coloration', url: '/images/services/coloration.png' }
                                                ]}
                                              />
                                            </div>
                                          </div>
                                        )}
                                        {renderHeroTypographyColorsCard()}
                                      </>
                                    )}
                                  </div>
                                );
                              })() : selectedSection.type === 'gallery' ? (
                                <div className="space-y-4">
                                  {/* Section 1 : En-tête de la galerie */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">En-tête de la galerie</span>
                                    </div>

                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Titre principal
                                      </label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.heading !== undefined ? selectedSection.settings.heading : 'Notre galerie'}
                                        onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                        placeholder="Ex: Notre galerie..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 font-semibold text-stone-900"
                                      />
                                    </div>

                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Sous-titre / Description
                                      </label>
                                      <textarea
                                        rows={3}
                                        value={selectedSection.settings?.description !== undefined ? selectedSection.settings.description : 'Découvrez nos réalisations'}
                                        onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                        placeholder="Ex: Découvrez nos réalisations..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs leading-relaxed outline-none focus:border-amber-500 text-stone-700 resize-y"
                                      />
                                    </div>
                                  </div>

                                  {/* Section 2 : Options d'affichage (Présentation uniquement) */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">Mise en page & Options</span>
                                    </div>

                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Nombre de photos affichées</label>
                                      <div className="grid grid-cols-4 gap-1.5">
                                        {[
                                          { val: 3, label: '3' },
                                          { val: 6, label: '6' },
                                          { val: 9, label: '9' },
                                          { val: 0, label: 'Toutes' }
                                        ].map((opt) => (
                                          <button
                                            key={opt.val}
                                            type="button"
                                            onClick={() => updateSelectedSetting('maxItems', opt.val)}
                                            className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${(selectedSection.settings?.maxItems ?? 6) === opt.val
                                              ? 'bg-slate-900 text-white border-slate-900'
                                              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                                              }`}
                                          >
                                            {opt.label}
                                          </button>
                                        ))}
                                      </div>
                                    </div>

                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Colonnes (Desktop)</label>
                                      <div className="grid grid-cols-3 gap-1.5">
                                        {[2, 3, 4].map((cols) => (
                                          <button
                                            key={cols}
                                            type="button"
                                            onClick={() => updateSelectedSetting('columns', cols)}
                                            className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${(selectedSection.settings?.columns ?? 3) === cols
                                              ? 'bg-slate-900 text-white border-slate-900'
                                              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                                              }`}
                                          >
                                            {cols} colonnes
                                          </button>
                                        ))}
                                      </div>
                                    </div>

                                    <label className="flex items-center justify-between gap-2 cursor-pointer text-[11px] font-semibold text-stone-700">
                                      <span>Afficher les catégories</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showCategories !== false}
                                        onChange={(e) => updateSelectedSetting('showCategories', e.target.checked)}
                                        className="w-4 h-4 rounded accent-amber-600 cursor-pointer"
                                      />
                                    </label>

                                    <label className="flex items-center justify-between gap-2 cursor-pointer text-[11px] font-semibold text-stone-700">
                                      <span>Zoom plein écran au clic (Lightbox)</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.enableLightbox !== false}
                                        onChange={(e) => updateSelectedSetting('enableLightbox', e.target.checked)}
                                        className="w-4 h-4 rounded accent-amber-600 cursor-pointer"
                                      />
                                    </label>
                                  </div>

                                  {/* Section 3 : Bandeau d'invitation bas de galerie */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                    <label className="flex items-center justify-between gap-2 cursor-pointer text-xs font-bold text-stone-900 border-b border-stone-200 pb-2">
                                      <span>Bandeau d’invitation bas de galerie</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showFooterCta !== false}
                                        onChange={(e) => updateSelectedSetting('showFooterCta', e.target.checked)}
                                        className="w-4 h-4 rounded accent-amber-600 cursor-pointer"
                                      />
                                    </label>
                                    {selectedSection.settings?.showFooterCta !== false && (
                                      <div className="space-y-2.5 pt-1">
                                        <input
                                          type="text"
                                          value={selectedSection.settings?.footerCtaTitle !== undefined ? selectedSection.settings.footerCtaTitle : (isPlumberSite ? 'Un projet similaire pour votre logement ?' : 'Inspiré par l’un de nos looks ?')}
                                          onChange={(e) => updateSelectedSetting('footerCtaTitle', e.target.value)}
                                          placeholder="Titre de l'invitation..."
                                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                        />
                                        <input
                                          type="text"
                                          value={selectedSection.settings?.footerCtaSubtitle !== undefined ? selectedSection.settings.footerCtaSubtitle : (isPlumberSite ? 'Contactez-nous pour un devis gratuit sous 24h.' : 'Montrez cette réalisation à votre coiffeur lors de votre rendez-vous.')}
                                          onChange={(e) => updateSelectedSetting('footerCtaSubtitle', e.target.value)}
                                          placeholder="Sous-titre..."
                                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                                        />
                                        <ButtonLinkControl
                                          label="Bouton d'action"
                                          pages={pages}
                                          buttonText={selectedSection.settings?.footerCtaButtonText !== undefined ? selectedSection.settings.footerCtaButtonText : (isPlumberSite ? 'Demander un devis' : 'Prendre rendez-vous')}
                                          buttonLink={selectedSection.settings?.footerCtaLink !== undefined ? selectedSection.settings.footerCtaLink : (isPlumberSite ? '/contact' : '/reservation')}
                                          onTextChange={(text) => updateSelectedSetting('footerCtaButtonText', text)}
                                          onLinkChange={(link) => updateSelectedSetting('footerCtaLink', link)}
                                        />
                                      </div>
                                    )}
                                  </div>

                                  {/* Source unique Espace Propriétaire */}
                                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-2">
                                    <div className="text-[11px] font-bold text-blue-900">
                                      Source des photos : Espace Propriétaire ({(site?.galleryItems || []).length} photo{(site?.galleryItems || []).length > 1 ? 's' : ''})
                                    </div>
                                    <p className="text-[10px] text-blue-800/80 leading-relaxed">
                                      Les réalisations affichées proviennent directement de votre catalogue propriétaire.
                                    </p>
                                    <Link
                                      href={`/dashboard/sites/${siteId}`}
                                      className="inline-flex items-center gap-1.5 text-[10px] font-bold text-blue-700 hover:underline"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      <span>Gérer les photos dans l’Espace Propriétaire</span>
                                    </Link>
                                  </div>
                                </div>
                              ) : (selectedSection.type === 'salon_footer' || selectedSection.type === 'footer') ? (
                                <div className="space-y-4">
                                  {isPlumberSite && (
                                    <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                      <span className="text-[11px] font-bold text-stone-700 block">Informations Artisan (Pied de page)</span>
                                      <div>
                                        <label className="block text-[10px] font-bold text-stone-600 mb-1">Slogan court italique</label>
                                        <input
                                          type="text"
                                          value={selectedSection.settings?.tagline !== undefined ? selectedSection.settings.tagline : 'Votre artisan plombier de confiance.'}
                                          onChange={(e) => updateSelectedSetting('tagline', e.target.value)}
                                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold text-stone-600 mb-1">Titre colonne Prestations</label>
                                        <input
                                          type="text"
                                          value={selectedSection.settings?.footerServicesTitle !== undefined ? selectedSection.settings.footerServicesTitle : 'Nos prestations'}
                                          onChange={(e) => updateSelectedSetting('footerServicesTitle', e.target.value)}
                                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold text-stone-600 mb-1">Titre colonne Zone d’intervention</label>
                                        <input
                                          type="text"
                                          value={selectedSection.settings?.serviceAreaTitle !== undefined ? selectedSection.settings.serviceAreaTitle : "Zone d'intervention"}
                                          onChange={(e) => updateSelectedSetting('serviceAreaTitle', e.target.value)}
                                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold text-stone-600 mb-1">Zone d’intervention</label>
                                        <input
                                          type="text"
                                          value={selectedSection.settings?.serviceArea !== undefined ? selectedSection.settings.serviceArea : 'Toute la région'}
                                          onChange={(e) => updateSelectedSetting('serviceArea', e.target.value)}
                                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold text-stone-600 mb-1">Horaires affichés</label>
                                        <textarea
                                          rows={2}
                                          value={selectedSection.settings?.hoursSummary !== undefined ? selectedSection.settings.hoursSummary : 'Du lundi au samedi\n8h – 20h'}
                                          onChange={(e) => updateSelectedSetting('hoursSummary', e.target.value)}
                                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500 resize-y"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold text-stone-600 mb-1">Titre colonne Contact</label>
                                        <input
                                          type="text"
                                          value={selectedSection.settings?.footerContactTitle !== undefined ? selectedSection.settings.footerContactTitle : 'Contact'}
                                          onChange={(e) => updateSelectedSetting('footerContactTitle', e.target.value)}
                                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-sky-500"
                                        />
                                      </div>
                                      <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                        <span>Afficher la colonne Nos prestations</span>
                                        <input
                                          type="checkbox"
                                          checked={selectedSection.settings?.showFooterServices !== false}
                                          onChange={(e) => updateSelectedSetting('showFooterServices', e.target.checked)}
                                          className="w-4 h-4 accent-sky-600 cursor-pointer"
                                        />
                                      </label>
                                      <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                        <span>Afficher Zone d’intervention</span>
                                        <input
                                          type="checkbox"
                                          checked={selectedSection.settings?.showServiceArea !== false}
                                          onChange={(e) => updateSelectedSetting('showServiceArea', e.target.checked)}
                                          className="w-4 h-4 accent-sky-600 cursor-pointer"
                                        />
                                      </label>
                                    </div>
                                  )}

                                  {/* Bloc 1 : Identité & Coordonnées globales */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                    <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">Identité & Coordonnées</span>
                                      <button
                                        type="button"
                                        onClick={openGlobalIdentityTab}
                                        className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
                                      >
                                        Modifier
                                      </button>
                                    </div>
                                    <p className="text-[11px] text-stone-600 leading-relaxed">
                                      Le logo, l’adresse, le téléphone, l’e-mail et les réseaux sociaux du pied de page proviennent de vos <strong>Réglages globaux</strong>.
                                    </p>
                                    <div className="text-[10px] text-stone-500 space-y-0.5 font-mono bg-white border border-stone-200 p-2 rounded-xl">
                                      <div className="font-sans font-bold text-stone-800">{site?.companyInfo?.brandName || site?.name?.split('—')[0]?.trim() || 'Établissement'}</div>
                                      <div className="truncate">{site?.companyInfo?.address || 'Adresse non renseignée'}</div>
                                      <div>{site?.companyInfo?.phone || 'Tél. non renseigné'} • {site?.companyInfo?.email || 'Email non renseigné'}</div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={openGlobalIdentityTab}
                                      className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors cursor-pointer"
                                    >
                                      Modifier les coordonnées globales
                                    </button>
                                  </div>

                                  {/* Bloc 2 : Taille du Logo & Sections affichées */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                    <div className="border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">Logo & Sections affichées</span>
                                    </div>

                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">
                                        Taille du logo dans le pied de page
                                      </label>
                                      <div className="grid grid-cols-3 gap-1.5">
                                        {[
                                          { id: 'sm', label: 'Compact (40px)' },
                                          { id: 'md', label: 'Standard (56px)' },
                                          { id: 'lg', label: 'Grand (64px)' }
                                        ].map((sz) => {
                                          const currentSz = selectedSection.settings?.logoSize || site?.companyInfo?.footerLogoSize || 'md';
                                          return (
                                            <button
                                              key={sz.id}
                                              type="button"
                                              onClick={() => {
                                                updateSelectedSetting('logoSize', sz.id);
                                                updateGlobalIdentity({ footerLogoSize: sz.id });
                                              }}
                                              className={`py-1.5 px-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${currentSz === sz.id
                                                ? 'bg-slate-900 text-white border-slate-900'
                                                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                                                }`}
                                            >
                                              {sz.label}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>

                                    {!(selectedSection.settings?.logoUrl || site?.companyInfo?.logoUrl) && (
                                      <label className="flex items-center justify-between gap-2 cursor-pointer text-[11px] font-semibold text-stone-700 pt-1">
                                        <span>Masquer l’icône par défaut</span>
                                        <input
                                          type="checkbox"
                                          checked={selectedSection.settings?.hideDefaultIcon === true || site?.companyInfo?.hideDefaultIcon === true}
                                          onChange={(e) => {
                                            updateSelectedSetting('hideDefaultIcon', e.target.checked);
                                            updateGlobalIdentity({ hideDefaultIcon: e.target.checked });
                                          }}
                                          className="w-4 h-4 rounded text-amber-600 accent-amber-600 cursor-pointer"
                                        />
                                      </label>
                                    )}

                                    {[
                                      { key: 'showFooterNav', label: 'Afficher le menu de navigation' },
                                      { key: 'showContact', label: 'Afficher les coordonnées' },
                                      { key: 'showSocials', label: 'Afficher les réseaux sociaux' }
                                    ].map((opt) => (
                                      <label
                                        key={opt.key}
                                        className="flex items-center justify-between gap-2 cursor-pointer text-[11px] font-semibold text-stone-700"
                                      >
                                        <span>{opt.label}</span>
                                        <input
                                          type="checkbox"
                                          checked={selectedSection.settings?.[opt.key] !== false}
                                          onChange={(e) => updateSelectedSetting(opt.key, e.target.checked)}
                                          className="w-4 h-4 rounded text-amber-600 accent-amber-600 cursor-pointer"
                                        />
                                      </label>
                                    ))}
                                  </div>

                                  {/* Bloc 3 : Menu de navigation du Pied de page */}
                                  {selectedSection.settings?.showFooterNav !== false && (
                                    <div className="space-y-2.5">
                                      <div>
                                        <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                          Titre de la colonne Navigation
                                        </label>
                                        <input
                                          type="text"
                                          value={selectedSection.settings?.footerNavTitle !== undefined ? selectedSection.settings.footerNavTitle : (isPlumberSite ? 'Liens rapides' : 'Navigation')}
                                          onChange={(e) => updateSelectedSetting('footerNavTitle', e.target.value)}
                                          placeholder="Ex: Liens rapides, Navigation..."
                                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 font-semibold text-stone-900"
                                        />
                                      </div>
                                      {renderNavLinksEditor(
                                        'footerLinks',
                                        isPlumberSite
                                          ? [
                                            { label: 'Accueil', url: '/' },
                                            { label: 'Services', url: '/services' },
                                            { label: 'À propos', url: '/a-propos' },
                                            { label: 'Réalisations', url: '/realisations' },
                                            { label: 'Contact', url: '/contact' }
                                          ]
                                          : [
                                            { label: 'Accueil', url: '/' },
                                            { label: 'Prestations', url: '#prestations' },
                                            { label: 'Notre équipe', url: '#equipe' },
                                            { label: 'Galerie', url: '#galerie' },
                                            { label: 'Avis', url: '#avis' },
                                            { label: 'Réserver', url: '/reservation' }
                                          ],
                                        'Menu de navigation (Pied de page)'
                                      )}
                                    </div>
                                  )}

                                  {/* Bloc 4 : Textes, Copyright & Mentions légales */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">Textes & Mentions légales</span>
                                    </div>

                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Nom affiché dans le pied de page
                                      </label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.brandName !== undefined ? selectedSection.settings.brandName : (site?.companyInfo?.brandName || site?.name?.split('—')[0]?.trim() || '')}
                                        onChange={(e) => updateSelectedSetting('brandName', e.target.value)}
                                        placeholder="Laissez vide pour masquer..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 font-semibold text-stone-900"
                                      />
                                    </div>

                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Slogan sous le nom
                                      </label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.subtitle !== undefined ? selectedSection.settings.subtitle : (site?.companyInfo?.subtitle || '')}
                                        onChange={(e) => updateSelectedSetting('subtitle', e.target.value)}
                                        placeholder="Laissez vide pour masquer..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 text-stone-700"
                                      />
                                    </div>

                                    {!isPlumberSite && (
                                      <div>
                                        <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                          Courte présentation (optionnel)
                                        </label>
                                        <textarea
                                          rows={3}
                                          value={selectedSection.settings?.footerDescription || ''}
                                          onChange={(e) => updateSelectedSetting('footerDescription', e.target.value)}
                                          placeholder="Ex: Votre salon de coiffure d'exception au cœur de la ville..."
                                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs leading-relaxed outline-none focus:border-amber-500 text-stone-700 resize-y"
                                        />
                                      </div>
                                    )}

                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Texte de copyright
                                      </label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.copyright !== undefined ? selectedSection.settings.copyright : `© ${new Date().getFullYear()} ${site?.companyInfo?.brandName || site?.name?.split('—')[0]?.trim() || 'Mon Salon'}. Tous droits réservés.`}
                                        onChange={(e) => updateSelectedSetting('copyright', e.target.value)}
                                        placeholder="Laissez vide pour masquer..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 text-stone-700"
                                      />
                                    </div>

                                    <div className="grid grid-cols-1 gap-2 pt-1 border-t border-stone-200/70">
                                      <div>
                                        <label className="block text-[10px] font-bold text-stone-600 mb-1">Lien Mentions légales</label>
                                        <div className="flex gap-1.5">
                                          <input
                                            type="text"
                                            value={selectedSection.settings?.legalLabel !== undefined ? selectedSection.settings.legalLabel : 'Mentions légales'}
                                            onChange={(e) => updateSelectedSetting('legalLabel', e.target.value)}
                                            placeholder="Libellé"
                                            className="w-1/2 bg-white border border-stone-200 rounded-lg px-2 py-1 text-[11px] outline-none focus:border-amber-500"
                                          />
                                          <input
                                            type="text"
                                            value={selectedSection.settings?.legalUrl || ''}
                                            onChange={(e) => updateSelectedSetting('legalUrl', e.target.value)}
                                            placeholder="/mentions-legales"
                                            className="w-1/2 bg-white border border-stone-200 rounded-lg px-2 py-1 text-[11px] font-mono outline-none focus:border-amber-500"
                                          />
                                        </div>
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold text-stone-600 mb-1">Lien Confidentialité (RGPD)</label>
                                        <div className="flex gap-1.5">
                                          <input
                                            type="text"
                                            value={selectedSection.settings?.privacyLabel !== undefined ? selectedSection.settings.privacyLabel : 'Politique de confidentialité'}
                                            onChange={(e) => updateSelectedSetting('privacyLabel', e.target.value)}
                                            placeholder="Libellé"
                                            className="w-1/2 bg-white border border-stone-200 rounded-lg px-2 py-1 text-[11px] outline-none focus:border-amber-500"
                                          />
                                          <input
                                            type="text"
                                            value={selectedSection.settings?.privacyUrl || ''}
                                            onChange={(e) => updateSelectedSetting('privacyUrl', e.target.value)}
                                            placeholder="/confidentialite"
                                            className="w-1/2 bg-white border border-stone-200 rounded-lg px-2 py-1 text-[11px] font-mono outline-none focus:border-amber-500"
                                          />
                                        </div>
                                      </div>
                                      {isPlumberSite && (
                                        <div>
                                          <label className="block text-[10px] font-bold text-stone-600 mb-1">Lien Plan du site</label>
                                          <div className="flex gap-1.5">
                                            <input
                                              type="text"
                                              value={selectedSection.settings?.sitemapLabel !== undefined ? selectedSection.settings.sitemapLabel : 'Plan du site'}
                                              onChange={(e) => updateSelectedSetting('sitemapLabel', e.target.value)}
                                              placeholder="Libellé"
                                              className="w-1/2 bg-white border border-stone-200 rounded-lg px-2 py-1 text-[11px] outline-none focus:border-sky-500"
                                            />
                                            <input
                                              type="text"
                                              value={selectedSection.settings?.sitemapUrl || ''}
                                              onChange={(e) => updateSelectedSetting('sitemapUrl', e.target.value)}
                                              placeholder="#plan-du-site"
                                              className="w-1/2 bg-white border border-stone-200 rounded-lg px-2 py-1 text-[11px] font-mono outline-none focus:border-sky-500"
                                            />
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ) : selectedSection.type === 'presentation' ? (
                                <div className="space-y-4">
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">Présentation / À propos</span>
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Sur-titre</label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.tagline !== undefined ? selectedSection.settings.tagline : ''}
                                        onChange={(e) => updateSelectedSetting('tagline', e.target.value)}
                                        placeholder="Ex: - À propos de nous"
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-mono uppercase outline-none focus:border-amber-500 text-stone-700"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Titre de la section</label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.heading !== undefined ? selectedSection.settings.heading : ''}
                                        onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                        placeholder={isPlumberSite ? 'Ex: Un artisan de confiance' : 'Ex: Une passion, un savoir-faire'}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500 text-stone-900"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Description</label>
                                      <textarea
                                        rows={4}
                                        value={selectedSection.settings?.description !== undefined ? selectedSection.settings.description : ''}
                                        onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                        placeholder={isPlumberSite ? 'Présentez votre entreprise...' : 'Présentez votre salon...'}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs leading-relaxed outline-none focus:border-amber-500 text-stone-700 resize-y"
                                      />
                                    </div>
                                    <ButtonLinkControl
                                      label="Bouton"
                                      pages={pages}
                                      buttonText={selectedSection.settings?.buttonText !== undefined ? selectedSection.settings.buttonText : (selectedSection.settings?.ctaPrimaryText || 'En savoir plus')}
                                      buttonLink={selectedSection.settings?.buttonLink !== undefined ? selectedSection.settings.buttonLink : (selectedSection.settings?.ctaPrimaryLink || (isPlumberSite ? '/a-propos' : '#reservation'))}
                                      onTextChange={(text) => updateSelectedSetting('buttonText', text)}
                                      onLinkChange={(link) => updateSelectedSetting('buttonLink', link)}
                                    />
                                    {isPlumberSite && (
                                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-stone-200/80">
                                        <div>
                                          <label className="block text-[10px] font-bold text-stone-600 mb-1">Position de la photo</label>
                                          <div className="grid grid-cols-2 gap-1">
                                            {[
                                              { id: 'left', label: 'Gauche' },
                                              { id: 'right', label: 'Droite' }
                                            ].map((pos) => (
                                              <button
                                                key={pos.id}
                                                type="button"
                                                onClick={() => updateSelectedSetting('imagePosition', pos.id)}
                                                className={`py-1.5 rounded-lg text-[10px] font-bold border cursor-pointer ${(selectedSection.settings?.imagePosition || 'left') === pos.id
                                                  ? 'bg-slate-900 text-white border-slate-900'
                                                  : 'bg-white text-stone-700 border-stone-200'
                                                  }`}
                                              >
                                                {pos.label}
                                              </button>
                                            ))}
                                          </div>
                                        </div>
                                        <div>
                                          <span className="block text-[10px] font-bold text-stone-600 mb-1">Vague décorative</span>
                                          <div className="flex items-center gap-1.5">
                                            <input
                                              type="color"
                                              value={selectedSection.settings?.accentColor || '#008bd2'}
                                              onChange={(e) => updateSelectedSetting('accentColor', e.target.value)}
                                              className="w-7 h-7 rounded-lg cursor-pointer border border-stone-300"
                                            />
                                            <span className="font-mono text-[10px] text-stone-600 truncate">
                                              {selectedSection.settings?.accentColor || '#008bd2'}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                    <ImageFrameControl
                                      label="Photo de présentation"
                                      value={selectedSection.settings?.imageUrl || ''}
                                      onChange={(url) => updateSelectedSettings({ imageUrl: url }, true)}
                                      aspectRatio="video"
                                      quickOptions={isPlumberSite
                                        ? [
                                          { label: 'Salle de Bain Luxe', url: '/images/plombier/about-bathroom.png' },
                                          { label: 'Robinet Chrome', url: '/images/plombier/hero-faucet.png' },
                                          { label: 'Installation Sanitaire', url: '/images/plombier/service-sanitaire.png' }
                                        ]
                                        : [
                                          { label: 'Intérieur Salon', url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1000&q=80' },
                                          { label: 'Fauteuils & Miroirs', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1000&q=80' }
                                        ]}
                                    />
                                  </div>

                                  {/* Points forts éditables (Highlights) */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">Cartes Points forts</span>
                                      <label className="flex items-center gap-1.5 text-[10px] font-bold text-stone-700 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={selectedSection.settings?.showHighlights !== false}
                                          onChange={(e) => updateSelectedSetting('showHighlights', e.target.checked)}
                                          className="w-3.5 h-3.5 accent-amber-600"
                                        />
                                        <span>Afficher</span>
                                      </label>
                                    </div>

                                    {selectedSection.settings?.showHighlights !== false && (() => {
                                      const defaultHl = isPlumberSite
                                        ? [
                                          { icon: 'Check', title: 'Intervention rapide', desc: '' },
                                          { icon: 'Check', title: 'Matériel de qualité', desc: '' },
                                          { icon: 'Check', title: 'Respect des délais', desc: '' }
                                        ]
                                        : [
                                          { icon: 'Diamond', title: 'Qualité premium', desc: 'Des prestations haut de gamme' },
                                          { icon: 'Heart', title: 'Équipe experte', desc: 'Des coiffeurs passionnés' },
                                          { icon: 'Smile', title: 'Satisfaction garantie', desc: 'Votre bonheur, notre priorité' }
                                        ];
                                      const rawHl: any[] = Array.isArray(selectedSection.settings?.highlights) && selectedSection.settings.highlights.length > 0
                                        ? selectedSection.settings.highlights
                                        : defaultHl;
                                      const currentHl = rawHl.map((item: any) =>
                                        typeof item === 'string'
                                          ? { icon: 'Check', title: item, desc: '' }
                                          : item
                                      );

                                      return (
                                        <div className="space-y-2.5">
                                          {!isPlumberSite && (
                                            <div className="grid grid-cols-2 gap-1.5">
                                              {[
                                                { id: 'rotating', label: 'Intermittence' },
                                                { id: 'grid', label: 'Liste empilée' }
                                              ].map((m) => (
                                                <button
                                                  key={m.id}
                                                  type="button"
                                                  onClick={() => updateSelectedSetting('highlightsMode', m.id)}
                                                  className={`py-1.5 rounded-lg text-[10px] font-bold border cursor-pointer ${(selectedSection.settings?.highlightsMode || 'rotating') === m.id
                                                    ? 'bg-slate-900 text-white border-slate-900'
                                                    : 'bg-white text-stone-700 border-stone-200'
                                                    }`}
                                                >
                                                  {m.label}
                                                </button>
                                              ))}
                                            </div>
                                          )}

                                          {currentHl.map((hl, idx) => (
                                            <div key={idx} className="p-2.5 bg-white border border-stone-200 rounded-xl space-y-2">
                                              <div className="flex items-center justify-between gap-1.5">
                                                <select
                                                  value={hl.icon || (isPlumberSite ? 'Check' : 'Diamond')}
                                                  onChange={(e) => {
                                                    const next = [...currentHl];
                                                    next[idx] = { ...next[idx], icon: e.target.value };
                                                    updateSelectedSetting('highlights', next);
                                                  }}
                                                  className="bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[10px] font-semibold outline-none"
                                                >
                                                  <option value="Check">Coche ✓</option>
                                                  <option value="ShieldCheck">Garantie</option>
                                                  {isFahrradSite && (
                                                    <>
                                                      <option value="Truck">Livraison / Transport</option>
                                                      <option value="CreditCard">Paiement sécurisé</option>
                                                      <option value="RotateCcw">Retours 30 jours</option>
                                                      <option value="Bike">Vélo / Cycle</option>
                                                    </>
                                                  )}
                                                  <option value="Clock">Réactivité / Horloge</option>
                                                  <option value="Euro">Devis clair €</option>
                                                  <option value="Handshake">Accompagnement</option>
                                                  <option value="Wrench">Dépannage</option>
                                                  <option value="Droplets">Sanitaire / Eau</option>
                                                  <option value="Flame">Chauffe-eau</option>
                                                  <option value="Award">Trophée</option>
                                                  <option value="Sparkles">Étoiles</option>
                                                  <option value="Diamond">Diamant</option>
                                                  <option value="Heart">Cœur</option>
                                                  <option value="Smile">Sourire</option>
                                                  {!isPlumberSite && <option value="Scissors">Ciseaux</option>}
                                                </select>
                                                <button
                                                  type="button"
                                                  onClick={() => updateSelectedSetting('highlights', currentHl.filter((_, i) => i !== idx))}
                                                  className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                                                  title="Supprimer"
                                                >
                                                  <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                              </div>
                                              <input
                                                type="text"
                                                value={hl.title || ''}
                                                onChange={(e) => {
                                                  const next = [...currentHl];
                                                  next[idx] = { ...next[idx], title: e.target.value };
                                                  updateSelectedSetting('highlights', next);
                                                }}
                                                placeholder="Titre du point fort..."
                                                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1 text-xs font-semibold outline-none focus:border-amber-500"
                                              />
                                              <input
                                                type="text"
                                                value={hl.desc || ''}
                                                onChange={(e) => {
                                                  const next = [...currentHl];
                                                  next[idx] = { ...next[idx], desc: e.target.value };
                                                  updateSelectedSetting('highlights', next);
                                                }}
                                                placeholder="Sous-titre..."
                                                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1 text-[11px] outline-none focus:border-amber-500"
                                              />
                                            </div>
                                          ))}

                                          <button
                                            type="button"
                                            onClick={() => updateSelectedSetting('highlights', [...currentHl, { icon: isPlumberSite ? 'Check' : 'Sparkles', title: 'Nouvel atout', desc: isPlumberSite ? '' : 'Description courte' }])}
                                            className={`w-full py-1.5 rounded-xl border border-dashed text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${isPlumberSite
                                              ? 'border-sky-400 bg-sky-50/70 text-sky-800 hover:bg-sky-100/70'
                                              : 'border-amber-400 bg-amber-50/60 text-amber-800 hover:bg-amber-100/60'
                                              }`}
                                          >
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>{isPlumberSite ? 'Ajouter un engagement' : 'Ajouter une carte'}</span>
                                          </button>
                                        </div>
                                      );
                                    })()}
                                  </div>
                                </div>
                              ) : selectedSection.type === 'team' ? (
                                <div className="space-y-4">
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">En-tête Notre équipe</span>
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Titre principal</label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.heading !== undefined ? selectedSection.settings.heading : 'Notre équipe'}
                                        onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Description</label>
                                      <textarea
                                        rows={2}
                                        value={selectedSection.settings?.description !== undefined ? selectedSection.settings.description : 'Des professionnels à votre écoute'}
                                        onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 resize-y"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Membres affichés</label>
                                      <div className="grid grid-cols-4 gap-1.5">
                                        {[{ v: 2, l: '2' }, { v: 4, l: '4' }, { v: 6, l: '6' }, { v: 0, l: 'Tous' }].map((o) => (
                                          <button
                                            key={o.v}
                                            type="button"
                                            onClick={() => updateSelectedSetting('maxItems', o.v)}
                                            className={`py-1.5 rounded-lg text-[10px] font-bold border cursor-pointer ${(selectedSection.settings?.maxItems ?? 4) === o.v ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-stone-700 border-stone-200'
                                              }`}
                                          >
                                            {o.l}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Afficher les biographies</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showBio === true}
                                        onChange={(e) => updateSelectedSetting('showBio', e.target.checked)}
                                        className="w-4 h-4 accent-amber-600"
                                      />
                                    </label>
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Afficher les spécialités</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showSpecialties === true}
                                        onChange={(e) => updateSelectedSetting('showSpecialties', e.target.checked)}
                                        className="w-4 h-4 accent-amber-600"
                                      />
                                    </label>
                                  </div>

                                  {/* Encart promotionnel latéral */}
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <label className="flex items-center justify-between cursor-pointer text-xs font-bold text-stone-900 border-b border-stone-200 pb-2">
                                      <span>Encart promotionnel latéral</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showPromoBanner !== false}
                                        onChange={(e) => updateSelectedSetting('showPromoBanner', e.target.checked)}
                                        className="w-4 h-4 accent-amber-600"
                                      />
                                    </label>
                                    {selectedSection.settings?.showPromoBanner !== false && (
                                      <div className="space-y-3">
                                        <div>
                                          <label className="block text-[11px] font-bold text-stone-700 mb-1">Texte de l’encart</label>
                                          <textarea
                                            rows={3}
                                            value={selectedSection.settings?.promoTitle !== undefined ? selectedSection.settings.promoTitle : 'Une équipe de passionnés dédiée à votre beauté'}
                                            onChange={(e) => updateSelectedSetting('promoTitle', e.target.value)}
                                            className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 resize-y"
                                          />
                                        </div>
                                        <ButtonLinkControl
                                          label="Bouton de l’encart"
                                          pages={pages}
                                          buttonText={selectedSection.settings?.promoButtonText !== undefined ? selectedSection.settings.promoButtonText : 'Rencontrer l’équipe'}
                                          buttonLink={selectedSection.settings?.promoButtonLink !== undefined ? selectedSection.settings.promoButtonLink : '/reservation'}
                                          onTextChange={(t) => updateSelectedSetting('promoButtonText', t)}
                                          onLinkChange={(l) => updateSelectedSetting('promoButtonLink', l)}
                                        />
                                        <ImageFrameControl
                                          label="Photo de l’encart"
                                          value={selectedSection.settings?.promoImageUrl !== undefined ? selectedSection.settings.promoImageUrl : 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'}
                                          onChange={(url) => updateSelectedSettings({ promoImageUrl: url }, true)}
                                          aspectRatio="video"
                                        />
                                      </div>
                                    )}
                                  </div>

                                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-1.5">
                                    <div className="text-[11px] font-bold text-blue-900">
                                      Source des collaborateurs : Espace Propriétaire ({(site?.teamMembers || []).length})
                                    </div>
                                    <Link href={`/dashboard/sites/${siteId}`} className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 hover:underline">
                                      <ExternalLink className="w-3 h-3" />
                                      <span>Gérer l’équipe dans l’Espace Propriétaire</span>
                                    </Link>
                                  </div>
                                </div>
                              ) : selectedSection.type === 'services_featured' ? (
                                <div className="space-y-4">
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">
                                        {isPlumberSite ? 'Services de Plomberie' : 'Présentation des prestations'}
                                      </span>
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Sur-titre (optionnel)</label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.tagline !== undefined ? selectedSection.settings.tagline : ''}
                                        onChange={(e) => updateSelectedSetting('tagline', e.target.value)}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Titre principal</label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.heading !== undefined ? selectedSection.settings.heading : (isPlumberSite ? 'Nos services de plomberie' : 'Nos prestations')}
                                        onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Description</label>
                                      <textarea
                                        rows={2}
                                        value={selectedSection.settings?.description !== undefined ? selectedSection.settings.description : (isPlumberSite ? 'Des solutions sur mesure pour votre maison' : 'Des services sur mesure pour tous vos besoins')}
                                        onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 resize-y"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Prestations affichées</label>
                                      <div className="grid grid-cols-5 gap-1.5">
                                        {[{ v: 3, l: '3' }, { v: 4, l: '4' }, { v: 6, l: '6' }, { v: 9, l: '9' }, { v: 0, l: 'Toutes' }].map((o) => (
                                          <button
                                            key={o.v}
                                            type="button"
                                            onClick={() => updateSelectedSetting('maxItems', o.v)}
                                            className={`py-1.5 rounded-lg text-[10px] font-bold border cursor-pointer ${(selectedSection.settings?.maxItems ?? (isPlumberSite ? 4 : 6)) === o.v ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-stone-700 border-stone-200'
                                              }`}
                                          >
                                            {o.l}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Afficher les tarifs</span>
                                      <input
                                        type="checkbox"
                                        checked={isPlumberSite
                                          ? selectedSection.settings?.showPrices === true
                                          : selectedSection.settings?.showPrices !== false}
                                        onChange={(e) => updateSelectedSetting('showPrices', e.target.checked)}
                                        className="w-4 h-4 accent-amber-600"
                                      />
                                    </label>
                                    {isPlumberSite && (
                                      <>
                                        <div>
                                          <label className="block text-[10px] font-bold text-stone-600 mb-1">Lien au clic d’une carte</label>
                                          <input
                                            type="text"
                                            value={selectedSection.settings?.cardClickLink !== undefined ? selectedSection.settings.cardClickLink : '/contact'}
                                            onChange={(e) => updateSelectedSetting('cardClickLink', e.target.value)}
                                            placeholder="/contact ou /services"
                                            className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-mono outline-none focus:border-sky-500"
                                          />
                                        </div>
                                        <div className="flex items-center justify-between pt-1 border-t border-stone-200/80">
                                          <span className="text-[11px] font-medium text-stone-600">Couleur des médaillons icônes</span>
                                          <div className="flex items-center gap-2">
                                            <input
                                              type="color"
                                              value={selectedSection.settings?.accentColor || site?.globalTheme?.primaryColor || '#008bd2'}
                                              onChange={(e) => updateSelectedSetting('accentColor', e.target.value)}
                                              className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                            />
                                            <span className="font-mono text-[10px] text-stone-600">
                                              {selectedSection.settings?.accentColor || site?.globalTheme?.primaryColor || '#008bd2'}
                                            </span>
                                          </div>
                                        </div>
                                      </>
                                    )}
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Afficher les durées</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showDurations === true}
                                        onChange={(e) => updateSelectedSetting('showDurations', e.target.checked)}
                                        className="w-4 h-4 accent-amber-600"
                                      />
                                    </label>
                                    <ButtonLinkControl
                                      label="Bouton « Voir plus / Réserver » (optionnel)"
                                      pages={pages}
                                      buttonText={selectedSection.settings?.buttonText || ''}
                                      buttonLink={selectedSection.settings?.buttonLink || (isPlumberSite ? '/services' : '/soins')}
                                      onTextChange={(t) => updateSelectedSetting('buttonText', t)}
                                      onLinkChange={(l) => updateSelectedSetting('buttonLink', l)}
                                      placeholderText={isPlumberSite ? 'Ex: Voir tous nos services' : 'Ex: Voir toutes nos prestations'}
                                    />
                                  </div>

                                  {isPlumberSite && (() => {
                                    const currentCards: any[] =
                                      selectedSection.settings?.useCustomItems === true &&
                                        Array.isArray(selectedSection.settings?.items) &&
                                        selectedSection.settings.items.length > 0
                                        ? selectedSection.settings.items
                                        : (Array.isArray(site?.services) && site.services.length > 0
                                          ? site.services
                                          : DEFAULT_PLUMBER_SERVICES);

                                    const saveServiceCards = (nextCards: any[]) => {
                                      updateSelectedSettings({
                                        items: nextCards,
                                        useCustomItems: true
                                      });
                                    };

                                    return (
                                      <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                        <div className="flex items-center justify-between border-b border-stone-200 pb-2 gap-2">
                                          <span className="text-xs font-bold text-stone-900">
                                            Cartes de services ({currentCards.length})
                                          </span>
                                          {selectedSection.settings?.useCustomItems === true && (
                                            <button
                                              type="button"
                                              onClick={() => updateSelectedSettings({ useCustomItems: false })}
                                              className="text-[10px] font-bold text-sky-700 hover:underline cursor-pointer"
                                              title="Revenir aux services de l'Espace Propriétaire"
                                            >
                                              Sync Propriétaire
                                            </button>
                                          )}
                                        </div>

                                        <div className="space-y-2.5">
                                          {currentCards.map((srv, idx) => (
                                            <div key={srv.id || idx} className="p-2.5 bg-white border border-stone-200 rounded-xl space-y-2 shadow-2xs">
                                              <div className="flex items-center justify-between gap-1.5">
                                                <select
                                                  value={srv.icon || 'Wrench'}
                                                  onChange={(e) => {
                                                    const next = [...currentCards];
                                                    next[idx] = { ...next[idx], icon: e.target.value };
                                                    saveServiceCards(next);
                                                  }}
                                                  className="bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[10px] font-semibold outline-none"
                                                >
                                                  <option value="Wrench">Dépannage (Clé)</option>
                                                  <option value="Droplets">Sanitaire (Eau)</option>
                                                  <option value="Flame">Chauffe-eau (Flamme)</option>
                                                  <option value="Thermometer">Chauffage</option>
                                                  <option value="ShieldCheck">Garantie</option>
                                                  <option value="Clock">Urgence / Délai</option>
                                                  <option value="Euro">Tarif / Devis €</option>
                                                  <option value="Home">Maison</option>
                                                  <option value="Handshake">Service client</option>
                                                </select>
                                                <div className="flex items-center gap-0.5">
                                                  <button
                                                    type="button"
                                                    disabled={idx === 0}
                                                    onClick={() => {
                                                      const next = [...currentCards];
                                                      const [moved] = next.splice(idx, 1);
                                                      next.splice(idx - 1, 0, moved);
                                                      saveServiceCards(next);
                                                    }}
                                                    className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-25 rounded"
                                                    title="Monter"
                                                  >
                                                    <ChevronUp className="w-3.5 h-3.5" />
                                                  </button>
                                                  <button
                                                    type="button"
                                                    disabled={idx === currentCards.length - 1}
                                                    onClick={() => {
                                                      const next = [...currentCards];
                                                      const [moved] = next.splice(idx, 1);
                                                      next.splice(idx + 1, 0, moved);
                                                      saveServiceCards(next);
                                                    }}
                                                    className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-25 rounded"
                                                    title="Descendre"
                                                  >
                                                    <ChevronDown className="w-3.5 h-3.5" />
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() => saveServiceCards(currentCards.filter((_, i) => i !== idx))}
                                                    className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                                                    title="Supprimer cette carte"
                                                  >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                  </button>
                                                </div>
                                              </div>

                                              <input
                                                type="text"
                                                value={srv.title || ''}
                                                onChange={(e) => {
                                                  const next = [...currentCards];
                                                  next[idx] = { ...next[idx], title: e.target.value };
                                                  saveServiceCards(next);
                                                }}
                                                placeholder="Titre du service..."
                                                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1 text-xs font-semibold outline-none focus:border-sky-500"
                                              />

                                              <textarea
                                                rows={2}
                                                value={srv.description || ''}
                                                onChange={(e) => {
                                                  const next = [...currentCards];
                                                  next[idx] = { ...next[idx], description: e.target.value };
                                                  saveServiceCards(next);
                                                }}
                                                placeholder="Courte description..."
                                                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1 text-[11px] outline-none focus:border-sky-500 resize-y"
                                              />

                                              <div className="grid grid-cols-2 gap-1.5">
                                                <input
                                                  type="number"
                                                  value={srv.price_starting_at ?? srv.price ?? ''}
                                                  onChange={(e) => {
                                                    const next = [...currentCards];
                                                    next[idx] = { ...next[idx], price_starting_at: Number(e.target.value) || 0 };
                                                    saveServiceCards(next);
                                                  }}
                                                  placeholder="Tarif (€)"
                                                  className="bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px] outline-none focus:border-sky-500"
                                                />
                                                <input
                                                  type="text"
                                                  value={srv.duration || ''}
                                                  onChange={(e) => {
                                                    const next = [...currentCards];
                                                    next[idx] = { ...next[idx], duration: e.target.value };
                                                    saveServiceCards(next);
                                                  }}
                                                  placeholder="Durée (ex: 1h)"
                                                  className="bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px] outline-none focus:border-sky-500"
                                                />
                                              </div>

                                              <ImageFrameControl
                                                label="Photo de la carte"
                                                value={srv.image_url || ''}
                                                onChange={(url) => {
                                                  const next = [...currentCards];
                                                  next[idx] = { ...next[idx], image_url: url };
                                                  updateSelectedSettings({ items: next, useCustomItems: true }, true);
                                                }}
                                                aspectRatio="video"
                                                quickOptions={[
                                                  { label: 'Dépannage', url: '/images/plombier/service-depannage.png' },
                                                  { label: 'Sanitaire', url: '/images/plombier/service-sanitaire.png' },
                                                  { label: 'Chauffe-eau', url: '/images/plombier/service-chauffe-eau.png' },
                                                  { label: 'Chauffage', url: '/images/plombier/service-chauffage.png' }
                                                ]}
                                              />
                                            </div>
                                          ))}
                                        </div>

                                        <button
                                          type="button"
                                          onClick={() =>
                                            saveServiceCards([
                                              ...currentCards,
                                              {
                                                id: `srv-custom-${Date.now()}`,
                                                title: 'Nouveau service',
                                                icon: 'Wrench',
                                                price_starting_at: 90,
                                                duration: '1h',
                                                description: 'Intervention soignée et devis transparent.',
                                                image_url: '/images/plombier/service-depannage.png'
                                              }
                                            ])
                                          }
                                          className="w-full py-2 rounded-xl border border-dashed border-sky-400 bg-sky-50/70 hover:bg-sky-100/70 text-sky-800 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                                        >
                                          <Plus className="w-3.5 h-3.5" />
                                          <span>Ajouter une carte service</span>
                                        </button>
                                      </div>
                                    );
                                  })()}

                                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-1.5">
                                    <div className="text-[11px] font-bold text-blue-900">
                                      Source des {isPlumberSite ? 'services' : 'prestations'} : Espace Propriétaire ({(site?.services || []).length})
                                    </div>
                                    <Link href={`/dashboard/sites/${siteId}`} className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 hover:underline">
                                      <ExternalLink className="w-3 h-3" />
                                      <span>{isPlumberSite ? 'Gérer les interventions et tarifs' : 'Gérer les soins et tarifs'} dans l’Espace Propriétaire</span>
                                    </Link>
                                  </div>
                                </div>
                              ) : selectedSection.type === 'testimonials' ? (
                                <div className="space-y-4">
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                    <div className="border-b border-stone-200 pb-2">
                                      <span className="text-xs font-bold text-stone-900">Présentation des témoignages</span>
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Titre principal</label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.heading !== undefined ? selectedSection.settings.heading : (isPlumberSite ? 'Ils nous font confiance' : 'Témoignages')}
                                        onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Sous-titre (optionnel)</label>
                                      <textarea
                                        rows={2}
                                        value={selectedSection.settings?.description || ''}
                                        onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                        placeholder="Ex: La satisfaction de nos clients..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 resize-y"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Avis affichés</label>
                                      <div className="grid grid-cols-3 gap-1.5">
                                        {[{ v: 3, l: '3 avis' }, { v: 6, l: '6 avis' }, { v: 0, l: 'Tous' }].map((o) => (
                                          <button
                                            key={o.v}
                                            type="button"
                                            onClick={() => updateSelectedSetting('maxItems', o.v)}
                                            className={`py-1.5 rounded-lg text-[10px] font-bold border cursor-pointer ${(selectedSection.settings?.maxItems ?? 3) === o.v ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-stone-700 border-stone-200'
                                              }`}
                                          >
                                            {o.l}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Afficher les étoiles</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showStars !== false}
                                        onChange={(e) => updateSelectedSetting('showStars', e.target.checked)}
                                        className="w-4 h-4 accent-amber-600"
                                      />
                                    </label>
                                    {isPlumberSite && (
                                      <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-medium text-stone-600">Couleur des étoiles</span>
                                        <div className="flex items-center gap-2">
                                          <input
                                            type="color"
                                            value={selectedSection.settings?.accentColor || '#f29100'}
                                            onChange={(e) => updateSelectedSetting('accentColor', e.target.value)}
                                            className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                          />
                                          <span className="font-mono text-[10px] text-stone-600">
                                            {selectedSection.settings?.accentColor || '#f29100'}
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Afficher les avatars</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showAvatars !== false}
                                        onChange={(e) => updateSelectedSetting('showAvatars', e.target.checked)}
                                        className="w-4 h-4 accent-amber-600"
                                      />
                                    </label>
                                  </div>

                                  {(() => {
                                    const currentReviews: any[] =
                                      selectedSection.settings?.useCustomItems === true &&
                                        Array.isArray(selectedSection.settings?.items) &&
                                        selectedSection.settings.items.length > 0
                                        ? selectedSection.settings.items
                                        : (Array.isArray(site?.reviews) && site.reviews.length > 0
                                          ? site.reviews
                                          : (Array.isArray(selectedSection.settings?.items) && selectedSection.settings.items.length > 0
                                            ? selectedSection.settings.items
                                            : (isPlumberSite ? DEFAULT_PLUMBER_REVIEWS : DEFAULT_SALON_REVIEWS)));

                                    const saveReviews = (nextRevs: any[]) => {
                                      updateSelectedSettings({
                                        items: nextRevs,
                                        useCustomItems: true
                                      });
                                    };

                                    return (
                                      <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                        <div className="flex items-center justify-between border-b border-stone-200 pb-2 gap-2">
                                          <span className="text-xs font-bold text-stone-900">
                                            Avis clients ({currentReviews.length})
                                          </span>
                                          {selectedSection.settings?.useCustomItems === true && (
                                            <button
                                              type="button"
                                              onClick={() => updateSelectedSettings({ useCustomItems: false })}
                                              className="text-[10px] font-bold text-blue-700 hover:underline cursor-pointer"
                                            >
                                              Sync Propriétaire
                                            </button>
                                          )}
                                        </div>

                                        <div className="space-y-2.5">
                                          {currentReviews.map((rev, idx) => (
                                            <div key={rev.id || idx} className="p-2.5 bg-white border border-stone-200 rounded-xl space-y-2 shadow-2xs">
                                              <div className="flex items-center justify-between gap-2">
                                                <input
                                                  type="text"
                                                  value={rev.author_name || rev.author || ''}
                                                  onChange={(e) => {
                                                    const next = [...currentReviews];
                                                    next[idx] = { ...next[idx], author_name: e.target.value, author: e.target.value };
                                                    saveReviews(next);
                                                  }}
                                                  placeholder="Nom du client..."
                                                  className="flex-1 min-w-0 bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-xs font-bold outline-none focus:border-amber-500"
                                                />
                                                <select
                                                  value={rev.rating || 5}
                                                  onChange={(e) => {
                                                    const next = [...currentReviews];
                                                    next[idx] = { ...next[idx], rating: Number(e.target.value) };
                                                    saveReviews(next);
                                                  }}
                                                  className="bg-stone-50 border border-stone-200 rounded-lg px-1.5 py-1 text-[10px] font-bold outline-none"
                                                >
                                                  {[5, 4, 3, 2, 1].map((n) => (
                                                    <option key={n} value={n}>{n} ★</option>
                                                  ))}
                                                </select>
                                                <button
                                                  type="button"
                                                  onClick={() => saveReviews(currentReviews.filter((_, i) => i !== idx))}
                                                  className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                                                  title="Supprimer cet avis"
                                                >
                                                  <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                              </div>

                                              <textarea
                                                rows={2}
                                                value={rev.comment || rev.content || ''}
                                                onChange={(e) => {
                                                  const next = [...currentReviews];
                                                  next[idx] = { ...next[idx], comment: e.target.value, content: e.target.value };
                                                  saveReviews(next);
                                                }}
                                                placeholder="Commentaire du client..."
                                                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px] outline-none focus:border-amber-500 resize-y"
                                              />

                                              <ImageFrameControl
                                                label="Photo / Avatar"
                                                value={rev.avatar_url || ''}
                                                onChange={(url) => {
                                                  const next = [...currentReviews];
                                                  next[idx] = { ...next[idx], avatar_url: url };
                                                  updateSelectedSettings({ items: next, useCustomItems: true }, true);
                                                }}
                                                aspectRatio="square"
                                                quickOptions={isPlumberSite
                                                  ? [
                                                    { label: 'Maison client', url: '/images/plombier/client-house.png' },
                                                    { label: 'Salle de bain', url: '/images/plombier/about-bathroom.png' }
                                                  ]
                                                  : [
                                                    { label: 'Client 1', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80' },
                                                    { label: 'Client 2', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80' }
                                                  ]}
                                              />
                                            </div>
                                          ))}
                                        </div>

                                        <button
                                          type="button"
                                          onClick={() =>
                                            saveReviews([
                                              ...currentReviews,
                                              {
                                                id: `rev-custom-${Date.now()}`,
                                                author_name: 'Nouveau client',
                                                rating: 5,
                                                comment: 'Service rapide, propre et très professionnel.',
                                                avatar_url: isPlumberSite ? '/images/plombier/client-house.png' : 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
                                              }
                                            ])
                                          }
                                          className={`w-full py-2 rounded-xl border border-dashed text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${isPlumberSite
                                            ? 'border-sky-400 bg-sky-50/70 text-sky-800 hover:bg-sky-100/70'
                                            : 'border-amber-400 bg-amber-50/60 text-amber-800 hover:bg-amber-100/60'
                                            }`}
                                        >
                                          <Plus className="w-3.5 h-3.5" />
                                          <span>Ajouter un avis client</span>
                                        </button>
                                      </div>
                                    );
                                  })()}

                                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl text-[11px] text-blue-900">
                                    <strong>Source des avis :</strong> Espace Propriétaire ({(site?.reviews || []).length} avis enregistré{(site?.reviews || []).length > 1 ? 's' : ''}).
                                  </div>
                                </div>
                              ) : selectedSection.type === 'cta_banner' ? (
                                <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                  <div className="border-b border-stone-200 pb-2 flex items-center justify-between">
                                    <span className="text-xs font-bold text-stone-900">Bannière Appel à l’Action</span>
                                  </div>
                                  {isPlumberSite && (
                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Icône du bandeau</label>
                                      <select
                                        value={selectedSection.settings?.icon || 'Home'}
                                        onChange={(e) => updateSelectedSetting('icon', e.target.value)}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-sky-500"
                                      >
                                        <option value="Home">Maison</option>
                                        <option value="Phone">Téléphone</option>
                                        <option value="Wrench">Clé / Dépannage</option>
                                        <option value="ShieldCheck">Garantie</option>
                                        <option value="Clock">Urgence 24h</option>
                                        <option value="Flame">Chauffage / Eau chaude</option>
                                      </select>
                                    </div>
                                  )}
                                  <div>
                                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Titre</label>
                                    <input
                                      type="text"
                                      value={selectedSection.settings?.title !== undefined ? selectedSection.settings.title : ''}
                                      onChange={(e) => updateSelectedSetting('title', e.target.value)}
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Sous-titre</label>
                                    <textarea
                                      rows={3}
                                      value={selectedSection.settings?.subtitle !== undefined ? selectedSection.settings.subtitle : ''}
                                      onChange={(e) => updateSelectedSetting('subtitle', e.target.value)}
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber-500 resize-y"
                                    />
                                  </div>
                                  <ButtonLinkControl
                                    label="Bouton"
                                    pages={pages}
                                    buttonText={selectedSection.settings?.buttonText !== undefined ? selectedSection.settings.buttonText : (isPlumberSite ? '06 12 34 56 78' : 'Réserver maintenant')}
                                    buttonLink={selectedSection.settings?.buttonLink !== undefined ? selectedSection.settings.buttonLink : (isPlumberSite ? 'tel:0612345678' : '/reservation')}
                                    onTextChange={(t) => updateSelectedSetting('buttonText', t)}
                                    onLinkChange={(l) => updateSelectedSetting('buttonLink', l)}
                                  />
                                  {isPlumberSite && (
                                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-stone-200/80">
                                      <div>
                                        <span className="text-[10px] font-bold text-stone-600 block mb-1">Fond Marine</span>
                                        <div className="flex items-center gap-1">
                                          <input
                                            type="color"
                                            value={selectedSection.styles?.bgColor || '#062d54'}
                                            onChange={(e) => updateSelectedStyle('bgColor', e.target.value)}
                                            className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                          />
                                          <span className="font-mono text-[9px] text-stone-600 truncate">{selectedSection.styles?.bgColor || '#062d54'}</span>
                                        </div>
                                      </div>
                                      <div>
                                        <span className="text-[10px] font-bold text-stone-600 block mb-1">Vague Azur</span>
                                        <div className="flex items-center gap-1">
                                          <input
                                            type="color"
                                            value={selectedSection.settings?.accentColor || '#008bd2'}
                                            onChange={(e) => updateSelectedSetting('accentColor', e.target.value)}
                                            className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                          />
                                          <span className="font-mono text-[9px] text-stone-600 truncate">{selectedSection.settings?.accentColor || '#008bd2'}</span>
                                        </div>
                                      </div>
                                      <div>
                                        <span className="text-[10px] font-bold text-stone-600 block mb-1">Bouton</span>
                                        <div className="flex items-center gap-1">
                                          <input
                                            type="color"
                                            value={selectedSection.styles?.buttonColor || selectedSection.settings?.buttonColor || site?.globalTheme?.buttonColor || '#f29100'}
                                            onChange={(e) => {
                                              updateSelectedSectionProps({
                                                styles: { buttonColor: e.target.value },
                                                settings: { buttonColor: e.target.value }
                                              });
                                            }}
                                            className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                          />
                                          <span className="font-mono text-[9px] text-stone-600 truncate">{selectedSection.styles?.buttonColor || selectedSection.settings?.buttonColor || '#f29100'}</span>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {!isPlumberSite && (
                                    <ImageFrameControl
                                      label="Image latérale (optionnelle)"
                                      value={selectedSection.settings?.imageUrl || ''}
                                      onChange={(url) => updateSelectedSettings({ imageUrl: url }, true)}
                                      aspectRatio="square"
                                    />
                                  )}
                                </div>
                              ) : selectedSection.type === 'booking_engine' ? (
                                <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                  <div className="border-b border-stone-200 pb-2">
                                    <span className="text-xs font-bold text-stone-900">Module Réservation</span>
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Badge d’en-tête</label>
                                    <input
                                      type="text"
                                      value={selectedSection.settings?.badgeText !== undefined ? selectedSection.settings.badgeText : 'Réservation en Temps Réel'}
                                      onChange={(e) => updateSelectedSetting('badgeText', e.target.value)}
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Titre</label>
                                    <input
                                      type="text"
                                      value={selectedSection.settings?.heading !== undefined ? selectedSection.settings.heading : 'Réservez votre moment beauté'}
                                      onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Sous-titre</label>
                                    <textarea
                                      rows={3}
                                      value={selectedSection.settings?.subtitle !== undefined ? selectedSection.settings.subtitle : 'Sélectionnez votre prestation, votre coiffeur et confirmez votre créneau.'}
                                      onChange={(e) => updateSelectedSetting('subtitle', e.target.value)}
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber-500 resize-y"
                                    />
                                  </div>
                                </div>
                              ) : selectedSection.type === 'hero_simple' ? (
                                <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                                  <div className="border-b border-stone-200 pb-2">
                                    <span className="text-xs font-bold text-stone-900">Bannière Simple</span>
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Sur-titre</label>
                                    <input
                                      type="text"
                                      value={selectedSection.settings?.tagline || ''}
                                      onChange={(e) => updateSelectedSetting('tagline', e.target.value)}
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs uppercase outline-none focus:border-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Titre</label>
                                    <input
                                      type="text"
                                      value={selectedSection.settings?.title || ''}
                                      onChange={(e) => updateSelectedSetting('title', e.target.value)}
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Sous-titre</label>
                                    <textarea
                                      rows={3}
                                      value={selectedSection.settings?.subtitle || ''}
                                      onChange={(e) => updateSelectedSetting('subtitle', e.target.value)}
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber-500 resize-y"
                                    />
                                  </div>
                                  <ButtonLinkControl
                                    label="Bouton (optionnel)"
                                    pages={pages}
                                    buttonText={selectedSection.settings?.ctaPrimaryText || ''}
                                    buttonLink={selectedSection.settings?.ctaPrimaryLink || (isPlumberSite ? '/contact' : '/reservation')}
                                    onTextChange={(t) => updateSelectedSetting('ctaPrimaryText', t)}
                                    onLinkChange={(l) => updateSelectedSetting('ctaPrimaryLink', l)}
                                  />
                                  <ImageFrameControl
                                    label="Image d’arrière-plan"
                                    value={selectedSection.settings?.bgImageUrl || ''}
                                    onChange={(url) => updateSelectedSettings({ bgImageUrl: url }, true)}
                                    aspectRatio="video"
                                    quickOptions={isPlumberSite
                                      ? [
                                        { label: 'Robinet Chrome', url: '/images/plombier/hero-faucet.png' },
                                        { label: 'Salle de Bain Luxe', url: '/images/plombier/about-bathroom.png' },
                                        { label: 'Sanitaire', url: '/images/plombier/service-sanitaire.png' }
                                      ]
                                      : [
                                        { label: 'Salon Chic', url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1600&q=80' },
                                        { label: 'Salon Lumineux', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1600&q=80' }
                                      ]}
                                  />
                                  {Boolean(selectedSection.settings?.bgImageUrl) && (
                                    <div className="pt-1.5 border-t border-stone-200/80 space-y-1">
                                      <div className="flex justify-between text-stone-600 text-[10px] font-semibold">
                                        <span>Filtre d’assombrissement</span>
                                        <span className="font-mono">{selectedSection.settings?.overlayOpacity ?? 55} %</span>
                                      </div>
                                      <input
                                        type="range"
                                        min="0"
                                        max="90"
                                        value={selectedSection.settings?.overlayOpacity ?? 55}
                                        onChange={(e) => updateSelectedSetting('overlayOpacity', parseInt(e.target.value))}
                                        className="w-full cursor-pointer accent-amber-600"
                                      />
                                    </div>
                                  )}
                                </div>
                              ) : selectedSection.type === 'features' ? (
                                <div className="space-y-3">
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                    <span className="text-xs font-bold text-stone-900 block border-b border-stone-200 pb-2">Points Clés & Valeurs</span>
                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Sur-titre (optionnel)</label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.tagline || ''}
                                        onChange={(e) => updateSelectedSetting('tagline', e.target.value)}
                                        placeholder="Sur-titre..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Titre principal</label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings?.heading !== undefined ? selectedSection.settings.heading : (isPlumberSite ? 'Pourquoi nous choisir ?' : '')}
                                        onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                        placeholder="Titre..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Sous-titre / Description</label>
                                      <textarea
                                        rows={2}
                                        value={selectedSection.settings?.description !== undefined ? selectedSection.settings.description : (isPlumberSite ? 'Un service de qualité, pour votre satisfaction.' : '')}
                                        onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                        placeholder="Description..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 resize-y"
                                      />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-stone-200/80">
                                      <div>
                                        <span className="text-[10px] font-bold text-stone-600 block mb-1">Couleur de fond</span>
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            type="color"
                                            value={selectedSection.styles?.bgColor || (isPlumberSite ? '#edf6fc' : '#ffffff')}
                                            onChange={(e) => updateSelectedStyle('bgColor', e.target.value)}
                                            className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                          />
                                          <span className="font-mono text-[10px] text-stone-600 truncate">
                                            {selectedSection.styles?.bgColor || (isPlumberSite ? '#edf6fc' : '#ffffff')}
                                          </span>
                                        </div>
                                      </div>
                                      <div>
                                        <span className="text-[10px] font-bold text-stone-600 block mb-1">Couleur icônes</span>
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            type="color"
                                            value={selectedSection.settings?.accentColor || site?.globalTheme?.primaryColor || (isPlumberSite ? '#008bd2' : '#c5a880')}
                                            onChange={(e) => updateSelectedSetting('accentColor', e.target.value)}
                                            className="w-6 h-6 rounded-lg cursor-pointer border border-stone-300"
                                          />
                                          <span className="font-mono text-[10px] text-stone-600 truncate">
                                            {selectedSection.settings?.accentColor || site?.globalTheme?.primaryColor || (isPlumberSite ? '#008bd2' : '#c5a880')}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                    {(() => {
                                      const defaultFeatItems = isPlumberSite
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
                                      const currentItems: any[] =
                                        Array.isArray(selectedSection.settings?.items) && selectedSection.settings.items.length > 0
                                          ? selectedSection.settings.items
                                          : defaultFeatItems;
                                      return (
                                        <div className="space-y-2">
                                          <span className="text-xs font-bold text-stone-900 block border-b border-stone-200 pb-2">
                                            Cartes ({currentItems.length})
                                          </span>
                                          {currentItems.map((it, idx) => (
                                            <div key={idx} className="p-2 bg-white border border-stone-200 rounded-xl space-y-1.5">
                                              <div className="flex items-center justify-between gap-1.5">
                                                <select
                                                  value={it.icon || 'ShieldCheck'}
                                                  onChange={(e) => {
                                                    const next = [...currentItems];
                                                    next[idx] = { ...next[idx], icon: e.target.value };
                                                    updateSelectedSetting('items', next);
                                                  }}
                                                  className="bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[10px] font-semibold"
                                                >
                                                  <option value="ShieldCheck">Garantie</option>
                                                  {isFahrradSite && (
                                                    <>
                                                      <option value="Truck">Livraison / Transport</option>
                                                      <option value="CreditCard">Paiement sécurisé</option>
                                                      <option value="RotateCcw">Retours 30 jours</option>
                                                      <option value="Bike">Vélo / Cycle</option>
                                                    </>
                                                  )}
                                                  <option value="Clock">Réactivité / Horloge</option>
                                                  <option value="Euro">Devis clair €</option>
                                                  <option value="Handshake">Accompagnement</option>
                                                  <option value="Wrench">Dépannage</option>
                                                  <option value="Droplets">Sanitaire / Eau</option>
                                                  <option value="Flame">Chauffe-eau</option>
                                                  <option value="Thermometer">Chauffage</option>
                                                  <option value="Sparkles">Étoiles</option>
                                                  <option value="Award">Trophée</option>
                                                  <option value="Compass">Boussole</option>
                                                  <option value="Heart">Cœur</option>
                                                  <option value="Star">Étoile</option>
                                                </select>
                                                <button
                                                  type="button"
                                                  onClick={() => updateSelectedSetting('items', currentItems.filter((_, i) => i !== idx))}
                                                  className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                                                >
                                                  <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                              </div>
                                              <input
                                                type="text"
                                                value={it.title || ''}
                                                onChange={(e) => {
                                                  const next = [...currentItems];
                                                  next[idx] = { ...next[idx], title: e.target.value };
                                                  updateSelectedSetting('items', next);
                                                }}
                                                placeholder="Titre..."
                                                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-xs font-semibold"
                                              />
                                              <textarea
                                                rows={2}
                                                value={it.description || ''}
                                                onChange={(e) => {
                                                  const next = [...currentItems];
                                                  next[idx] = { ...next[idx], description: e.target.value };
                                                  updateSelectedSetting('items', next);
                                                }}
                                                placeholder="Description..."
                                                className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px] resize-y"
                                              />
                                            </div>
                                          ))}
                                          <button
                                            type="button"
                                            onClick={() => updateSelectedSetting('items', [...currentItems, { icon: isPlumberSite ? 'ShieldCheck' : 'Sparkles', title: 'Nouvel engagement', description: isPlumberSite ? '' : 'Description courte' }])}
                                            className={`w-full py-1.5 rounded-xl border border-dashed text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${isPlumberSite
                                              ? 'border-sky-400 bg-sky-50/70 text-sky-800 hover:bg-sky-100/70'
                                              : 'border-amber-400 bg-amber-50/60 text-amber-800 hover:bg-amber-100/60'
                                              }`}
                                          >
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>Ajouter un point clé</span>
                                          </button>
                                        </div>
                                      );
                                    })()}
                                  </div>
                                </div>
                              ) : selectedSection.type === 'products_grid' ? (
                                <div className="space-y-3">
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                    <span className="text-xs font-bold text-stone-900 block border-b border-stone-200 pb-2">Catalogue Produits</span>
                                    <input
                                      type="text"
                                      value={selectedSection.settings?.tagline || ''}
                                      onChange={(e) => updateSelectedSetting('tagline', e.target.value)}
                                      placeholder="Sur-titre..."
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                                    />
                                    <input
                                      type="text"
                                      value={selectedSection.settings?.heading !== undefined ? selectedSection.settings.heading : 'Notre Boutique'}
                                      onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                      placeholder="Titre..."
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                    />
                                    <textarea
                                      rows={2}
                                      value={selectedSection.settings?.description || ''}
                                      onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                      placeholder="Description..."
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 resize-y"
                                    />
                                    <div>
                                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Produits affichés</label>
                                      <div className="grid grid-cols-4 gap-1.5">
                                        {[{ v: 4, l: '4' }, { v: 8, l: '8' }, { v: 12, l: '12' }, { v: 0, l: 'Tous' }].map((o) => (
                                          <button
                                            key={o.v}
                                            type="button"
                                            onClick={() => updateSelectedSetting('maxItems', o.v)}
                                            className={`py-1.5 rounded-lg text-[10px] font-bold border cursor-pointer ${(selectedSection.settings?.maxItems ?? 8) === o.v ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-stone-700 border-stone-200'
                                              }`}
                                          >
                                            {o.l}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                    {isFahrradSite && (
                                      <div className="space-y-2 pt-2 border-t border-stone-200">
                                        <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                          <span>Onglets de catégories</span>
                                          <input
                                            type="checkbox"
                                            checked={selectedSection.settings?.showTabs !== false}
                                            onChange={(e) => updateSelectedSetting('showTabs', e.target.checked)}
                                            className="w-4 h-4 accent-orange-500"
                                          />
                                        </label>
                                        <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                          <span>Barre de recherche</span>
                                          <input
                                            type="checkbox"
                                            checked={selectedSection.settings?.showSearch !== false}
                                            onChange={(e) => updateSelectedSetting('showSearch', e.target.checked)}
                                            className="w-4 h-4 accent-orange-500"
                                          />
                                        </label>
                                        <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                          <span>Bouton Favoris (Wishlist)</span>
                                          <input
                                            type="checkbox"
                                            checked={selectedSection.settings?.showWishlist !== false}
                                            onChange={(e) => updateSelectedSetting('showWishlist', e.target.checked)}
                                            className="w-4 h-4 accent-orange-500"
                                          />
                                        </label>
                                        <ButtonLinkControl
                                          label="Bouton bas de catalogue"
                                          buttonText={selectedSection.settings?.buttonText || ''}
                                          buttonLink={selectedSection.settings?.buttonLink || '/boutique'}
                                          onTextChange={(val) => updateSelectedSetting('buttonText', val)}
                                          onLinkChange={(val) => updateSelectedSetting('buttonLink', val)}
                                          pages={pages}
                                          placeholderText="Ex: Voir tout le catalogue"
                                        />
                                      </div>
                                    )}
                                  </div>
                                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl text-[11px] text-blue-900">
                                    <strong>Source des produits :</strong> Espace Propriétaire ({(site?.products || []).length}).
                                  </div>
                                </div>
                              ) : selectedSection.type === 'categories_grid' ? (() => {
                                const catItems = Array.isArray(selectedSection.settings?.items) ? selectedSection.settings.items : FAHRRAD_DEFAULT_CATEGORIES;
                                return (
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                    <span className="text-xs font-bold text-stone-900 block border-b border-stone-200 pb-2">Grille de Catégories</span>
                                    <input
                                      type="text"
                                      value={selectedSection.settings?.tagline || ''}
                                      onChange={(e) => updateSelectedSetting('tagline', e.target.value)}
                                      placeholder="Sur-titre..."
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none"
                                    />
                                    <input
                                      type="text"
                                      value={selectedSection.settings?.heading || 'Parcourir par catégorie'}
                                      onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                      placeholder="Titre..."
                                      className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none"
                                    />
                                    <ButtonLinkControl
                                      label="Lien d’action"
                                      buttonText={selectedSection.settings?.ctaButtonText || ''}
                                      buttonLink={selectedSection.settings?.ctaButtonLink || '/boutique'}
                                      onTextChange={(val) => updateSelectedSetting('ctaButtonText', val)}
                                      onLinkChange={(val) => updateSelectedSetting('ctaButtonLink', val)}
                                      pages={pages}
                                    />
                                    <div className="space-y-2 pt-2 border-t border-stone-200">
                                      <span className="text-[10px] font-bold uppercase text-stone-500 block">Catégories ({catItems.length})</span>
                                      {catItems.map((cat: any, idx: number) => (
                                        <div key={idx} className="p-2 bg-white border border-stone-200 rounded-xl space-y-1.5">
                                          <div className="flex items-center justify-between gap-1">
                                            <input
                                              type="text"
                                              value={cat.name || ''}
                                              onChange={(e) => {
                                                const next = catItems.map((c: any, i: number) => i === idx ? { ...c, name: e.target.value } : c);
                                                updateSelectedSetting('items', next);
                                              }}
                                              placeholder="Nom catégorie"
                                              className="flex-1 bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px] font-bold"
                                            />
                                            <button
                                              type="button"
                                              onClick={() => updateSelectedSetting('items', catItems.filter((_: any, i: number) => i !== idx))}
                                              className="text-red-500 p-1 hover:bg-red-50 rounded cursor-pointer"
                                            >
                                              <Trash2 className="w-3 h-3" />
                                            </button>
                                          </div>
                                          <input
                                            type="text"
                                            value={cat.desc || ''}
                                            onChange={(e) => {
                                              const next = catItems.map((c: any, i: number) => i === idx ? { ...c, desc: e.target.value } : c);
                                              updateSelectedSetting('items', next);
                                            }}
                                            placeholder="Sous-titre"
                                            className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px]"
                                          />
                                          <input
                                            type="text"
                                            value={cat.href || ''}
                                            onChange={(e) => {
                                              const next = catItems.map((c: any, i: number) => i === idx ? { ...c, href: e.target.value } : c);
                                              updateSelectedSetting('items', next);
                                            }}
                                            placeholder="/boutique?category=..."
                                            className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px] font-mono"
                                          />
                                          <ImageFrameControl
                                            label="Image catégorie"
                                            value={cat.image || '/images/fahrrad/slide-1.png'}
                                            onChange={(url) => {
                                              const next = catItems.map((c: any, i: number) => i === idx ? { ...c, image: url } : c);
                                              updateSelectedSetting('items', next);
                                            }}
                                            aspectRatio="video"
                                          />
                                        </div>
                                      ))}
                                      <button
                                        type="button"
                                        onClick={() => updateSelectedSetting('items', [...catItems, { name: 'Nouvelle Catégorie', slug: 'ALL', desc: 'Découvrir', href: '/boutique', image: '/images/fahrrad/slide-1.png' }])}
                                        className="w-full py-1.5 rounded-xl bg-stone-900 text-white text-[11px] font-bold cursor-pointer"
                                      >
                                        + Ajouter une catégorie
                                      </button>
                                    </div>
                                  </div>
                                );
                              })() : selectedSection.type === 'promo_banners' ? (() => {
                                const banners = Array.isArray(selectedSection.settings?.items) ? selectedSection.settings.items : [];
                                return (
                                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                    <span className="text-xs font-bold text-stone-900 block border-b border-stone-200 pb-2">Bannières Promotionnelles</span>
                                    {banners.map((b: any, idx: number) => (
                                      <div key={idx} className="p-2.5 bg-white border border-stone-200 rounded-xl space-y-2">
                                        <div className="flex items-center justify-between">
                                          <span className="text-[10px] font-bold text-stone-500">Bannière #{idx + 1}</span>
                                          <button
                                            type="button"
                                            onClick={() => updateSelectedSetting('items', banners.filter((_: any, i: number) => i !== idx))}
                                            className="text-red-500 p-1 hover:bg-red-50 rounded cursor-pointer"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </div>
                                        <input
                                          type="text"
                                          value={b.badge || ''}
                                          onChange={(e) => updateSelectedSetting('items', banners.map((it: any, i: number) => i === idx ? { ...it, badge: e.target.value } : it))}
                                          placeholder="Badge"
                                          className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px]"
                                        />
                                        <input
                                          type="text"
                                          value={b.title || ''}
                                          onChange={(e) => updateSelectedSetting('items', banners.map((it: any, i: number) => i === idx ? { ...it, title: e.target.value } : it))}
                                          placeholder="Titre bannière"
                                          className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px] font-bold"
                                        />
                                        <input
                                          type="text"
                                          value={b.subtitle || ''}
                                          onChange={(e) => updateSelectedSetting('items', banners.map((it: any, i: number) => i === idx ? { ...it, subtitle: e.target.value } : it))}
                                          placeholder="Sous-titre"
                                          className="w-full bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px]"
                                        />
                                        <div className="grid grid-cols-2 gap-1.5">
                                          <input
                                            type="text"
                                            value={b.buttonText || ''}
                                            onChange={(e) => updateSelectedSetting('items', banners.map((it: any, i: number) => i === idx ? { ...it, buttonText: e.target.value } : it))}
                                            placeholder="Bouton"
                                            className="bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px]"
                                          />
                                          <input
                                            type="text"
                                            value={b.buttonLink || ''}
                                            onChange={(e) => updateSelectedSetting('items', banners.map((it: any, i: number) => i === idx ? { ...it, buttonLink: e.target.value } : it))}
                                            placeholder="/boutique"
                                            className="bg-stone-50 border border-stone-200 rounded-lg px-2 py-1 text-[11px]"
                                          />
                                        </div>
                                        <ImageFrameControl
                                          label="Image de fond"
                                          value={b.imageUrl || CYCLE_STORE_HERO_SLIDE_2}
                                          onChange={(url) => updateSelectedSetting('items', banners.map((it: any, i: number) => i === idx ? { ...it, imageUrl: url } : it))}
                                          aspectRatio="video"
                                        />
                                      </div>
                                    ))}
                                    <button
                                      type="button"
                                      onClick={() => updateSelectedSetting('items', [...banners, { badge: 'PROMO', title: 'Nouvelle Offre Spéciale', subtitle: 'Découvrez nos nouveautés.', buttonText: 'Voir les offres', buttonLink: '/boutique', imageUrl: CYCLE_STORE_HERO_SLIDE_2, bgColor: '#0B131E' }])}
                                      className="w-full py-1.5 rounded-xl bg-stone-900 text-white text-[11px] font-bold cursor-pointer"
                                    >
                                      + Ajouter une bannière
                                    </button>
                                  </div>
                                );
                              })() : selectedSection.type === 'newsletter' ? (
                                <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                  <span className="text-xs font-bold text-stone-900 block border-b border-stone-200 pb-2">Bloc Newsletter</span>
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.title || ''}
                                    onChange={(e) => updateSelectedSetting('title', e.target.value)}
                                    placeholder="Titre..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none"
                                  />
                                  <textarea
                                    rows={2}
                                    value={selectedSection.settings?.description || ''}
                                    onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                    placeholder="Description..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none resize-y"
                                  />
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.placeholder || ''}
                                    onChange={(e) => updateSelectedSetting('placeholder', e.target.value)}
                                    placeholder="Placeholder e-mail..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.buttonText || 'S’inscrire'}
                                    onChange={(e) => updateSelectedSetting('buttonText', e.target.value)}
                                    placeholder="Texte du bouton..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none"
                                  />
                                </div>
                              ) : selectedSection.type === 'product_detail' ? (
                                <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                  <span className="text-xs font-bold text-stone-900 block border-b border-stone-200 pb-2">
                                    Fiche Produit (Single Product)
                                  </span>
                                  <div>
                                    <label className="block text-[10px] font-bold text-stone-600 mb-1">
                                      Produit affiché en aperçu éditeur
                                    </label>
                                    <select
                                      value={selectedSection.settings?.demoProductSlug || ''}
                                      onChange={(e) => updateSelectedSetting('demoProductSlug', e.target.value)}
                                      className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-orange-500"
                                    >
                                      <option value="">Premier produit du catalogue (auto)</option>
                                      {(site?.products || []).map((p: any) => (
                                        <option key={p.id} value={p.slug || p.id}>
                                          {p.title}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div className="space-y-1.5 pt-1 border-t border-stone-200">
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Sélecteur de tailles de cadre</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showFrameSizes !== false}
                                        onChange={(e) => updateSelectedSetting('showFrameSizes', e.target.checked)}
                                        className="w-4 h-4 accent-orange-500"
                                      />
                                    </label>
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Sélecteur de coloris</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showColors !== false}
                                        onChange={(e) => updateSelectedSetting('showColors', e.target.checked)}
                                        className="w-4 h-4 accent-orange-500"
                                      />
                                    </label>
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Onglets Description & Fiche technique</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showSpecs !== false}
                                        onChange={(e) => updateSelectedSetting('showSpecs', e.target.checked)}
                                        className="w-4 h-4 accent-orange-500"
                                      />
                                    </label>
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Bloc Livraison & Garantie</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showShippingGuarantee !== false}
                                        onChange={(e) => updateSelectedSetting('showShippingGuarantee', e.target.checked)}
                                        className="w-4 h-4 accent-orange-500"
                                      />
                                    </label>
                                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer">
                                      <span>Produits similaires en bas de page</span>
                                      <input
                                        type="checkbox"
                                        checked={selectedSection.settings?.showRelatedProducts !== false}
                                        onChange={(e) => updateSelectedSetting('showRelatedProducts', e.target.checked)}
                                        className="w-4 h-4 accent-orange-500"
                                      />
                                    </label>
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold text-stone-600 mb-1">Tailles (séparées par virgules)</label>
                                    <input
                                      type="text"
                                      value={
                                        Array.isArray(selectedSection.settings?.frameSizes)
                                          ? selectedSection.settings.frameSizes.join(', ')
                                          : 'S (155–168 cm), M (168–178 cm), L (178–188 cm), XL (188–200 cm)'
                                      }
                                      onChange={(e) =>
                                        updateSelectedSetting(
                                          'frameSizes',
                                          e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                                        )
                                      }
                                      className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-[11px] outline-none"
                                    />
                                  </div>
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.addToCartText || 'Ajouter au panier'}
                                    onChange={(e) => updateSelectedSetting('addToCartText', e.target.value)}
                                    placeholder="Texte bouton achat..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.shippingNote || ''}
                                    onChange={(e) => updateSelectedSetting('shippingNote', e.target.value)}
                                    placeholder="Mention livraison..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-[11px] outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.warrantyNote || ''}
                                    onChange={(e) => updateSelectedSetting('warrantyNote', e.target.value)}
                                    placeholder="Mention garantie..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-[11px] outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.relatedHeading || 'Modèles similaires'}
                                    onChange={(e) => updateSelectedSetting('relatedHeading', e.target.value)}
                                    placeholder="Titre produits similaires..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none"
                                  />
                                </div>
                              ) : selectedSection.type === 'legal_content' ? (
                                <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                  <span className="text-xs font-bold text-stone-900 block border-b border-stone-200 pb-2">
                                    Page Légale / Informations
                                  </span>
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.eyebrow || ''}
                                    onChange={(e) => updateSelectedSetting('eyebrow', e.target.value)}
                                    placeholder="Sur-titre..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.title || ''}
                                    onChange={(e) => updateSelectedSetting('title', e.target.value)}
                                    placeholder="Titre de la page..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-bold outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.updatedLabel || ''}
                                    onChange={(e) => updateSelectedSetting('updatedLabel', e.target.value)}
                                    placeholder="Mention date mise à jour..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-[11px] outline-none"
                                  />
                                  <textarea
                                    rows={8}
                                    value={selectedSection.settings?.content || ''}
                                    onChange={(e) => updateSelectedSetting('content', e.target.value)}
                                    placeholder="Contenu structuré (## Titre, - puce)..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs outline-none resize-y font-mono"
                                  />
                                </div>
                              ) : selectedSection.type === 'blog_list' ? (
                                <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                  <span className="text-xs font-bold text-stone-900 block border-b border-stone-200 pb-2">
                                    Liste Articles Blog
                                  </span>
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.tagline || ''}
                                    onChange={(e) => updateSelectedSetting('tagline', e.target.value)}
                                    placeholder="Sur-titre..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.heading || ''}
                                    onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                    placeholder="Titre..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-bold outline-none"
                                  />
                                  <textarea
                                    rows={2}
                                    value={selectedSection.settings?.description || ''}
                                    onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                    placeholder="Description..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none resize-y"
                                  />
                                  <div className="p-2.5 bg-orange-50/80 border border-orange-200 rounded-xl text-[11px] text-orange-900">
                                    Gérez vos articles complets dans l’onglet <strong>Blog</strong> de l’Espace Propriétaire.
                                  </div>
                                </div>
                              ) : selectedSection.type === 'contact_form' ? (
                                <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
                                  <span className="text-xs font-bold text-stone-900 block border-b border-stone-200 pb-2">Formulaire de Contact</span>
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.tagline || ''}
                                    onChange={(e) => updateSelectedSetting('tagline', e.target.value)}
                                    placeholder="Sur-titre..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                                  />
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.heading !== undefined ? selectedSection.settings.heading : 'Contactez-nous'}
                                    onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                    placeholder="Titre..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                  />
                                  <textarea
                                    rows={2}
                                    value={selectedSection.settings?.description || ''}
                                    onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                    placeholder="Description..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 resize-y"
                                  />
                                  <input
                                    type="text"
                                    value={selectedSection.settings?.buttonText !== undefined ? selectedSection.settings.buttonText : 'Envoyer le message'}
                                    onChange={(e) => updateSelectedSetting('buttonText', e.target.value)}
                                    placeholder="Texte du bouton d'envoi..."
                                    className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500"
                                  />
                                  <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700 cursor-pointer pt-1">
                                    <span>Afficher la carte Coordonnées</span>
                                    <input
                                      type="checkbox"
                                      checked={selectedSection.settings?.showContactInfo !== false}
                                      onChange={(e) => updateSelectedSetting('showContactInfo', e.target.checked)}
                                      className="w-4 h-4 accent-amber-600"
                                    />
                                  </label>
                                </div>
                              ) : (
                                <>
                                  {selectedSection.settings?.title !== undefined && (
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Titre
                                      </label>
                                      <textarea
                                        rows={2}
                                        value={selectedSection.settings.title || ''}
                                        onChange={(e) => updateSelectedSetting('title', e.target.value)}
                                        placeholder="Titre..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500 text-stone-900 resize-y"
                                      />
                                    </div>
                                  )}

                                  {selectedSection.settings?.heading !== undefined && (
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Titre de la section
                                      </label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings.heading || ''}
                                        onChange={(e) => updateSelectedSetting('heading', e.target.value)}
                                        placeholder="Titre de la section..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500 text-stone-900"
                                      />
                                    </div>
                                  )}

                                  {selectedSection.settings?.tagline !== undefined && (
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Sur-titre
                                      </label>
                                      <input
                                        type="text"
                                        value={selectedSection.settings.tagline || ''}
                                        onChange={(e) => updateSelectedSetting('tagline', e.target.value)}
                                        placeholder="Sur-titre..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-mono uppercase outline-none focus:border-amber-500 text-stone-600"
                                      />
                                    </div>
                                  )}

                                  {selectedSection.settings?.subtitle !== undefined && (
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Sous-titre
                                      </label>
                                      <textarea
                                        rows={4}
                                        value={selectedSection.settings.subtitle || ''}
                                        onChange={(e) => updateSelectedSetting('subtitle', e.target.value)}
                                        placeholder="Sous-titre..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs leading-relaxed outline-none focus:border-amber-500 text-stone-700 resize-y min-h-[78px]"
                                      />
                                    </div>
                                  )}

                                  {selectedSection.settings?.description !== undefined && (
                                    <div>
                                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                        Description
                                      </label>
                                      <textarea
                                        rows={4}
                                        value={selectedSection.settings.description || ''}
                                        onChange={(e) => updateSelectedSetting('description', e.target.value)}
                                        placeholder="Description..."
                                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs leading-relaxed outline-none focus:border-amber-500 text-stone-700 resize-y min-h-[84px]"
                                      />
                                    </div>
                                  )}

                                  {/* Bouton d'action avec popover de linking et validation Entrée */}
                                  {(selectedSection.settings?.ctaPrimaryText !== undefined || selectedSection.settings?.buttonText !== undefined) && (
                                    <ButtonLinkControl
                                      label="Bouton"
                                      pages={pages}
                                      buttonText={selectedSection.settings.ctaPrimaryText !== undefined ? selectedSection.settings.ctaPrimaryText : (selectedSection.settings.buttonText || '')}
                                      buttonLink={selectedSection.settings.ctaPrimaryLink !== undefined ? selectedSection.settings.ctaPrimaryLink : (selectedSection.settings.buttonLink || '')}
                                      onTextChange={(text) => {
                                        if (selectedSection.settings?.ctaPrimaryText !== undefined) {
                                          updateSelectedSetting('ctaPrimaryText', text);
                                        } else {
                                          updateSelectedSetting('buttonText', text);
                                        }
                                      }}
                                      onLinkChange={(link) => {
                                        if (selectedSection.settings?.ctaPrimaryLink !== undefined) {
                                          updateSelectedSetting('ctaPrimaryLink', link);
                                        } else {
                                          updateSelectedSetting('buttonLink', link);
                                        }
                                      }}
                                      placeholderText="Texte du bouton..."
                                      placeholderLink="#reservation"
                                    />
                                  )}

                                  {/* Image d'Arrière-Plan (BG) pour sections générales */}
                                  {selectedSection.settings?.bgImageUrl !== undefined && (
                                    <ImageFrameControl
                                      label="Image Background"
                                      value={selectedSection.settings.bgImageUrl || ''}
                                      onChange={(url) => updateSelectedSettings({ bgImageUrl: url }, true)}
                                      aspectRatio="video"
                                      placeholderText="URL de l'image de fond (ex: https://...)"
                                      quickOptions={isPlumberSite
                                        ? [
                                          { label: 'Robinet Chrome', url: '/images/plombier/hero-faucet.png' },
                                          { label: 'Salle de Bain Luxe', url: '/images/plombier/about-bathroom.png' },
                                          { label: 'Dépannage Plomberie', url: '/images/plombier/service-depannage.png' }
                                        ]
                                        : [
                                          { label: 'Salon Chic', url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1920&q=80' },
                                          { label: 'Salon Lumineux', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1920&q=80' },
                                          { label: 'Minimaliste', url: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1920&q=80' }
                                        ]}
                                    />
                                  )}

                                  {/* Image Hero pour sections générales (Présentation, etc.) */}
                                  {selectedSection.settings?.imageUrl !== undefined && (
                                    <ImageFrameControl
                                      label="Image Hero"
                                      value={selectedSection.settings.imageUrl || ''}
                                      onChange={(url) => updateSelectedSettings({ imageUrl: url }, true)}
                                      aspectRatio="video"
                                      placeholderText="URL de l'image d'illustration (ex: https://...)"
                                      quickOptions={isPlumberSite
                                        ? [
                                          { label: 'Salle de Bain Luxe', url: '/images/plombier/about-bathroom.png' },
                                          { label: 'Installation Sanitaire', url: '/images/plombier/service-sanitaire.png' },
                                          { label: 'Chauffe-eau', url: '/images/plombier/service-chauffe-eau.png' },
                                          { label: 'Chauffage', url: '/images/plombier/service-chauffage.png' }
                                        ]
                                        : [
                                          { label: 'Intérieur Salon', url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1000&q=80' },
                                          { label: 'Fauteuils & Miroirs', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1000&q=80' },
                                          { label: 'Slide 1', url: '/images/slides/slide-1.png' },
                                          { label: 'Slide 2', url: '/images/slides/slide-2.png' }
                                        ]}
                                    />
                                  )}
                                </>
                              )}
                            </>
                          ) : (
                            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 space-y-2">
                              <span className="font-bold block">💡 Aucun bloc sélectionné</span>
                              <p className="text-[11px] text-amber-700 leading-relaxed">
                                Sélectionnez un bloc dans le canvas pour en modifier les textes, titres, descriptions et images.
                              </p>
                              <div className="pt-2">
                                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block mb-1">
                                  Choisir un bloc rapide :
                                </span>
                                <div className="space-y-1">
                                  {sections.map((s) => (
                                    <button
                                      key={s.id}
                                      type="button"
                                      onClick={() => handleSelectSection(s.id, 'content')}
                                      className="w-full text-left px-2.5 py-1.5 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-xs font-semibold text-slate-700 truncate"
                                    >
                                      {s.name || s.type}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* SUB-TAB 3: PARAMÈTRES DU BLOC */}
                      {inspectorTab === 'settings' && (
                        <div className="space-y-4">
                          {selectedSection ? (
                            <>
                              <div className="p-2.5 bg-blue-50/80 border border-blue-200/80 rounded-2xl flex items-center justify-between">
                                <div className="truncate pr-2">
                                  <span className="text-[10px] uppercase font-extrabold text-blue-600 tracking-wider block">
                                    Gestion du Bloc
                                  </span>
                                  <span className="font-bold text-slate-900 text-xs truncate block">
                                    {selectedSection.name || selectedSection.type}
                                  </span>
                                </div>
                              </div>

                              <div>
                                <label className="block font-bold text-slate-700 mb-1">Nom dans la structure</label>
                                <input
                                  type="text"
                                  value={selectedSection.name || ''}
                                  onChange={(e) => {
                                    const updated = sections.map(s => s.id === selectedSectionId ? { ...s, name: e.target.value } : s);
                                    updateSectionsState(updated);
                                  }}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500"
                                />
                              </div>

                              <div className="pt-2 flex items-center justify-between">
                                <span className="font-bold text-slate-700">Visibilité sur le site</span>
                                <button
                                  type="button"
                                  onClick={() => toggleHideSection(selectedSection.id)}
                                  className={`px-3 py-1.5 rounded-xl font-bold text-xs ${selectedSection.is_hidden ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                                    }`}
                                >
                                  {selectedSection.is_hidden ? 'Masqué' : 'Visible'}
                                </button>
                              </div>

                              <div className="pt-4 border-t border-slate-200 space-y-2">
                                <button
                                  type="button"
                                  onClick={() => duplicateSection(selectedSection.id)}
                                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-800 text-xs transition-colors flex items-center justify-center gap-1.5"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Dupliquer ce bloc</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => deleteSection(selectedSection.id)}
                                  className="w-full py-2.5 rounded-xl bg-red-50 hover:bg-red-100 font-bold text-red-600 text-xs transition-colors flex items-center justify-center gap-1.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Supprimer ce bloc</span>
                                </button>
                                {/* Button Color for this Section */}
                                <div className="pt-3 border-t border-slate-200/80 space-y-2.5">
                                  <div className="flex items-center justify-between">
                                    <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-500 block">
                                      Couleur des boutons de ce bloc
                                    </span>
                                    {selectedSection.styles?.buttonColor && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          updateSelectedSectionProps({
                                            styles: { buttonColor: undefined, buttonTextColor: undefined }
                                          });
                                        }}
                                        className="text-[10px] text-amber-600 hover:underline"
                                      >
                                        Défaut
                                      </button>
                                    )}
                                  </div>

                                  {/* Swatches */}
                                  <div className="grid grid-cols-6 gap-1.5">
                                    {(isPlumberSite
                                      ? [
                                        { name: 'Orange Artisan', bg: '#f29100', text: '#ffffff' },
                                        { name: 'Bleu Azur', bg: '#008bd2', text: '#ffffff' },
                                        { name: 'Marine Pro', bg: '#052c52', text: '#ffffff' },
                                        { name: 'Émeraude', bg: '#059669', text: '#ffffff' },
                                        { name: 'Saphir Nocturne', bg: '#1D4ED8', text: '#ffffff' },
                                        { name: 'Noir Onyx', bg: '#0F172A', text: '#ffffff' },
                                        { name: 'Cuivre Artisan', bg: '#C2410C', text: '#ffffff' },
                                        { name: 'Ambre', bg: '#B45309', text: '#ffffff' },
                                        { name: 'Cyan', bg: '#0891B2', text: '#ffffff' },
                                        { name: 'Indigo', bg: '#4F46E5', text: '#ffffff' },
                                        { name: 'Rouge Carmin', bg: '#DC2626', text: '#ffffff' },
                                        { name: 'Blanc Pur', bg: '#FFFFFF', text: '#052c52' }
                                      ]
                                      : [
                                        { name: 'Or Prestige', bg: '#c5a880', text: '#1c1917' },
                                        { name: 'Ambre & Miel', bg: '#B45309', text: '#ffffff' },
                                        { name: 'Chocolat Intense', bg: '#78350F', text: '#ffffff' },
                                        { name: 'Rose Poudré', bg: '#BE185D', text: '#ffffff' },
                                        { name: 'Framboise', bg: '#9D174D', text: '#ffffff' },
                                        { name: 'Émeraude', bg: '#059669', text: '#ffffff' },
                                        { name: 'Saphir Nocturne', bg: '#1D4ED8', text: '#ffffff' },
                                        { name: 'Noir Onyx', bg: '#0F172A', text: '#ffffff' },
                                        { name: 'Terracotta', bg: '#C2410C', text: '#ffffff' },
                                        { name: 'Violet Impérial', bg: '#7C3AED', text: '#ffffff' },
                                        { name: 'Rouge Carmin', bg: '#DC2626', text: '#ffffff' },
                                        { name: 'Blanc Pur', bg: '#FFFFFF', text: '#1c1917' }
                                      ]
                                    ).map((b, idx) => {
                                      const isSel = (selectedSection.styles?.buttonColor === b.bg) || (!selectedSection.styles?.buttonColor && (site?.globalTheme?.buttonColor || site?.globalTheme?.primaryColor || '#c5a880') === b.bg);
                                      return (
                                        <button
                                          key={idx}
                                          type="button"
                                          onClick={() => {
                                            updateSelectedSectionProps({
                                              styles: { buttonColor: b.bg, buttonTextColor: b.text }
                                            });
                                          }}
                                          className={`h-7 rounded-lg border transition-all flex items-center justify-center ${isSel ? 'ring-2 ring-amber-500 border-white scale-105 shadow-sm' : 'border-slate-300 hover:scale-102'
                                            }`}
                                          style={{ backgroundColor: b.bg }}
                                          title={b.name}
                                        >
                                          {isSel && <Check className="w-3 h-3 stroke-[3]" style={{ color: b.text }} />}
                                        </button>
                                      );
                                    })}
                                  </div>

                                  <div className="flex items-center justify-between pt-1">
                                    <span className="text-slate-600 font-medium text-[11px]">Nuancier personnalisé</span>
                                    <div className="flex items-center gap-2">
                                      <input
                                        type="color"
                                        value={selectedSection.styles?.buttonColor || site?.globalTheme?.buttonColor || site?.globalTheme?.primaryColor || '#c5a880'}
                                        onChange={(e) => updateSelectedStyle('buttonColor', e.target.value)}
                                        className="w-7 h-7 rounded-lg cursor-pointer border border-slate-200"
                                      />
                                      <span className="font-mono text-[11px] text-slate-600">
                                        {selectedSection.styles?.buttonColor || site?.globalTheme?.buttonColor || site?.globalTheme?.primaryColor || '#c5a880'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </>
                          ) : (
                            <div className="space-y-3">
                              <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 block">
                                Blocs de la page actuelle
                              </span>
                              <div className="space-y-1.5">
                                {sections.map((sec, idx) => (
                                  <div
                                    key={sec.id}
                                    onClick={() => handleSelectSection(sec.id, 'settings')}
                                    className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${sec.id === selectedSectionId ? 'bg-blue-50 border-blue-400' : 'bg-white hover:bg-slate-50 border-slate-200'
                                      }`}
                                  >
                                    <span className="font-semibold text-slate-800 truncate">{sec.name || sec.type}</span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); moveSection(idx, 'up'); }}
                                        disabled={idx === 0}
                                        className="p-1 hover:text-blue-600 disabled:opacity-20"
                                        title="Monter"
                                      >
                                        <ChevronUp className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); moveSection(idx, 'down'); }}
                                        disabled={idx === sections.length - 1}
                                        className="p-1 hover:text-blue-600 disabled:opacity-20"
                                        title="Descendre"
                                      >
                                        <ChevronDown className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* SUB-TAB 4: THÈME GLOBAL */}
                      {inspectorTab === 'global' && (
                        <div className="space-y-5">
                          <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 block">
                            {isPlumberSite ? 'Identité Visuelle de l’Entreprise' : 'Identité Visuelle du Salon'}
                          </span>

                          {/* Identité de l'établissement (raccourci vers Réglages globaux) */}
                          <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-stone-800">Établissement & Coordonnées</span>
                              <button
                                type="button"
                                onClick={openGlobalIdentityTab}
                                className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
                              >
                                Tout configurer
                              </button>
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Nom de l’établissement</label>
                              <input
                                type="text"
                                value={site?.companyInfo?.brandName !== undefined ? site.companyInfo.brandName : (site?.name?.split('—')[0]?.trim() || '')}
                                onChange={(e) => updateGlobalIdentity({ brandName: e.target.value })}
                                placeholder={isPlumberSite ? 'Ex: AQUA PRO' : 'Ex: BENIE COIFFURE'}
                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500"
                              />
                            </div>
                            <p className="text-[10px] text-slate-500 leading-snug">
                              Synchronisé automatiquement avec l’en-tête, le pied de page et le titre SEO.
                            </p>
                          </div>

                          {/* Colors */}
                          <div className="space-y-3">
                            <label className="block font-bold text-slate-700">Couleurs du Thème</label>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-500">{isPlumberSite ? 'Couleur Principale (Azur)' : 'Couleur Principale (Or / Cuir)'}</span>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="color"
                                    value={site?.globalTheme?.primaryColor || '#c5a880'}
                                    onChange={(e) => updateGlobalTheme({ primaryColor: e.target.value }, false)}
                                    className="w-7 h-7 rounded-lg cursor-pointer border border-slate-200"
                                  />
                                  <span className="font-mono text-[11px] text-slate-700">
                                    {site?.globalTheme?.primaryColor || '#c5a880'}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-slate-500">Arrière-plan Sombre</span>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="color"
                                    value={site?.globalTheme?.secondaryColor || '#0f172a'}
                                    onChange={(e) => updateGlobalTheme({ secondaryColor: e.target.value }, false)}
                                    className="w-7 h-7 rounded-lg cursor-pointer border border-slate-200"
                                  />
                                  <span className="font-mono text-[11px] text-slate-700">
                                    {site?.globalTheme?.secondaryColor || '#0f172a'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Préréglages de palette (strictement isolés par thème) */}
                          <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2">
                            <span className="text-[11px] font-bold text-stone-800 block">Préréglages de palette</span>
                            <div className="grid grid-cols-2 gap-1.5">
                              {isFahrradSite ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => updateGlobalTheme({
                                      primaryColor: '#F28611',
                                      secondaryColor: '#0B131E',
                                      buttonColor: '#F28611',
                                      buttonTextColor: '#ffffff',
                                      fontFamily: 'Montserrat',
                                      bodyFont: 'Inter'
                                    }, true)}
                                    className="p-2 rounded-xl bg-white hover:bg-orange-50 border border-slate-200 text-left transition-all cursor-pointer"
                                  >
                                    <div className="flex items-center gap-1.5 mb-1">
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#0B131E]" />
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#F28611]" />
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                                    </div>
                                    <div className="text-[10px] font-bold text-slate-900">CYCLE STORE Original</div>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => updateGlobalTheme({
                                      primaryColor: '#ea580c',
                                      secondaryColor: '#09090b',
                                      buttonColor: '#fbbf24',
                                      buttonTextColor: '#09090b',
                                      fontFamily: 'Montserrat',
                                      bodyFont: 'Inter'
                                    }, true)}
                                    className="p-2 rounded-xl bg-white hover:bg-orange-50 border border-slate-200 text-left transition-all cursor-pointer"
                                  >
                                    <div className="flex items-center gap-1.5 mb-1">
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#09090b]" />
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#ea580c]" />
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#fbbf24]" />
                                    </div>
                                    <div className="text-[10px] font-bold text-slate-900">Velo Carbon Pro</div>
                                  </button>
                                </>
                              ) : isPlumberSite ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => updateGlobalTheme({
                                      primaryColor: '#008bd2',
                                      secondaryColor: '#052c52',
                                      buttonColor: '#f29100',
                                      buttonTextColor: '#ffffff',
                                      fontFamily: 'Montserrat',
                                      bodyFont: 'Inter'
                                    }, true)}
                                    className="p-2 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-left transition-all cursor-pointer"
                                  >
                                    <div className="flex items-center gap-1.5 mb-1">
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#052c52]" />
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#008bd2]" />
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#f29100]" />
                                    </div>
                                    <div className="text-[10px] font-bold text-slate-900">AQUA PRO Original</div>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => updateGlobalTheme({
                                      primaryColor: '#0284c7',
                                      secondaryColor: '#0f172a',
                                      buttonColor: '#ea580c',
                                      buttonTextColor: '#ffffff',
                                      fontFamily: 'Montserrat',
                                      bodyFont: 'Inter'
                                    }, true)}
                                    className="p-2 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-left transition-all cursor-pointer"
                                  >
                                    <div className="flex items-center gap-1.5 mb-1">
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#0f172a]" />
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#0284c7]" />
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#ea580c]" />
                                    </div>
                                    <div className="text-[10px] font-bold text-slate-900">Marine & Cuivre</div>
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => updateGlobalTheme({
                                      primaryColor: '#c5a880',
                                      secondaryColor: '#121214',
                                      buttonColor: '#c5a880',
                                      buttonTextColor: '#1c1917',
                                      fontFamily: 'Playfair Display',
                                      bodyFont: 'Inter'
                                    }, true)}
                                    className="p-2 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-left transition-all cursor-pointer"
                                  >
                                    <div className="flex items-center gap-1.5 mb-1">
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#121214]" />
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#c5a880]" />
                                    </div>
                                    <div className="text-[10px] font-bold text-slate-900">HairStudio Luxe</div>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => updateGlobalTheme({
                                      primaryColor: '#b08d57',
                                      secondaryColor: '#1c1917',
                                      buttonColor: '#b08d57',
                                      buttonTextColor: '#ffffff',
                                      fontFamily: 'Cormorant Garamond',
                                      bodyFont: 'Inter'
                                    }, true)}
                                    className="p-2 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-left transition-all cursor-pointer"
                                  >
                                    <div className="flex items-center gap-1.5 mb-1">
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#1c1917]" />
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#b08d57]" />
                                    </div>
                                    <div className="text-[10px] font-bold text-slate-900">Or & Champagne</div>
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Typography Font Picker */}
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Police de Titre</label>
                            <select
                              value={site?.globalTheme?.fontFamily || (isPlumberSite || isFahrradSite ? 'Montserrat' : 'Playfair Display')}
                              onChange={(e) => updateGlobalTheme({ fontFamily: e.target.value }, true)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none"
                            >
                              {EDITOR_FONT_OPTIONS.map((f) => (
                                <option key={f.value} value={f.value}>{f.label}</option>
                              ))}
                            </select>
                          </div>

                          {/* Button Style / Border Radius */}
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Formes & Arrondis (Radius)</label>
                            <div className="grid grid-cols-4 gap-2">
                              {['0px', '8px', '12px', '9999px'].map((r) => (
                                <button
                                  key={r}
                                  type="button"
                                  onClick={() => updateGlobalTheme({ borderRadius: r }, true)}
                                  className={`py-2 text-[11px] font-bold border rounded-xl transition-all ${(site?.globalTheme?.borderRadius || '12px') === r
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white'
                                    }`}
                                >
                                  {r === '9999px' ? 'Pilule' : r}
                                </button>
                              ))}
                            </div>
                          </div>

                        </div>
                      )}

                    </div>
                  </div>
                )}

                {/* DRAWER CONTENT D: MODULES MÉTIER (Strictement isolés par thème) */}
                {activeNavTab === 'salon' && (
                  isFahrradSite ? (
                    <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
                      <div className="p-3 bg-orange-50 border border-orange-200 rounded-2xl space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-orange-950">Boutique E-Commerce</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-orange-700 border border-orange-200">
                            {(site?.products || []).length} vélos
                          </span>
                        </div>
                        <p className="text-[11px] text-orange-900/80 leading-relaxed">
                          Vos produits, stocks, prix remisés et commandes clients sont synchronisés en temps réel avec votre Espace Propriétaire.
                        </p>
                      </div>

                      <div className="space-y-2">
                        {(site?.products || []).slice(0, 6).map((prod: any) => (
                          <div key={prod.id} className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
                            <div className="flex justify-between items-start gap-2">
                              <div className="font-bold text-slate-900 line-clamp-1">{prod.title}</div>
                              <span className="font-black text-orange-600 shrink-0">{Number(prod.price || 0).toFixed(0)} €</span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-slate-400">
                              <span>{prod.category_name || 'E-Bikes'}</span>
                              <span>Stock : {prod.stock ?? 0}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <Link
                        href={`/dashboard/sites/${siteId}`}
                        className="w-full py-2.5 px-3 rounded-xl bg-[#0B131E] text-white font-bold text-[11px] flex items-center justify-center gap-1.5 hover:bg-slate-800 transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                        <span>Gérer catalogue & commandes</span>
                      </Link>
                    </div>
                  ) : (
                    <div className="flex-1 overflow-y-auto p-2.5 space-y-3 text-xs">

                      {/* Module Nav Pills */}
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                        <button
                          onClick={() => setSalonModuleTab('services')}
                          className={`flex-1 py-1 text-[10px] font-bold rounded-lg ${salonModuleTab === 'services' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                            }`}
                        >
                          {isPlumberSite ? 'Services' : 'Soins'}
                        </button>
                        <button
                          onClick={() => setSalonModuleTab('team')}
                          className={`flex-1 py-1 text-[10px] font-bold rounded-lg ${salonModuleTab === 'team' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                            }`}
                        >
                          {isPlumberSite ? 'Techniciens' : 'Équipe'}
                        </button>
                        <button
                          onClick={() => setSalonModuleTab('hours')}
                          className={`flex-1 py-1 text-[10px] font-bold rounded-lg ${salonModuleTab === 'hours' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                            }`}
                        >
                          Horaires
                        </button>
                        <button
                          onClick={() => setSalonModuleTab('bookings')}
                          className={`flex-1 py-1 text-[10px] font-bold rounded-lg ${salonModuleTab === 'bookings' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                            }`}
                        >
                          {isPlumberSite ? 'Devis' : 'RDV'}
                        </button>
                      </div>

                      {/* Subtab: Soins / Prestations */}
                      {salonModuleTab === 'services' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400">
                              {isPlumberSite ? 'Interventions Artisan' : 'Prestations du Salon'}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isPlumberSite ? 'text-sky-700 bg-sky-50' : 'text-amber-700 bg-amber-50'}`}>
                              {(site?.services || []).length} {isPlumberSite ? 'services' : 'soins'}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {(site?.services || []).map((srv: any) => (
                              <div key={srv.id} className="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
                                <div className="flex justify-between items-start">
                                  <div className="font-bold text-slate-900">{srv.title}</div>
                                  <span className="font-black text-slate-900">{srv.price_starting_at || srv.price} €</span>
                                </div>
                                <div className="flex items-center justify-between text-[11px] text-slate-400">
                                  <span>{srv.category_name}</span>
                                  <span>{srv.duration}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Subtab: Équipe */}
                      {salonModuleTab === 'team' && (
                        <div className="space-y-3">
                          <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 block">
                            {isPlumberSite ? 'Techniciens & Artisans' : 'Coiffeurs & Barbiers'}
                          </span>
                          <div className="space-y-2">
                            {(site?.teamMembers || []).map((tm: any) => (
                              <div key={tm.id} className="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
                                <img src={tm.avatar_url} alt={tm.name} className="w-10 h-10 rounded-full object-cover" />
                                <div>
                                  <div className="font-bold text-slate-900">{tm.name}</div>
                                  <div className="text-[10px] text-amber-700 font-semibold">{tm.role}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Subtab: Horaires */}
                      {salonModuleTab === 'hours' && (
                        <div className="space-y-2">
                          <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 block">
                            Horaires d’Ouverture
                          </span>
                          <div className="p-3 bg-white rounded-2xl border border-slate-200 space-y-1.5 text-xs">
                            {(site?.openingHours || []).map((h: any) => (
                              <div key={h.day_of_week} className="flex justify-between border-b border-slate-100 pb-1">
                                <span className="font-medium text-slate-700">{h.day_of_week}</span>
                                <span className={h.is_open ? 'font-mono text-slate-900 font-bold' : 'text-rose-500 font-bold'}>
                                  {h.is_open ? `${h.open_time} - ${h.close_time}` : 'Fermé'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Subtab: Réservations Reçues */}
                      {salonModuleTab === 'bookings' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400">
                              {isPlumberSite ? 'Interventions & Devis' : 'Rendez-vous Enregistrés'}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                              {(site?.bookings || []).length} {isPlumberSite ? 'demandes' : 'RDV'}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {(site?.bookings || []).map((b: any) => (
                              <div key={b.id} className="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
                                <div className="flex justify-between items-center font-bold text-slate-900">
                                  <span>{b.client_name}</span>
                                  <span className="text-emerald-600 text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                    {b.status}
                                  </span>
                                </div>
                                <div className="text-[11px] text-amber-800 font-semibold">{b.service_title}</div>
                                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                                  <span>{b.booking_date} à {b.booking_time}</span>
                                  <span>Coiffeur : {b.team_member_name?.split(' ')[0]}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  )
                )}

                {/* DRAWER CONTENT E: RÉGLAGES GLOBAUX (IDENTITÉ, LOGO, COORDONNÉES, RÉSEAUX & SEO) */}
                {activeNavTab === 'settings' && (
                  <div className="flex-1 overflow-y-auto p-2.5 space-y-4 text-xs">
                    {/* Bloc 1 : Identité & Logo officiels */}
                    <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                      <div className="border-b border-stone-200 pb-2">
                        <span className="font-extrabold text-[11px] uppercase tracking-wider text-stone-800 block">
                          Identité de l’établissement
                        </span>
                        <p className="text-[10px] text-stone-500 mt-0.5 leading-snug">
                          Un seul endroit pour alimenter en-tête, bandeau noir, pied de page et titre SEO.
                        </p>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-stone-700 mb-1">Nom de l’établissement</label>
                        <input
                          type="text"
                          value={site?.companyInfo?.brandName !== undefined ? site.companyInfo.brandName : (site?.name?.split('—')[0]?.trim() || '')}
                          onChange={(e) => updateGlobalIdentity({ brandName: e.target.value })}
                          placeholder={isPlumberSite ? 'Ex: AQUA PRO' : 'Ex: BENIE COIFFURE'}
                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-amber-500 text-stone-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-stone-700 mb-1">Slogan / Sous-titre</label>
                        <input
                          type="text"
                          value={site?.companyInfo?.subtitle !== undefined ? site.companyInfo.subtitle : ''}
                          onChange={(e) => updateGlobalIdentity({ subtitle: e.target.value })}
                          placeholder={isPlumberSite ? 'Ex: PLOMBERIE & CHAUFFAGE' : 'Ex: Beauté & Élégance'}
                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 text-stone-700"
                        />
                      </div>

                      <div className="space-y-2">
                        {!site?.companyInfo?.logoUrl && (
                          <div className="p-2.5 bg-white border border-amber-200/80 rounded-xl flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-stone-900 flex items-center justify-center shrink-0">
                              <img src="/favicon-salon.svg" alt="Icône par défaut" className="w-7 h-7 object-contain" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-[11px] font-bold text-stone-800 block leading-tight">Icône par défaut active</span>
                              <span className="text-[10px] text-stone-500 block leading-tight mt-0.5">
                                Ajoutez une image ci-dessous pour la remplacer partout.
                              </span>
                            </div>
                          </div>
                        )}
                        <ImageFrameControl
                          label="Logo officiel (En-tête & Pied de page)"
                          value={site?.companyInfo?.logoUrl || ''}
                          onChange={(url) => updateGlobalIdentity({ logoUrl: url }, true)}
                          aspectRatio="square"
                          placeholderText="Importer le logo (PNG, SVG, JPG)"
                        />
                        <p className="text-[10px] text-stone-500 bg-white border border-stone-200/80 rounded-lg px-2.5 py-1.5 leading-snug">
                          <strong className="text-stone-700">Format conseillé :</strong> 400 × 120 px (horizontal) ou 256 × 256 px (carré), PNG/SVG fond transparent, max 2 Mo.
                        </p>
                      </div>

                      {/* Favicon du site (icône d'onglet navigateur) */}
                      <div className="space-y-2 pt-2 border-t border-stone-200">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-stone-800">Favicon (icône d’onglet)</span>
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            Navigateur
                          </span>
                        </div>

                        {/* Mini aperçu d'onglet navigateur */}
                        <div className="bg-slate-200/80 rounded-t-xl px-2 pt-1.5 border border-stone-200">
                          <div className="bg-white rounded-t-lg px-2.5 py-1.5 flex items-center gap-2 max-w-[190px] shadow-2xs">
                            <img
                              src={site?.companyInfo?.faviconUrl || site?.companyInfo?.logoUrl || '/favicon-salon.svg'}
                              alt="Favicon"
                              className="w-4 h-4 rounded-sm object-contain shrink-0"
                            />
                            <span className="text-[10px] font-semibold text-stone-700 truncate">
                              {site?.companyInfo?.brandName || site?.name?.split('—')[0]?.trim() || 'Mon Salon'}
                            </span>
                          </div>
                        </div>

                        <ImageFrameControl
                          label="Image du Favicon"
                          value={site?.companyInfo?.faviconUrl || ''}
                          onChange={(url) => updateGlobalIdentity({ faviconUrl: url }, true)}
                          aspectRatio="square"
                          placeholderText="Importer un favicon carré (PNG, SVG, ICO)"
                        />
                        <p className="text-[10px] text-stone-500 bg-white border border-stone-200/80 rounded-lg px-2.5 py-1.5 leading-snug">
                          <strong className="text-stone-700">Format conseillé :</strong> 64 × 64 px ou 180 × 180 px (carré). Si laissé vide, votre logo officiel est utilisé automatiquement.
                        </p>
                      </div>
                    </div>

                    {/* Bloc 2 : Coordonnées (alimentent Topbar + Footer) */}
                    <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                      <span className="font-extrabold text-[11px] uppercase tracking-wider text-stone-800 block border-b border-stone-200 pb-2">
                        Coordonnées & Réseaux sociaux
                      </span>

                      <div>
                        <label className="block text-[11px] font-bold text-stone-700 mb-1">Téléphone</label>
                        <input
                          type="text"
                          value={site?.companyInfo?.phone !== undefined ? site.companyInfo.phone : ''}
                          onChange={(e) => updateGlobalIdentity({ phone: e.target.value })}
                          placeholder="Ex: 01 42 68 00 00"
                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-mono outline-none focus:border-amber-500 text-stone-800"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-stone-700 mb-1">E-mail de contact</label>
                        <input
                          type="email"
                          value={site?.companyInfo?.email !== undefined ? site.companyInfo.email : ''}
                          onChange={(e) => updateGlobalIdentity({ email: e.target.value })}
                          placeholder="Ex: contact@votre-salon.fr"
                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 text-stone-800"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-stone-700 mb-1">Adresse complète</label>
                        <textarea
                          rows={2}
                          value={site?.companyInfo?.address !== undefined ? site.companyInfo.address : ''}
                          onChange={(e) => updateGlobalIdentity({ address: e.target.value })}
                          placeholder="Ex: 18 Rue Royale, 75008 Paris"
                          className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 text-stone-800 resize-y"
                        />
                      </div>

                      <div className="space-y-2 pt-2 border-t border-stone-200/70">
                        <span className="text-[10px] uppercase font-bold text-stone-500 block">Réseaux sociaux</span>
                        {[
                          { key: 'instagramUrl', label: 'Instagram', placeholder: 'https://instagram.com/...' },
                          { key: 'facebookUrl', label: 'Facebook', placeholder: 'https://facebook.com/...' },
                          { key: 'tiktokUrl', label: 'TikTok', placeholder: 'https://tiktok.com/@...' },
                          { key: 'youtubeUrl', label: 'YouTube', placeholder: 'https://youtube.com/...' }
                        ].map((soc) => (
                          <div key={soc.key} className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-stone-600 w-16 shrink-0">{soc.label}</span>
                            <input
                              type="text"
                              value={site?.companyInfo?.[soc.key] !== undefined ? site.companyInfo[soc.key] : ''}
                              onChange={(e) => updateGlobalIdentity({ [soc.key]: e.target.value })}
                              placeholder={soc.placeholder}
                              className="flex-1 min-w-0 bg-white border border-stone-200 rounded-lg px-2 py-1 text-[11px] outline-none focus:border-amber-500 text-stone-700"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Bloc 3 : Devise, Fuseau & SEO */}
                    <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                      <span className="font-extrabold text-[11px] uppercase tracking-wider text-stone-800 block border-b border-stone-200 pb-2">
                        International & SEO (Google)
                      </span>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">{isPlumberSite ? 'Devise de l’entreprise' : 'Devise du salon'}</label>
                        <select
                          value={site?.globalTheme?.currency || 'EUR'}
                          onChange={(e) => updateGlobalTheme({ currency: e.target.value }, true)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none"
                        >
                          <option value="EUR">Euro (€ - EUR)</option>
                          <option value="USD">Dollar ($ - USD)</option>
                          <option value="GBP">Livre Sterling (£ - GBP)</option>
                          <option value="XOF">Franc CFA (CFA - XOF)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Fuseau horaire</label>
                        <select
                          value={site?.globalTheme?.timezone || 'Europe/Paris'}
                          onChange={(e) => updateGlobalTheme({ timezone: e.target.value }, true)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none"
                        >
                          <option value="Europe/Paris">Europe / Paris (GMT+1)</option>
                          <option value="Europe/London">Europe / Londres (GMT+0)</option>
                          <option value="America/New_York">Amérique / New York (EST)</option>
                          <option value="Africa/Abidjan">Afrique / Abidjan (GMT)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Titre SEO (Google)</label>
                        <input
                          type="text"
                          value={site?.seoMeta?.title || ''}
                          onChange={(e) => {
                            const updatedSeo = { ...site?.seoMeta, title: e.target.value };
                            const updatedSite = { ...site, seoMeta: updatedSeo };
                            latestSiteRef.current = updatedSite;
                            setSite(updatedSite);
                            if (globalSaveTimeoutRef.current) clearTimeout(globalSaveTimeoutRef.current);
                            globalSaveTimeoutRef.current = setTimeout(() => {
                              saveSiteData(updatedSite.globalTheme, updatedSite.companyInfo, undefined, updatedSeo, updatedSite.name, true);
                            }, 900);
                          }}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Description SEO</label>
                        <textarea
                          rows={4}
                          value={site?.seoMeta?.description || ''}
                          onChange={(e) => {
                            const updatedSeo = { ...site?.seoMeta, description: e.target.value };
                            const updatedSite = { ...site, seoMeta: updatedSeo };
                            latestSiteRef.current = updatedSite;
                            setSite(updatedSite);
                            if (globalSaveTimeoutRef.current) clearTimeout(globalSaveTimeoutRef.current);
                            globalSaveTimeoutRef.current = setTimeout(() => {
                              saveSiteData(updatedSite.globalTheme, updatedSite.companyInfo, undefined, updatedSeo, updatedSite.name, true);
                            }, 900);
                          }}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs leading-relaxed outline-none focus:border-amber-500 resize-y"
                        />
                      </div>
                    </div>
                  </div>
                )}

              </aside>
            </div>
          </>
        )
        }

        {/* ========================================================================= */}
        {/* ========================================================================= */}
        {/* ZONE CENTRE : CANVAS DE PRÉVISUALISATION DIRECTE ÉTENDU & ADAPTÉ          */}
        {/* ========================================================================= */}
        <main className="flex-1 bg-slate-100 overflow-y-auto p-3 sm:p-5 lg:p-6 flex justify-center items-start">
          <div
            className={`bg-white transition-all duration-300 shadow-xl overflow-hidden min-h-[92vh] border border-slate-200/80 ${viewportMode === 'mobile'
              ? 'w-[375px] max-w-full my-4 ring-8 ring-slate-900 rounded-[36px]'
              : viewportMode === 'tablet'
                ? 'w-[768px] max-w-full my-4 ring-8 ring-slate-800 rounded-[24px]'
                : 'w-full max-w-[1440px] my-1 rounded-2xl sm:rounded-3xl'
              }`}
          >
            {/* Barre indicative de l'appareil en mode Tablette / Mobile */}
            {(viewportMode === 'mobile' || viewportMode === 'tablet') && (
              <div className="bg-slate-900 text-slate-300 px-4 py-1.5 flex items-center justify-between text-[10px] font-semibold border-b border-slate-800">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>{viewportMode === 'mobile' ? 'Aperçu Mobile (375px)' : 'Aperçu Tablette (768px)'}</span>
                </span>
                <span className="font-mono text-slate-400">{site?.subdomain_slug}.helpot.fr</span>
              </div>
            )}
            {(() => {
              const renderedSections = sections.map((section) => {
                const isSelected = section.id === selectedSectionId;
                return (
                  <div
                    key={section.id}
                    className="relative group cursor-pointer"
                    onClick={() => handleSelectSection(section.id)}
                  >

                    {/* Selection Bounding Box with handles & Floating Toolbar */}
                    {isSelected && !isPreviewOnly && (
                      <div className="absolute inset-0 pointer-events-none border-2 border-amber-500 ring-2 ring-amber-400/30 z-30">

                        {/* Top-Left Bounding Badge e.g. "H1 - Heading" or "Section: 02 Hero" */}
                        <div className="absolute -top-3 left-3 bg-amber-500 text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded shadow-sm flex items-center gap-1 pointer-events-auto">
                          <span>{section.name || section.type}</span>
                        </div>

                        {/* Top-Right Dimension or Tag Label */}
                        <div className="absolute -top-3 right-3 bg-slate-900 text-white font-mono text-[9px] px-1.5 py-0.5 rounded shadow-sm pointer-events-auto">
                          {section.type}
                        </div>

                        {/* Inline Floating Action Toolbar (+, Delete, Settings) */}
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-slate-900/95 backdrop-blur-md text-white px-2 py-1 rounded-xl shadow-xl flex items-center gap-1 pointer-events-auto border border-slate-700">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateSection(section.id);
                            }}
                            className="p-1 hover:bg-white/10 rounded"
                            title="Dupliquer la section"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSection(section.id);
                            }}
                            className="p-1 hover:bg-white/10 rounded text-red-400"
                            title="Supprimer la section"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectSection(section.id, 'design');
                            }}
                            className="p-1 hover:bg-white/10 rounded text-amber-400"
                            title="Modifier le design (Ouvre le volet Design à gauche)"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Four corner handles */}
                        <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-amber-500 rounded-sm" />
                        <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-amber-500 rounded-sm" />
                        <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-amber-500 rounded-sm" />
                        <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-amber-500 rounded-sm" />
                      </div>
                    )}

                    <SectionRenderer
                      section={section}
                      isSelected={isSelected}
                      onSelect={() => handleSelectSection(section.id)}
                      onNavigatePage={(rawTarget) => {
                        const [slugPart] = String(rawTarget || '').split('?');
                        const target = pages.find((p: any) => (slugPart === '' ? p.is_home === 1 || !p.slug : p.slug === slugPart));
                        if (target) handleSwitchPage(target.id);
                      }}
                      siteTheme={site?.globalTheme}
                      siteData={{
                        siteId: site?.id,
                        templateId: site?.template_id,
                        subdomain: site?.subdomain_slug,
                        companyInfo: site?.companyInfo,
                        pages: pages.map((p: any) => ({ id: p.id, slug: p.slug, title: p.title, is_home: p.is_home })),
                        products: site?.products || [],
                        services: site?.services || [],
                        teamMembers: site?.teamMembers || [],
                        openingHours: site?.openingHours || [],
                        galleryItems: site?.galleryItems || [],
                        reviews: site?.reviews || [],
                        bookings: site?.bookings || []
                      }}
                      isEditor={true}
                      previewViewport={viewportMode}
                    />
                  </div>
                );
              });
              if (isFahrradSite) {
                return (
                  <StorefrontCartShell
                    siteId={site?.id || siteId}
                    currency={site?.globalTheme?.currency || 'EUR'}
                    isEditor={true}
                  >
                    {renderedSections}
                  </StorefrontCartShell>
                );
              }
              return renderedSections;
            })()}
          </div>
        </main>

      </div >

      {/* MODAL 1: AJOUTER UNE NOUVELLE PAGE */}
      {
        isAddPageModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">Ajouter une nouvelle page</h3>
                <button onClick={() => setIsAddPageModalOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Titre de la page *</label>
                  <input
                    type="text"
                    placeholder="ex: Galerie Réalisations"
                    value={newPageTitle}
                    onChange={(e) => {
                      setNewPageTitle(e.target.value);
                      setNewPageSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-blue-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">URL (Slug) *</label>
                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
                    <span className="text-slate-400 font-mono">/</span>
                    <input
                      type="text"
                      placeholder="galerie-realisations"
                      value={newPageSlug}
                      onChange={(e) => setNewPageSlug(e.target.value)}
                      className="flex-1 bg-transparent font-mono outline-none pl-1"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddPageModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleCreatePage}
                  disabled={!newPageTitle.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold shadow-md"
                >
                  Créer la page
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* MODAL 2: PUBLISH SITE MODAL */}
      {
        isPublishModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 text-center">

              {publishSuccessData ? (
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">
                    {isPlumberSite ? 'Votre site est en ligne !' : 'Votre salon est en ligne !'}
                  </h3>
                  <p className="text-xs text-slate-600">
                    La version snapshot v{publishSuccessData.version} a été publiée avec succès. Vos clients peuvent désormais {isPlumberSite ? 'consulter votre site et demander un devis' : 'réserver'} à l'adresse suivante :
                  </p>

                  <div className="p-3 bg-slate-100 rounded-xl font-mono text-xs text-blue-600 font-bold break-all">
                    {publishSuccessData.subdomain}.helpot.fr
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row gap-2">
                    <a
                      href={`${publishSuccessData.publicUrl}?t=${Date.now()}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{isPlumberSite ? 'Visiter le site en ligne' : 'Visiter le salon en ligne'}</span>
                    </a>
                    <button
                      onClick={() => { setIsPublishModalOpen(false); setPublishSuccessData(null); }}
                      className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
                    >
                      Fermer
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-left">
                  <div className="text-center space-y-1">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-2">
                      <Send className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-black text-slate-900">
                      {isPlumberSite ? 'Publier votre site vitrine' : 'Publier votre site de salon'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Cette action fige la version actuelle et la rend immédiatement accessible à vos clients.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
                    <span className="font-bold text-slate-700 block">Vérifications automatiques :</span>
                    <div className="flex items-center gap-2 text-emerald-600 font-medium">
                      <Check className="w-4 h-4" /> {isPlumberSite ? 'Entreprise identifiée' : 'Salon identifié'} ({site.name})
                    </div>
                    <div className="flex items-center gap-2 text-emerald-600 font-medium">
                      <Check className="w-4 h-4" /> Sous-domaine réservé ({site.subdomain_slug}.helpot.fr)
                    </div>
                    <div className="flex items-center gap-2 text-emerald-600 font-medium">
                      <Check className="w-4 h-4" /> {isPlumberSite ? 'Pages & Services configurés' : 'Pages & Soins configurés'} ({pages.length} pages)
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsPublishModalOpen(false)}
                      className="flex-1 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                    >
                      Continuer d'éditer
                    </button>
                    <button
                      type="button"
                      onClick={handlePublish}
                      disabled={isPublishing}
                      className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2"
                    >
                      {isPublishing ? 'Publication...' : 'Confirmer la publication'}
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        )
      }

      {/* FLOATING TOAST NOTIFICATION */}
      {
        toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900/95 backdrop-blur-md text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-2 animate-fadeIn">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )
      }

    </div >
  );
}

export default function VisualEditorPage() {
  return (
    <React.Suspense fallback={
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 text-white">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-sm font-semibold text-slate-300">Initialisation du studio...</p>
      </div>
    }>
      <VisualEditorContent />
    </React.Suspense>
  );
}
