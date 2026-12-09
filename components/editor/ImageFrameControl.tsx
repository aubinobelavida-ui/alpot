'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useParams } from 'next/navigation';
import { 
  Pencil, 
  Trash2, 
  Upload, 
  UploadCloud, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  Check, 
  X, 
  FolderOpen, 
  Loader2, 
  Sparkles,
  Monitor
} from 'lucide-react';

import { uploadMediaFile } from '@/lib/client-upload';

export interface QuickImageOption {
  label: string;
  url: string;
  category?: string;
}

interface ImageFrameControlProps {
  label: string;
  description?: string;
  value?: string;
  onChange: (url: string) => void;
  aspectRatio?: 'video' | 'portrait' | 'square' | 'auto';
  quickOptions?: QuickImageOption[];
  placeholderText?: string;
  siteId?: string;
}

// Visual Salon Gallery Presets with real visual thumbnails
const DEFAULT_SALON_GALLERY = [
  // Mannequins & Coiffures
  { label: 'Slide 1 (Blonde)', url: '/images/slides/slide-1.png', category: 'models' },
  { label: 'Slide 2 (Brunette)', url: '/images/slides/slide-2.png', category: 'models' },
  { label: 'Coupe Femme', url: '/images/services/coupe-femme.png', category: 'models' },
  { label: 'Coupe Homme', url: '/images/services/coupe-homme.png', category: 'models' },
  { label: 'Coiffure de Mariée', url: '/images/services/coiffure-de-mariee.png', category: 'models' },
  { label: 'Balayage Lumineux', url: '/images/services/balayage.png', category: 'models' },
  { label: 'Coloration', url: '/images/services/coloration.png', category: 'models' },
  { label: 'Coupe Enfant', url: '/images/services/coupe-enfant.png', category: 'models' },
  // Ambiances & Salons (BG)
  { label: 'Salon Chic Miroirs', url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=80', category: 'ambiance' },
  { label: 'Salon Lumineux Moderne', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80', category: 'ambiance' },
  { label: 'Atelier Cuir & Bois', url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1200&q=80', category: 'ambiance' },
  { label: 'Salon Minimaliste', url: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1200&q=80', category: 'ambiance' },
  { label: 'Fauteuils Vintage', url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1200&q=80', category: 'ambiance' }
];

// Visual Plumber Gallery Presets for AQUA PRO theme
const PLUMBER_GALLERY = [
  { label: 'Robinetterie Hero', url: '/images/plombier/hero-faucet.png', category: 'models' },
  { label: 'Dépannage & Fuites', url: '/images/plombier/service-depannage.png', category: 'models' },
  { label: 'Installation Sanitaire', url: '/images/plombier/service-sanitaire.png', category: 'models' },
  { label: 'Chauffe-eau', url: '/images/plombier/service-chauffe-eau.png', category: 'models' },
  { label: 'Chauffage & Radiateur', url: '/images/plombier/service-chauffage.png', category: 'models' },
  { label: 'Salle de bain Moderne', url: '/images/plombier/about-bathroom.png', category: 'ambiance' },
  { label: 'Façade Maison Client', url: '/images/plombier/client-house.png', category: 'ambiance' }
];

interface PrivateMediaItem {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  url: string;
  created_at: string;
}

export default function ImageFrameControl({
  label,
  value = '',
  onChange,
  aspectRatio = 'video',
  quickOptions,
  siteId: propSiteId
}: ImageFrameControlProps) {
  const params = useParams();
  const effectiveSiteId = propSiteId || (params?.siteId as string) || (params?.id as string) || '';

  const [mounted, setMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'my-media' | 'gallery' | 'upload' | 'url'>('my-media');
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'models' | 'ambiance'>('all');
  const [customUrl, setCustomUrl] = useState(value || '');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [siteTemplateId, setSiteTemplateId] = useState<string | null>(null);
  const [privateMedia, setPrivateMedia] = useState<PrivateMediaItem[]>([]);
  const [loadingPrivateMedia, setLoadingPrivateMedia] = useState(false);
  const [deletingMediaId, setDeletingMediaId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadSiteMedia = useCallback(async () => {
    if (!effectiveSiteId) return;
    setLoadingPrivateMedia(true);
    try {
      const res = await fetch(`/api/sites/${effectiveSiteId}/media`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) {
        setPrivateMedia(Array.isArray(data.media) ? data.media : []);
        if (data.templateId) setSiteTemplateId(data.templateId);
      }
    } catch {
      // Non-blocking
    } finally {
      setLoadingPrivateMedia(false);
    }
  }, [effectiveSiteId]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setCustomUrl(value || '');
  }, [value]);

  useEffect(() => {
    if (isModalOpen && effectiveSiteId) {
      loadSiteMedia();
    }
  }, [isModalOpen, effectiveSiteId, loadSiteMedia]);

  const handleDeletePrivateMedia = async (e: React.MouseEvent, mediaId: string) => {
    e.stopPropagation();
    if (!effectiveSiteId) return;
    setDeletingMediaId(mediaId);
    try {
      const res = await fetch(`/api/sites/${effectiveSiteId}/media?mediaId=${encodeURIComponent(mediaId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setPrivateMedia((prev) => prev.filter((m) => m.id !== mediaId));
      }
    } finally {
      setDeletingMediaId(null);
    }
  };

  const hasImage = Boolean(value && value.trim() !== '');

  const aspectClass = {
    video: 'aspect-[16/9]',
    portrait: 'aspect-[3/4]',
    square: 'aspect-square',
    auto: 'min-h-[110px]'
  }[aspectRatio] || 'aspect-[16/9]';

  // Suppression directe et réelle de l'image (Corbeille)
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onChange('');
    setCustomUrl('');
    setIsModalOpen(false);
  };

  // Sélection d'une image depuis la galerie ou une URL
  const handleSelectImage = (url: string) => {
    onChange(url);
    setCustomUrl(url);
    setIsModalOpen(false);
  };

  // Upload d'un fichier depuis le PC (compression WebP + enregistrement Turso `site_media` cloisonné par siteId)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const { url } = await uploadMediaFile(file, { siteId: effectiveSiteId });
      await loadSiteMedia();
      handleSelectImage(url);
    } catch (err: any) {
      console.error('Upload error:', err);
      setUploadError(err?.message || 'Impossible de téléverser l’image');
    } finally {
      setIsUploading(false);
      if (e.target) {
        e.target.value = '';
      }
    }
  };

  const getDisplayFilename = (url: string) => {
    try {
      if (!url) return '';
      if (url.startsWith('data:')) return 'Image locale (PC)';
      if (url.startsWith('/api/media/')) return 'Média Turso du site';
      const cleanUrl = url.split('?')[0];
      const segments = cleanUrl.split('/');
      const last = segments[segments.length - 1];
      return decodeURIComponent(last) || url;
    } catch {
      return url;
    }
  };

  const baseGallery = siteTemplateId === 'tpl-aqua-pro-plombier' ? PLUMBER_GALLERY : DEFAULT_SALON_GALLERY;

  // Fusionner les options passées en props avec la galerie du template de ce site
  const galleryItems = quickOptions && quickOptions.length > 0 
    ? [...quickOptions.map(q => ({ label: q.label, url: q.url, category: q.category || 'models' })), ...baseGallery.filter(d => !quickOptions.some(q => q.url === d.url))]
    : baseGallery;

  const filteredGallery = galleryItems.filter(item => {
    if (galleryFilter === 'all') return true;
    return item.category === galleryFilter;
  });

  return (
    <div className="space-y-1.5">
      {/* Label avec icône stylo */}
      <div className="flex items-center justify-between">
        <label 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 text-[11px] font-bold text-stone-700 tracking-tight group cursor-pointer"
        >
          <span>{label}</span>
          <Pencil className="w-3 h-3 text-stone-400 group-hover:text-amber-600 transition-colors" />
        </label>
        {hasImage && (
          <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active
          </span>
        )}
      </div>

      {/* Input de fichier caché pour importer depuis le PC */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* CADRE VISUEL */}
      {hasImage ? (
        /* Image active avec boutons hover : Stylo (modifier) & Corbeille (supprimer réellement) */
        <div className="relative group rounded-2xl overflow-hidden border border-stone-200 bg-stone-950 shadow-xs transition-all hover:border-amber-400">
          <div className={`w-full ${aspectClass} relative overflow-hidden flex items-center justify-center bg-stone-900`}>
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80';
              }}
            />

            {/* Badge bas avec nom de fichier */}
            <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-stone-950/90 via-stone-950/50 to-transparent flex items-center justify-between pointer-events-none z-10">
              <span className="text-[10px] text-white/95 font-mono truncate max-w-[85%] font-medium">
                {getDisplayFilename(value)}
              </span>
            </div>

            {/* Hover Actions : Stylo & Corbeille */}
            <div className="absolute inset-0 bg-stone-950/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3 backdrop-blur-[2px] z-20">
              {/* STYLO POUR MODIFIER (ouvre la modale avec Galerie & PC) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsModalOpen(true);
                }}
                title="Modifier l'image (Stylo)"
                className="w-10 h-10 rounded-full bg-white text-stone-900 hover:bg-amber-500 hover:text-white flex items-center justify-center shadow-xl transition-all hover:scale-110 active:scale-95 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>

              {/* CORBEILLE POUR SUPPRIMER RÉELLEMENT */}
              <button
                type="button"
                onClick={handleClear}
                title="Supprimer l'image (Corbeille)"
                className="w-10 h-10 rounded-full bg-red-600 text-white hover:bg-red-700 flex items-center justify-center shadow-xl transition-all hover:scale-110 active:scale-95 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Cadre vide : au clic, ouvre directement la sélection Galerie ou PC */
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className={`w-full ${aspectClass} border-2 border-dashed border-stone-300 hover:border-amber-500 bg-stone-50/70 hover:bg-amber-50/25 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer group text-center shadow-xs`}
        >
          <div className="w-10 h-10 rounded-full bg-white border border-stone-200 group-hover:border-amber-400 group-hover:bg-amber-500 group-hover:text-white text-stone-500 flex items-center justify-center transition-all shadow-xs">
            <Upload className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-xs font-bold text-stone-800 group-hover:text-amber-700">
              Définir l'image
            </span>
            <span className="block text-[10px] text-stone-400 mt-0.5">
              Cliquer pour choisir dans la galerie ou importer depuis le PC
            </span>
          </div>
        </button>
      )}

      {/* =========================================================================
          MODALE DE SÉLECTION D'IMAGE : PORTAL VERS DOCUMENT.BODY (Z-[999999])
          ========================================================================= */}
      {isModalOpen && mounted && createPortal(
        <div 
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-[999999] flex items-center justify-center bg-stone-950/80 backdrop-blur-md p-4 sm:p-6 animate-fadeIn"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl border border-stone-200/90 w-full max-w-3xl overflow-hidden flex flex-col max-h-[88vh] animate-scaleUp"
          >
            {/* Header de la modale */}
            <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-xs">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-stone-900 leading-tight">
                    Ajouter / Modifier une image
                  </h3>
                  <p className="text-[11px] text-stone-500 leading-tight mt-0.5">
                    Champ : <span className="font-semibold text-amber-700">{label}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Onglets de navigation : Mes médias (privé site) | Modèles | PC | Lien */}
            <div className="px-4 sm:px-5 pt-3 pb-2.5 border-b border-stone-100 flex flex-wrap items-center gap-2 bg-white">
              <button
                type="button"
                onClick={() => setActiveTab('my-media')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'my-media'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>Mes médias ({privateMedia.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('gallery')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'gallery'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{siteTemplateId === 'tpl-aqua-pro-plombier' ? 'Visuels métier' : 'Galerie du salon'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'upload'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Importer du PC</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('url')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'url'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>URL Web</span>
              </button>
            </div>

            {/* Contenu de la modale */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">

              {/* ONGLET 0 : MES MÉDIAS PRIVÉS (COMPARTIMENTÉS PAR SITE) */}
              {activeTab === 'my-media' && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between bg-stone-50 border border-stone-200 rounded-2xl px-3.5 py-2.5">
                    <span className="text-[11px] font-medium text-stone-600">
                      Bibliothèque privée de ce site ({privateMedia.length} fichier{privateMedia.length > 1 ? 's' : ''})
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('upload')}
                      className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>Importer</span>
                    </button>
                  </div>

                  {loadingPrivateMedia ? (
                    <div className="py-10 flex items-center justify-center gap-2 text-xs text-stone-500">
                      <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                      <span>Chargement de vos médias...</span>
                    </div>
                  ) : privateMedia.length === 0 ? (
                    <div className="py-10 border-2 border-dashed border-stone-200 rounded-3xl text-center space-y-2.5 px-4">
                      <FolderOpen className="w-8 h-8 mx-auto text-stone-400" />
                      <p className="text-xs font-bold text-stone-700">Aucun média importé pour ce site</p>
                      <p className="text-[11px] text-stone-500 max-w-sm mx-auto">
                        Vos images importées depuis votre PC sont enregistrées de manière isolée pour cet espace uniquement.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('upload')}
                        className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-amber-600 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        Importer une image
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                      {privateMedia.map((item) => {
                        const isSelected = value === item.url;
                        return (
                          <div
                            key={item.id}
                            onClick={() => handleSelectImage(item.url)}
                            className={`group relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all hover:scale-[1.02] hover:shadow-md bg-stone-100 flex flex-col ${
                              isSelected ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-stone-200 hover:border-amber-400'
                            }`}
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden bg-stone-900 relative">
                              <img
                                src={item.url}
                                alt={item.filename}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                loading="lazy"
                              />
                              {isSelected && (
                                <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-md">
                                  <Check className="w-3.5 h-3.5" />
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={(e) => handleDeletePrivateMedia(e, item.id)}
                                disabled={deletingMediaId === item.id}
                                title="Supprimer ce média"
                                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                              >
                                {deletingMediaId === item.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                            <div className="p-2 bg-white text-center">
                              <span className="text-[11px] font-bold text-stone-800 line-clamp-1 block">
                                {item.filename}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
              
              {/* ONGLET 1 : GALERIE VISUELLE */}
              {activeTab === 'gallery' && (
                <div className="space-y-3.5">
                  {/* Filtres de catégorie */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGalleryFilter('all')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        galleryFilter === 'all'
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      Toutes ({galleryItems.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setGalleryFilter('models')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        galleryFilter === 'models'
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {siteTemplateId === 'tpl-aqua-pro-plombier' ? 'Interventions & Équipements' : 'Mannequins & Coiffures'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGalleryFilter('ambiance')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        galleryFilter === 'ambiance'
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {siteTemplateId === 'tpl-aqua-pro-plombier' ? 'Réalisations & Clients' : 'Ambiances Salon (BG)'}
                    </button>
                  </div>

                  {/* Grille visuelle de photos sur 4 colonnes */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                    {filteredGallery.map((item, idx) => {
                      const isSelected = value === item.url;
                      return (
                        <div
                          key={idx}
                          onClick={() => handleSelectImage(item.url)}
                          className={`group relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all hover:scale-[1.02] hover:shadow-md bg-stone-100 flex flex-col ${
                            isSelected ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-stone-200 hover:border-amber-400'
                          }`}
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden bg-stone-900 relative">
                            <img
                              src={item.url}
                              alt={item.label}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                            />
                            {isSelected && (
                              <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-md">
                                <Check className="w-3.5 h-3.5" />
                              </div>
                            )}
                          </div>
                          <div className="p-2.5 bg-white text-center">
                            <span className="text-xs font-bold text-stone-800 line-clamp-1 block">
                              {item.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ONGLET 2 : IMPORTER DU PC */}
              {activeTab === 'upload' && (
                <div className="space-y-4 py-2">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-stone-300 hover:border-amber-500 bg-stone-50/70 hover:bg-amber-50/20 rounded-3xl p-8 flex flex-col items-center justify-center gap-3 transition-all cursor-pointer group text-center"
                  >
                    <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                      {isUploading ? (
                        <Loader2 className="w-7 h-7 animate-spin" />
                      ) : (
                        <UploadCloud className="w-7 h-7" />
                      )}
                    </div>
                    <div>
                      <span className="block text-sm font-bold text-stone-900 group-hover:text-amber-800">
                        {isUploading ? 'Chargement en cours...' : 'Choisir un fichier sur mon PC'}
                      </span>
                      <p className="text-xs text-stone-500 mt-1">
                        PNG, JPG, WebP jusqu’à 10 Mo
                      </p>
                    </div>
                    <button
                      type="button"
                      className="mt-2 px-4 py-2 bg-stone-900 group-hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
                    >
                      Parcourir les fichiers
                    </button>
                  </div>

                  {uploadError && (
                    <p className="text-xs text-red-600 text-center font-semibold">
                      {uploadError}
                    </p>
                  )}
                </div>
              )}

              {/* ONGLET 3 : LIEN URL WEB */}
              {activeTab === 'url' && (
                <div className="space-y-3 py-2">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Adresse URL de l'image
                    </label>
                    <input
                      type="text"
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSelectImage(customUrl);
                        }
                      }}
                      placeholder="https://images.unsplash.com/... ou /images/..."
                      className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-xs font-mono outline-none focus:border-amber-500 focus:bg-white"
                      autoFocus
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectImage(customUrl)}
                      className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Appliquer l'URL</span>
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Footer de la modale */}
            <div className="p-3.5 border-t border-stone-200 bg-stone-50/80 flex items-center justify-between">
              <span className="text-[11px] text-stone-500 font-medium">
                {hasImage ? `Image actuelle : ${getDisplayFilename(value)}` : 'Aucune image sélectionnée'}
              </span>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-1.5 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Fermer
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
