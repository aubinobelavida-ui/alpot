'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Mail,
  Settings,
  LogOut,
  ExternalLink,
  Paintbrush,
  Plus,
  Pencil,
  Trash2,
  Search,
  Upload,
  CheckCircle2,
  X,
  TrendingUp,
  Euro,
  AlertTriangle,
  Bike,
  ChevronDown,
  ChevronUp,
  Menu,
  Save,
  ArrowLeft
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/client-upload';

export interface EcommerceOwnerDashboardProps {
  site: any;
  siteId: string;
  currentUser: any;
  onRefreshSite: () => Promise<void> | void;
  onLogout: () => void;
  onOpenVisualEditor: () => void;
}

type EcommerceTab = 'overview' | 'products' | 'orders' | 'customers' | 'leads' | 'settings';

function parseProductImage(p: any): string {
  if (p?.image && typeof p.image === 'string') return p.image;
  if (p?.image_url && typeof p.image_url === 'string') return p.image_url;
  if (Array.isArray(p?.images) && p.images[0]) return p.images[0];
  if (typeof p?.images_json === 'string' && p.images_json.trim()) {
    try {
      const parsed = JSON.parse(p.images_json);
      if (Array.isArray(parsed) && parsed[0]) return parsed[0];
    } catch {
      // ignore JSON parse error
    }
  }
  return '/images/fahrrad/slide-1.png';
}

