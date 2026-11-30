'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Sparkles, 
  Upload, 
  Image as ImageIcon, 
  Store, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck,
  Building2,
  Trash2,
  RefreshCw
} from 'lucide-react';

export default function OnboardingPage() {
  const params = useParams();
  const router = useRouter();
  const siteId = params.siteId as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [site, setSite] = useState<any>(null);

  // Form fields
  const [brandName, setBrandName] = useState('HairStudio');
  const [subtitle, setSubtitle] = useState('Beauté & Élégance');
  const [logoUrl, setLogoUrl] = useState('');
  const [phone, setPhone] = useState('+33 1 42 68 55 00');
  const [email, setEmail] = useState('contact@hairstudio.fr');
  const [address, setAddress] = useState('45 Avenue de la Beauté, 75008 Paris');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Sample presets for quick testing
  const sampleLogos = [
    { label: 'Silhouette Dorée', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=200&q=80' },
    { label: 'Ciseaux Or & Noir', url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=200&q=80' },
    { label: 'Épure Luxe', url: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=200&q=80' }
  ];

  useEffect(() => {
    async function loadSite() {
      try {
        setLoading(true);
        const res = await fetch(`/api/sites/${siteId}`);
        const data = await res.json();
        if (!res.ok) {
          router.push('/dashboard');
          return;
        }

        const s = data.site;
        setSite(s);
        if (s.name) setBrandName(s.name.split('—')[0].trim());
        if (s.companyInfo?.companyName) setBrandName(s.companyInfo.companyName);
        if (s.companyInfo?.subtitle) setSubtitle(s.companyInfo.subtitle);
        if (s.companyInfo?.logoUrl) setLogoUrl(s.companyInfo.logoUrl);
        if (s.companyInfo?.phone) setPhone(s.companyInfo.phone);
        if (s.companyInfo?.email) setEmail(s.companyInfo.email);
        if (s.companyInfo?.address) setAddress(s.companyInfo.address);
      } catch (err) {
        console.error('Error loading site for onboarding:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSite();
  }, [siteId, router]);

  // Handle direct file upload from PC
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      } else {
        setErrorMessage(data.error || 'Erreur lors du téléversement du logo');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur de connexion');
    } finally {
      setUploadingLogo(false);
    }
  };

  // Submit onboarding form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch(`/api/sites/${siteId}/onboarding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: brandName.trim(),
          subtitle: subtitle.trim(),
          logoUrl: logoUrl.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Erreur lors de l’enregistrement');
        setSubmitting(false);
        return;
      }

      // Smooth redirection to the Luxury Dashboard
      router.push(`/dashboard/sites/${siteId}`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur réseau');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d0f14] flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-[#c99846] border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-sm text-slate-400 font-serif">Initialisation de votre salon prestige...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0f14] text-slate-100 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-[#c99846] selection:text-black">
      {/* Background luxury golden orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#c99846]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-[#c99846]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-[#936b28]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10 space-y-8">
        
        {/* Header Branding */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1c1f26] border border-[#c99846]/30 text-[#e6c27e] text-xs font-semibold tracking-wider uppercase shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-[#c99846]" /> Configuration Initiale du Salon
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-white">
            Bienvenue dans votre Salon Prestige
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            Personnalisez l’identité de votre établissement. Vos informations et votre logo seront automatiquement synchronisés sur votre site et votre tableau de bord.
          </p>
        </div>

        {/* Two Columns: Form & Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#15181f]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            
            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center gap-2">
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Salon Name & Subtitle */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#c99846] uppercase tracking-wider">
                  <Store className="w-4 h-4" /> 1. Nom & Identité
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Nom de votre boutique / salon *
                  </label>
                  <input
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Ex: HairStudio Paris, Baron Coiffure..."
                    className="w-full px-4 py-3 bg-[#0d0f14] border border-white/10 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#c99846] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Slogan / Sous-titre
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Ex: Beauté & Élégance, Salon & Barbier..."
                    className="w-full px-4 py-3 bg-[#0d0f14] border border-white/10 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#c99846] transition-colors"
                  />
                </div>
              </div>

              {/* Logo Selection & Upload */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#c99846] uppercase tracking-wider">
                    <ImageIcon className="w-4 h-4" /> 2. Logo du salon
                  </span>
                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => setLogoUrl('')}
                      className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Supprimer
                    </button>
                  )}
                </div>

                {/* Upload or URL Area */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* File Upload Box */}
                  <label className="relative border-2 border-dashed border-white/15 hover:border-[#c99846]/60 rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer bg-[#0d0f14]/50 transition-colors group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={uploadingLogo}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <div className="w-10 h-10 rounded-full bg-white/5 group-hover:bg-[#c99846]/20 flex items-center justify-center mb-2 transition-colors">
                      {uploadingLogo ? (
                        <RefreshCw className="w-5 h-5 text-[#c99846] animate-spin" />
                      ) : (
                        <Upload className="w-5 h-5 text-[#c99846]" />
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-200">
                      {uploadingLogo ? 'Importation en cours...' : 'Importer depuis votre PC'}
                    </span>
                    <span className="text-[11px] text-slate-500 mt-0.5">PNG, JPG, SVG jusqu’à 5 Mo</span>
                  </label>

                  {/* Manual URL Input */}
                  <div className="flex flex-col justify-center space-y-2">
                    <label className="text-[11px] text-slate-400">Ou coller l’URL du logo :</label>
                    <input
                      type="text"
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                      placeholder="https://.../logo.png"
                      className="w-full px-3.5 py-2.5 bg-[#0d0f14] border border-white/10 rounded-xl text-white placeholder-slate-500 text-xs focus:outline-none focus:border-[#c99846]"
                    />
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-500">Exemples :</span>
                      {sampleLogos.map((s, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setLogoUrl(s.url)}
                          className="text-[10px] px-2 py-0.5 rounded bg-white/5 hover:bg-[#c99846]/20 text-slate-300 transition-colors"
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Coordinates: Phone, Email, Address */}
              <div className="space-y-4 pt-2 border-t border-white/10">
                <div className="flex items-center gap-2 text-xs font-bold text-[#c99846] uppercase tracking-wider">
                  <Phone className="w-4 h-4" /> 3. Coordonnées & Adresse
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Numéro de téléphone
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3 top-3.5 text-slate-500" />
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+33 1 42 68 55 00"
                        className="w-full pl-9 pr-4 py-3 bg-[#0d0f14] border border-white/10 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#c99846]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Adresse e-mail
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-3.5 text-slate-500" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="contact@hairstudio.fr"
                        className="w-full pl-9 pr-4 py-3 bg-[#0d0f14] border border-white/10 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#c99846]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Adresse physique de votre établissement
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 absolute left-3 top-3.5 text-slate-500" />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Ex: 45 Avenue de la Beauté, 75008 Paris"
                      className="w-full pl-9 pr-4 py-3 bg-[#0d0f14] border border-white/10 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#c99846]"
                    />
                  </div>
                </div>
              </div>

              {/* Validation CTA */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#d4af37] via-[#c99846] to-[#b38434] hover:from-[#e0bd47] hover:to-[#c4923b] text-slate-950 font-bold text-base shadow-lg shadow-[#c99846]/20 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Configuration de votre salon...</span>
                    </>
                  ) : (
                    <>
                      <span>Valider & Accéder à mon Espace Client</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

          {/* Live Preview Column (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Live Sidebar Header Preview */}
            <div className="bg-[#15181f]/90 backdrop-blur-xl border border-[#c99846]/30 rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-xs font-bold text-[#c99846] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Aperçu en temps réel
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                  Direct
                </span>
              </div>

              {/* Sidebar Header rendering as in mockup */}
              <div className="bg-[#0f1015] rounded-2xl p-5 border border-white/5 space-y-3">
                <p className="text-[11px] text-slate-400 uppercase tracking-widest font-mono">En-tête de la barre latérale</p>
                <div className="flex items-center gap-3.5 pt-1">
                  {logoUrl ? (
                    <div className="w-14 h-14 rounded-2xl overflow-hidden bg-black/40 border border-[#c99846]/40 p-1 flex items-center justify-center shrink-0 shadow-md">
                      <img
                        src={logoUrl}
                        alt="Logo Preview"
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as any).style.display = 'none';
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#c99846] to-[#7f5a18] p-0.5 shrink-0 shadow-lg shadow-[#c99846]/20">
                      <div className="w-full h-full bg-[#13151b] rounded-[14px] flex items-center justify-center">
                        <Store className="w-7 h-7 text-[#c99846]" />
                      </div>
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-serif font-black text-white truncate tracking-wide">
                      {brandName || 'Votre Salon'}
                    </h2>
                    <p className="text-xs text-[#c99846] font-medium truncate italic">
                      {subtitle || 'Beauté & Élégance'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Website Header Preview */}
              <div className="bg-[#0f1015] rounded-2xl p-4 border border-white/5 space-y-2">
                <p className="text-[11px] text-slate-400 uppercase tracking-widest font-mono">Bannière & Contact public</p>
                
                <div className="p-3 bg-white/5 rounded-xl space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#c99846]" />
                    <span className="truncate">{phone || 'Non renseigné'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#c99846]" />
                    <span className="truncate">{email || 'Non renseigné'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#c99846]" />
                    <span className="truncate">{address || 'Non renseigné'}</span>
                  </div>
                </div>
              </div>

              {/* Guarantees */}
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2 text-xs text-slate-400">
                <div className="flex items-center gap-2 text-slate-300 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-[#c99846]" />
                  <span>Synchronisation instantanée</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Toutes ces coordonnées seront immédiatement intégrées à votre site web, votre pied de page, votre formulaire de réservation et votre tableau de bord. Vous pourrez les modifier à tout moment.
                </p>
              </div>

            </div>

            {/* Quick Skip Link */}
            <div className="text-center">
              <Link
                href={`/dashboard/sites/${siteId}`}
                className="text-xs text-slate-500 hover:text-slate-300 underline underline-offset-4 transition-colors"
              >
                Passer cette étape et configurer plus tard
              </Link>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
