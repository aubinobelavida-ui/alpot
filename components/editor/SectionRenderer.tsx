'use client';

import React, { useState } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle, 
  Star, 
  Phone, 
  Mail, 
  MapPin, 
  ShoppingBag, 
  Send,
  Award,
  Compass,
  ShieldCheck,
  Utensils,
  BookOpen,
  Layers,
  Scissors,
  Calendar,
  Clock,
  User,
  Check,
  ChevronRight,
  Instagram,
  Facebook,
  AlertCircle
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

export default function SectionRenderer({
  section,
  isSelected,
  onSelect,
  siteTheme,
  siteData,
  isEditor = false,
}: SectionRendererProps) {
  if (section.is_hidden && !isEditor) return null;

  const { settings = {}, styles = {} } = section;
  const primaryColor = siteTheme?.primaryColor || '#c5a880';
  const currencySymbol = siteTheme?.currency === 'USD' ? '$' : siteTheme?.currency === 'GBP' ? '£' : siteTheme?.currency === 'XOF' ? 'CFA' : '€';
  const borderRadius = siteTheme?.borderRadius || '12px';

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

  // Available sample services from siteData or fallback
  const servicesList = (siteData?.services && siteData.services.length > 0) ? siteData.services : [
    { id: 'srv-1', title: 'Coupe Signature Ciseaux & Shampoing Massant', price_starting_at: 42, duration: '45 min', duration_minutes: 45, category_name: 'Coiffure Homme', description: 'Diagnostic personnalisé, shampoing clarifiant, coupe sur-mesure et coiffage texturisant.' },
    { id: 'srv-2', title: 'Taille de Barbe Traditionnelle & Serviette Chaude', price_starting_at: 32, duration: '35 min', duration_minutes: 35, category_name: 'Barbier & Rasage', description: 'Traçage des contours au coupe-chou, huile essentielle de santal et serviette chaude.' },
    { id: 'srv-3', title: 'Protocole Soin Profond & Kératine Botanique', price_starting_at: 58, duration: '50 min', duration_minutes: 50, category_name: 'Soins Capillaires', description: 'Bain réparateur intense, masque fortifiant à la kératine végétale et massage crânien.' },
    { id: 'srv-4', title: 'Forfait Marié Prestige : Coupe, Barbe & Soin Flash', price_starting_at: 95, duration: '1h 30 min', duration_minutes: 90, category_name: 'Forfaits Prestige', description: 'L’expérience complète avant le jour J : coupe ciseaux, rasage d’apparat et soin du visage.' }
  ];

  const teamList = (siteData?.teamMembers && siteData.teamMembers.length > 0) ? siteData.teamMembers : [
    { id: 'team-1', name: 'Alexandre Vance', role: 'Maître Barbier & Fondateur', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80', specialties: ['Coupe Ciseaux', 'Rasoir Coupe-Chou', 'Diagnostic Visage'] },
    { id: 'team-2', name: 'Camille Laurent', role: 'Experte Coloriste & Visagiste', avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80', specialties: ['Balayage & Nuances', 'Soins Kératine', 'Coupe Tendance'] },
    { id: 'team-3', name: 'Thomas Meyer', role: 'Styliste Coiffeur Créateur', avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80', specialties: ['Dégradé à blanc', 'Coiffage Cire Mate', 'Taille Précision'] }
  ];

  const availableSlots = ['09:30', '10:15', '11:00', '14:00', '14:45', '15:30', '16:15', '17:00', '17:45', '18:30'];

  const handleConfirmBooking = () => {
    if (!clientInfo.name || !clientInfo.email || !clientInfo.phone) {
      setBookingError('Veuillez renseigner votre nom, email et téléphone.');
      return;
    }
    setBookingSubmitting(true);
    setBookingError(null);
    setTimeout(() => {
      setBookingSubmitting(false);
      setBookingSubmitted({
        reference: `BARON-${Math.floor(100000 + Math.random() * 900000)}`,
        service: selectedService?.title || servicesList[0].title,
        barber: selectedStaff?.name || 'Premier coiffeur disponible',
        date: selectedDate,
        time: selectedSlot || '14:00',
        price: selectedService?.price_starting_at || servicesList[0].price_starting_at,
        client: clientInfo.name
      });
      setBookingStep(6);
    }, 600);
  };

  // Wrapper for selection outline in editor
  const wrapperClass = isEditor 
    ? `relative transition-all cursor-pointer group ${
        isSelected 
          ? 'ring-4 ring-blue-500 ring-offset-2 z-10' 
          : 'hover:ring-2 hover:ring-blue-300 hover:ring-offset-1'
      } ${section.is_hidden ? 'opacity-40' : ''}`
    : 'relative';

  return (
    <div 
      onClick={isEditor ? onSelect : undefined}
      className={wrapperClass}
    >
      {/* Editor Badge overlay on hover/select */}
      {isEditor && (
        <div className={`absolute top-2 left-2 z-20 px-2.5 py-1 rounded-md text-[11px] font-bold shadow-md transition-opacity ${
          isSelected 
            ? 'bg-blue-600 text-white' 
            : 'bg-slate-900/80 text-slate-200 opacity-0 group-hover:opacity-100'
        }`}>
          {section.name || section.type}
          {section.is_hidden && ' (Masqué)'}
        </div>
      )}

      {/* 01. HEADER SECTION */}
      {section.type === 'header' && (
        <header className="border-b border-slate-200 bg-white" style={{ backgroundColor: styles.bgColor || '#ffffff' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black shadow-sm"
                style={{ backgroundColor: primaryColor }}
              >
                <Scissors className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-black text-slate-900 tracking-tight block">
                  {settings.brandName || 'L’Atelier BARON'}
                </span>
                <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400 block -mt-1">
                  Salon & Barbier Privé
                </span>
              </div>
            </div>

            <nav className="hidden md:flex items-center space-x-7 text-xs font-bold text-slate-700 tracking-wide uppercase">
              {(settings.navLinks || [
                { label: 'Accueil', url: '/' },
                { label: 'Prestations & Tarifs', url: '/soins' },
                { label: 'Notre Équipe', url: '/equipe' },
                { label: 'Réservation', url: '/reservation' }
              ]).map((link: any, idx: number) => (
                <span key={idx} className="hover:text-amber-700 transition-colors cursor-pointer">
                  {link.label}
                </span>
              ))}
            </nav>

            <button
              className="px-5 py-2.5 rounded-xl text-white text-xs font-bold shadow-sm transition-transform hover:scale-105"
              style={{ backgroundColor: primaryColor }}
            >
              {settings.ctaButtonText || 'Prendre Rendez-vous'}
            </button>
          </div>
        </header>
      )}

      {/* 02. HERO / BANNIÈRE */}
      {section.type === 'hero' && (
        <div 
          className="relative text-white flex items-center justify-center overflow-hidden"
          style={{
            minHeight: '540px',
            backgroundColor: '#0f172a',
            paddingTop: styles.paddingTop || '90px',
            paddingBottom: styles.paddingBottom || '90px'
          }}
        >
          {settings.bgImageUrl && (
            <div className="absolute inset-0 z-0">
              <img
                src={settings.bgImageUrl}
                alt="Hero Background"
                className="w-full h-full object-cover"
              />
              <div 
                className="absolute inset-0 bg-slate-950" 
                style={{ opacity: (settings.overlayOpacity ?? 55) / 100 }} 
              />
            </div>
          )}

          <div className="relative z-10 max-w-4xl mx-auto px-4 text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Salon de Coiffure & Barbier d’Exception</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              {settings.title || 'L’Art de la Coiffure & du Rasage Traditionnel'}
            </h1>
            <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto font-normal leading-relaxed">
              {settings.subtitle || 'Coupes ciseaux de haute précision, rituels de soin aux serviettes chaudes et taille de barbe sur-mesure.'}
            </p>
            <div className="pt-4 flex flex-wrap justify-center gap-4">
              {settings.ctaPrimaryText && (
                <button
                  className="px-8 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-white shadow-xl transition-transform hover:scale-105 flex items-center gap-2"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Calendar className="w-4 h-4" />
                  <span>{settings.ctaPrimaryText}</span>
                </button>
              )}
              {settings.ctaSecondaryText && (
                <button className="px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20">
                  {settings.ctaSecondaryText}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 03. PRÉSENTATION DU SALON */}
      {section.type === 'presentation' && (
        <div 
          className="py-16 sm:py-24"
          style={{ backgroundColor: styles.bgColor || '#f8fafc' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-widest" style={{ color: primaryColor }}>
                    {settings.tagline || 'NOTRE MAISON & PHILOSOPHIE'}
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2 tracking-tight">
                    {settings.heading || 'Un salon d’artisanat dédié à l’élégance'}
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {settings.description || 'Né de la passion du geste juste et des finitions soignées, notre salon associe les techniques séculaires de barbier au savoir-faire contemporain de la haute coiffure.'}
                </p>

                <div className="space-y-4 pt-2">
                  {(settings.highlights || [
                    { title: '15 ans de Savoir-Faire', desc: 'Maîtres artisans coiffeurs et barbiers certifiés' },
                    { title: 'Produits 100% Botaniques', desc: 'Formules naturelles sans sulfates ni parabènes' },
                    { title: 'Moment Privilège', desc: 'Fauteuils en cuir vintage, café expresso ou thé offert' }
                  ]).map((item: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-3.5 p-3.5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle className="w-4 h-4 text-amber-600" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-xl aspect-[4/3]">
                  <img
                    src={settings.imageUrl || 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1000&q=80'}
                    alt="Salon Presentation"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-slate-900/85 backdrop-blur-md p-4 rounded-2xl text-white border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold">Fauteuils vintage & Café de bienvenue</div>
                      <div className="text-[11px] text-slate-300">Ambiance acoustique feutrée</div>
                    </div>
                    <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-amber-500 text-slate-900">
                      4.9 / 5 Google
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 04. PRESTATIONS VEDETTES & TARIFS */}
      {section.type === 'services_featured' && (
        <div className="py-16 sm:py-24 bg-white" style={{ backgroundColor: styles.bgColor || '#ffffff' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-widest" style={{ color: primaryColor }}>
                {settings.tagline || 'CARTE DES SOINS'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {settings.heading || 'Nos Prestations Vedettes'}
              </h2>
              <p className="text-sm text-slate-500">
                {settings.description || 'Chaque prestation débute par un diagnostic morphologique et un shampoing massant relaxant.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {servicesList.map((srv: any, idx: number) => (
                <div 
                  key={srv.id || idx}
                  className="p-6 rounded-3xl border border-slate-200/90 hover:border-amber-500/80 hover:shadow-lg transition-all flex flex-col justify-between space-y-4 bg-slate-50/50"
                  style={{ borderRadius }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-slate-200/70 text-slate-700">
                        {srv.category_name || 'Coiffure & Soin'}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">{srv.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed pt-1">
                        {srv.description}
                      </p>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl font-black text-slate-900">
                        {srv.price_starting_at || srv.price} {currencySymbol}
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400 flex items-center justify-end gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {srv.duration || `${srv.duration_minutes || 45} min`}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between">
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Shampoing & coiffage inclus
                    </span>
                    <button
                      onClick={() => {
                        setSelectedService(srv);
                        setBookingStep(2);
                      }}
                      className="px-4 py-2 rounded-xl text-white text-xs font-bold shadow-sm transition-transform hover:scale-105 flex items-center gap-1.5"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <span>Réserver</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 05. GALERIE PHOTOS DES RÉALISATIONS */}
      {section.type === 'gallery' && (
        <div className="py-16 sm:py-24" style={{ backgroundColor: styles.bgColor || '#f8fafc' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-widest" style={{ color: primaryColor }}>
                {settings.tagline || 'AVANT / APRÈS & CRÉATIONS'}
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {settings.heading || 'Nos Réalisations au Salon'}
              </h2>
              <p className="text-sm text-slate-500">
                {settings.description || 'Découvrez les coupes, dégradés et métamorphoses signés par nos coiffeurs et barbiers.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {(settings.items || [
                { title: 'Dégradé Ciseaux & Barbe Structurée', category: 'Coupe & Barbe', imageUrl: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80' },
                { title: 'Rituel Rasoir Coupe-Chou', category: 'Rasage à l’ancienne', imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80' },
                { title: 'Coupe Texturée Moderne & Cire Mate', category: 'Stylisme Coiffure', imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80' },
                { title: 'Ambiance Feutrée & Fauteuils Cuir', category: 'Le Salon', imageUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80' }
              ]).map((item: any, idx: number) => (
                <div key={idx} className="group rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                  <div className="aspect-[4/5] overflow-hidden bg-slate-100 relative">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-sm text-white text-[10px] font-bold">
                      {item.category}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <h4 className="text-xs font-bold text-slate-900 truncate">{item.title}</h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 06. NOTRE ÉQUIPE */}
      {section.type === 'team' && (
        <div className="py-16 sm:py-24 bg-white" style={{ backgroundColor: styles.bgColor || '#ffffff' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-widest" style={{ color: primaryColor }}>
                {settings.tagline || 'EXPERTS PASSIONNÉS'}
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {settings.heading || 'Rencontrez Nos Maîtres Artisans'}
              </h2>
              <p className="text-sm text-slate-500">
                {settings.description || 'Une équipe de coiffeurs et barbiers dévoués à la mise en valeur de votre personnalité.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {teamList.map((member: any, idx: number) => (
                <div key={member.id || idx} className="bg-slate-50/70 rounded-3xl p-6 border border-slate-200/80 text-center space-y-4 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-24 h-24 rounded-full overflow-hidden mx-auto ring-4 ring-white shadow-md">
                    <img
                      src={member.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80'}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{member.name}</h3>
                    <span className="text-xs font-semibold" style={{ color: primaryColor }}>
                      {member.role}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {member.bio || 'Passionné par la précision et les rituels de soin masculin.'}
                  </p>

                  <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                    {(member.specialties || ['Coupe Ciseaux', 'Rasage']).map((spec: string, sIdx: number) => (
                      <span key={sIdx} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                        {spec}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setSelectedStaff(member);
                      setBookingStep(3);
                    }}
                    className="w-full py-2.5 rounded-xl text-xs font-bold border border-slate-300 hover:border-amber-600 hover:bg-amber-50 text-slate-800 transition-colors"
                  >
                    Choisir {member.name.split(' ')[0]}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 07. TÉMOIGNAGES CLIENTS */}
      {section.type === 'testimonials' && (
        <div className="py-16 sm:py-24" style={{ backgroundColor: styles.bgColor || '#f8fafc' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-widest" style={{ color: primaryColor }}>
                {settings.tagline || 'AVIS CERTIFIÉS GOOGLE (4.9/5)'}
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {settings.heading || 'Ce que nos clients fidèles disent de nous'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(settings.items || [
                { author: 'Julien B.', role: 'Client régulier depuis 3 ans', content: 'Le rituel serviette chaude et massage crânien est une pure parenthèse de détente. Alexandre est un véritable artiste du ciseau.', rating: 5 },
                { author: 'Maxime D.', role: 'Rendez-vous mensuel', content: 'Un salon exceptionnel rue Royale. Coupe impeccable qui repousse parfaitement. Accueil chaleureux et café offert.', rating: 5 },
                { author: 'Antoine V.', role: 'Forfait Marié Prestige', content: 'Préparation le matin de mon mariage : prise en charge royale, taille de barbe au millimètre et sérénité totale !', rating: 5 }
              ]).map((t: any, idx: number) => (
                <div key={idx} className="bg-white p-7 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
                  <div className="flex gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                    « {t.content} »
                  </p>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{t.author}</div>
                      <div className="text-[11px] text-slate-400">{t.role}</div>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Vérifié
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 08. CALL TO ACTION / BANNIÈRE */}
      {section.type === 'cta_banner' && (
        <div 
          className="py-16 sm:py-20 text-white text-center"
          style={{ backgroundColor: styles.bgColor || '#18181b' }}
        >
          <div className="max-w-3xl mx-auto px-4 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">{settings.title || 'Envie d’une coupe parfaite ou d’un rasage d’exception ?'}</h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {settings.subtitle || 'Choisissez votre coiffeur préféré et confirmez votre réservation en moins de 2 minutes.'}
            </p>
            <button
              className="px-8 py-3.5 rounded-xl font-bold text-white text-xs sm:text-sm shadow-xl transition-transform hover:scale-105"
              style={{ backgroundColor: primaryColor }}
            >
              {settings.buttonText || 'Prendre rendez-vous en ligne'}
            </button>
          </div>
        </div>
      )}

      {/* 09. FOOTER & HORAIRES D'OUVERTURE DU SALON */}
      {(section.type === 'footer' || section.type === 'salon_footer') && (
        <footer 
          className="pt-16 pb-12 border-t border-slate-800 text-slate-400 text-xs"
          style={{ backgroundColor: styles.bgColor || '#0f172a' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-left">
              
              {/* Brand & Address */}
              <div className="md:col-span-5 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold" style={{ backgroundColor: primaryColor }}>
                    <Scissors className="w-4 h-4" />
                  </div>
                  <span className="text-lg font-black text-white">{settings.brandName || 'L’Atelier BARON'}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                  Salon de coiffure masculine et barbier traditionnel. Rituels de soin, serviettes chaudes et coupe de précision aux ciseaux.
                </p>
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-amber-500" />
                    <span>{settings.address || '18 Rue Royale, 75008 Paris'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-amber-500" />
                    <span>{settings.phone || '01 42 68 00 00'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-amber-500" />
                    <span>{settings.email || 'contact@latelier-baron.fr'}</span>
                  </div>
                </div>
              </div>

              {/* Opening Hours Table */}
              <div className="md:col-span-4 space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Horaires d'Ouverture</h4>
                <div className="space-y-1.5 text-xs">
                  {(settings.hours || [
                    { day: 'Lundi', hours: 'Fermé' },
                    { day: 'Mardi', hours: '09:00 - 19:30' },
                    { day: 'Mercredi', hours: '09:00 - 19:30' },
                    { day: 'Jeudi', hours: '09:00 - 20:00' },
                    { day: 'Vendredi', hours: '09:00 - 20:00' },
                    { day: 'Samedi', hours: '08:30 - 19:00' },
                    { day: 'Dimanche', hours: 'Fermé' }
                  ]).map((h: any, idx: number) => (
                    <div key={idx} className="flex justify-between border-b border-slate-800/80 pb-1">
                      <span className="text-slate-300">{h.day}</span>
                      <span className={h.hours === 'Fermé' ? 'text-rose-400 font-semibold' : 'text-slate-100 font-mono'}>
                        {h.hours}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Socials & Legal */}
              <div className="md:col-span-3 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Suivez le Salon</h4>
                <div className="flex gap-3">
                  <span className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer transition-colors">
                    <Instagram className="w-4 h-4" />
                  </span>
                  <span className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer transition-colors">
                    <Facebook className="w-4 h-4" />
                  </span>
                </div>
                <div className="pt-2 text-[11px] text-slate-500 space-y-1">
                  <div>Mentions Légales</div>
                  <div>Politique de Confidentialité</div>
                  <div>Règlement Général de Protection des Données</div>
                </div>
              </div>

            </div>

            <div className="pt-8 border-t border-slate-800/80 text-center text-[11px] text-slate-500">
              <p>{settings.copyright || '© 2026 L’Atelier BARON. Propulsé par HELPot Marketplace.'}</p>
            </div>
          </div>
        </footer>
      )}

      {/* 10. MODULE INTERACTIF DE RÉSERVATION EN 7 ÉTAPES */}
      {section.type === 'booking_engine' && (
        <div className="py-12 sm:py-20" style={{ backgroundColor: styles.bgColor || '#f8fafc' }}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            
            <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold border border-amber-200">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>Réservation en Temps Réel</span>
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {settings.heading || 'Réservez votre moment de soin'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                {settings.subtitle || 'Parcours fluide en 7 étapes sans acompte requis : confirmez votre créneau en 1 minute.'}
              </p>
            </div>

            {/* Main Interactive Booking Card */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
              
              {/* Stepper Progress Bar */}
              <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between text-xs border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-amber-500 text-slate-900 flex items-center justify-center font-black text-xs">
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

                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <span>Étape {bookingStep} sur 6</span>
                </div>
              </div>

              {/* Step Content */}
              <div className="p-6 sm:p-8">
                
                {/* STEP 1: SELECT SERVICE */}
                {bookingStep === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-base font-bold text-slate-900">Choisissez votre prestation :</h3>
                    <div className="grid grid-cols-1 gap-3">
                      {servicesList.map((srv) => (
                        <div
                          key={srv.id}
                          onClick={() => {
                            setSelectedService(srv);
                            setBookingStep(2);
                          }}
                          className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex items-center justify-between ${
                            selectedService?.id === srv.id
                              ? 'border-amber-600 bg-amber-50/60 ring-2 ring-amber-500/20'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold uppercase text-amber-700 bg-amber-100/60 px-2 py-0.5 rounded-full">
                              {srv.category_name}
                            </span>
                            <h4 className="text-sm font-bold text-slate-900">{srv.title}</h4>
                            <p className="text-xs text-slate-500">{srv.description}</p>
                          </div>
                          <div className="text-right flex-shrink-0 pl-4">
                            <div className="text-lg font-black text-slate-900">
                              {srv.price_starting_at || srv.price} {currencySymbol}
                            </div>
                            <span className="text-xs text-slate-400 font-medium">
                              {srv.duration || `${srv.duration_minutes || 45} min`}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 2: SELECT BARBER */}
                {bookingStep === 2 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900">Choisissez votre coiffeur / barbier :</h3>
                      <button onClick={() => setBookingStep(1)} className="text-xs text-slate-400 hover:text-slate-600">
                        Modifier la prestation
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Option Any */}
                      <div
                        onClick={() => {
                          setSelectedStaff({ id: 'any', name: 'Peu importe / Premier disponible' });
                          setBookingStep(3);
                        }}
                        className={`p-5 rounded-2xl border text-center cursor-pointer transition-all space-y-2 ${
                          selectedStaff?.id === 'any'
                            ? 'border-amber-600 bg-amber-50/60 ring-2 ring-amber-500/20'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                          <User className="w-6 h-6" />
                        </div>
                        <div className="text-xs font-bold text-slate-900">Peu importe</div>
                        <p className="text-[10px] text-slate-500">Premier coiffeur disponible</p>
                      </div>

                      {teamList.map((tm) => (
                        <div
                          key={tm.id}
                          onClick={() => {
                            setSelectedStaff(tm);
                            setBookingStep(3);
                          }}
                          className={`p-5 rounded-2xl border text-center cursor-pointer transition-all space-y-2 ${
                            selectedStaff?.id === tm.id
                              ? 'border-amber-600 bg-amber-50/60 ring-2 ring-amber-500/20'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <img
                            src={tm.avatar_url}
                            alt={tm.name}
                            className="w-14 h-14 rounded-full object-cover mx-auto ring-2 ring-amber-500/30"
                          />
                          <div className="text-xs font-bold text-slate-900">{tm.name}</div>
                          <p className="text-[10px] text-amber-700 font-semibold">{tm.role}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 3 & 4: DATE & TIME SLOTS */}
                {bookingStep === 3 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900">Sélectionnez votre date et créneau :</h3>
                      <button onClick={() => setBookingStep(2)} className="text-xs text-slate-400 hover:text-slate-600">
                        Modifier le coiffeur
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-2">Date souhaitée :</label>
                        <input
                          type="date"
                          value={selectedDate}
                          min="2026-11-30"
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full p-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:border-amber-600"
                        />
                        <p className="text-[11px] text-slate-400 mt-1">Salon ouvert du mardi au samedi.</p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-2">Créneaux disponibles :</label>
                        <div className="grid grid-cols-3 gap-2">
                          {availableSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedSlot(slot)}
                              className={`py-2 px-1 text-xs font-mono font-bold rounded-xl border transition-all ${
                                selectedSlot === slot
                                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-white'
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
                        disabled={!selectedSlot}
                        onClick={() => setBookingStep(5)}
                        className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
                      >
                        <span>Continuer vers mes coordonnées</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 5: CLIENT CONTACT INFO */}
                {bookingStep === 5 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900">Renseignez vos coordonnées :</h3>
                      <button onClick={() => setBookingStep(3)} className="text-xs text-slate-400 hover:text-slate-600">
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
                        <label className="block font-bold text-slate-700 mb-1">Nom & Prénom *</label>
                        <input
                          type="text"
                          placeholder="Alexandre Laurent"
                          value={clientInfo.name}
                          onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })}
                          className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:border-amber-600 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Téléphone portable *</label>
                        <input
                          type="tel"
                          placeholder="06 12 34 56 78"
                          value={clientInfo.phone}
                          onChange={(e) => setClientInfo({ ...clientInfo, phone: e.target.value })}
                          className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:border-amber-600 font-medium"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 mb-1">Adresse Email *</label>
                        <input
                          type="email"
                          placeholder="alexandre@exemple.fr"
                          value={clientInfo.email}
                          onChange={(e) => setClientInfo({ ...clientInfo, email: e.target.value })}
                          className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:border-amber-600 font-medium"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 mb-1">Remarques ou préférences (optionnel)</label>
                        <textarea
                          rows={2}
                          placeholder="Précisions sur votre coupe, premier rendez-vous, café noisette..."
                          value={clientInfo.notes}
                          onChange={(e) => setClientInfo({ ...clientInfo, notes: e.target.value })}
                          className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:border-amber-600"
                        />
                      </div>
                    </div>

                    {/* Summary box before submitting */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1.5">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>{selectedService?.title || servicesList[0].title}</span>
                        <span>{selectedService?.price_starting_at || servicesList[0].price_starting_at} {currencySymbol}</span>
                      </div>
                      <div className="flex justify-between text-slate-500 text-[11px]">
                        <span>Coiffeur : {selectedStaff?.name || 'Premier disponible'}</span>
                        <span>{selectedDate} à {selectedSlot || '14:00'} ({selectedService?.duration || '45 min'})</span>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-between items-center">
                      <span className="text-[11px] text-slate-400">Aucun paiement requis en ligne</span>
                      <button
                        type="button"
                        onClick={handleConfirmBooking}
                        disabled={bookingSubmitting}
                        className="px-7 py-3 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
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
                      <h3 className="text-2xl font-black text-slate-900">Rendez-vous Confirmé !</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Un SMS et un email de confirmation vous ont été envoyés.
                      </p>
                    </div>

                    <div className="max-w-md mx-auto p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
                      <div className="flex justify-between font-mono font-bold text-slate-900 pb-2 border-b border-slate-200">
                        <span>RÉFÉRENCE</span>
                        <span className="text-amber-700">{bookingSubmitted.reference}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Prestation :</span>
                        <span className="font-bold text-slate-800">{bookingSubmitted.service}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Coiffeur :</span>
                        <span className="font-bold text-slate-800">{bookingSubmitted.barber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Date & Heure :</span>
                        <span className="font-bold text-slate-800">{bookingSubmitted.date} à {bookingSubmitted.time}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Montant à régler sur place :</span>
                        <span className="font-bold text-slate-900">{bookingSubmitted.price} {currencySymbol}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setBookingStep(1);
                        setBookingSubmitted(null);
                        setSelectedSlot('');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                    >
                      Prendre un autre rendez-vous
                    </button>
                  </div>
                )}

              </div>
            </div>

          </div>
        </div>
      )}

      {/* Fallback for unknown or legacy sections */}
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