const ORDER_STATUS_META: Record<string, { label: string; badgeCls: string }> = {
  PENDING: { label: 'En attente', badgeCls: 'bg-amber-100 text-amber-800 border-amber-200' },
  PAID: { label: 'Payée', badgeCls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  SHIPPED: { label: 'Expédiée', badgeCls: 'bg-sky-100 text-sky-800 border-sky-200' },
  DELIVERED: { label: 'Livrée', badgeCls: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  CANCELLED: { label: 'Annulée', badgeCls: 'bg-rose-100 text-rose-800 border-rose-200' }
};

const PRODUCT_CATEGORIES = ['E-Bikes', 'Mountainbikes', 'Gravel & Route', 'Trekking & City', 'Cargo & Famille', 'Accessoires'];

export default function EcommerceOwnerDashboard({
  site,
  siteId,
  currentUser,
  onRefreshSite,
  onLogout,
  onOpenVisualEditor
}: EcommerceOwnerDashboardProps) {
  const [activeTab, setActiveTab] = useState<EcommerceTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  };

  const currencySymbol =
    site?.globalTheme?.currency === 'USD'
      ? '$'
      : site?.globalTheme?.currency === 'GBP'
        ? '£'
        : site?.globalTheme?.currency === 'XOF'
          ? 'CFA'
          : '€';

  const brandName = site?.companyInfo?.brandName || site?.name?.split('—')[0]?.trim() || 'FAHRRAD FRANKE';
  const brandSubtitle = site?.companyInfo?.subtitle || 'E-BIKES & CYCLES PREMIUM';
  const logoUrl = site?.companyInfo?.logoUrl || '/images/fahrrad/franke-logo.png';

  const products: any[] = useMemo(() => site?.products || [], [site?.products]);
  const storeOrders: any[] = useMemo(() => site?.storeOrders || [], [site?.storeOrders]);
  const submissions: any[] = useMemo(() => site?.submissions || [], [site?.submissions]);

  // Derived KPIs
  const totalRevenue = useMemo(
    () =>
      storeOrders
        .filter((o) => o.status !== 'CANCELLED')
        .reduce((acc, o) => acc + Number(o.total_amount || 0), 0),
    [storeOrders]
  );

  const totalStockUnits = useMemo(
    () => products.reduce((acc, p) => acc + Math.max(0, Number(p.stock ?? 0)), 0),
    [products]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => Number(p.stock ?? 0) <= 5),
    [products]
  );

  const revenueByStatus = useMemo(() => {
    const map: Record<string, { count: number; amount: number }> = {
      PAID: { count: 0, amount: 0 },
      SHIPPED: { count: 0, amount: 0 },
      DELIVERED: { count: 0, amount: 0 },
      PENDING: { count: 0, amount: 0 },
      CANCELLED: { count: 0, amount: 0 }
    };
    for (const o of storeOrders) {
      const st = o.status || 'PAID';
      if (!map[st]) map[st] = { count: 0, amount: 0 };
      map[st].count += 1;
      map[st].amount += Number(o.total_amount || 0);
    }
    return map;
  }, [storeOrders]);

  // Derived Customer Directory
  const customers = useMemo(() => {
    const byEmail = new Map<string, any>();
    for (const o of storeOrders) {
      const key = String(o.customer_email || o.customer_name || o.id).toLowerCase();
      const prev = byEmail.get(key);
      const amt = o.status === 'CANCELLED' ? 0 : Number(o.total_amount || 0);
      if (prev) {
        prev.ordersCount += 1;
        prev.totalSpent += amt;
        if (o.created_at > prev.lastOrderDate) {
          prev.lastOrderDate = o.created_at;
        }
      } else {
        byEmail.set(key, {
          name: o.customer_name || 'Client',
          email: o.customer_email || '-',
          phone: o.customer_phone || '-',
          address: o.shipping_address || '-',
          ordersCount: 1,
          totalSpent: amt,
          lastOrderDate: o.created_at || ''
        });
      }
    }
    return Array.from(byEmail.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [storeOrders]);

  // Products CRUD State
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('ALL');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [savingProducts, setSavingProducts] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [prodForm, setProdForm] = useState({
    title: '',
    category_name: 'E-Bikes',
    price: '',
    compare_price: '',
    stock: '10',
    sku: '',
    description: '',
    image: '/images/fahrrad/slide-1.png',
    is_featured: true
  });

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = prodCatFilter === 'ALL' || (p.category_name || '').toLowerCase() === prodCatFilter.toLowerCase();
      const q = prodSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        (p.title || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.category_name || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, prodCatFilter, prodSearch]);

  const openAddProductModal = () => {
    setEditingProductId(null);
    setProdForm({
      title: '',
      category_name: 'E-Bikes',
      price: '2499.00',
      compare_price: '2899.00',
      stock: '8',
      sku: `FF-${Math.floor(100 + Math.random() * 899)}`,
      description: '',
      image: '/images/fahrrad/slide-1.png',
      is_featured: true
    });
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (prod: any) => {
    setEditingProductId(prod.id);
    setProdForm({
      title: prod.title || '',
      category_name: prod.category_name || 'E-Bikes',
      price: String(prod.price ?? ''),
      compare_price: prod.compare_price != null ? String(prod.compare_price) : '',
      stock: String(prod.stock ?? 5),
      sku: prod.sku || '',
      description: prod.description || '',
      image: parseProductImage(prod),
      is_featured: Boolean(prod.is_featured)
    });
    setIsProductModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const { url } = await uploadMediaFile(file, { siteId });
      setProdForm((prev) => ({ ...prev, image: url }));
      showToast('Photo produit enregistrée dans Turso Cloud');
    } catch (err: any) {
      showToast(err?.message || 'Erreur lors de l’envoi de la photo');
    } finally {
      setUploadingImage(false);
    }
  };

  const persistProductsList = async (nextList: any[], successMsg: string) => {
    setSavingProducts(true);
    try {
      const payloadProducts = nextList.map((p) => {
        const img = parseProductImage(p);
        return {
          id: p.id,
          title: p.title,
          slug: p.slug,
          description: p.description || '',
          price: Number(p.price || 0),
          compare_price: p.compare_price != null && p.compare_price !== '' ? Number(p.compare_price) : null,
          sku: p.sku || '',
          stock: Number(p.stock ?? 0),
          images: img ? [img] : [],
          category_name: p.category_name || 'E-Bikes',
          is_featured: p.is_featured ? 1 : 0
        };
      });

      const res = await fetch(`/api/sites/${siteId}/business-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: payloadProducts })
      });
      if (!res.ok) throw new Error('Échec sauvegarde catalogue');
      await onRefreshSite();
      showToast(successMsg);
    } catch (err: any) {
      showToast(err?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSavingProducts(false);
    }
  };

  const handleSaveProductModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.title.trim()) return;

    const updatedItem = {
      id: editingProductId || `prod-${siteId}-${Date.now()}`,
      title: prodForm.title.trim(),
      category_name: prodForm.category_name,
      price: Number(prodForm.price || 0),
      compare_price: prodForm.compare_price ? Number(prodForm.compare_price) : null,
      stock: Number(prodForm.stock || 0),
      sku: prodForm.sku.trim(),
      description: prodForm.description.trim(),
      images: [prodForm.image || '/images/fahrrad/slide-1.png'],
      is_featured: prodForm.is_featured ? 1 : 0
    };

    const nextList = editingProductId
      ? products.map((p) => (p.id === editingProductId ? { ...p, ...updatedItem } : p))
      : [updatedItem, ...products];

    setIsProductModalOpen(false);
    await persistProductsList(
      nextList,
      editingProductId ? 'Produit mis à jour & synchronisé' : 'Nouveau vélo ajouté au catalogue'
    );
  };

  const handleDeleteProduct = async (productId: string) => {
    const nextList = products.filter((p) => p.id !== productId);
    await persistProductsList(nextList, 'Produit supprimé du catalogue');
  };

  // Orders Management State
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('ALL');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'ALL') return storeOrders;
    return storeOrders.filter((o) => (o.status || 'PAID') === orderStatusFilter);
  }, [storeOrders, orderStatusFilter]);

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`/api/sites/${siteId}/data`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: nextStatus })
      });
      if (!res.ok) throw new Error('Erreur mise à jour commande');
      await onRefreshSite();
      showToast(`Commande passée en statut « ${ORDER_STATUS_META[nextStatus]?.label || nextStatus} »`);
    } catch (err: any) {
      showToast(err?.message || 'Impossible de modifier le statut');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Store Settings Form
  const [settingsForm, setSettingsForm] = useState({
    brandName: site?.companyInfo?.brandName || brandName,
    subtitle: site?.companyInfo?.subtitle || brandSubtitle,
    phone: site?.companyInfo?.phone || '+33 1 84 60 22 90',
    email: site?.companyInfo?.email || 'contact@fahrrad-franke.fr',
    address: site?.companyInfo?.address || '48 Avenue de la République, 75011 Paris'
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updatedCompanyInfo = {
        ...(site?.companyInfo || {}),
        ...settingsForm
      };
      const res = await fetch(`/api/sites/${siteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyInfo: updatedCompanyInfo })
      });
      if (!res.ok) throw new Error('Erreur sauvegarde paramètres');
      await onRefreshSite();
      showToast('Paramètres boutique enregistrés');
    } catch (err: any) {
      showToast(err?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSavingSettings(false);
    }
  };

  const navItems: Array<{ id: EcommerceTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Vue d’ensemble', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Produits & Stocks', icon: <Package className="w-4 h-4" />, badge: products.length },
    { id: 'orders', label: 'Commandes', icon: <ShoppingCart className="w-4 h-4" />, badge: storeOrders.length },
    { id: 'customers', label: 'Clients', icon: <Users className="w-4 h-4" />, badge: customers.length },
    { id: 'leads', label: 'Newsletter & Leads', icon: <Mail className="w-4 h-4" />, badge: submissions.length },
    { id: 'settings', label: 'Paramètres Boutique', icon: <Settings className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B131E] text-white border border-amber-500/40 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* SIDEBAR DESKTOP */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0B131E] text-slate-200 flex flex-col border-r border-slate-800 transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 p-1.5 flex items-center justify-center shrink-0">
              <img src={logoUrl} alt={brandName} className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black tracking-wide text-white uppercase truncate">{brandName}</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#F59E0B] truncate">
                Espace E-Commerce
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#F28611] text-white shadow-md shadow-orange-950/40'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      active ? 'bg-black/20 text-white' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={onOpenVisualEditor}
            className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Paintbrush className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>Éditeur Visuel</span>
          </button>
          <a
            href={`/sites/${site?.subdomain_slug || 'fahrrad-franke'}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Voir la Boutique</span>
          </a>
          <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 px-1">
            <Link href="/dashboard" className="hover:text-white flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" />
              <span>Mes sites</span>
            </Link>
            <button type="button" onClick={onLogout} className="hover:text-rose-400 flex items-center gap-1 cursor-pointer">
              <LogOut className="w-3 h-3" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-900">
                {navItems.find((i) => i.id === activeTab)?.label}
              </h1>
              <p className="text-[11px] text-slate-500">
                Boutique {brandName} • {currentUser?.email || 'Espace Propriétaire'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={openAddProductModal}
              className="px-3.5 py-2 rounded-xl bg-[#F28611] hover:bg-orange-600 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Ajouter un vélo</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Chiffre d’affaires</span>
                    <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#F28611] flex items-center justify-center">
                      <Euro className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-slate-950">
                    {totalRevenue.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                  </div>
                  <p className="text-[11px] text-emerald-600 font-semibold">Synchronisé Turso Cloud</p>
                </div>

                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Commandes Boutique</span>
                    <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-slate-950">{storeOrders.length}</div>
                  <p className="text-[11px] text-slate-500 font-medium">{customers.length} clients uniques</p>
                </div>

                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Catalogue & Stocks</span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <Bike className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-slate-950">{products.length} modèles</div>
                  <p className="text-[11px] text-slate-500 font-medium">{totalStockUnits} unités en entrepôt</p>
                </div>

                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Inscrits & Leads</span>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Mail className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-slate-950">{submissions.length}</div>
                  <p className="text-[11px] text-slate-500 font-medium">Newsletter & demandes SAV</p>
                </div>
              </div>

              {/* 3 Tables on one row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Col 1: Recent Orders */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900">Commandes récentes</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-[11px] font-bold text-[#F28611] hover:underline cursor-pointer"
                    >
                      Tout voir
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left text-slate-400 border-b border-slate-100">
                          <th className="pb-2 font-bold">Client</th>
                          <th className="pb-2 font-bold">Statut</th>
                          <th className="pb-2 font-bold text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {storeOrders.slice(0, 5).map((o) => {
                          const meta = ORDER_STATUS_META[o.status || 'PAID'] || ORDER_STATUS_META.PAID;
                          return (
                            <tr key={o.id}>
                              <td className="py-2.5 pr-2">
                                <div className="font-bold text-slate-900 truncate max-w-[120px]">{o.customer_name}</div>
                                <div className="text-[10px] font-mono text-slate-400">{o.order_number}</div>
                              </td>
                              <td className="py-2.5">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeCls}`}>
                                  {meta.label}
                                </span>
                              </td>
                              <td className="py-2.5 text-right font-black text-slate-900">
                                {Number(o.total_amount || 0).toFixed(0)} {currencySymbol}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Col 2: Stock Watch */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900">Alertes & Stocks faibles</h3>
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left text-slate-400 border-b border-slate-100">
                          <th className="pb-2 font-bold">Modèle</th>
                          <th className="pb-2 font-bold text-right">Stock</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(lowStockProducts.length > 0 ? lowStockProducts : products).slice(0, 5).map((p) => (
                          <tr key={p.id}>
                            <td className="py-2.5 pr-2 font-semibold text-slate-800 truncate max-w-[180px]">
                              {p.title}
                            </td>
                            <td className="py-2.5 text-right">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                  Number(p.stock ?? 0) <= 3
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                {p.stock ?? 0} u.
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Col 3: Revenue Breakdown by Status */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900">Revenus par statut</h3>
                    <TrendingUp className="w-4 h-4 text-[#F28611]" />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left text-slate-400 border-b border-slate-100">
                          <th className="pb-2 font-bold">Statut</th>
                          <th className="pb-2 font-bold text-center">Nb</th>
                          <th className="pb-2 font-bold text-right">Montant</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {Object.entries(revenueByStatus).map(([stKey, info]) => {
                          const meta = ORDER_STATUS_META[stKey] || ORDER_STATUS_META.PAID;
                          return (
                            <tr key={stKey}>
                              <td className="py-2.5">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeCls}`}>
                                  {meta.label}
                                </span>
                              </td>
                              <td className="py-2.5 text-center font-bold text-slate-600">{info.count}</td>
                              <td className="py-2.5 text-right font-black text-slate-900">
                                {info.amount.toLocaleString('fr-FR', { minimumFractionDigits: 0 })} {currencySymbol}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS MANAGER */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Rechercher un vélo par nom, SKU ou catégorie..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#F28611]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {['ALL', ...PRODUCT_CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProdCatFilter(cat)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                        prodCatFilter === cat
                          ? 'bg-[#0B131E] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat === 'ALL' ? 'Tous' : cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between"
                  >
                    <div className="relative aspect-[16/10] bg-slate-100">
                      <img
                        src={parseProductImage(prod)}
                        alt={prod.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#0B131E]/90 text-white">
                        {prod.category_name}
                      </span>
                      <span
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          Number(prod.stock ?? 0) > 0 ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                        }`}
                      >
                        Stock : {prod.stock ?? 0}
                      </span>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-mono text-slate-400">{prod.sku || 'SANS SKU'}</div>
                        <h4 className="text-sm font-black text-slate-900 line-clamp-2">{prod.title}</h4>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1">{prod.description}</p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-base font-black text-slate-950">
                            {Number(prod.price || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                          </span>
                          {Number(prod.compare_price || 0) > Number(prod.price || 0) && (
                            <span className="text-xs text-slate-400 line-through ml-1.5">
                              {Number(prod.compare_price).toFixed(0)} {currencySymbol}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProductModal(prod)}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                            title="Modifier"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={savingProducts}
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            title="Supprimer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: STORE ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 bg-white p-3.5 rounded-2xl border border-slate-200">
                {['ALL', 'PAID', 'PENDING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      orderStatusFilter === st ? 'bg-[#0B131E] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st === 'ALL' ? `Toutes (${storeOrders.length})` : ORDER_STATUS_META[st]?.label || st}
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-left text-slate-500">
                      <tr>
                        <th className="py-3.5 px-4 font-extrabold">Commande</th>
                        <th className="py-3.5 px-4 font-extrabold">Client & Livraison</th>
                        <th className="py-3.5 px-4 font-extrabold">Total</th>
                        <th className="py-3.5 px-4 font-extrabold">Statut</th>
                        <th className="py-3.5 px-4 font-extrabold text-right">Détails</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((order) => {
                        const isExpanded = expandedOrderId === order.id;
                        let parsedItems: any[] = [];
                        try {
                          parsedItems = JSON.parse(order.items_json || '[]');
                        } catch {}
                        const meta = ORDER_STATUS_META[order.status || 'PAID'] || ORDER_STATUS_META.PAID;

                        return (
                          <React.Fragment key={order.id}>
                            <tr className="hover:bg-slate-50/70">
                              <td className="py-3.5 px-4">
                                <div className="font-mono font-bold text-slate-900">{order.order_number}</div>
                                <div className="text-[11px] text-slate-400">
                                  {order.created_at ? new Date(order.created_at).toLocaleDateString('fr-FR') : 'Récente'}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-slate-900">{order.customer_name}</div>
                                <div className="text-[11px] text-slate-500">{order.customer_email}</div>
                                <div className="text-[11px] text-slate-400 truncate max-w-xs">{order.shipping_address}</div>
                              </td>
                              <td className="py-3.5 px-4 font-black text-slate-950">
                                {Number(order.total_amount || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                              </td>
                              <td className="py-3.5 px-4">
                                <select
                                  value={order.status || 'PAID'}
                                  disabled={updatingOrderId === order.id}
                                  onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border outline-none cursor-pointer ${meta.badgeCls}`}
                                >
                                  {Object.entries(ORDER_STATUS_META).map(([k, m]) => (
                                    <option key={k} value={k}>
                                      {m.label}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <span>{parsedItems.length} article(s)</span>
                                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                </button>
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr className="bg-slate-50">
                                <td colSpan={5} className="p-4">
                                  <div className="space-y-2">
                                    <div className="text-[11px] font-bold uppercase text-slate-500">
                                      Détail des articles commandés ({order.payment_method || 'CB'})
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                      {parsedItems.map((item: any, idx: number) => (
                                        <div
                                          key={idx}
                                          className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200"
                                        >
                                          <div className="flex items-center gap-2.5 min-w-0">
                                            {item.image && (
                                              <img src={item.image} alt={item.title} className="w-10 h-10 rounded-lg object-cover" />
                                            )}
                                            <div className="min-w-0">
                                              <div className="font-bold text-slate-900 truncate">{item.title}</div>
                                              <div className="text-[11px] text-slate-500">Qté : {item.quantity || 1}</div>
                                            </div>
                                          </div>
                                          <div className="font-black text-slate-900 shrink-0 pl-2">
                                            {(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)} {currencySymbol}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-left text-slate-500">
                    <tr>
                      <th className="py-3.5 px-4 font-extrabold">Client</th>
                      <th className="py-3.5 px-4 font-extrabold">Coordonnées</th>
                      <th className="py-3.5 px-4 font-extrabold">Adresse</th>
                      <th className="py-3.5 px-4 font-extrabold text-center">Commandes</th>
                      <th className="py-3.5 px-4 font-extrabold text-right">Total dépensé</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map((c, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-bold text-slate-900">{c.name}</td>
                        <td className="py-3.5 px-4">
                          <div className="text-slate-700">{c.email}</div>
                          <div className="text-[11px] text-slate-400">{c.phone}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">{c.address}</td>
                        <td className="py-3.5 px-4 text-center font-bold">{c.ordersCount}</td>
                        <td className="py-3.5 px-4 text-right font-black text-slate-950">
                          {c.totalSpent.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: NEWSLETTER & LEADS */}
          {activeTab === 'leads' && (
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-left text-slate-500">
                    <tr>
                      <th className="py-3.5 px-4 font-extrabold">Type</th>
                      <th className="py-3.5 px-4 font-extrabold">Contact</th>
                      <th className="py-3.5 px-4 font-extrabold">Message / Détail</th>
                      <th className="py-3.5 px-4 font-extrabold text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {submissions.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-10 text-center text-slate-400">
                          Aucune inscription newsletter ou demande de contact pour le moment.
                        </td>
                      </tr>
                    ) : (
                      submissions.map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                                sub.form_type === 'newsletter'
                                  ? 'bg-orange-100 text-orange-800'
                                  : 'bg-sky-100 text-sky-800'
                              }`}
                            >
                              {sub.form_type || 'contact'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">{sub.sender_name || sub.sender_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.sender_email}</div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 max-w-md">{sub.message}</td>
                          <td className="py-3.5 px-4 text-right text-slate-400">
                            {sub.created_at ? new Date(sub.created_at).toLocaleDateString('fr-FR') : '-'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: STORE SETTINGS */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl border border-slate-200 p-6 max-w-2xl space-y-4">
              <h3 className="text-base font-black text-slate-900">Identité & Coordonnées Boutique</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nom de la boutique</label>
                  <input
                    type="text"
                    value={settingsForm.brandName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Sous-titre / Baseline</label>
                  <input
                    type="text"
                    value={settingsForm.subtitle}
                    onChange={(e) => setSettingsForm({ ...settingsForm, subtitle: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Téléphone</label>
                  <input
                    type="text"
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email SAV</label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Adresse magasin & atelier</label>
                  <input
                    type="text"
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingSettings}
                className="px-6 py-2.5 rounded-xl bg-[#0B131E] hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#F59E0B]" />
                <span>{savingSettings ? 'Enregistrement...' : 'Enregistrer les modifications'}</span>
              </button>
            </form>
          )}
        </main>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col">
            <div className="px-5 py-4 bg-[#0B131E] text-white flex items-center justify-between">
              <span className="text-sm font-black">
                {editingProductId ? 'Modifier le produit' : 'Ajouter un vélo au catalogue'}
              </span>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 rounded-full bg-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProductModal} className="p-5 space-y-3.5 overflow-y-auto text-xs">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <img
                  src={prodForm.image || '/images/fahrrad/slide-1.png'}
                  alt="Aperçu"
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                />
                <div className="flex-1 space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B131E] text-white font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>{uploadingImage ? 'Import...' : 'Importer photo (Turso)'}</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  <input
                    type="text"
                    value={prodForm.image}
                    onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                    placeholder="Ou coller URL image..."
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nom du modèle *</label>
                <input
                  type="text"
                  required
                  value={prodForm.title}
                  onChange={(e) => setProdForm({ ...prodForm, title: e.target.value })}
                  placeholder="Ex: KTM Macina Style 820 XL"
                  className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Catégorie</label>
                  <select
                    value={prodForm.category_name}
                    onChange={(e) => setProdForm({ ...prodForm, category_name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white outline-none focus:border-[#F28611]"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">SKU</label>
                  <input
                    type="text"
                    value={prodForm.sku}
                    onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Prix (€) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Prix barré (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={prodForm.compare_price}
                    onChange={(e) => setProdForm({ ...prodForm, compare_price: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Stock</label>
                  <input
                    type="number"
                    value={prodForm.stock}
                    onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                />
              </div>

              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.is_featured}
                  onChange={(e) => setProdForm({ ...prodForm, is_featured: e.target.checked })}
                  className="w-4 h-4 accent-[#F28611]"
                />
                <span>Mettre en avant sur la page d’accueil</span>
              </label>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingProducts}
                  className="px-5 py-2 rounded-xl bg-[#F28611] hover:bg-orange-600 text-white font-extrabold cursor-pointer"
                >
                  {savingProducts ? 'Enregistrement...' : editingProductId ? 'Mettre à jour' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
