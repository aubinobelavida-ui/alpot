'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Award,
  Tag,
  ShoppingCart,
  FileText,
  Star,
  ShoppingBag,
  Percent,
  MessageCircle,
  BookOpen,
  FileCode,
  Truck,
  Settings,
  Trash2,
  Users,
  Mail,
  LogOut,
  ExternalLink,
  Paintbrush,
  CheckCircle2,
  Menu,
  X,
  ArrowLeft
} from 'lucide-react';
import {
  getDefaultEcommerceSuite,
  formatStoreCurrency,
  type EcommerceSuiteData,
  type EcomTrashEntityType
} from '@/lib/ecommerce-suite';
import OverviewTab from './ecommerce/OverviewTab';
import { ProductsView, CategoriesView, BrandsView, TagsView } from './ecommerce/CatalogTabs';
import { OrdersView, InvoicesQuotesView, ReviewsView, AbandonedCartsView, CouponsView } from './ecommerce/SalesTabs';
import { ChatInboxView, BlogManagerView, StorePagesView } from './ecommerce/ContentChatTabs';
import { ShippingView, SettingsView, TrashView } from './ecommerce/LogisticsSettingsTrashTabs';

export interface EcommerceOwnerDashboardProps {
  site: any;
  siteId: string;
  currentUser: any;
  onRefreshSite: () => Promise<void> | void;
  onLogout: () => void;
  onOpenVisualEditor: () => void;
}

export type EcommerceNavTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'brands'
  | 'tags'
  | 'orders'
  | 'invoices'
  | 'reviews'
  | 'abandoned'
  | 'coupons'
  | 'customers'
  | 'chat'
  | 'blog'
  | 'pages'
  | 'leads'
  | 'shipping'
  | 'settings'
  | 'trash';

