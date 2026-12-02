'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Link as LinkIcon, CornerDownLeft, X, Trash2 } from 'lucide-react';

interface ButtonLinkControlProps {
  label?: string;
  buttonText: string;
  buttonLink: string;
  onTextChange: (text: string) => void;
  onLinkChange: (link: string) => void;
  pages?: Array<{ id: string; slug: string; title: string; is_home?: number }>;
  placeholderText?: string;
  placeholderLink?: string;
}

export default function ButtonLinkControl({
  label = 'Bouton',
  buttonText = '',
  buttonLink = '',
  onTextChange,
  onLinkChange,
  pages = [],
  placeholderText = 'Texte du bouton (ex: Prendre rendez-vous)',
  placeholderLink = 'Lien (ex: /reservation ou #prestations)'
}: ButtonLinkControlProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tempLink, setTempLink] = useState(buttonLink || '');
  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTempLink(buttonLink || '');
  }, [buttonLink]);

  useEffect(() => {
    if (isModalOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isModalOpen]);

  const handleSaveLink = () => {
    onLinkChange(tempLink.trim());
    setIsModalOpen(false);
  };

  const handleClearLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTempLink('');
    onLinkChange('');
  };

  const hasLink = Boolean(buttonLink && buttonLink.trim() !== '');

  return (
    <div className="space-y-1 relative" ref={modalRef}>
      {/* Label */}
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-bold text-stone-700">
          <span>{label}</span>
        </label>

        {hasLink && (
          <span 
            onClick={() => setIsModalOpen(true)}
            className="text-[10px] font-mono text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 px-2 py-0.5 rounded-full cursor-pointer flex items-center gap-1 truncate max-w-[140px]"
            title={`Lien actif: ${buttonLink}`}
          >
            <LinkIcon className="w-2.5 h-2.5 shrink-0 text-amber-600" />
            <span className="truncate">{buttonLink}</span>
          </span>
        )}
      </div>

      {/* Input de texte avec icône Lien intégrée */}
      <div className="relative flex items-center">
        <input
          type="text"
          value={buttonText}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={placeholderText}
          className="w-full bg-white border border-stone-200 rounded-xl pl-3 pr-10 py-1.5 text-xs outline-none focus:border-amber-500 font-medium text-stone-800 transition-all shadow-xs"
        />

        {/* Bouton Icône Lien pour ouvrir la modale */}
        <button
          type="button"
          onClick={() => setIsModalOpen(!isModalOpen)}
          className={`absolute right-1.5 p-1 rounded-lg transition-all cursor-pointer ${
            hasLink
              ? 'text-amber-600 bg-amber-100/80 hover:bg-amber-200'
              : 'text-stone-400 hover:text-stone-700 hover:bg-stone-100'
          }`}
          title={hasLink ? `Modifier le lien (${buttonLink})` : "Ajouter un lien au bouton"}
        >
          <LinkIcon className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* MODALE DÉROULANTE SOUS LA CASE DU TEXTE POUR LE LINKING */}
      {isModalOpen && (
        <div className="mt-1.5 p-3 bg-white border border-amber-300 rounded-2xl shadow-xl space-y-2.5 z-30 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-800 flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-amber-600" />
              Lien de destination
            </span>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="text-stone-400 hover:text-stone-700 p-0.5 rounded hover:bg-stone-100"
              title="Fermer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Case avec icône Entrée pour valider le linking (requête utilisateur) */}
          <div className="relative flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={tempLink}
              onChange={(e) => setTempLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSaveLink();
                } else if (e.key === 'Escape') {
                  setIsModalOpen(false);
                }
              }}
              placeholder={placeholderLink}
              className="w-full bg-stone-50 border border-stone-300 rounded-xl pl-3 pr-16 py-1.5 text-xs font-mono outline-none focus:border-amber-500 focus:bg-white"
            />

            <div className="absolute right-1 flex items-center gap-0.5">
              {tempLink && (
                <button
                  type="button"
                  onClick={handleClearLink}
                  className="p-1 text-stone-400 hover:text-red-500 rounded"
                  title="Effacer le lien"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              {/* Icône Entrée pour valider */}
              <button
                type="button"
                onClick={handleSaveLink}
                className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors shadow-xs"
                title="Valider le linking (Entrée)"
              >
                <CornerDownLeft className="w-3 h-3" />
                <span>Entrée</span>
              </button>
            </div>
          </div>

          {/* Suggestions : Pages du site + Sections & Actions */}
          <div className="pt-1.5 border-t border-stone-100 space-y-2">
            {pages.length > 0 && (
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                  Pages du site
                </span>
                <div className="flex flex-wrap gap-1">
                  {pages.map((p) => {
                    const pageUrl = p.is_home || !p.slug ? '/' : `/${p.slug}`;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setTempLink(pageUrl);
                          onLinkChange(pageUrl);
                          setIsModalOpen(false);
                        }}
                        className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all ${
                          buttonLink === pageUrl
                            ? 'bg-blue-50 border-blue-300 text-blue-800 font-bold'
                            : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-white'
                        }`}
                      >
                        {p.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                Sections & Actions
              </span>
              <div className="flex flex-wrap gap-1">
                {[
                  { label: 'Réservation', link: '/reservation' },
                  { label: 'Prestations', link: '#prestations' },
                  { label: 'Équipe', link: '#equipe' },
                  { label: 'Galerie', link: '#galerie' },
                  { label: 'Avis', link: '#avis' },
                  { label: 'Contact', link: '#contact' }
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setTempLink(preset.link);
                      onLinkChange(preset.link);
                      setIsModalOpen(false);
                    }}
                    className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all ${
                      buttonLink === preset.link
                        ? 'bg-amber-50 border-amber-300 text-amber-800 font-bold'
                        : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
