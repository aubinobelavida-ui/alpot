'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Sparkles, 
  ShoppingBag, 
  User, 
  LayoutDashboard, 
  ShieldAlert, 
  LogOut, 
  Menu, 
  X,
  Search,
  ChevronDown,
  Globe,
  Settings,
  ArrowRight
} from 'lucide-react';
import { getLocalCart } from '@/lib/cart';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  // Hide Navbar completely on private client/owner spaces, editor, onboarding, and generated sites
  const isPrivateSpace = 
    pathname?.startsWith('/dashboard') || 
    pathname?.startsWith('/editor') || 
    pathname?.startsWith('/onboarding') || 
    pathname?.startsWith('/sites') || 
    pathname?.startsWith('/preview');

  if (isPrivateSpace) {
    return null;
  }

  const [user, setUser] = useState<{ fullName: string; role: string; email: string } | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Fetch current user and cart items count
  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth');
      const data = await res.json();
      if (data.authenticated) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  };

  const updateCart = () => {
    const items = getLocalCart();
    setCartCount(items.length);
  };

  useEffect(() => {
    checkAuth();
    updateCart();

    const handleCartEvent = () => updateCart();
    window.addEventListener('cart-updated', handleCartEvent);
    return () => window.removeEventListener('cart-updated', handleCartEvent);
  }, [pathname]);

  // Close user dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' })
    });
    setUser(null);
    router.push('/');
    router.refresh();
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?q=${encodeURIComponent(searchQuery.trim())}#catalogue`);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Do not show full marketplace navbar inside the visual editor
  if (pathname.startsWith('/editor/')) return null;

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80 transition-all shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* ================= ZONE GAUCHE : IDENTITÉ ET LOGO ================= */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 group shrink-0">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
                  HELP<span className="text-blue-600 font-extrabold">ot</span>
                </span>
                <span className="text-[10px] tracking-widest uppercase font-bold text-slate-400 -mt-0.5">
                  Marketplace & Studio
                </span>
              </div>
            </Link>
          </div>

          {/* ================= ZONE CENTRALE : NAVIGATION PRINCIPALE ================= */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2">
            <Link 
              href="/" 
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                pathname === '/' 
                  ? 'text-blue-600 bg-blue-50/80 font-bold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              Accueil
            </Link>
            <Link 
              href="/#categories" 
              className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-all"
            >
              Catégories
            </Link>
            <Link 
              href="/#catalogue" 
              className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-all"
            >
              Templates & Thèmes
            </Link>
            <Link 
              href="/#avantages" 
              className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-all"
            >
              Comment ça marche
            </Link>
          </nav>

          {/* ================= ZONE DROITE : RECHERCHE + PANIER + PROFIL ================= */}
          <div className="flex items-center gap-3 shrink-0">
            
            {/* Barre de recherche compacte */}
            <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative group">
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-44 lg:w-56 focus:w-72 bg-slate-100/80 hover:bg-slate-100 focus:bg-white text-sm text-slate-800 rounded-full pl-9 pr-8 py-2 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-300 outline-none"
              />
              <Search className="w-4 h-4 text-slate-400 group-focus-within:text-blue-600 absolute left-3 pointer-events-none transition-colors" />
              <div className="absolute right-2.5 hidden group-focus-within:flex items-center">
                <kbd className="text-[10px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded font-mono font-medium">↵</kbd>
              </div>
            </form>

            {/* Bouton Panier */}
            <Link 
              href="/cart"
              className="relative p-2.5 rounded-xl hover:bg-slate-100 text-slate-700 transition-colors"
              title="Mon panier"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white rounded-full text-[11px] font-black flex items-center justify-center animate-pulse shadow-sm shadow-blue-500/30">
                  {cartCount}
                </span>
              )}
            </Link>

            <div className="h-6 w-px bg-slate-200 hidden sm:block" />

            {/* Menu Utilisateur Connecté OU Boutons de Connexion */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 transition-all cursor-pointer group"
                  aria-expanded={isUserMenuOpen}
                >
                  {/* Avatar avec initiales */}
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 text-white font-black text-xs flex items-center justify-center shadow-sm">
                    {getInitials(user.fullName)}
                  </div>
                  
                  {/* Nom & Rôle */}
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-900 leading-tight max-w-[120px] lg:max-w-[150px] truncate">
                      {user.fullName}
                    </span>
                    <span className="text-[10px] font-semibold text-blue-600 leading-tight">
                      {user.role === 'ADMIN' ? 'Administrateur' : 'Espace Client'}
                    </span>
                  </div>

                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu Élégant */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    
                    {/* Header Profil */}
                    <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                          {getInitials(user.fullName)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {user.fullName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">
                          {user.role === 'ADMIN' ? '👑 Administrateur' : '✨ Compte Pro'}
                        </span>
                      </div>
                    </div>

                    {/* Liens du Menu */}
                    <div className="py-1">
                      <Link
                        href="/dashboard"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-blue-50/70 hover:text-blue-600 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-blue-600" />
                        <span>Mon Tableau de bord</span>
                      </Link>

                      <Link
                        href="/cart"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <ShoppingBag className="w-4 h-4 text-slate-400" />
                          <span>Mon Panier</span>
                        </div>
                        {cartCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">
                            {cartCount}
                          </span>
                        )}
                      </Link>

                      {user.role === 'ADMIN' && (
                        <Link
                          href="/admin"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-amber-700 hover:bg-amber-50 transition-colors"
                        >
                          <ShieldAlert className="w-4 h-4 text-amber-600" />
                          <span>Back-Office Admin</span>
                        </Link>
                      )}
                    </div>

                    {/* Déconnexion */}
                    <div className="pt-1 border-t border-slate-100">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4 text-red-500" />
                        <span>Se déconnecter</span>
                      </button>
                    </div>

                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600 px-3.5 py-2 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>Connexion</span>
                </Link>
                <Link
                  href="/#catalogue"
                  className="hidden sm:inline-flex items-center gap-2 text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl shadow-sm shadow-blue-500/20 hover:shadow-md transition-all"
                >
                  <span>Découvrir</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            {/* Bouton Menu Mobile */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Ouvrir le menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* ================= MENU MOBILE TÉLÉPHONE ================= */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white/98 backdrop-blur-md px-4 pt-3 pb-6 space-y-3 shadow-lg">
          <form onSubmit={handleSearchSubmit} className="relative mb-3">
            <input
              type="text"
              placeholder="Rechercher un modèle, un métier..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 text-sm rounded-xl pl-10 pr-4 py-2.5 border border-slate-200 outline-none focus:border-blue-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          </form>

          {user && (
            <div className="p-3 bg-blue-50/60 rounded-xl flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-xs flex items-center justify-center">
                {getInitials(user.fullName)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{user.fullName}</p>
                <p className="text-xs text-blue-600 font-medium">Espace Personnel</p>
              </div>
            </div>
          )}

          <Link 
            href="/" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="block py-2 text-base font-semibold text-slate-700 hover:text-blue-600"
          >
            Accueil
          </Link>
          <Link 
            href="/#categories" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="block py-2 text-base font-semibold text-slate-700 hover:text-blue-600"
          >
            Catégories de métiers
          </Link>
          <Link 
            href="/#catalogue" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="block py-2 text-base font-semibold text-slate-700 hover:text-blue-600"
          >
            Tous les templates
          </Link>
          <Link 
            href="/#avantages" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="block py-2 text-base font-semibold text-slate-700 hover:text-blue-600"
          >
            Comment ça marche
          </Link>
          <Link 
            href="/cart" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center justify-between py-2 text-base font-semibold text-slate-700 hover:text-blue-600"
          >
            <span>Mon panier</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
              {cartCount}
            </span>
          </Link>

          <div className="pt-3 border-t border-slate-200">
            {user ? (
              <div className="space-y-2">
                <Link 
                  href="/dashboard" 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-2.5 px-3 bg-slate-900 text-white rounded-xl text-sm font-bold"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Mon Tableau de bord</span>
                </Link>
                {user.role === 'ADMIN' && (
                  <Link 
                    href="/admin" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 py-2 px-3 bg-amber-50 text-amber-700 rounded-xl text-sm font-semibold border border-amber-200"
                  >
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    <span>Back-Office Administrateur</span>
                  </Link>
                )}
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full py-2 px-3 text-red-600 text-sm font-semibold hover:bg-red-50 rounded-xl transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Se déconnecter</span>
                </button>
              </div>
            ) : (
              <Link 
                href="/login" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center py-2.5 px-4 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-sm"
              >
                Se connecter / Créer un compte
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
