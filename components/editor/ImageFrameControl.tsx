'use client';

import React, { useState, useEffect } from 'react';
import { Pencil, Trash2, Upload, Image as ImageIcon, Link as LinkIcon, Check, X, Sparkles } from 'lucide-react';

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

export default function ImageFrameControl({
  label,
  description,
  value = '',
  onChange,
  aspectRatio = 'video',
  quickOptions,
  placeholderText = "Entrez l'URL de l'image (ex: /images/... ou https://...)"
}: ImageFrameControlProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputUrl, setInputUrl] = useState(value || '');

  // Synchronize internal input state if value prop changes externally
  useEffect(() => {
    setInputUrl(value || '');
  }, [value]);

  const hasImage = Boolean(value && value.trim() !== '');

  const aspectClass = {
    video: 'aspect-[16/9]',
    portrait: 'aspect-[3/4]',
    square: 'aspect-square',
    auto: 'min-h-[110px]'
  }[aspectRatio] || 'aspect-[16/9]';

  const handleApply = () => {
    onChange(inputUrl.trim());
    setIsEditing(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setInputUrl('');
    setIsEditing(false);
  };

  const handleSelectQuickOption = (url: string) => {
    setInputUrl(url);
    onChange(url);
    setIsEditing(false);
  };

  // Extract a readable short filename from the URL
  const getDisplayFilename = (url: string) => {
    try {
      if (!url) return '';
      const cleanUrl = url.split('?')[0];
      const segments = cleanUrl.split('/');
      const last = segments[segments.length - 1];
      return decodeURIComponent(last) || url;
    } catch {
      return url;
    }
  };

  return (
    <div className="space-y-2">
      {/* Label avec stylo pour favoriser la modification */}
      <div className="flex items-center justify-between">
        <label 
          onClick={() => setIsEditing(!isEditing)}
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

      {description && (
        <p className="text-[10px] text-stone-500 leading-tight">
          {description}
        </p>
      )}

      {/* FRAME PRINCIPAL */}
      {hasImage ? (
        /* CADRE PHOTO ACTIVE AVEC HOVER ACTION : CORBEILLE & STYLO */
        <div className="relative group rounded-2xl overflow-hidden border border-stone-200 bg-stone-950 shadow-xs transition-all hover:border-amber-400 hover:shadow-md">
          <div className={`w-full ${aspectClass} relative overflow-hidden flex items-center justify-center bg-stone-900`}>
            {/* L'image */}
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                // Image cassée ou inaccessible -> fallback visuel propre
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80';
              }}
            />

            {/* Badge bas avec nom du fichier */}
            <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-stone-950/90 via-stone-950/50 to-transparent flex items-center justify-between pointer-events-none z-10">
              <span className="text-[10px] text-white/95 font-mono truncate max-w-[85%] font-medium">
                {getDisplayFilename(value)}
              </span>
            </div>

            {/* HOVER OVERLAY AVEC LE STYLO ET LA CORBEILLE (CONFORME REQUÊTE UTILISATEUR) */}
            <div className="absolute inset-0 bg-stone-950/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3 backdrop-blur-[2px] z-20">
              {/* STYLO POUR MODIFIER L'IMAGE */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(!isEditing);
                }}
                title="Modifier l'image (Stylo)"
                className="w-10 h-10 rounded-full bg-white text-stone-900 hover:bg-amber-500 hover:text-white flex items-center justify-center shadow-xl transition-all hover:scale-110 active:scale-95 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>

              {/* CORBEILLE POUR SUPPRIMER L'IMAGE */}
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
        /* CADRE VIDE AVEC FRAME EN POINTILLÉS POUR AJOUTER UNE IMAGE */
        <button
          type="button"
          onClick={() => setIsEditing(true)}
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
              Cliquer pour choisir ou coller une URL
            </span>
          </div>
        </button>
      )}

      {/* PANNEAU DE SAISIE ET BIBLIOTHÈQUE QUAND ON CLIQUE SUR LE STYLO OU LE FRAME VIDE */}
      {isEditing && (
        <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5 shadow-sm animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-800 flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-stone-500" />
              Lien / URL de l'image
            </span>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-stone-400 hover:text-stone-700 p-1 rounded-lg hover:bg-stone-200/60 transition-colors"
              title="Fermer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex gap-1.5">
            <input
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleApply();
                }
              }}
              placeholder={placeholderText}
              className="w-full bg-white border border-stone-300 rounded-xl px-2.5 py-1.5 text-xs font-mono outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
              autoFocus
            />
            <button
              type="button"
              onClick={handleApply}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shrink-0 transition-colors shadow-xs flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>OK</span>
            </button>
          </div>

          {/* OPTIONS RAPIDES / BIBLIOTHÈQUE DU SALON */}
          {quickOptions && quickOptions.length > 0 && (
            <div className="pt-2 border-t border-stone-200/80 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Suggestions & Galerie :
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickOptions.map((opt, idx) => {
                  const isCurrent = value === opt.url;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectQuickOption(opt.url)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-xl border transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-amber-100 border-amber-400 text-amber-900 shadow-xs'
                          : 'bg-white hover:bg-amber-50/50 hover:border-amber-300 border-stone-200 text-stone-700'
                      }`}
                      title={opt.url}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
