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
  Sliders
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

const ORDER_STATUS_META: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'En attente', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  PAID: { label: 'Payée', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  SHIPPED: { label: 'Expédiée', cls: 'bg-sky-100 text-sky-800 border-sky-200' },
  DELIVERED: { label: 'Livrée', cls: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  CANCELLED: { label: 'Annulée', cls: 'bg-rose-100 text-rose-800 border-rose-200' }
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

  // Build strict 30-day rolling series ending today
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
    const m = Math.max(...vals, chartMetric === 'revenue' ? 100 : 1);
    return m;
  }, [chartDays, chartMetric]);

  const polylinePoints = useMemo(() => {
    const w = 720;
    const h = 160;
    return chartDays
      .map((d, idx) => {
        const val = chartMetric === 'revenue' ? d.revenue : d.orders;
        const x = (idx / Math.max(1, chartDays.length - 1)) * w;
        const y = h - (val / maxChartValue) * (h - 20) - 8;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [chartDays, chartMetric, maxChartValue]);

  const unreadChats = useMemo(
    () => (suite.chatThreads || []).reduce((acc, t) => acc + Number(t.unreadOwner || 0), 0),
    [suite.chatThreads]
  );

  const openAbandonedCount = useMemo(
    () => (suite.abandonedCarts || []).filter((c) => c.status !== 'RECOVERED').length,
    [suite.abandonedCarts]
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

  const activePoint = hoveredIdx !== null ? chartDays[hoveredIdx] : chartDays[chartDays.length - 1];

  return (
    <div className="space-y-6">
      {/* 1. Primary Storefront KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Recette totale boutique</span>
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#F28611] flex items-center justify-center">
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
          className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2 hover:border-[#F28611] cursor-pointer transition-colors"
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
          className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2 hover:border-[#F28611] cursor-pointer transition-colors"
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
          className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2 hover:border-[#F28611] cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Montant minimal de commande</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-950">{fmt(minConfiguredOrder)}</div>
          <p className="text-[11px] text-slate-500 font-medium">
            Min observé : {fmt(minObservedOrder)} • Franco : {fmt(Number(suite.storeSettings?.freeShippingThreshold ?? 150))}
          </p>
        </div>
      </div>

      {/* 2. 30-Day Interactive Evolution Chart */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#F28611]" />
              <span>Évolution de la boutique (30 derniers jours)</span>
            </h3>
            {activePoint && (
              <p className="text-xs text-slate-500 mt-0.5">
                Jour du <strong>{activePoint.label}</strong> :{' '}
                <strong className="text-slate-900">{fmt(activePoint.revenue)}</strong> •{' '}
                <strong>{activePoint.orders}</strong> commande(s)
              </p>
            )}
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

        <div className="relative pt-2">
          <div className="h-48 w-full flex items-end gap-1 sm:gap-1.5 px-1">
            {chartDays.map((day, idx) => {
              const val = chartMetric === 'revenue' ? day.revenue : day.orders;
              const pct = Math.max(4, Math.round((val / maxChartValue) * 100));
              const isHot = val > 0;
              const isHov = hoveredIdx === idx;
              return (
                <div
                  key={day.dateKey}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
                >
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      isHov
                        ? 'bg-[#0B131E]'
                        : isHot
                          ? 'bg-[#F28611] hover:bg-orange-600'
                          : 'bg-slate-200/80 hover:bg-slate-300'
                    }`}
                    style={{ height: `${val === 0 ? 5 : pct}%` }}
                  />
                </div>
              );
            })}
          </div>

          {/* Crisp Trend Overlay SVG */}
          <svg
            viewBox="0 0 720 160"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-1 top-2 h-48 w-[calc(100%-8px)] opacity-25"
          >
            <polyline fill="none" stroke="#0B131E" strokeWidth="2.5" points={polylinePoints} />
          </svg>

          <div className="flex justify-between text-[10px] font-bold text-slate-400 pt-2 px-1 border-t border-slate-100 mt-1">
            <span>{chartDays[0]?.label}</span>
            <span>{chartDays[9]?.label}</span>
            <span>{chartDays[19]?.label}</span>
            <span>{chartDays[29]?.label} (Aujourd’hui)</span>
          </div>
        </div>
      </div>

      {/* 3. Three Summary Panels on One Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Dernières ventes */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900">Dernières ventes</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('orders')}
              className="text-[11px] font-bold text-[#F28611] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <span>Tout voir</span>
              <ArrowUpRight className="w-3 h-3" />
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
                        <div className="font-bold text-slate-900 truncate max-w-[125px]">{o.customer_name}</div>
                        <div className="text-[10px] font-mono text-slate-400">{o.order_number}</div>
                      </td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.cls}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-black text-slate-900">
                        {fmt(Number(o.total_amount || 0))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stocks & Activité Live */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900">Alertes & Relation client</h3>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => onNavigateTab('chat')}
              className="p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-[#F28611] text-left cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#F28611] mb-1" />
              <div className="font-black text-slate-900">{unreadChats} message(s)</div>
              <div className="text-[10px] text-slate-500">Chat non lu(s)</div>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('reviews')}
              className="p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-[#F28611] text-left cursor-pointer"
            >
              <Star className="w-4 h-4 text-amber-500 mb-1" />
              <div className="font-black text-slate-900">{reviews.length} avis</div>
              <div className="text-[10px] text-slate-500">Avis vérifiés</div>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100">
                  <th className="pb-2 font-bold">Stock critique</th>
                  <th className="pb-2 font-bold text-right">Restant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(lowStockProducts.length > 0 ? lowStockProducts : products).slice(0, 3).map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 pr-2 font-semibold text-slate-800 truncate max-w-[180px]">{p.title}</td>
                    <td className="py-2 text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          Number(p.stock ?? 0) <= 3 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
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

        {/* Revenus par statut */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900">Ventes par statut</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('invoices')}
              className="text-[11px] font-bold text-[#F28611] hover:underline cursor-pointer"
            >
              Factures & Devis
            </button>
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
                {Object.entries(revenueByStatus).map(([k, v]) => {
                  const meta = ORDER_STATUS_META[k] || ORDER_STATUS_META.PAID;
                  return (
                    <tr key={k}>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.cls}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-2 text-center font-bold text-slate-600">{v.count}</td>
                      <td className="py-2 text-right font-black text-slate-900">{fmt(v.amount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
