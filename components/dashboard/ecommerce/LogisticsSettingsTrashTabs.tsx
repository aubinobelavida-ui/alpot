'use client';

import React, { useState } from 'react';
import {
  Truck,
  Plus,
  Trash2,
  Save,
  Upload,
  Globe,
  Search,
  MessageCircle,
  RotateCcw,
  ExternalLink
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/client-upload';
import {
  STORE_CURRENCIES,
  STORE_LANGUAGES,
  formatStoreCurrency,
  type EcomShippingMethod,
  type EcomStoreSettings,
  type EcomTrashItem
} from '@/lib/ecommerce-suite';

// ============================================================================
// 1. SHIPPING & LOGISTICS VIEW
// ============================================================================
export function ShippingView({
  shippingMethods,
  storeSettings,
  currency,
  currencyPosition = 'after',
  onSaveShipping
}: {
  shippingMethods: EcomShippingMethod[];
  storeSettings: EcomStoreSettings;
  currency: string;
  currencyPosition?: 'before' | 'after';
  onSaveShipping: (methods: EcomShippingMethod[], nextSettings: EcomStoreSettings, msg: string) => Promise<void>;
}) {
  const [freeThreshold, setFreeThreshold] = useState(String(storeSettings.freeShippingThreshold ?? 150));
  const [minOrder, setMinOrder] = useState(String(storeSettings.minOrderAmount ?? 25));
  const [newMethod, setNewMethod] = useState({ name: '', zone: 'France', price: '29', delay: '3 à 5 jours' });
  const fmt = (val: number) => formatStoreCurrency(val, currency, currencyPosition);

  const handleSaveThresholds = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextSettings: EcomStoreSettings = {
      ...storeSettings,
      freeShippingThreshold: Number(freeThreshold || 0),
      minOrderAmount: Number(minOrder || 0)
    };
    await onSaveShipping(shippingMethods, nextSettings, 'Seuils de livraison et commande minimum mis à jour');
  };

  const handleAddMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMethod.name.trim()) return;
    const entry: EcomShippingMethod = {
      id: `ship-${Date.now()}`,
      name: newMethod.name.trim(),
      zone: newMethod.zone.trim() || 'France',
      price: Number(newMethod.price || 0),
      delay: newMethod.delay.trim() || '3 à 5 jours',
      isActive: true
    };
    setNewMethod({ name: '', zone: 'France', price: '29', delay: '3 à 5 jours' });
    await onSaveShipping([...shippingMethods, entry], storeSettings, 'Mode de livraison ajouté');
  };

  const toggleMethod = async (id: string) => {
    const next = shippingMethods.map((m) => (m.id === id ? { ...m, isActive: !m.isActive } : m));
    await onSaveShipping(next, storeSettings, 'Mode de livraison mis à jour');
  };

  const deleteMethod = async (id: string) => {
    const next = shippingMethods.filter((m) => m.id !== id);
    await onSaveShipping(next, storeSettings, 'Mode de livraison supprimé');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSaveThresholds} className="bg-white rounded-3xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Livraison offerte dès ({currency})</label>
          <input type="number" step="0.01" value={freeThreshold} onChange={(e) => setFreeThreshold(e.target.value)} className="w-full p-2.5 rounded-xl border border-slate-200 font-bold" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Montant minimal de commande ({currency})</label>
          <input type="number" step="0.01" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} className="w-full p-2.5 rounded-xl border border-slate-200 font-bold" />
        </div>
        <button type="submit" className="py-2.5 px-5 rounded-xl bg-[#0B131E] text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer">
          <Save className="w-4 h-4 text-[#F59E0B]" />
          <span>Enregistrer les seuils</span>
        </button>
      </form>

      <form onSubmit={handleAddMethod} className="bg-white rounded-3xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs">
        <div className="sm:col-span-2">
          <label className="block font-bold text-slate-700 mb-1">Nom du transporteur *</label>
          <input type="text" required value={newMethod.name} onChange={(e) => setNewMethod({ ...newMethod, name: e.target.value })} placeholder="Ex: Chrono Vélo XXL" className="w-full p-2.5 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Zone</label>
          <input type="text" value={newMethod.zone} onChange={(e) => setNewMethod({ ...newMethod, zone: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Tarif</label>
          <input type="number" step="0.01" value={newMethod.price} onChange={(e) => setNewMethod({ ...newMethod, price: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
        </div>
        <button type="submit" className="py-2.5 px-4 rounded-xl bg-[#F28611] text-white font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Ajouter</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {shippingMethods.map((m) => (
          <div key={m.id} className="bg-white rounded-3xl border border-slate-200 p-5 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#F28611]" />
                <span className="text-sm font-black text-slate-900">{m.name}</span>
              </div>
              <div className="text-xs text-slate-500">{m.zone} • {m.delay}</div>
              <div className="text-sm font-black text-slate-900">{m.price === 0 ? 'Gratuit' : fmt(m.price)}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleMethod(m.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold cursor-pointer ${
                  m.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {m.isActive ? 'Actif' : 'Inactif'}
              </button>
              <button type="button" onClick={() => deleteMethod(m.id)} className="p-2 rounded-xl bg-rose-50 text-rose-600 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 2. SETTINGS VIEW (GENERAL, LANGUAGE & CURRENCY, SEO & OG & ROBOTS.TXT, CHAT)
// ============================================================================
export function SettingsView({
  siteId,
  subdomain,
  companyInfo,
  storeSettings,
  onSaveSettings,
  onToast
}: {
  siteId: string;
  subdomain: string;
  companyInfo: any;
  storeSettings: EcomStoreSettings;
  onSaveSettings: (nextSettings: EcomStoreSettings, nextCompanyInfo: any) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [subTab, setSubTab] = useState<'general' | 'locale' | 'seo' | 'chat'>('general');
  const [saving, setSaving] = useState(false);
  const [uploadingOg, setUploadingOg] = useState(false);

  const [comp, setComp] = useState({
    brandName: companyInfo?.brandName || 'CYCLE STORE',
    subtitle: companyInfo?.subtitle || 'E-BIKES & CYCLES PREMIUM',
    phone: companyInfo?.phone || '+33 1 84 60 22 90',
    email: companyInfo?.email || 'contact@cyclestore.fr',
    address: companyInfo?.address || '48 Avenue de la République, 75011 Paris',
    logoUrl: companyInfo?.logoUrl || '/images/fahrrad/cycle-store-logo.svg'
  });

  const [cfg, setCfg] = useState<EcomStoreSettings>(storeSettings);

  const handleOgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploadingOg(true);
    try {
      const { url } = await uploadMediaFile(f, { siteId });
      setCfg((p) => ({ ...p, seo: { ...p.seo, ogImage: url } }));
      onToast('Image Open Graph importée dans Turso Cloud');
    } catch {
      onToast('Erreur upload image OG');
    } finally {
      setUploadingOg(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const { url } = await uploadMediaFile(f, { siteId });
      setComp((c) => ({ ...c, logoUrl: url }));
      onToast('Logo boutique importé dans Turso Cloud');
    } catch {
      onToast('Erreur upload logo');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSaveSettings(cfg, { ...companyInfo, ...comp });
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200">
        {[
          { id: 'general', label: 'Général & Facturation' },
          { id: 'locale', label: 'Langue & Devise' },
          { id: 'seo', label: 'SEO, Open Graph & robots.txt' },
          { id: 'chat', label: 'Chat & Paiements' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              subTab === t.id ? 'bg-[#0B131E] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'general' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 text-xs max-w-3xl">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="w-12 h-12 rounded-xl bg-[#0B131E] p-1.5 flex items-center justify-center">
              <img src={comp.logoUrl} alt="" className="w-full h-full object-contain" />
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B131E] text-white font-bold cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Changer le logo</span>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nom de la boutique</label>
              <input type="text" value={comp.brandName} onChange={(e) => setComp({ ...comp, brandName: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Baseline</label>
              <input type="text" value={comp.subtitle} onChange={(e) => setComp({ ...comp, subtitle: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Téléphone</label>
              <input type="text" value={comp.phone} onChange={(e) => setComp({ ...comp, phone: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Email SAV</label>
              <input type="email" value={comp.email} onChange={(e) => setComp({ ...comp, email: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Adresse magasin & atelier</label>
              <input type="text" value={comp.address} onChange={(e) => setComp({ ...comp, address: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Montant minimal de commande</label>
              <input type="number" step="0.01" value={cfg.minOrderAmount} onChange={(e) => setCfg({ ...cfg, minOrderAmount: Number(e.target.value || 0) })} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Taux de TVA par défaut (%)</label>
              <input type="number" step="0.1" value={cfg.taxRate} onChange={(e) => setCfg({ ...cfg, taxRate: Number(e.target.value || 0) })} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
          </div>
        </div>
      )}

      {subTab === 'locale' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5 text-xs max-w-3xl">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900">
            <Globe className="w-4 h-4 text-[#F28611]" />
            <span>Langue & Monnaie de fonctionnement de la boutique</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Langue principale</label>
              <select value={cfg.language} onChange={(e) => setCfg({ ...cfg, language: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-bold">
                {STORE_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Devise / Monnaie</label>
              <select value={cfg.currency} onChange={(e) => setCfg({ ...cfg, currency: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-bold">
                {STORE_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Position du symbole</label>
              <select value={cfg.currencyPosition} onChange={(e) => setCfg({ ...cfg, currencyPosition: e.target.value as any })} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-bold">
                <option value="after">Après le prix (2 190,00 €)</option>
                <option value="before">Avant le prix (€ 2 190,00)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-2">Langues activées sur la boutique</label>
            <div className="flex flex-wrap gap-2">
              {STORE_LANGUAGES.map((l) => {
                const enabled = cfg.enabledLanguages.includes(l.code);
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() =>
                      setCfg({
                        ...cfg,
                        enabledLanguages: enabled
                          ? cfg.enabledLanguages.filter((x) => x !== l.code)
                          : [...cfg.enabledLanguages, l.code]
                      })
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                      enabled ? 'bg-[#0B131E] text-white border-[#0B131E]' : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {l.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {subTab === 'seo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900">
              <Search className="w-4 h-4 text-[#F28611]" />
              <span>SEO, Open Graph & Fichier robots.txt</span>
            </div>
            <input type="text" value={cfg.seo.metaTitle} onChange={(e) => setCfg({ ...cfg, seo: { ...cfg.seo, metaTitle: e.target.value } })} placeholder="Meta Title (Google)..." className="w-full p-2.5 rounded-xl border border-slate-200 font-bold" />
            <textarea rows={2} value={cfg.seo.metaDescription} onChange={(e) => setCfg({ ...cfg, seo: { ...cfg.seo, metaDescription: e.target.value } })} placeholder="Meta Description..." className="w-full p-2.5 rounded-xl border border-slate-200" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" value={cfg.seo.keywords} onChange={(e) => setCfg({ ...cfg, seo: { ...cfg.seo, keywords: e.target.value } })} placeholder="Mots-clés séparés par virgules..." className="p-2.5 rounded-xl border border-slate-200" />
              <input type="text" value={cfg.seo.canonicalUrl} onChange={(e) => setCfg({ ...cfg, seo: { ...cfg.seo, canonicalUrl: e.target.value } })} placeholder="URL canonique (optionnel)..." className="p-2.5 rounded-xl border border-slate-200" />
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div className="font-black text-slate-800">Open Graph (Partage Facebook, LinkedIn, WhatsApp)</div>
              <input type="text" value={cfg.seo.ogTitle} onChange={(e) => setCfg({ ...cfg, seo: { ...cfg.seo, ogTitle: e.target.value } })} placeholder="Titre Open Graph (og:title)" className="w-full p-2.5 rounded-xl border border-slate-200 font-bold" />
              <textarea rows={2} value={cfg.seo.ogDescription} onChange={(e) => setCfg({ ...cfg, seo: { ...cfg.seo, ogDescription: e.target.value } })} placeholder="Description Open Graph (og:description)" className="w-full p-2.5 rounded-xl border border-slate-200" />
              <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
                <img src={cfg.seo.ogImage || '/images/fahrrad/slide-1.png'} alt="" className="w-20 h-12 rounded-lg object-cover" />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B131E] text-white font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>{uploadingOg ? 'Import...' : 'Image og:image'}</span>
                  <input type="file" accept="image/*" onChange={handleOgUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-black text-slate-800">robots.txt & Indexation</span>
                <a href={`/api/sites/${siteId}/robots`} target="_blank" rel="noopener noreferrer" className="text-[#F28611] font-bold hover:underline inline-flex items-center gap-1">
                  <span>Tester robots.txt</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={cfg.seo.robotsIndex} onChange={(e) => setCfg({ ...cfg, seo: { ...cfg.seo, robotsIndex: e.target.checked } })} className="w-4 h-4 accent-[#F28611]" />
                <span>Autoriser l’indexation par les moteurs de recherche (index, follow)</span>
              </label>
              <textarea rows={4} value={cfg.seo.robotsTxt} onChange={(e) => setCfg({ ...cfg, seo: { ...cfg.seo, robotsTxt: e.target.value } })} className="w-full p-3 rounded-xl border border-slate-200 font-mono bg-slate-50" />
            </div>
          </div>

          {/* Live Google & Social Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-2">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Aperçu Google</div>
              <div className="text-[11px] text-emerald-700 font-mono">https://helpot.app/sites/{subdomain}</div>
              <div className="text-base font-bold text-blue-700 leading-snug">{cfg.seo.metaTitle || comp.brandName}</div>
              <p className="text-xs text-slate-600 line-clamp-2">{cfg.seo.metaDescription}</p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-400">
                Aperçu Carte Open Graph
              </div>
              <img src={cfg.seo.ogImage || '/images/fahrrad/slide-1.png'} alt="" className="w-full h-40 object-cover" />
              <div className="p-4 space-y-1">
                <div className="text-sm font-black text-slate-900">{cfg.seo.ogTitle || cfg.seo.metaTitle}</div>
                <div className="text-xs text-slate-500 line-clamp-2">{cfg.seo.ogDescription || cfg.seo.metaDescription}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'chat' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5 text-xs max-w-3xl">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900">
            <MessageCircle className="w-4 h-4 text-[#F28611]" />
            <span>Widget Chat En Direct & Moyens de Paiement</span>
          </div>
          <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
            <input type="checkbox" checked={cfg.chatEnabled} onChange={(e) => setCfg({ ...cfg, chatEnabled: e.target.checked })} className="w-4 h-4 accent-[#F28611]" />
            <span>Afficher la bulle de Chat en direct sur le thème boutique</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nom affiché du conseiller</label>
              <input type="text" value={cfg.chatAgentName} onChange={(e) => setCfg({ ...cfg, chatAgentName: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Message d’accueil</label>
              <input type="text" value={cfg.chatWelcomeMessage} onChange={(e) => setCfg({ ...cfg, chatWelcomeMessage: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="font-black text-slate-800">Moyens de paiement acceptés</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { key: 'card', label: 'Carte Bancaire' },
                { key: 'paypal', label: 'PayPal' },
                { key: 'bankTransfer', label: 'Virement' },
                { key: 'installments', label: '3× / 4× Sans frais' }
              ].map((pm) => (
                <label key={pm.key} className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(cfg.paymentMethods as any)[pm.key]}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        paymentMethods: { ...cfg.paymentMethods, [pm.key]: e.target.checked }
                      })
                    }
                    className="w-4 h-4 accent-[#F28611]"
                  />
                  <span className="font-bold">{pm.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      <div>
        <button type="submit" disabled={saving} className="px-6 py-3 rounded-xl bg-[#0B131E] hover:bg-slate-800 text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer">
          <Save className="w-4 h-4 text-[#F59E0B]" />
          <span>{saving ? 'Synchronisation...' : 'Enregistrer toute la configuration'}</span>
        </button>
      </div>
    </form>
  );
}

// ============================================================================
// 3. TRASH VIEW
// ============================================================================
export function TrashView({
  trash,
  onRestoreItem,
  onPurgeItem,
  onEmptyTrash
}: {
  trash: EcomTrashItem[];
  onRestoreItem: (trashId: string) => Promise<void>;
  onPurgeItem: (trashId: string) => Promise<void>;
  onEmptyTrash: () => Promise<void>;
}) {
  const [filterType, setFilterType] = useState<string>('ALL');
  const filtered = filterType === 'ALL' ? trash : trash.filter((t) => t.entityType === filterType);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: 'ALL', label: `Tout (${trash.length})` },
            { id: 'product', label: 'Produits' },
            { id: 'category', label: 'Catégories' },
            { id: 'order', label: 'Commandes' },
            { id: 'invoice', label: 'Factures' },
            { id: 'blog', label: 'Blog' },
            { id: 'page', label: 'Pages' }
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
                filterType === f.id ? 'bg-[#0B131E] text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        {trash.length > 0 && (
          <button
            type="button"
            onClick={onEmptyTrash}
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
          >
            Vider la corbeille
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs text-slate-400 space-y-2">
          <Trash2 className="w-8 h-8 mx-auto text-slate-300" />
          <p>La corbeille est vide. Les éléments supprimés restent récupérables ici avant purge définitive.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
          {filtered.map((item) => (
            <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-black uppercase text-[10px] mr-2">
                  {item.entityType}
                </span>
                <span className="font-bold text-slate-900">{item.label}</span>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Supprimé le {new Date(item.deletedAt).toLocaleString('fr-FR')}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRestoreItem(item.id)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurer</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPurgeItem(item.id)}
                  className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold cursor-pointer"
                >
                  Supprimer définitivement
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