export default function EcommerceOwnerDashboard({
  site,
  siteId,
  currentUser,
  onRefreshSite,
  onLogout,
  onOpenVisualEditor
}: EcommerceOwnerDashboardProps) {
  const [activeTab, setActiveTab] = useState<EcommerceNavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const [suite, setSuite] = useState<EcommerceSuiteData>(() =>
    site?.ecommerceSuite || getDefaultEcommerceSuite(site?.companyInfo)
  );
  const [reviews, setReviews] = useState<any[]>(site?.reviews || []);
  const [pages, setPages] = useState<any[]>([]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  }, []);

  const fetchEcommerceSuite = useCallback(async () => {
    try {
      const res = await fetch(`/api/sites/${siteId}/ecommerce`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setSuite({
        categories: data.categories || [],
        brands: data.brands || [],
        tags: data.tags || [],
        invoices: data.invoices || [],
        coupons: data.coupons || [],
        abandonedCarts: data.abandonedCarts || [],
        chatThreads: data.chatThreads || [],
        blogPosts: data.blogPosts || [],
        shippingMethods: data.shippingMethods || [],
        storeSettings: data.storeSettings || getDefaultEcommerceSuite(site?.companyInfo).storeSettings,
        trash: data.trash || []
      });
      if (Array.isArray(data.reviews)) setReviews(data.reviews);
      if (Array.isArray(data.pages)) setPages(data.pages);
    } catch {}
  }, [siteId, site?.companyInfo]);

  useEffect(() => {
    fetchEcommerceSuite();
  }, [fetchEcommerceSuite]);

  const brandName = site?.companyInfo?.brandName || site?.name?.split('—')[0]?.trim() || 'CYCLE STORE';
  const logoUrl = site?.companyInfo?.logoUrl || '/images/fahrrad/cycle-store-logo.svg';
  const currency = suite.storeSettings?.currency || site?.globalTheme?.currency || 'EUR';
  const currencyPosition = suite.storeSettings?.currencyPosition || 'after';
  const subdomain = site?.subdomain_slug || 'cycle-store';

  const products: any[] = useMemo(() => site?.products || [], [site?.products]);
  const storeOrders: any[] = useMemo(() => site?.storeOrders || [], [site?.storeOrders]);
  const submissions: any[] = useMemo(() => site?.submissions || [], [site?.submissions]);

  const customers = useMemo(() => {
    const byEmail = new Map<string, any>();
    for (const o of storeOrders) {
      const key = String(o.customer_email || o.customer_name || o.id).toLowerCase();
      const prev = byEmail.get(key);
      const amt = o.status === 'CANCELLED' ? 0 : Number(o.total_amount || 0);
      if (prev) {
        prev.ordersCount += 1;
        prev.totalSpent += amt;
      } else {
        byEmail.set(key, {
          name: o.customer_name || 'Client',
          email: o.customer_email || '-',
          phone: o.customer_phone || '-',
          address: o.shipping_address || '-',
          ordersCount: 1,
          totalSpent: amt
        });
      }
    }
    return Array.from(byEmail.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [storeOrders]);

  const saveSuitePartial = async (partial: Partial<EcommerceSuiteData> & { companyInfo?: any }, successMsg?: string) => {
    setSuite((prev) => ({ ...prev, ...partial }));
    try {
      const res = await fetch(`/api/sites/${siteId}/ecommerce`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partial)
      });
      if (!res.ok) throw new Error('Erreur sauvegarde cloud');
      await fetchEcommerceSuite();
      if (partial.storeSettings || partial.companyInfo) {
        await onRefreshSite();
      }
      if (successMsg) showToast(successMsg);
    } catch (err: any) {
      showToast(err?.message || 'Erreur sauvegarde');
    }
  };

  const pushToTrash = async (entityType: EcomTrashEntityType, label: string, payload: any, remainingPartial: Partial<EcommerceSuiteData>, msg: string) => {
    const nextTrash = [
      { id: `tr-${Date.now()}`, entityType, label, deletedAt: new Date().toISOString(), payload },
      ...(suite.trash || [])
    ];
    await saveSuitePartial({ ...remainingPartial, trash: nextTrash }, msg);
  };

  const handleSaveProducts = async (nextList: any[], msg: string) => {
    try {
      const payloadProducts = nextList.map((p) => {
        let imgs = p.images;
        if (!Array.isArray(imgs)) {
          try {
            imgs = typeof p.images_json === 'string' ? JSON.parse(p.images_json) : p.image ? [p.image] : [];
          } catch {
            imgs = [];
          }
        }
        let tagsArr = p.tags;
        if (!Array.isArray(tagsArr)) {
          try {
            tagsArr = typeof p.tags_json === 'string' ? JSON.parse(p.tags_json) : [];
          } catch {
            tagsArr = [];
          }
        }
        return {
          id: p.id,
          title: p.title,
          slug: p.slug,
          description: p.description || '',
          price: Number(p.price || 0),
          compare_price: p.compare_price != null && p.compare_price !== '' ? Number(p.compare_price) : null,
          sku: p.sku || '',
          stock: Number(p.stock ?? 0),
          images: imgs,
          category_name: p.category_name || 'E-Bikes',
          brand_name: p.brand_name || '',
          tags: tagsArr,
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
      showToast(msg);
    } catch (err: any) {
      showToast(err?.message || 'Erreur sauvegarde');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`/api/sites/${siteId}/data`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: nextStatus })
      });
      if (!res.ok) throw new Error('Erreur statut commande');
      await onRefreshSite();
      showToast('Statut de commande mis à jour');
    } catch (err: any) {
      showToast(err?.message || 'Erreur');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const unreadChats = (suite.chatThreads || []).reduce((acc, t) => acc + Number(t.unreadOwner || 0), 0);

  const navGroups: Array<{
    group: string;
    items: Array<{ id: EcommerceNavTab; label: string; icon: React.ReactNode; badge?: number }>;
  }> = [
    {
      group: 'Pilotage',
      items: [
        { id: 'overview', label: 'Vue d’ensemble', icon: <LayoutDashboard className="w-4 h-4" /> }
      ]
    },
    {
      group: 'Catalogue',
      items: [
        { id: 'products', label: 'Produits', icon: <Package className="w-4 h-4" />, badge: products.length },
        { id: 'categories', label: 'Catégories', icon: <FolderTree className="w-4 h-4" />, badge: suite.categories.length },
        { id: 'brands', label: 'Marques', icon: <Award className="w-4 h-4" />, badge: suite.brands.length },
        { id: 'tags', label: 'Étiquettes', icon: <Tag className="w-4 h-4" />, badge: suite.tags.length }
      ]
    },
    {
      group: 'Ventes & Facturation',
      items: [
        { id: 'orders', label: 'Commandes', icon: <ShoppingCart className="w-4 h-4" />, badge: storeOrders.length },
        { id: 'invoices', label: 'Factures, Reçus & Devis', icon: <FileText className="w-4 h-4" />, badge: suite.invoices.length },
        { id: 'reviews', label: 'Avis clients', icon: <Star className="w-4 h-4" />, badge: reviews.length },
        { id: 'abandoned', label: 'Paniers abandonnés', icon: <ShoppingBag className="w-4 h-4" />, badge: suite.abandonedCarts.filter((c) => c.status !== 'RECOVERED').length },
        { id: 'coupons', label: 'Coupons promo', icon: <Percent className="w-4 h-4" />, badge: suite.coupons.length },
        { id: 'customers', label: 'Clients', icon: <Users className="w-4 h-4" />, badge: customers.length }
      ]
    },
    {
      group: 'Relation & Contenu',
      items: [
        { id: 'chat', label: 'Chat en direct', icon: <MessageCircle className="w-4 h-4" />, badge: unreadChats || undefined },
        { id: 'blog', label: 'Blog & Articles', icon: <BookOpen className="w-4 h-4" />, badge: suite.blogPosts.length },
        { id: 'pages', label: 'Pages & Légales', icon: <FileCode className="w-4 h-4" />, badge: pages.length || undefined },
        { id: 'leads', label: 'Newsletter & Contacts', icon: <Mail className="w-4 h-4" />, badge: submissions.length || undefined }
      ]
    },
    {
      group: 'Système Boutique',
      items: [
        { id: 'shipping', label: 'Livraison', icon: <Truck className="w-4 h-4" /> },
        { id: 'settings', label: 'Paramètres & SEO', icon: <Settings className="w-4 h-4" /> },
        { id: 'trash', label: 'Corbeille', icon: <Trash2 className="w-4 h-4" />, badge: suite.trash.length || undefined }
      ]
    }
  ];

  const activeGroup = navGroups.find((g) => g.items.some((i) => i.id === activeTab));
  const activeLabel = navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 font-sans">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B131E] text-white border border-amber-500/40 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed lg:sticky lg:top-0 lg:h-screen shrink-0 inset-y-0 left-0 z-40 w-64 bg-[#0B131E] text-slate-200 flex flex-col border-r border-slate-800 transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 p-1.5 flex items-center justify-center shrink-0">
              <img src={logoUrl} alt={brandName} className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black tracking-wide text-white uppercase truncate">{brandName}</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#F59E0B] truncate">
                Espace Propriétaire
              </div>
            </div>
          </div>
          <button type="button" onClick={() => setMobileMenuOpen(false)} className="lg:hidden p-1.5 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
          {navGroups.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <div className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-500">
                {grp.group}
              </div>
              {grp.items.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#F28611] text-white shadow-md shadow-orange-950/40'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                          active ? 'bg-black/20 text-white' : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={onOpenVisualEditor}
            className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Paintbrush className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>Éditeur Visuel</span>
          </button>
          <a
            href={`/sites/${subdomain}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Voir la Boutique</span>
          </a>
          <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400 px-1">
            <Link href="/dashboard" className="hover:text-white flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" />
              <span>Mes sites</span>
            </Link>
            <button type="button" onClick={onLogout} className="hover:text-rose-400 flex items-center gap-1 cursor-pointer">
              <LogOut className="w-3 h-3" />
              <span>Quitter</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-900">{activeLabel}</h1>
              <p className="text-[11px] text-slate-500">
                {brandName} • Devise : <strong>{currency}</strong> • {currentUser?.email || 'Propriétaire'}
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs">
            <button type="button" onClick={() => setActiveTab('settings')} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer">
              SEO & Paramètres
            </button>
            <a href={`/sites/${subdomain}`} target="_blank" rel="noopener noreferrer" className="px-3.5 py-1.5 rounded-xl bg-[#0B131E] text-white font-bold inline-flex items-center gap-1.5">
              <span>Boutique live</span>
              <ExternalLink className="w-3 h-3 text-[#F59E0B]" />
            </a>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-5">
          {activeGroup && activeGroup.items.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {activeGroup.items.map((item) => {
                const isSubActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                      isSubActive
                        ? 'bg-[#0B131E] text-white border-[#0B131E] shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-[#F28611] hover:text-slate-900'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                          isSubActive ? 'bg-[#F28611] text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewTab
              products={products}
              storeOrders={storeOrders}
              suite={suite}
              reviews={reviews}
              currency={currency}
              currencyPosition={currencyPosition}
              onNavigateTab={(t) => setActiveTab(t)}
            />
          )}

          {activeTab === 'products' && (
            <ProductsView
              siteId={siteId}
              subdomain={subdomain}
              products={products}
              categories={suite.categories}
              brands={suite.brands}
              tags={suite.tags}
              currency={currency}
              currencyPosition={currencyPosition}
              onSaveProducts={handleSaveProducts}
              onTrashProduct={async (prod) => {
                await pushToTrash('product', prod.title, prod, {}, `${prod.title} déplacé dans la corbeille`);
                await handleSaveProducts(products.filter((p) => p.id !== prod.id), 'Produit déplacé dans la corbeille');
              }}
              onToast={showToast}
            />
          )}

          {activeTab === 'categories' && (
            <CategoriesView
              siteId={siteId}
              categories={suite.categories}
              products={products}
              onSaveCategories={(next, msg) => saveSuitePartial({ categories: next }, msg)}
              onTrashCategory={(cat) =>
                pushToTrash('category', `Catégorie : ${cat.name}`, cat, { categories: suite.categories.filter((c) => c.id !== cat.id) }, 'Catégorie déplacée dans la corbeille')
              }
              onToast={showToast}
            />
          )}

          {activeTab === 'brands' && (
            <BrandsView
              siteId={siteId}
              brands={suite.brands}
              products={products}
              onSaveBrands={(next, msg) => saveSuitePartial({ brands: next }, msg)}
              onTrashBrand={(brand) =>
                pushToTrash('brand', `Marque : ${brand.name}`, brand, { brands: suite.brands.filter((b) => b.id !== brand.id) }, 'Marque déplacée dans la corbeille')
              }
              onToast={showToast}
            />
          )}

          {activeTab === 'tags' && (
            <TagsView
              tags={suite.tags}
              onSaveTags={(next, msg) => saveSuitePartial({ tags: next }, msg)}
              onTrashTag={(tag) =>
                pushToTrash('tag', `Étiquette : ${tag.name}`, tag, { tags: suite.tags.filter((t) => t.id !== tag.id) }, 'Étiquette déplacée dans la corbeille')
              }
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              storeOrders={storeOrders}
              currency={currency}
              currencyPosition={currencyPosition}
              updatingOrderId={updatingOrderId}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onCreateDocFromOrder={async (order, docType) => {
                let items: any[] = [];
                try {
                  items = JSON.parse(order.items_json || '[]');
                } catch {}
                const taxRate = Number(suite.storeSettings?.taxRate ?? 20);
                const total = Number(order.total_amount || 0);
                const taxAmount = Math.round((total - total / (1 + taxRate / 100)) * 100) / 100;
                const doc = {
                  id: `doc-${Date.now()}`,
                  number: `${docType === 'INVOICE' ? 'FAC' : 'REC'}-${order.order_number || Date.now()}`,
                  docType,
                  orderId: order.id,
                  customerName: order.customer_name,
                  customerEmail: order.customer_email,
                  customerPhone: order.customer_phone,
                  customerAddress: order.shipping_address,
                  items: items.map((i) => ({ title: i.title, qty: Number(i.quantity || 1), unitPrice: Number(i.price || 0) })),
                  subtotal: Number(order.subtotal || total),
                  taxRate,
                  taxAmount,
                  discountAmount: Number(order.discount_amount || 0),
                  total,
                  status: 'PAID' as const,
                  createdAt: new Date().toISOString()
                };
                await saveSuitePartial({ invoices: [doc, ...suite.invoices] }, `${docType === 'INVOICE' ? 'Facture' : 'Reçu'} généré(e)`);
                setActiveTab('invoices');
              }}
              onTrashOrder={async (orderId) => {
                await fetch(`/api/sites/${siteId}/ecommerce`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'delete_order_to_trash', orderId })
                });
                await Promise.all([onRefreshSite(), fetchEcommerceSuite()]);
                showToast('Commande déplacée dans la corbeille');
              }}
            />
          )}

          {activeTab === 'invoices' && (
            <InvoicesQuotesView
              brandName={brandName}
              companyInfo={site?.companyInfo}
              invoices={suite.invoices}
              currency={currency}
              currencyPosition={currencyPosition}
              defaultTaxRate={suite.storeSettings?.taxRate ?? 20}
              onSaveInvoices={(next, msg) => saveSuitePartial({ invoices: next }, msg)}
              onTrashInvoice={(doc) =>
                pushToTrash('invoice', `${doc.number} (${doc.customerName})`, doc, { invoices: suite.invoices.filter((d) => d.id !== doc.id) }, 'Document déplacé dans la corbeille')
              }
            />
          )}

          {activeTab === 'reviews' && (
            <ReviewsView
              reviews={reviews}
              onTogglePublish={async (reviewId, isPublished) => {
                await fetch(`/api/sites/${siteId}/ecommerce`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'toggle_review_publish', reviewId, isPublished })
                });
                await fetchEcommerceSuite();
                showToast(isPublished ? 'Avis publié sur la boutique' : 'Avis masqué');
              }}
              onReplyReview={async (reviewId, ownerReply) => {
                await fetch(`/api/sites/${siteId}/ecommerce`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'reply_review', reviewId, ownerReply })
                });
                await fetchEcommerceSuite();
                showToast('Réponse enregistrée');
              }}
              onTrashReview={async (reviewId) => {
                await fetch(`/api/sites/${siteId}/ecommerce`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'delete_review_to_trash', reviewId })
                });
                await fetchEcommerceSuite();
                showToast('Avis déplacé dans la corbeille');
              }}
            />
          )}

          {activeTab === 'abandoned' && (
            <AbandonedCartsView
              abandonedCarts={suite.abandonedCarts}
              coupons={suite.coupons}
              currency={currency}
              currencyPosition={currencyPosition}
              onUpdateStatus={async (id, status) => {
                const next = suite.abandonedCarts.map((c) =>
                  c.id === id ? { ...c, status, ...(status === 'REMINDED' ? { remindedAt: new Date().toISOString() } : {}) } : c
                );
                await saveSuitePartial({ abandonedCarts: next }, 'Statut panier mis à jour');
              }}
              onToast={showToast}
            />
          )}

          {activeTab === 'coupons' && (
            <CouponsView
              coupons={suite.coupons}
              currency={currency}
              currencyPosition={currencyPosition}
              onSaveCoupons={(next, msg) => saveSuitePartial({ coupons: next }, msg)}
              onTrashCoupon={(coupon) =>
                pushToTrash('coupon', `Code promo ${coupon.code}`, coupon, { coupons: suite.coupons.filter((c) => c.id !== coupon.id) }, 'Coupon déplacé dans la corbeille')
              }
            />
          )}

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
                          {formatStoreCurrency(c.totalSpent, currency, currencyPosition)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <ChatInboxView
              brandName={brandName}
              chatThreads={suite.chatThreads}
              onSaveThreads={(next, msg) => saveSuitePartial({ chatThreads: next }, msg)}
              onRefreshEcommerce={fetchEcommerceSuite}
            />
          )}

          {activeTab === 'blog' && (
            <BlogManagerView
              siteId={siteId}
              subdomain={subdomain}
              blogPosts={suite.blogPosts}
              onSavePosts={(next, msg) => saveSuitePartial({ blogPosts: next }, msg)}
              onTrashPost={(post) =>
                pushToTrash('blog', `Article : ${post.title}`, post, { blogPosts: suite.blogPosts.filter((b) => b.id !== post.id) }, 'Article déplacé dans la corbeille')
              }
              onToast={showToast}
            />
          )}

          {activeTab === 'pages' && (
            <StorePagesView
              siteId={siteId}
              subdomain={subdomain}
              companyInfo={site?.companyInfo}
              pages={pages}
              onUpsertLegalPage={async (payload) => {
                await fetch(`/api/sites/${siteId}/ecommerce`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'upsert_legal_page', ...payload })
                });
                await fetchEcommerceSuite();
                showToast(`Page « ${payload.title} » enregistrée et publiée`);
              }}
              onDeletePageToTrash={async (pageId) => {
                await fetch(`/api/sites/${siteId}/ecommerce`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'delete_page_to_trash', pageId })
                });
                await fetchEcommerceSuite();
                showToast('Page déplacée dans la corbeille');
              }}
            />
          )}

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
                                sub.form_type === 'newsletter' ? 'bg-orange-100 text-orange-800' : 'bg-sky-100 text-sky-800'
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

          {activeTab === 'shipping' && (
            <ShippingView
              shippingMethods={suite.shippingMethods}
              storeSettings={suite.storeSettings}
              currency={currency}
              currencyPosition={currencyPosition}
              onSaveShipping={(methods, nextSettings, msg) =>
                saveSuitePartial({ shippingMethods: methods, storeSettings: nextSettings }, msg)
              }
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              siteId={siteId}
              subdomain={subdomain}
              companyInfo={site?.companyInfo}
              storeSettings={suite.storeSettings}
              onSaveSettings={(nextSettings, nextCompanyInfo) =>
                saveSuitePartial({ storeSettings: nextSettings, companyInfo: nextCompanyInfo }, 'Paramètres, langue, devise & SEO enregistrés')
              }
              onToast={showToast}
            />
          )}

          {activeTab === 'trash' && (
            <TrashView
              trash={suite.trash}
              onRestoreItem={async (trashId) => {
                await fetch(`/api/sites/${siteId}/ecommerce`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'restore_trash_item', trashId })
                });
                await Promise.all([onRefreshSite(), fetchEcommerceSuite()]);
                showToast('Élément restauré avec succès');
              }}
              onPurgeItem={(trashId) =>
                saveSuitePartial({ trash: suite.trash.filter((t) => t.id !== trashId) }, 'Élément supprimé définitivement')
              }
              onEmptyTrash={() => saveSuitePartial({ trash: [] }, 'Corbeille vidée')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
