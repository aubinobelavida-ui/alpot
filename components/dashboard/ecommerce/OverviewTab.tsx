'use client';

import React, { useMemo, useState } from 'react';
import {
  Euro,
  ShoppingCart,
  Users,
  TrendingUp,
  AlertTriangle,
  MessageCircle,
  Star,
  ArrowUpRight,
  Sliders,
  BarChart3,
  Clock,
  Layers
} from 'lucide-react';
import { formatStoreCurrency, type EcommerceSuiteData } from '@/lib/ecommerce-suite';

interface OverviewTabProps {
  products: any[];
  storeOrders: any[];
  suite: EcommerceSuiteData;
  reviews: any[];
  currency: string;
  currencyPosition?: 'before' | 'after';
  onNavigateTab: (tab: any) => void;
}

type OverviewTableTab = 'stats' | 'recent_sales' | 'alerts' | 'status_breakdown';

const ORDER_STATUS_META: Record<string, { label: string; cls: string; barCls: string }> = {
  PENDING: { label: 'En attente', cls: 'bg-amber-100 text-amber-800 border-amber-200', barCls: 'bg-amber-500' },
  PAID: { label: 'Payée', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200', barCls: 'bg-emerald-500' },
  SHIPPED: { label: 'Expédiée', cls: 'bg-sky-100 text-sky-800 border-sky-200', barCls: 'bg-sky-500' },
  DELIVERED: { label: 'Livrée', cls: 'bg-indigo-100 text-indigo-800 border-indigo-200', barCls: 'bg-indigo-500' },
  CANCELLED: { label: 'Annulée', cls: 'bg-rose-100 text-rose-800 border-rose-200', barCls: 'bg-rose-500' }
};

export default function OverviewTab({
  products,
  storeOrders,
  suite,
  reviews,
  currency,
  currencyPosition = 'after',
  onNavigateTab
}: OverviewTabProps) {
  const [activeSection, setActiveSection] = useState<OverviewTableTab>('stats');
  const [chartMetric, setChartMetric] = useState<'revenue' | 'orders'>('revenue');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const fmt = (val: number) => formatStoreCurrency(val, currency, currencyPosition);

  const validOrders = useMemo(
    () => storeOrders.filter((o) => (o.status || 'PAID') !== 'CANCELLED'),
    [storeOrders]
  );

  const totalRevenue = useMemo(
    () => validOrders.reduce((acc, o) => acc + Number(o.total_amount || 0), 0),
    [validOrders]
  );

  const uniqueCustomersCount = useMemo(() => {
    const s = new Set<string>();
    for (const o of storeOrders) {
      s.add(String(o.customer_email || o.customer_name || o.id).toLowerCase());
    }
    return s.size;
  }, [storeOrders]);

  const minObservedOrder = useMemo(() => {
    if (validOrders.length === 0) return 0;
    return Math.min(...validOrders.map((o) => Number(o.total_amount || 0)));
  }, [validOrders]);

  const avgOrderValue = validOrders.length > 0 ? totalRevenue / validOrders.length : 0;
  const minConfiguredOrder = Number(suite.storeSettings?.minOrderAmount ?? 0);

  // Strict 30-day rolling series ending today
  const chartDays = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const buckets: Array<{ dateKey: string; label: string; revenue: number; orders: number }> = [];
    const lookup = new Map<string, number>();

    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const key = `${yyyy}-${mm}-${dd}`;
      lookup.set(key, buckets.length);
      buckets.push({
        dateKey: key,
        label: `${dd}/${mm}`,
        revenue: 0,
        orders: 0
      });
    }

    for (const o of validOrders) {
      const rawDate = o.created_at ? new Date(o.created_at) : null;
      if (!rawDate || isNaN(rawDate.getTime())) continue;
      const key = `${rawDate.getFullYear()}-${String(rawDate.getMonth() + 1).padStart(2, '0')}-${String(rawDate.getDate()).padStart(2, '0')}`;
      const idx = lookup.get(key);
      if (idx !== undefined) {
        buckets[idx].revenue += Number(o.total_amount || 0);
        buckets[idx].orders += 1;
      }
    }

    return buckets;
  }, [validOrders]);

  const maxChartValue = useMemo(() => {
    const vals = chartDays.map((d) => (chartMetric === 'revenue' ? d.revenue : d.orders));
    return Math.max(...vals, chartMetric === 'revenue' ? 100 : 1);
  }, [chartDays, chartMetric]);

  const polylineCoords = useMemo(() => {
    const w = 720;
    const h = 180;
    return chartDays.map((d, idx) => {
      const val = chartMetric === 'revenue' ? d.revenue : d.orders;
      const x = (idx / Math.max(1, chartDays.length - 1)) * w;
      const y = h - (val / maxChartValue) * (h - 28) - 10;
      return { x, y, val, label: d.label };
    });
  }, [chartDays, chartMetric, maxChartValue]);

  const smoothLinePath = useMemo(() => {
    if (polylineCoords.length === 0) return '';
    if (polylineCoords.length === 1) return `M ${polylineCoords[0].x} ${polylineCoords[0].y}`;
    let d = `M ${polylineCoords[0].x.toFixed(1)} ${polylineCoords[0].y.toFixed(1)}`;
    for (let i = 0; i < polylineCoords.length - 1; i++) {
      const p0 = polylineCoords[i];
      const p1 = polylineCoords[i + 1];
      const cx = ((p0.x + p1.x) / 2).toFixed(1);
      d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  }, [polylineCoords]);

  const smoothAreaPath = useMemo(() => {
    if (!smoothLinePath) return '';
    return `${smoothLinePath} L 720 180 L 0 180 Z`;
  }, [smoothLinePath]);

  const chartStats30d = useMemo(() => {
    const revenue30d = chartDays.reduce((s, d) => s + d.revenue, 0);
    const orders30d = chartDays.reduce((s, d) => s + d.orders, 0);
    const peakRevenue = Math.max(...chartDays.map((d) => d.revenue), 0);
    const peakOrders = Math.max(...chartDays.map((d) => d.orders), 0);
    return { revenue30d, orders30d, peakRevenue, peakOrders };
  }, [chartDays]);

  const unreadChats = useMemo(
    () => (suite.chatThreads || []).reduce((acc, t) => acc + Number(t.unreadOwner || 0), 0),
    [suite.chatThreads]
  );

  const openAbandonedCount = useMemo(
    () => (suite.abandonedCarts || []).filter((c) => c.status !== 'RECOVERED').length,
    [suite.abandonedCarts]
  );

  const lowStockProducts = useMemo(
    () =>
      [...products]
        .sort((a, b) => Number(a.stock ?? 0) - Number(b.stock ?? 0))
        .slice(0, 6),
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

  const activePoint = hoveredIdx !== null ? chartDays[hoveredIdx] : chartDays[chartDays.length - 1];

  const sectionTabs: Array<{ id: OverviewTableTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'stats', label: 'Évolution de la boutique', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'recent_sales', label: 'Dernières ventes', icon: <Clock className="w-3.5 h-3.5" />, badge: storeOrders.length },
    { id: 'alerts', label: 'Alertes & Relation client', icon: <AlertTriangle className="w-3.5 h-3.5" />, badge: unreadChats + openAbandonedCount },
    { id: 'status_breakdown', label: 'Ventes par statut', icon: <Layers className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="space-y-6">
      {/* 1. Primary Storefront KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Recette totale boutique</span>
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
              <Euro className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-950">{fmt(totalRevenue)}</div>
          <p className="text-[11px] text-emerald-600 font-semibold">
            Panier moyen : {fmt(avgOrderValue)}
          </p>
        </div>

        <div
          onClick={() => onNavigateTab('orders')}
          className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2 hover:border-slate-400 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Nombre de commandes</span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-950">{storeOrders.length}</div>
          <p className="text-[11px] text-slate-500 font-medium">
            {validOrders.length} validée(s) • {revenueByStatus.PENDING.count} en attente
          </p>
        </div>

        <div
          onClick={() => onNavigateTab('customers')}
          className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2 hover:border-slate-400 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Nombre de clients</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-950">{uniqueCustomersCount}</div>
          <p className="text-[11px] text-slate-500 font-medium">
            {openAbandonedCount} panier(s) abandonné(s) à relancer
          </p>
        </div>

        <div
          onClick={() => onNavigateTab('settings')}
          className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2 hover:border-slate-400 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Montant minimal de commande</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-950">{fmt(minConfiguredOrder)}</div>
          <p className="text-[11px] text-slate-500 font-medium">
            Min observé : {fmt(minObservedOrder)} • Franco : {fmt(Number(suite.storeSettings?.freeShippingThreshold ?? 150))}
          </p>
        </div>
      </div>

      {/* 2. Unified Tabbed Reporting & Tables Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Horizontal Tab Bar */}
        <div className="px-4 sm:px-6 pt-4 border-b border-slate-200 bg-slate-50/70 flex items-center gap-2 overflow-x-auto">
          {sectionTabs.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-extrabold rounded-t-xl border-b-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950 border-[#0B131E] shadow-2xs'
                    : 'text-slate-500 border-transparent hover:text-slate-800 hover:bg-white/60'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                      active ? 'bg-[#0B131E] text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Clean 30-Day Line/Area Evolution Chart */}
        {activeSection === 'stats' && (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm sm:text-base font-black text-slate-900">
                  <BarChart3 className="w-4 h-4 text-slate-700" />
                  <span>Statistiques & Évolution sur 30 jours</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 font-extrabold border border-slate-200">
                    CA 30j : {fmt(chartStats30d.revenue30d)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 font-extrabold border border-sky-200">
                    {chartStats30d.orders30d} commande(s) sur 30j
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold">
                    Pic : {chartMetric === 'revenue' ? fmt(chartStats30d.peakRevenue) : `${chartStats30d.peakOrders} cmd`}
                  </span>
                  {activePoint && (
                    <span className="text-slate-600 font-medium pl-1">
                      Jour (<strong>{activePoint.label}</strong>) :{' '}
                      <strong className="text-slate-950">{fmt(activePoint.revenue)}</strong> •{' '}
                      <strong>{activePoint.orders}</strong> cmd
                    </span>
                  )}
                </div>
              </div>

              <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs self-start">
                <button
                  type="button"
                  onClick={() => setChartMetric('revenue')}
                  className={`px-3.5 py-1.5 rounded-lg font-bold cursor-pointer transition-all ${
                    chartMetric === 'revenue' ? 'bg-[#0B131E] text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Chiffre d’affaires
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('orders')}
                  className={`px-3.5 py-1.5 rounded-lg font-bold cursor-pointer transition-all ${
                    chartMetric === 'orders' ? 'bg-[#0B131E] text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Commandes
                </button>
              </div>
            </div>

            <div className="flex gap-3 items-stretch">
              <div className="hidden sm:flex flex-col justify-between text-[10px] font-bold text-slate-400 py-1 text-right min-w-[68px]">
                <span>{chartMetric === 'revenue' ? fmt(maxChartValue) : `${maxChartValue} cmd`}</span>
                <span>{chartMetric === 'revenue' ? fmt(maxChartValue / 2) : `${Math.round(maxChartValue / 2)} cmd`}</span>
                <span>0</span>
              </div>

              <div className="relative flex-1 pt-2">
                {/* Horizontal Dashed Gridlines */}
                <div className="pointer-events-none absolute inset-x-0 top-2 h-60 flex flex-col justify-between">
                  <div className="border-t border-dashed border-slate-200 w-full" />
                  <div className="border-t border-dashed border-slate-200 w-full" />
                  <div className="border-t border-slate-200 w-full" />
                </div>

                {/* Clean Smooth SVG Area + Line (No yellow vertical bars) */}
                <svg
                  viewBox="0 0 720 180"
                  preserveAspectRatio="none"
                  className="pointer-events-none h-60 w-full"
                >
                  <defs>
                    <linearGradient id="ecomCleanSlateGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0B131E" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#0B131E" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  <path d={smoothAreaPath} fill="url(#ecomCleanSlateGrad)" />
                  <path d={smoothLinePath} fill="none" stroke="#0B131E" strokeWidth="2.5" strokeLinecap="round" />
                  {polylineCoords.map((pt, i) =>
                    pt.val > 0 || hoveredIdx === i ? (
                      <circle
                        key={i}
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredIdx === i ? 5 : 3.2}
                        fill={hoveredIdx === i ? '#0B131E' : '#ffffff'}
                        stroke="#0B131E"
                        strokeWidth="2"
                      />
                    ) : null
                  )}
                </svg>

                {/* Invisible Interactive Hover Columns */}
                <div className="absolute inset-x-0 top-2 h-60 flex items-stretch z-10">
                  {chartDays.map((day, idx) => {
                    const isHov = hoveredIdx === idx;
                    return (
                      <div
                        key={day.dateKey}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        className="relative flex-1 h-full flex flex-col items-center cursor-pointer"
                      >
                        {isHov && (
                          <>
                            <div className="w-px h-full bg-slate-300/80" />
                            <div className="absolute top-1 z-20 whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#0B131E] text-white text-[10px] font-bold shadow-lg pointer-events-none">
                              {day.label} • {chartMetric === 'revenue' ? fmt(day.revenue) : `${day.orders} cmd`}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between text-[10px] font-bold text-slate-400 pt-2 mt-1">
                  <span>{chartDays[0]?.label}</span>
                  <span>{chartDays[7]?.label}</span>
                  <span>{chartDays[14]?.label}</span>
                  <span>{chartDays[22]?.label}</span>
                  <span>{chartDays[29]?.label} (Aujourd’hui)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Dernières ventes (Full Table) */}
        {activeSection === 'recent_sales' && (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900">Dernières ventes enregistrées</h3>
                <p className="text-xs text-slate-500">Suivi rapide des commandes récentes et accès direct au détail.</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('orders')}
                className="px-3.5 py-2 rounded-xl bg-[#0B131E] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Gérer toutes les commandes</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-left text-slate-500">
                  <tr>
                    <th className="py-3 px-4 font-extrabold">Commande</th>
                    <th className="py-3 px-4 font-extrabold">Client & Email</th>
                    <th className="py-3 px-4 font-extrabold">Date</th>
                    <th className="py-3 px-4 font-extrabold">Paiement</th>
                    <th className="py-3 px-4 font-extrabold">Statut</th>
                    <th className="py-3 px-4 font-extrabold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {storeOrders.slice(0, 10).map((o) => {
                    const meta = ORDER_STATUS_META[o.status || 'PAID'] || ORDER_STATUS_META.PAID;
                    return (
                      <tr key={o.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{o.order_number}</td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{o.customer_name}</div>
                          <div className="text-[11px] text-slate-400">{o.customer_email || '-'}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {o.created_at ? new Date(o.created_at).toLocaleDateString('fr-FR') : 'Récente'}
                        </td>
                        <td className="py-3 px-4 text-slate-600 uppercase text-[10px] font-bold">
                          {o.payment_method || 'card'}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.cls}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-950">
                          {fmt(Number(o.total_amount || 0))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Alertes & Relation client */}
        {activeSection === 'alerts' && (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <button
                type="button"
                onClick={() => onNavigateTab('chat')}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-400 flex items-center justify-between text-left cursor-pointer"
              >
                <div>
                  <div className="text-[11px] font-bold text-slate-500">Chat clients</div>
                  <div className="text-lg font-black text-slate-900 mt-0.5">{unreadChats} non lu(s)</div>
                </div>
                <MessageCircle className="w-5 h-5 text-slate-700" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('reviews')}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-400 flex items-center justify-between text-left cursor-pointer"
              >
                <div>
                  <div className="text-[11px] font-bold text-slate-500">Avis clients</div>
                  <div className="text-lg font-black text-slate-900 mt-0.5">{reviews.length} avis vérifié(s)</div>
                </div>
                <Star className="w-5 h-5 text-amber-500" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('abandoned')}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-400 flex items-center justify-between text-left cursor-pointer"
              >
                <div>
                  <div className="text-[11px] font-bold text-slate-500">Paniers abandonnés</div>
                  <div className="text-lg font-black text-slate-900 mt-0.5">{openAbandonedCount} à relancer</div>
                </div>
                <ShoppingCart className="w-5 h-5 text-rose-500" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  État des stocks critiques
                </h4>
                <button
                  type="button"
                  onClick={() => onNavigateTab('products')}
                  className="text-xs font-bold text-slate-700 hover:underline cursor-pointer"
                >
                  Ouvrir le catalogue Produits →
                </button>
              </div>
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-left text-slate-500">
                    <tr>
                      <th className="py-3 px-4 font-extrabold">Produit</th>
                      <th className="py-3 px-4 font-extrabold">Catégorie</th>
                      <th className="py-3 px-4 font-extrabold">SKU</th>
                      <th className="py-3 px-4 font-extrabold text-right">Stock restant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {lowStockProducts.map((p) => {
                      const stk = Number(p.stock ?? 0);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 font-bold text-slate-900">{p.title}</td>
                          <td className="py-3 px-4 text-slate-600">{p.category_name || '-'}</td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-400">{p.sku || '-'}</td>
                          <td className="py-3 px-4 text-right">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                                stk <= 3 ? 'bg-rose-100 text-rose-700' : stk <= 5 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {stk} unité(s)
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Ventes par statut */}
        {activeSection === 'status_breakdown' && (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900">Répartition des ventes par statut</h3>
                <p className="text-xs text-slate-500">Vue consolidée par état de commande et facturation.</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('invoices')}
                className="px-3.5 py-2 rounded-xl bg-[#0B131E] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Factures, Reçus & Devis</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-left text-slate-500">
                  <tr>
                    <th className="py-3 px-4 font-extrabold">Statut</th>
                    <th className="py-3 px-4 font-extrabold text-center">Commandes</th>
                    <th className="py-3 px-4 font-extrabold">Part du volume</th>
                    <th className="py-3 px-4 font-extrabold text-right">Montant total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Object.entries(revenueByStatus).map(([k, v]) => {
                    const meta = ORDER_STATUS_META[k] || ORDER_STATUS_META.PAID;
                    const share = storeOrders.length > 0 ? Math.round((v.count / storeOrders.length) * 100) : 0;
                    return (
                      <tr key={k} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.cls}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-slate-800">{v.count}</td>
                        <td className="py-3 px-4 min-w-[160px]">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${meta.barCls}`} style={{ width: `${share}%` }} />
                            </div>
                            <span className="text-[11px] font-bold text-slate-500 w-9 text-right">{share}%</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-950">{fmt(v.amount)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
