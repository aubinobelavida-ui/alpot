'use client';

import React, { useState, useMemo } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FileText,
  Printer,
  Plus,
  Trash2,
  X,
  Star,
  Eye,
  EyeOff,
  Copy,
  Check,
  Tag,
  ShoppingCart,
  ArrowRight,
  Search,
  Users,
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  ShoppingBag,
  ArrowUpRight
} from 'lucide-react';
import {
  formatStoreCurrency,
  type EcomInvoiceDoc,
  type EcomAbandonedCart,
  type EcomCoupon,
  type EcomChatThread
} from '@/lib/ecommerce-suite';

const ORDER_STATUS_META: Record<string, { label: string; badgeCls: string }> = {
  PENDING: { label: 'En attente', badgeCls: 'bg-amber-100 text-amber-800 border-amber-200' },
  PAID: { label: 'Payée', badgeCls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  SHIPPED: { label: 'Expédiée', badgeCls: 'bg-sky-100 text-sky-800 border-sky-200' },
  DELIVERED: { label: 'Livrée', badgeCls: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  CANCELLED: { label: 'Annulée', badgeCls: 'bg-rose-100 text-rose-800 border-rose-200' }
};

// ============================================================================
// 1. ORDERS VIEW
// ============================================================================
export function OrdersView({
  storeOrders,
  currency,
  currencyPosition = 'after',
  updatingOrderId,
  onUpdateOrderStatus,
  onCreateDocFromOrder,
  onTrashOrder
}: {
  storeOrders: any[];
  currency: string;
  currencyPosition?: 'before' | 'after';
  updatingOrderId: string | null;
  onUpdateOrderStatus: (orderId: string, nextStatus: string) => Promise<void>;
  onCreateDocFromOrder: (order: any, docType: 'INVOICE' | 'RECEIPT') => Promise<void>;
  onTrashOrder: (orderId: string) => Promise<void>;
}) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const fmt = (val: number) => formatStoreCurrency(val, currency, currencyPosition);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return storeOrders.filter((o) => {
      const mStatus = filter === 'ALL' || (o.status || 'PAID') === filter;
      const mQuery =
        !q ||
        String(o.order_number || '').toLowerCase().includes(q) ||
        String(o.customer_name || '').toLowerCase().includes(q) ||
        String(o.customer_email || '').toLowerCase().includes(q);
      return mStatus && mQuery;
    });
  }, [storeOrders, filter, search]);

  const filteredSum = useMemo(
    () =>
      filtered
        .filter((o) => (o.status || 'PAID') !== 'CANCELLED')
        .reduce((acc, o) => acc + Number(o.total_amount || 0), 0),
    [filtered]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap items-center gap-1.5">
          {['ALL', 'PAID', 'PENDING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                filter === st ? 'bg-[#0B131E] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'ALL' ? `Toutes (${storeOrders.length})` : ORDER_STATUS_META[st]?.label || st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[210px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher N°, client, email..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#0B131E]"
            />
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
            {filtered.length} cmd • {fmt(filteredSum)}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-left text-slate-500">
              <tr>
                <th className="py-3.5 px-4 font-extrabold">Commande</th>
                <th className="py-3.5 px-4 font-extrabold">Client & Adresse</th>
                <th className="py-3.5 px-4 font-extrabold">Total</th>
                <th className="py-3.5 px-4 font-extrabold">Statut</th>
                <th className="py-3.5 px-4 font-extrabold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((order) => {
                const isExp = expandedId === order.id;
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
                        {order.coupon_code && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-orange-100 text-[#F28611] text-[10px] font-black">
                            {order.coupon_code}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{order.customer_name}</div>
                        <div className="text-[11px] text-slate-500">{order.customer_email}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-xs">{order.shipping_address}</div>
                      </td>
                      <td className="py-3.5 px-4 font-black text-slate-950">{fmt(Number(order.total_amount || 0))}</td>
                      <td className="py-3.5 px-4">
                        <select
                          value={order.status || 'PAID'}
                          disabled={updatingOrderId === order.id}
                          onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border outline-none cursor-pointer ${meta.badgeCls}`}
                        >
                          {Object.entries(ORDER_STATUS_META).map(([k, m]) => (
                            <option key={k} value={k}>{m.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onCreateDocFromOrder(order, 'INVOICE')}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer"
                            title="Créer facture"
                          >
                            Facture
                          </button>
                          <button
                            type="button"
                            onClick={() => onCreateDocFromOrder(order, 'RECEIPT')}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer"
                            title="Créer reçu"
                          >
                            Reçu
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExp ? null : order.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{parsedItems.length}</span>
                            {isExp ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onTrashOrder(order.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            title="Mettre à la corbeille"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {isExp && (
                      <tr className="bg-slate-50">
                        <td colSpan={5} className="p-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {parsedItems.map((it: any, idx: number) => (
                              <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {it.image && <img src={it.image} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                                  <div className="min-w-0">
                                    <div className="font-bold text-slate-900 truncate">{it.title}</div>
                                    <div className="text-[11px] text-slate-500">Qté : {it.quantity || 1}</div>
                                  </div>
                                </div>
                                <div className="font-black text-slate-900 shrink-0">
                                  {fmt(Number(it.price || 0) * Number(it.quantity || 1))}
                                </div>
                              </div>
                            ))}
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
  );
}

// ============================================================================
// 2. INVOICES, RECEIPTS & QUOTES VIEW
// ============================================================================
export function InvoicesQuotesView({
  brandName,
  companyInfo,
  invoices,
  currency,
  currencyPosition = 'after',
  defaultTaxRate = 20,
  onSaveInvoices,
  onTrashInvoice
}: {
  brandName: string;
  companyInfo: any;
  invoices: EcomInvoiceDoc[];
  currency: string;
  currencyPosition?: 'before' | 'after';
  defaultTaxRate?: number;
  onSaveInvoices: (next: EcomInvoiceDoc[], msg: string) => Promise<void>;
  onTrashInvoice: (doc: EcomInvoiceDoc) => Promise<void>;
}) {
  const [filterType, setFilterType] = useState<'ALL' | 'INVOICE' | 'RECEIPT' | 'QUOTE'>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<EcomInvoiceDoc | null>(null);
  const [form, setForm] = useState({
    docType: 'QUOTE' as 'INVOICE' | 'RECEIPT' | 'QUOTE',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    itemTitle: 'AeroGlide Touring 800',
    itemQty: '1',
    itemPrice: '2890',
    discountAmount: '0',
    taxRate: String(defaultTaxRate),
    status: 'SENT' as EcomInvoiceDoc['status'],
    notes: ''
  });

  const fmt = (val: number) => formatStoreCurrency(val, currency, currencyPosition);
  const docLabel = (t: string) => (t === 'INVOICE' ? 'Facture' : t === 'RECEIPT' ? 'Reçu' : 'Devis');

  const filtered = useMemo(
    () => (filterType === 'ALL' ? invoices : invoices.filter((d) => d.docType === filterType)),
    [invoices, filterType]
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(1, Number(form.itemQty || 1));
    const unitPrice = Math.max(0, Number(form.itemPrice || 0));
    const subtotal = qty * unitPrice;
    const discountAmount = Math.max(0, Number(form.discountAmount || 0));
    const taxRate = Number(form.taxRate || 20);
    const total = Math.max(0, subtotal - discountAmount);
    const taxAmount = Math.round((total - total / (1 + taxRate / 100)) * 100) / 100;
    const prefix = form.docType === 'INVOICE' ? 'FAC' : form.docType === 'RECEIPT' ? 'REC' : 'DEV';

    const doc: EcomInvoiceDoc = {
      id: `doc-${Date.now()}`,
      number: `${prefix}-2026-${String(Math.floor(100 + Math.random() * 899))}`,
      docType: form.docType,
      customerName: form.customerName.trim(),
      customerEmail: form.customerEmail.trim(),
      customerPhone: form.customerPhone.trim(),
      customerAddress: form.customerAddress.trim(),
      items: [{ title: form.itemTitle.trim(), qty, unitPrice }],
      subtotal,
      taxRate,
      taxAmount,
      discountAmount,
      total,
      status: form.status,
      notes: form.notes.trim(),
      createdAt: new Date().toISOString()
    };

    setModalOpen(false);
    await onSaveInvoices([doc, ...invoices], `${docLabel(doc.docType)} ${doc.number} créé`);
  };

  const handleConvertQuote = async (quote: EcomInvoiceDoc) => {
    const newInv: EcomInvoiceDoc = {
      ...quote,
      id: `doc-inv-${Date.now()}`,
      number: quote.number.replace(/^DEV-/, 'FAC-'),
      docType: 'INVOICE',
      status: 'SENT',
      createdAt: new Date().toISOString()
    };
    const updatedQuotes = invoices.map((d) => (d.id === quote.id ? { ...d, status: 'ACCEPTED' as const } : d));
    await onSaveInvoices([newInv, ...updatedQuotes], `Devis converti en Facture ${newInv.number}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ALL', label: `Tous (${invoices.length})` },
            { id: 'INVOICE', label: 'Factures' },
            { id: 'RECEIPT', label: 'Reçus' },
            { id: 'QUOTE', label: 'Devis' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterType(t.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                filterType === t.id ? 'bg-[#0B131E] text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#F28611] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Créer Facture / Reçu / Devis</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-left text-slate-500">
              <tr>
                <th className="py-3.5 px-4 font-extrabold">Document</th>
                <th className="py-3.5 px-4 font-extrabold">Client</th>
                <th className="py-3.5 px-4 font-extrabold">Total TTC</th>
                <th className="py-3.5 px-4 font-extrabold">Statut</th>
                <th className="py-3.5 px-4 font-extrabold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-slate-100 text-slate-700 mr-2">
                      {docLabel(doc.docType)}
                    </span>
                    <span className="font-mono font-bold text-slate-900">{doc.number}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{doc.customerName}</div>
                    <div className="text-[11px] text-slate-400">{doc.customerEmail}</div>
                  </td>
                  <td className="py-3.5 px-4 font-black text-slate-950">{fmt(doc.total)}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                      {doc.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {doc.docType === 'QUOTE' && (
                        <button
                          type="button"
                          onClick={() => handleConvertQuote(doc)}
                          className="px-2.5 py-1.5 rounded-lg bg-orange-50 text-[#F28611] font-bold hover:bg-orange-100 cursor-pointer"
                        >
                          → Facture
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Aperçu / PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onTrashInvoice(doc)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-4 bg-[#0B131E] text-white flex items-center justify-between">
              <span className="text-sm font-black">Nouveau document comptable</span>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-full bg-white/10 text-slate-300 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Type de document</label>
                  <select value={form.docType} onChange={(e) => setForm({ ...form, docType: e.target.value as any })} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white">
                    <option value="INVOICE">Facture</option>
                    <option value="RECEIPT">Reçu</option>
                    <option value="QUOTE">Devis</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Statut</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white">
                    <option value="PAID">Payée</option>
                    <option value="SENT">Envoyé</option>
                    <option value="DRAFT">Brouillon</option>
                    <option value="ACCEPTED">Accepté</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} placeholder="Nom client *" className="p-2.5 rounded-xl border border-slate-200" />
                <input type="email" required value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} placeholder="Email client *" className="p-2.5 rounded-xl border border-slate-200" />
              </div>
              <input type="text" value={form.customerAddress} onChange={(e) => setForm({ ...form, customerAddress: e.target.value })} placeholder="Adresse de facturation..." className="w-full p-2.5 rounded-xl border border-slate-200" />
              <div className="grid grid-cols-3 gap-2">
                <input type="text" required value={form.itemTitle} onChange={(e) => setForm({ ...form, itemTitle: e.target.value })} placeholder="Article / Prestation *" className="col-span-3 sm:col-span-1 p-2.5 rounded-xl border border-slate-200" />
                <input type="number" min="1" required value={form.itemQty} onChange={(e) => setForm({ ...form, itemQty: e.target.value })} placeholder="Qté" className="p-2.5 rounded-xl border border-slate-200" />
                <input type="number" step="0.01" required value={form.itemPrice} onChange={(e) => setForm({ ...form, itemPrice: e.target.value })} placeholder="PU TTC" className="p-2.5 rounded-xl border border-slate-200" />
              </div>
              <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes & conditions..." className="w-full p-2.5 rounded-xl border border-slate-200" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#F28611] text-white font-extrabold cursor-pointer">Générer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-8 space-y-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-200 pb-5">
              <div>
                <div className="text-xl font-black text-[#0B131E]">{brandName}</div>
                <div className="text-xs text-slate-500">{companyInfo?.address || '48 Avenue de la République, 75011 Paris'}</div>
                <div className="text-xs text-slate-500">{companyInfo?.email || 'contact@cyclestore.fr'}</div>
              </div>
              <div className="text-right">
                <div className="text-xs font-black uppercase tracking-widest text-[#F28611]">{docLabel(previewDoc.docType)}</div>
                <div className="text-lg font-mono font-black text-slate-900">{previewDoc.number}</div>
                <div className="text-[11px] text-slate-400">
                  Date : {new Date(previewDoc.createdAt).toLocaleDateString('fr-FR')}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="text-[10px] font-bold uppercase text-slate-400">Facturé à</div>
              <div className="font-black text-slate-900 text-sm">{previewDoc.customerName}</div>
              <div className="text-slate-600">{previewDoc.customerEmail}</div>
              {previewDoc.customerAddress && <div className="text-slate-500">{previewDoc.customerAddress}</div>}
            </div>

            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-400">
                  <th className="py-2 font-bold">Désignation</th>
                  <th className="py-2 font-bold text-center">Qté</th>
                  <th className="py-2 font-bold text-right">PU TTC</th>
                  <th className="py-2 font-bold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {previewDoc.items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="py-3 font-bold text-slate-900">{it.title}</td>
                    <td className="py-3 text-center">{it.qty}</td>
                    <td className="py-3 text-right">{fmt(it.unitPrice)}</td>
                    <td className="py-3 text-right font-black">{fmt(it.qty * it.unitPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t border-slate-200 pt-4 space-y-1 text-xs max-w-xs ml-auto">
              <div className="flex justify-between text-slate-600">
                <span>Sous-total TTC</span>
                <span>{fmt(previewDoc.subtotal)}</span>
              </div>
              {previewDoc.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Remise</span>
                  <span>-{fmt(previewDoc.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Dont TVA ({previewDoc.taxRate}%)</span>
                <span>{fmt(previewDoc.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-950 pt-2 border-t border-slate-200">
                <span>Total Net TTC</span>
                <span>{fmt(previewDoc.total)}</span>
              </div>
            </div>

            {previewDoc.notes && <p className="text-xs text-slate-500 italic">{previewDoc.notes}</p>}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setPreviewDoc(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer">
                Fermer
              </button>
              <button
                type="button"
                onClick={() => typeof window !== 'undefined' && window.print()}
                className="px-5 py-2 rounded-xl bg-[#0B131E] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>Imprimer / Sauvegarder PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 3. REVIEWS VIEW
// ============================================================================
export function ReviewsView({
  reviews,
  onTogglePublish,
  onReplyReview,
  onTrashReview
}: {
  reviews: any[];
  onTogglePublish: (reviewId: string, nextVal: boolean) => Promise<void>;
  onReplyReview: (reviewId: string, reply: string) => Promise<void>;
  onTrashReview: (reviewId: string) => Promise<void>;
}) {
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      {reviews.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs text-slate-400">
          Aucun avis enregistré pour cette boutique.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    {Array.from({ length: Number(rev.rating || 5) }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="text-sm font-black text-slate-900">{rev.author_name}</div>
                  {rev.service_name && <div className="text-[11px] font-semibold text-[#F28611]">{rev.service_name}</div>}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onTogglePublish(rev.id, !rev.is_published)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                      rev.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {rev.is_published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {rev.is_published ? 'Publié' : 'Masqué'}
                  </button>
                  <button type="button" onClick={() => onTrashReview(rev.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-700 italic leading-relaxed">« {rev.comment} »</p>
              <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                <input
                  type="text"
                  value={replyDrafts[rev.id] !== undefined ? replyDrafts[rev.id] : (rev.owner_reply || '')}
                  onChange={(e) => setReplyDrafts((p) => ({ ...p, [rev.id]: e.target.value }))}
                  placeholder="Réponse du propriétaire..."
                  className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#F28611]"
                />
                <button
                  type="button"
                  onClick={() => onReplyReview(rev.id, replyDrafts[rev.id] !== undefined ? replyDrafts[rev.id] : (rev.owner_reply || ''))}
                  className="px-3 py-1.5 rounded-xl bg-[#0B131E] text-white text-xs font-bold cursor-pointer"
                >
                  Répondre
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. ABANDONED CARTS VIEW
// ============================================================================
export function AbandonedCartsView({
  abandonedCarts,
  coupons,
  currency,
  currencyPosition = 'after',
  onUpdateStatus,
  onToast
}: {
  abandonedCarts: EcomAbandonedCart[];
  coupons: EcomCoupon[];
  currency: string;
  currencyPosition?: 'before' | 'after';
  onUpdateStatus: (id: string, status: EcomAbandonedCart['status']) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const fmt = (val: number) => formatStoreCurrency(val, currency, currencyPosition);
  const firstCoupon = coupons.find((c) => c.isActive)?.code || 'CYCLE5';

  const copyReminder = (cart: EcomAbandonedCart) => {
    const text = `Bonjour ${cart.customerName || ''}, vos vélos (${cart.items.map((i) => i.title).join(', ')}) vous attendent dans votre panier ! Finalisez votre commande avec le code promo ${firstCoupon}.`;
    navigator.clipboard?.writeText(text).catch(() => {});
    onToast(`Message de relance avec code ${firstCoupon} copié`);
    onUpdateStatus(cart.id, 'REMINDED');
  };

  return (
    <div className="space-y-4">
      {abandonedCarts.map((cart) => (
        <div key={cart.id} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#F28611]" />
              <span className="text-sm font-black text-slate-900">{cart.customerName || 'Visiteur anonyme'}</span>
              <span className="text-xs text-slate-500">{cart.customerEmail || 'Email non renseigné'}</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                  cart.status === 'RECOVERED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : cart.status === 'REMINDED'
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-amber-100 text-amber-800'
                }`}
              >
                {cart.status === 'RECOVERED' ? 'Récupéré' : cart.status === 'REMINDED' ? 'Relancé' : 'Abandonné'}
              </span>
            </div>
            <div className="text-xs text-slate-600">
              {cart.items.map((it) => `${it.quantity}× ${it.title}`).join(' • ')}
            </div>
            <div className="text-xs text-slate-400">
              Dernière activité : {new Date(cart.lastActivityAt).toLocaleString('fr-FR')}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-lg font-black text-slate-950">{fmt(cart.subtotal)}</div>
            <button
              type="button"
              onClick={() => copyReminder(cart)}
              className="px-3.5 py-2 rounded-xl bg-[#F28611] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Relancer ({firstCoupon})</span>
            </button>
            {cart.status !== 'RECOVERED' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(cart.id, 'RECOVERED')}
                className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold cursor-pointer"
              >
                Marquer récupéré
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// 5. COUPONS VIEW
// ============================================================================
export function CouponsView({
  coupons,
  currency,
  currencyPosition = 'after',
  onSaveCoupons,
  onTrashCoupon
}: {
  coupons: EcomCoupon[];
  currency: string;
  currencyPosition?: 'before' | 'after';
  onSaveCoupons: (next: EcomCoupon[], msg: string) => Promise<void>;
  onTrashCoupon: (coupon: EcomCoupon) => Promise<void>;
}) {
  const [form, setForm] = useState({
    code: '',
    type: 'PERCENT' as 'PERCENT' | 'FIXED',
    value: '10',
    minOrderAmount: '100',
    maxUses: '100',
    expiresAt: '2026-12-31',
    description: ''
  });
  const fmt = (val: number) => formatStoreCurrency(val, currency, currencyPosition);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    const entry: EcomCoupon = {
      id: `cpn-${Date.now()}`,
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value || 0),
      minOrderAmount: Number(form.minOrderAmount || 0),
      maxUses: Number(form.maxUses || 100),
      usedCount: 0,
      expiresAt: form.expiresAt,
      isActive: true,
      description: form.description.trim()
    };
    setForm((f) => ({ ...f, code: '', description: '' }));
    await onSaveCoupons([entry, ...coupons], `Code promo ${entry.code} créé`);
  };

  const toggleActive = async (cpn: EcomCoupon) => {
    const next = coupons.map((c) => (c.id === cpn.id ? { ...c, isActive: !c.isActive } : c));
    await onSaveCoupons(next, `Coupon ${cpn.code} ${cpn.isActive ? 'désactivé' : 'activé'}`);
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleAdd} className="bg-white p-5 rounded-3xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs items-end">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Code *</label>
          <input type="text" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="EX: ETE2026" className="w-full p-2.5 rounded-xl border border-slate-200 font-mono font-bold uppercase" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Type</label>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white">
            <option value="PERCENT">Pourcentage (%)</option>
            <option value="FIXED">Montant fixe</option>
          </select>
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Valeur</label>
          <input type="number" required value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Commande min</label>
          <input type="number" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Expiration</label>
          <input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200" />
        </div>
        <button type="submit" className="py-2.5 px-4 rounded-xl bg-[#F28611] text-white font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Créer coupon</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B131E] text-[#F59E0B] font-mono text-xs font-black">
                <Tag className="w-3.5 h-3.5" />
                {c.code}
              </span>
              <span className="text-base font-black text-[#F28611]">
                -{c.type === 'PERCENT' ? `${c.value}%` : fmt(c.value)}
              </span>
            </div>
            <p className="text-xs text-slate-600">{c.description || 'Réduction applicable au panier.'}</p>
            <div className="text-[11px] text-slate-400 space-y-0.5">
              <div>Min. commande : {fmt(c.minOrderAmount)}</div>
              <div>Utilisations : {c.usedCount} / {c.maxUses} • Expire le {c.expiresAt || 'Jamais'}</div>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => toggleActive(c)}
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold cursor-pointer ${
                  c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {c.isActive ? 'Actif' : 'Désactivé'}
              </button>
              <button type="button" onClick={() => onTrashCoupon(c)} className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer">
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
// 6. CUSTOMERS 360 VIEW (Orders + Invoices/Quotes + Abandoned + Reviews + Chat)
// ============================================================================
interface CustomerProfile {
  key: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  ordersCount: number;
  totalSpent: number;
  lastActivityAt: string;
  orders: any[];
  invoices: EcomInvoiceDoc[];
  abandonedCarts: EcomAbandonedCart[];
  reviews: any[];
  chatThreads: EcomChatThread[];
}

export function CustomersView({
  storeOrders,
  invoices,
  abandonedCarts,
  reviews,
  chatThreads,
  currency,
  currencyPosition = 'after',
  onNavigateTab
}: {
  storeOrders: any[];
  invoices: EcomInvoiceDoc[];
  abandonedCarts: EcomAbandonedCart[];
  reviews: any[];
  chatThreads: EcomChatThread[];
  currency: string;
  currencyPosition?: 'before' | 'after';
  onNavigateTab: (tab: any) => void;
}) {
  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState<'ALL' | 'VIP' | 'ABANDONED' | 'DOCS'>('ALL');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'orders' | 'invoices' | 'abandoned' | 'interactions'>('orders');

  const fmt = (val: number) => formatStoreCurrency(val, currency, currencyPosition);

  const profiles = useMemo(() => {
    const map = new Map<string, CustomerProfile>();

    const getOrCreate = (rawEmail?: string, rawName?: string, fallbackId?: string) => {
      const emailClean = String(rawEmail || '').trim();
      const nameClean = String(rawName || 'Client').trim();
      const key = (emailClean || nameClean || fallbackId || 'client').toLowerCase();
      let entry = map.get(key);
      if (!entry) {
        entry = {
          key,
          name: nameClean || emailClean || 'Client',
          email: emailClean || '-',
          phone: '-',
          address: '-',
          ordersCount: 0,
          totalSpent: 0,
          lastActivityAt: '',
          orders: [],
          invoices: [],
          abandonedCarts: [],
          reviews: [],
          chatThreads: []
        };
        map.set(key, entry);
      }
      return entry;
    };

    const touchDate = (entry: CustomerProfile, dt?: string) => {
      if (!dt) return;
      if (!entry.lastActivityAt || new Date(dt).getTime() > new Date(entry.lastActivityAt).getTime()) {
        entry.lastActivityAt = dt;
      }
    };

    for (const o of storeOrders) {
      const p = getOrCreate(o.customer_email, o.customer_name, o.id);
      if (o.customer_phone && p.phone === '-') p.phone = o.customer_phone;
      if (o.shipping_address && p.address === '-') p.address = o.shipping_address;
      p.orders.push(o);
      p.ordersCount += 1;
      if ((o.status || 'PAID') !== 'CANCELLED') {
        p.totalSpent += Number(o.total_amount || 0);
      }
      touchDate(p, o.created_at);
    }

    for (const inv of invoices || []) {
      const p = getOrCreate(inv.customerEmail, inv.customerName, inv.id);
      if (inv.customerPhone && p.phone === '-') p.phone = inv.customerPhone;
      if (inv.customerAddress && p.address === '-') p.address = inv.customerAddress;
      p.invoices.push(inv);
      touchDate(p, inv.createdAt);
    }

    for (const cart of abandonedCarts || []) {
      const p = getOrCreate(cart.customerEmail, cart.customerName, cart.id);
      if (cart.customerPhone && p.phone === '-') p.phone = cart.customerPhone;
      p.abandonedCarts.push(cart);
      touchDate(p, cart.lastActivityAt);
    }

    for (const th of chatThreads || []) {
      const key = String(th.visitorEmail || th.visitorName || '').trim().toLowerCase();
      if (key && map.has(key)) {
        map.get(key)!.chatThreads.push(th);
        touchDate(map.get(key)!, th.updatedAt);
      }
    }

    for (const rev of reviews || []) {
      const revName = String(rev.author_name || '').trim().toLowerCase();
      if (!revName) continue;
      for (const p of map.values()) {
        const pFirst = p.name.toLowerCase().split(' ')[0];
        if (p.name.toLowerCase() === revName || (pFirst.length >= 3 && revName.startsWith(pFirst))) {
          p.reviews.push(rev);
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [storeOrders, invoices, abandonedCarts, reviews, chatThreads]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      const mSeg =
        segment === 'ALL' ||
        (segment === 'VIP' && (p.totalSpent >= 2500 || p.ordersCount >= 2)) ||
        (segment === 'ABANDONED' && p.abandonedCarts.some((c) => c.status !== 'RECOVERED')) ||
        (segment === 'DOCS' && p.invoices.length > 0);
      const mSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q);
      return mSeg && mSearch;
    });
  }, [profiles, segment, search]);

  const avgSpentPerCustomer = useMemo(() => {
    const buyers = profiles.filter((p) => p.ordersCount > 0);
    if (buyers.length === 0) return 0;
    return buyers.reduce((s, p) => s + p.totalSpent, 0) / buyers.length;
  }, [profiles]);

  const withOpenAbandoned = useMemo(
    () => profiles.filter((p) => p.abandonedCarts.some((c) => c.status !== 'RECOVERED')).length,
    [profiles]
  );

  return (
    <div className="space-y-5">
      {/* Compact Customer KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-500">Total clients</div>
            <div className="text-2xl font-black text-slate-950 mt-0.5">{profiles.length}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-500">Valeur moyenne client</div>
            <div className="text-2xl font-black text-slate-950 mt-0.5">{fmt(avgSpentPerCustomer)}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => setSegment('ABANDONED')}
          className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between hover:border-slate-400 cursor-pointer"
        >
          <div>
            <div className="text-xs font-bold text-slate-500">Paniers abandonnés à relancer</div>
            <div className="text-2xl font-black text-slate-950 mt-0.5">{withOpenAbandoned}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: `Tous (${profiles.length})` },
            { id: 'VIP', label: 'Clients VIP' },
            { id: 'ABANDONED', label: 'Panier abandonné' },
            { id: 'DOCS', label: 'Avec Facture / Devis' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSegment(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                segment === tab.id ? 'bg-[#0B131E] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher nom, email, téléphone..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#0B131E]"
          />
        </div>
      </div>

      {/* Customers Table + Expandable 360 Dossier */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-left text-slate-500">
              <tr>
                <th className="py-3.5 px-4 font-extrabold">Client</th>
                <th className="py-3.5 px-4 font-extrabold">Coordonnées</th>
                <th className="py-3.5 px-4 font-extrabold">Commandes, Factures & Paniers</th>
                <th className="py-3.5 px-4 font-extrabold text-right">Total dépensé</th>
                <th className="py-3.5 px-4 font-extrabold text-right">Dossier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    Aucun client ne correspond à ces critères.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const isOpen = selectedKey === c.key;
                  const initials = c.name
                    .split(' ')
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();
                  const openAband = c.abandonedCarts.filter((x) => x.status !== 'RECOVERED').length;

                  return (
                    <React.Fragment key={c.key}>
                      <tr className={`transition-colors ${isOpen ? 'bg-slate-50' : 'hover:bg-slate-50/70'}`}>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[#0B131E] text-white font-black text-[11px] flex items-center justify-center shrink-0">
                              {initials || 'CL'}
                            </div>
                            <div>
                              <div className="font-black text-slate-900 flex items-center gap-1.5">
                                <span>{c.name}</span>
                                {c.totalSpent >= 2500 && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase">
                                    VIP
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate max-w-[200px]">{c.address}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-slate-700 font-medium">{c.email}</div>
                          <div className="text-[11px] text-slate-400">{c.phone}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                              {c.ordersCount} cmd
                            </span>
                            {c.invoices.length > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                                {c.invoices.length} doc(s)
                              </span>
                            )}
                            {openAband > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold">
                                {openAband} panier(s) aband.
                              </span>
                            )}
                            {c.reviews.length > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">
                                {c.reviews.length} avis
                              </span>
                            )}
                            {c.chatThreads.length > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[10px] font-bold">
                                {c.chatThreads.length} chat
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-black text-slate-950">
                          {fmt(c.totalSpent)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedKey(isOpen ? null : c.key);
                              setDetailTab('orders');
                            }}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                              isOpen ? 'bg-[#0B131E] text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                            }`}
                          >
                            <span>Fiche 360°</span>
                            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr className="bg-slate-50/90">
                          <td colSpan={5} className="p-4 sm:p-5">
                            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-2xs">
                              {/* Customer Info Strip + Quick Jump Links */}
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                                  {c.email !== '-' && (
                                    <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1.5 font-semibold hover:text-slate-950">
                                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                                      <span>{c.email}</span>
                                    </a>
                                  )}
                                  {c.phone !== '-' && (
                                    <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1.5 font-semibold hover:text-slate-950">
                                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                                      <span>{c.phone}</span>
                                    </a>
                                  )}
                                  {c.address !== '-' && (
                                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                      <span>{c.address}</span>
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                  <button type="button" onClick={() => onNavigateTab('orders')} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer">
                                    <span>Commandes</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                  </button>
                                  <button type="button" onClick={() => onNavigateTab('invoices')} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer">
                                    <span>Factures & Devis</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                  </button>
                                  <button type="button" onClick={() => onNavigateTab('abandoned')} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer">
                                    <span>Paniers abandonnés</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              {/* 360 Sub-Tabs */}
                              <div className="flex flex-wrap items-center gap-1.5">
                                {[
                                  { id: 'orders', label: `Commandes (${c.orders.length})` },
                                  { id: 'invoices', label: `Factures, Reçus & Devis (${c.invoices.length})` },
                                  { id: 'abandoned', label: `Paniers abandonnés (${c.abandonedCarts.length})` },
                                  { id: 'interactions', label: `Avis & Chat (${c.reviews.length + c.chatThreads.length})` }
                                ].map((st) => (
                                  <button
                                    key={st.id}
                                    type="button"
                                    onClick={() => setDetailTab(st.id as any)}
                                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer ${
                                      detailTab === st.id ? 'bg-[#0B131E] text-white' : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {st.label}
                                  </button>
                                ))}
                              </div>

                              {detailTab === 'orders' && (
                                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                                  {c.orders.length === 0 ? (
                                    <div className="p-4 text-center text-slate-400">Aucune commande passée.</div>
                                  ) : (
                                    c.orders.map((ord) => {
                                      const stMeta = ORDER_STATUS_META[ord.status || 'PAID'] || ORDER_STATUS_META.PAID;
                                      return (
                                        <div key={ord.id} className="p-3 flex items-center justify-between gap-3 bg-white">
                                          <div>
                                            <div className="font-mono font-bold text-slate-900">{ord.order_number}</div>
                                            <div className="text-[11px] text-slate-400">
                                              {ord.created_at ? new Date(ord.created_at).toLocaleDateString('fr-FR') : 'Récente'}
                                            </div>
                                          </div>
                                          <div className="flex items-center gap-3">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${stMeta.badgeCls}`}>
                                              {stMeta.label}
                                            </span>
                                            <span className="font-black text-slate-950">{fmt(Number(ord.total_amount || 0))}</span>
                                          </div>
                                        </div>
                                      );
                                    })
                                  )}
                                </div>
                              )}

                              {detailTab === 'invoices' && (
                                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                                  {c.invoices.length === 0 ? (
                                    <div className="p-4 text-center text-slate-400">Aucune facture, reçu ou devis rattaché.</div>
                                  ) : (
                                    c.invoices.map((doc) => (
                                      <div key={doc.id} className="p-3 flex items-center justify-between gap-3 bg-white">
                                        <div>
                                          <div className="font-mono font-bold text-slate-900">{doc.number}</div>
                                          <div className="text-[11px] text-slate-400">{doc.docType} • {new Date(doc.createdAt).toLocaleDateString('fr-FR')}</div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">{doc.status}</span>
                                          <span className="font-black text-slate-950">{fmt(doc.total)}</span>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              )}

                              {detailTab === 'abandoned' && (
                                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                                  {c.abandonedCarts.length === 0 ? (
                                    <div className="p-4 text-center text-slate-400">Aucun panier abandonné pour ce client.</div>
                                  ) : (
                                    c.abandonedCarts.map((cart) => (
                                      <div key={cart.id} className="p-3 flex items-center justify-between gap-3 bg-white">
                                        <div>
                                          <div className="font-bold text-slate-900">{cart.items.map((it) => `${it.quantity}× ${it.title}`).join(', ')}</div>
                                          <div className="text-[11px] text-slate-400">{new Date(cart.lastActivityAt).toLocaleString('fr-FR')}</div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">{cart.status}</span>
                                          <span className="font-black text-slate-950">{fmt(cart.subtotal)}</span>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              )}

                              {detailTab === 'interactions' && (
                                <div className="space-y-2">
                                  {c.reviews.length === 0 && c.chatThreads.length === 0 ? (
                                    <div className="p-4 text-center text-slate-400 border border-slate-200 rounded-xl">
                                      Aucun avis ou échange de chat rattaché.
                                    </div>
                                  ) : (
                                    <>
                                      {c.reviews.map((rev) => (
                                        <div key={rev.id} className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                                          <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-900 inline-flex items-center gap-1">
                                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> Avis — {rev.service_name || 'Produit'}
                                            </span>
                                            <span className="text-[10px] font-bold text-slate-400">{rev.date}</span>
                                          </div>
                                          <p className="text-slate-600 italic">« {rev.comment} »</p>
                                        </div>
                                      ))}
                                      {c.chatThreads.map((th) => (
                                        <div key={th.id} className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                                          <div>
                                            <div className="font-bold text-slate-900 inline-flex items-center gap-1">
                                              <MessageCircle className="w-3.5 h-3.5 text-sky-600" /> Conversation Chat ({th.messages.length} msg)
                                            </div>
                                            <div className="text-[11px] text-slate-500 truncate max-w-md">
                                              {th.messages[th.messages.length - 1]?.text || 'Fil de discussion'}
                                            </div>
                                          </div>
                                          <button type="button" onClick={() => onNavigateTab('chat')} className="px-2.5 py-1 rounded-lg bg-[#0B131E] text-white text-[10px] font-bold cursor-pointer">
                                            Ouvrir Chat
                                          </button>
                                        </div>
                                      ))}
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
