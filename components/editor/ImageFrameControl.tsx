'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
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

export default function ImageFrameControl({
  label,
  value = '',
  onChange,
  aspectRatio = 'video',
  quickOptions
}: ImageFrameControlProps) {
  const [mounted, setMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'upload' | 'gallery' | 'url'>('gallery');
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'models' | 'ambiance'>('all');
  const [customUrl, setCustomUrl] = useState(value || '');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setCustomUrl(value || '');
  }, [value]);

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

  // Upload d'un fichier depuis le PC
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      // 1. Essai d'upload via l'API serveur
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        if (data.url) {
          handleSelectImage(data.url);
          setIsUploading(false);
          return;
        }
      }

      // 2. Fallback local immédiat (Base64 DataURL) si l'API n'est pas dispo
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        if (dataUrl) {
          handleSelectImage(dataUrl);
        }
        setIsUploading(false);
      };
      reader.onerror = () => {
        setUploadError("Impossible de lire le fichier");
        setIsUploading(false);
      };
      reader.readAsDataURL(file);

    } catch (err: any) {
      console.error(err);
      // Fallback DataURL
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        if (dataUrl) {
          handleSelectImage(dataUrl);
        }
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const getDisplayFilename = (url: string) => {
    try {
      if (!url) return '';
      if (url.startsWith('data:')) return 'Image locale (PC)';
      const cleanUrl = url.split('?')[0];
      const segments = cleanUrl.split('/');
      const last = segments[segments.length - 1];
      return decodeURIComponent(last) || url;
    } catch {
      return url;
    }
  };

  // Fusionner les options passées en props avec la galerie globale
  const galleryItems = quickOptions && quickOptions.length > 0 
    ? [...quickOptions.map(q => ({ label: q.label, url: q.url, category: q.category || 'models' })), ...DEFAULT_SALON_GALLERY.filter(d => !quickOptions.some(q => q.url === d.url))]
    : DEFAULT_SALON_GALLERY;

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

            {/* Onglets de navigation : Galerie | PC | Lien */}
            <div className="px-4 sm:px-5 pt-3 pb-2.5 border-b border-stone-100 flex items-center gap-2 bg-white">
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
                <span>Galerie du salon</span>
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
                      Mannequins & Coiffures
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
                      Ambiances Salon (BG)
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
