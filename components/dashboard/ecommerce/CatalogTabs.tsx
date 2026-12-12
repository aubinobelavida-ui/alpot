'use client';

import React, { useState, useMemo } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Upload,
  X,
  Tag,
  Award,
  FolderTree,
  Star,
  Zap,
  Copy,
  ExternalLink,
  Check,
  Link2
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/client-upload';
import {
  formatStoreCurrency,
  type EcomCategory,
  type EcomBrand,
  type EcomTag
} from '@/lib/ecommerce-suite';

export function parseProductImage(p: any): string {
  if (p?.image && typeof p.image === 'string') return p.image;
  if (p?.image_url && typeof p.image_url === 'string') return p.image_url;
  if (Array.isArray(p?.images) && p.images[0]) return p.images[0];
  if (typeof p?.images_json === 'string' && p.images_json.trim()) {
    try {
      const parsed = JSON.parse(p.images_json);
      if (Array.isArray(parsed) && parsed[0]) return parsed[0];
    } catch {}
  }
  return '/images/fahrrad/slide-1.png';
}

export function parseProductTags(p: any): string[] {
  if (Array.isArray(p?.tags)) return p.tags;
  if (typeof p?.tags_json === 'string' && p.tags_json.trim()) {
    try {
      const parsed = JSON.parse(p.tags_json);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
}

export function slugifyProduct(input: string): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '') || 'produit';
}

export function ensureUniqueSlug(
  candidate: string,
  existingProducts: any[],
  ignoreId?: string | null
): string {
  const base = slugifyProduct(candidate);
  const taken = new Set(
    existingProducts
      .filter((p) => !ignoreId || p.id !== ignoreId)
      .map((p) => slugifyProduct(p.slug || p.title || ''))
  );
  if (!taken.has(base)) return base;
  let idx = 2;
  while (taken.has(`${base}-${idx}`)) idx++;
  return `${base}-${idx}`;
}

// ============================================================================
// 1. PRODUCTS VIEW (Compact List + Inline Quick Edit + Slug + Duplicate + View)
// ============================================================================
export function ProductsView({
  siteId,
  subdomain,
  products,
  categories,
  brands,
  tags,
  currency,
  currencyPosition = 'after',
  onSaveProducts,
  onTrashProduct,
  onToast
}: {
  siteId: string;
  subdomain: string;
  products: any[];
  categories: EcomCategory[];
  brands: EcomBrand[];
  tags: EcomTag[];
  currency: string;
  currencyPosition?: 'before' | 'after';
  onSaveProducts: (nextList: any[], msg: string) => Promise<void>;
  onTrashProduct: (product: any) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Inline Quick Edit state
  const [quickEditId, setQuickEditId] = useState<string | null>(null);
  const [quickSaving, setQuickSaving] = useState(false);
  const [customQuickTag, setCustomQuickTag] = useState('');
  const [quickForm, setQuickForm] = useState({
    title: '',
    slug: '',
    price: '',
    compare_price: '',
    stock: '0',
    sku: '',
    category_name: 'E-Bikes',
    brand_name: '',
    tags: [] as string[],
    is_featured: false
  });

  const [form, setForm] = useState({
    title: '',
    slug: '',
    category_name: categories[0]?.name || 'E-Bikes',
    brand_name: brands[0]?.name || '',
    tags: [] as string[],
    price: '',
    compare_price: '',
    stock: '10',
    sku: '',
    description: '',
    image: '/images/fahrrad/slide-1.png',
    is_featured: true
  });

  const fmt = (val: number) => formatStoreCurrency(val, currency, currencyPosition);

  const catOptions = useMemo(() => {
    const names = Array.from(
      new Set([
        ...categories.map((c) => c.name),
        ...products.map((p) => p.category_name).filter(Boolean)
      ])
    );
    return names;
  }, [categories, products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const mCat = catFilter === 'ALL' || (p.category_name || '').toLowerCase() === catFilter.toLowerCase();
      const mBrand = brandFilter === 'ALL' || (p.brand_name || '').toLowerCase() === brandFilter.toLowerCase();
      const mSearch =
        !q ||
        (p.title || '').toLowerCase().includes(q) ||
        (p.slug || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.brand_name || '').toLowerCase().includes(q);
      return mCat && mBrand && mSearch;
    });
  }, [products, catFilter, brandFilter, search]);

  const openAdd = () => {
    setEditingId(null);
    setSlugTouched(false);
    setForm({
      title: '',
      slug: '',
      category_name: catOptions[0] || 'E-Bikes',
      brand_name: brands[0]?.name || '',
      tags: [],
      price: '2190',
      compare_price: '2490',
      stock: '8',
      sku: `CS-${Math.floor(100 + Math.random() * 899)}`,
      description: '',
      image: '/images/fahrrad/slide-1.png',
      is_featured: true
    });
    setModalOpen(true);
  };

  const openEdit = (p: any) => {
    setEditingId(p.id);
    setSlugTouched(true);
    setForm({
      title: p.title || '',
      slug: p.slug || slugifyProduct(p.title || ''),
      category_name: p.category_name || 'E-Bikes',
      brand_name: p.brand_name || '',
      tags: parseProductTags(p),
      price: String(p.price ?? ''),
      compare_price: p.compare_price != null ? String(p.compare_price) : '',
      stock: String(p.stock ?? 5),
      sku: p.sku || '',
      description: p.description || '',
      image: parseProductImage(p),
      is_featured: Boolean(p.is_featured)
    });
    setModalOpen(true);
  };

  const openQuickEdit = (p: any) => {
    if (quickEditId === p.id) {
      setQuickEditId(null);
      return;
    }
    setQuickEditId(p.id);
    setCustomQuickTag('');
    setQuickForm({
      title: p.title || '',
      slug: p.slug || slugifyProduct(p.title || ''),
      price: String(p.price ?? 0),
      compare_price: p.compare_price != null ? String(p.compare_price) : '',
      stock: String(p.stock ?? 0),
      sku: p.sku || '',
      category_name: p.category_name || catOptions[0] || 'E-Bikes',
      brand_name: p.brand_name || '',
      tags: parseProductTags(p),
      is_featured: Boolean(p.is_featured)
    });
  };

  const handleSaveQuickEdit = async (e: React.FormEvent, prod: any) => {
    e.preventDefault();
    if (!quickForm.title.trim()) return;
    setQuickSaving(true);
    const cleanSlug = ensureUniqueSlug(quickForm.slug || quickForm.title, products, prod.id);
    const nextList = products.map((p) =>
      p.id === prod.id
        ? {
            ...p,
            title: quickForm.title.trim(),
            slug: cleanSlug,
            price: Number(quickForm.price || 0),
            compare_price: quickForm.compare_price ? Number(quickForm.compare_price) : null,
            stock: Number(quickForm.stock || 0),
            sku: quickForm.sku.trim(),
            category_name: quickForm.category_name,
            brand_name: quickForm.brand_name,
            tags: quickForm.tags,
            is_featured: quickForm.is_featured ? 1 : 0
          }
        : p
    );
    await onSaveProducts(nextList, 'Édition rapide enregistrée');
    setQuickSaving(false);
    setQuickEditId(null);
  };

  const handleDuplicate = async (prod: any) => {
    const newTitle = `${prod.title} (Copie)`;
    const baseSlug = `${prod.slug || slugifyProduct(prod.title || 'produit')}-copie`;
    const uniqueSlug = ensureUniqueSlug(baseSlug, products, null);
    const baseSku = prod.sku ? `${prod.sku}-COP` : `CS-${Math.floor(100 + Math.random() * 899)}`;
    const copyEntry = {
      ...prod,
      id: `prod-${siteId}-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`,
      title: newTitle,
      slug: uniqueSlug,
      sku: baseSku,
      images: [parseProductImage(prod)],
      tags: parseProductTags(prod),
      is_featured: 0
    };
    await onSaveProducts([copyEntry, ...products], `« ${prod.title} » dupliqué`);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadMediaFile(file, { siteId });
      setForm((f) => ({ ...f, image: url }));
      onToast('Photo enregistrée dans Turso Cloud');
    } catch (err: any) {
      onToast(err?.message || 'Erreur upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    const cleanSlug = ensureUniqueSlug(form.slug || form.title, products, editingId);
    const entry = {
      id: editingId || `prod-${siteId}-${Date.now()}`,
      title: form.title.trim(),
      slug: cleanSlug,
      category_name: form.category_name,
      brand_name: form.brand_name,
      tags: form.tags,
      price: Number(form.price || 0),
      compare_price: form.compare_price ? Number(form.compare_price) : null,
      stock: Number(form.stock || 0),
      sku: form.sku.trim(),
      description: form.description.trim(),
      images: [form.image || '/images/fahrrad/slide-1.png'],
      is_featured: form.is_featured ? 1 : 0
    };
    const nextList = editingId ? products.map((p) => (p.id === editingId ? { ...p, ...entry } : p)) : [entry, ...products];
    setModalOpen(false);
    await onSaveProducts(nextList, editingId ? 'Produit mis à jour' : 'Produit ajouté au catalogue');
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      {/* Filter & Actions Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher nom, slug, SKU, marque..."
              className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#F28611]"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 outline-none"
          >
            <option value="ALL">Toutes catégories</option>
            {catOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 outline-none"
          >
            <option value="ALL">Toutes marques</option>
            {brands.map((b) => (
              <option key={b.id} value={b.name}>{b.name}</option>
            ))}
          </select>
          <span className="text-[11px] font-bold text-slate-400 px-1">
            {filtered.length} produit(s)
          </span>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 rounded-xl bg-[#F28611] hover:bg-orange-600 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau produit</span>
        </button>
      </div>

      {/* Compact List View */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="hidden lg:grid lg:grid-cols-12 gap-3 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
          <div className="col-span-6">Produit & Actions rapides</div>
          <div className="col-span-2">Catégorie / Marque</div>
          <div className="col-span-2">SKU & Stock</div>
          <div className="col-span-2 text-right">Prix</div>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              Aucun produit ne correspond à votre recherche.
            </div>
          ) : (
            filtered.map((prod) => {
              const pTags = parseProductTags(prod);
              const prodSlug = prod.slug || slugifyProduct(prod.title || '');
              const viewHref = `/sites/${subdomain}?p=produit&product=${encodeURIComponent(prodSlug)}`;
              const isQuickOpen = quickEditId === prod.id;
              const stockVal = Number(prod.stock ?? 0);

              return (
                <div key={prod.id} className="transition-colors hover:bg-slate-50/70">
                  <div className="p-3 sm:px-4 sm:py-3 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                    {/* Thumbnail + Title + Slug + Direct Row Actions */}
                    <div className="lg:col-span-6 flex items-start sm:items-center gap-3 min-w-0">
                      <div className="relative w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                        <img src={parseProductImage(prod)} alt={prod.title} className="w-full h-full object-cover" />
                        {Boolean(prod.is_featured) && (
                          <span
                            title="Produit en vedette"
                            className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#F28611] text-white flex items-center justify-center shadow-xs"
                          >
                            <Star className="w-2.5 h-2.5 fill-current" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 truncate">{prod.title}</h4>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-mono text-slate-500 max-w-[200px] truncate">
                            <Link2 className="w-2.5 h-2.5 shrink-0 text-slate-400" />
                            <span>/{prodSlug}</span>
                          </span>
                        </div>

                        {pTags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {pTags.map((t) => (
                              <span key={t} className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-orange-50 text-[#F28611]">
                                #{t}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-1 pt-0.5 text-[11px] font-bold">
                          <button
                            type="button"
                            onClick={() => openEdit(prod)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Modifier</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openQuickEdit(prod)}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                              isQuickOpen
                                ? 'bg-[#0B131E] text-white'
                                : 'bg-amber-50 hover:bg-amber-100 text-amber-800'
                            }`}
                          >
                            <Zap className="w-3 h-3" />
                            <span>Édition rapide</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(prod)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 hover:bg-sky-100 text-sky-700 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Dupliquer</span>
                          </button>
                          <a
                            href={viewHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Voir le produit</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => onTrashProduct(prod)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Category & Brand */}
                    <div className="lg:col-span-2 flex flex-wrap lg:flex-col items-start gap-1 text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-[#0B131E] text-white font-bold text-[10px]">
                        {prod.category_name || 'Catalogue'}
                      </span>
                      {prod.brand_name && (
                        <span className="text-[11px] font-extrabold text-[#F28611] uppercase">
                          {prod.brand_name}
                        </span>
                      )}
                    </div>

                    {/* SKU & Stock */}
                    <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-start gap-2 lg:gap-1 text-xs">
                      <span className="font-mono text-[11px] text-slate-500">{prod.sku || 'SANS SKU'}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          stockVal <= 0
                            ? 'bg-rose-100 text-rose-700'
                            : stockVal <= 4
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        Stock : {stockVal}
                      </span>
                    </div>

                    {/* Price */}
                    <div className="lg:col-span-2 flex lg:flex-col items-baseline lg:items-end gap-2 lg:gap-0.5">
                      <span className="text-sm font-black text-slate-950">{fmt(Number(prod.price || 0))}</span>
                      {Number(prod.compare_price || 0) > Number(prod.price || 0) && (
                        <span className="text-[11px] text-slate-400 line-through">{fmt(Number(prod.compare_price))}</span>
                      )}
                    </div>
                  </div>

                  {/* Inline Quick Edit Drawer */}
                  {isQuickOpen && (
                    <form
                      onSubmit={(e) => handleSaveQuickEdit(e, prod)}
                      className="mx-3 mb-3 p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black text-slate-900 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-[#F28611]" />
                          <span>Édition rapide — {prod.title}</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 truncate max-w-xs">
                          /sites/{subdomain}?p=produit&product={slugifyProduct(quickForm.slug || quickForm.title)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Titre *</label>
                          <input
                            type="text"
                            required
                            value={quickForm.title}
                            onChange={(e) => setQuickForm({ ...quickForm, title: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-[#F28611]"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Slug URL *</label>
                          <input
                            type="text"
                            required
                            value={quickForm.slug}
                            onChange={(e) => setQuickForm({ ...quickForm, slug: e.target.value })}
                            onBlur={() => setQuickForm((f) => ({ ...f, slug: slugifyProduct(f.slug || f.title) }))}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono outline-none focus:border-[#F28611]"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Prix *</label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={quickForm.price}
                            onChange={(e) => setQuickForm({ ...quickForm, price: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-[#F28611]"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Prix barré</label>
                          <input
                            type="number"
                            step="0.01"
                            value={quickForm.compare_price}
                            onChange={(e) => setQuickForm({ ...quickForm, compare_price: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-[#F28611]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Stock</label>
                          <input
                            type="number"
                            value={quickForm.stock}
                            onChange={(e) => setQuickForm({ ...quickForm, stock: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-[#F28611]"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">SKU</label>
                          <input
                            type="text"
                            value={quickForm.sku}
                            onChange={(e) => setQuickForm({ ...quickForm, sku: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono outline-none focus:border-[#F28611]"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Catégorie</label>
                          <select
                            value={quickForm.category_name}
                            onChange={(e) => setQuickForm({ ...quickForm, category_name: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none"
                          >
                            {catOptions.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Marque</label>
                          <select
                            value={quickForm.brand_name}
                            onChange={(e) => setQuickForm({ ...quickForm, brand_name: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none"
                          >
                            <option value="">Aucune</option>
                            {brands.map((b) => (
                              <option key={b.id} value={b.name}>{b.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Quick Tags & Featured */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-slate-600 mr-1">Étiquettes :</span>
                          {Array.from(new Set([...tags.map((t) => t.name), ...quickForm.tags])).map((tagName) => {
                            const active = quickForm.tags.includes(tagName);
                            const tagMeta = tags.find((t) => t.name === tagName);
                            return (
                              <button
                                key={tagName}
                                type="button"
                                onClick={() =>
                                  setQuickForm((f) => ({
                                    ...f,
                                    tags: active ? f.tags.filter((x) => x !== tagName) : [...f.tags, tagName]
                                  }))
                                }
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${
                                  active ? 'text-white border-transparent' : 'bg-white text-slate-600 border-slate-200'
                                }`}
                                style={active ? { backgroundColor: tagMeta?.color || '#F28611' } : undefined}
                              >
                                #{tagName}
                              </button>
                            );
                          })}
                          <div className="inline-flex items-center gap-1">
                            <input
                              type="text"
                              value={customQuickTag}
                              onChange={(e) => setCustomQuickTag(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  const cleaned = customQuickTag.trim();
                                  if (cleaned && !quickForm.tags.includes(cleaned)) {
                                    setQuickForm((f) => ({ ...f, tags: [...f.tags, cleaned] }));
                                    setCustomQuickTag('');
                                  }
                                }
                              }}
                              placeholder="+ tag..."
                              className="w-24 px-2 py-0.5 rounded-lg border border-slate-200 bg-white text-[10px] outline-none"
                            />
                            {customQuickTag.trim() && (
                              <button
                                type="button"
                                onClick={() => {
                                  const cleaned = customQuickTag.trim();
                                  if (cleaned && !quickForm.tags.includes(cleaned)) {
                                    setQuickForm((f) => ({ ...f, tags: [...f.tags, cleaned] }));
                                  }
                                  setCustomQuickTag('');
                                }}
                                className="px-2 py-0.5 rounded-lg bg-slate-800 text-white text-[10px] font-bold cursor-pointer"
                              >
                                OK
                              </button>
                            )}
                          </div>
                        </div>

                        <label className="inline-flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            checked={quickForm.is_featured}
                            onChange={(e) => setQuickForm({ ...quickForm, is_featured: e.target.checked })}
                            className="w-3.5 h-3.5 accent-[#F28611]"
                          />
                          <span>En vedette</span>
                        </label>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-200/80">
                        <button
                          type="button"
                          onClick={() => setQuickEditId(null)}
                          className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 font-bold cursor-pointer"
                        >
                          Annuler
                        </button>
                        <button
                          type="submit"
                          disabled={quickSaving}
                          className="px-4 py-1.5 rounded-lg bg-[#F28611] hover:bg-orange-600 text-white font-extrabold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{quickSaving ? 'Enregistrement...' : 'Mettre à jour'}</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col">
            <div className="px-5 py-4 bg-[#0B131E] text-white flex items-center justify-between">
              <span className="text-sm font-black">{editingId ? 'Modifier le produit' : 'Nouveau produit boutique'}</span>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-full bg-white/10 text-slate-300 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3.5 overflow-y-auto text-xs">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <img src={form.image || '/images/fahrrad/slide-1.png'} alt="" className="w-16 h-16 rounded-xl object-cover border" />
                <div className="flex-1 space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B131E] text-white font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>{uploading ? 'Import...' : 'Importer photo (Turso)'}</span>
                    <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                  </label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nom du produit *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((f) => ({
                      ...f,
                      title: val,
                      slug: !slugTouched ? slugifyProduct(val) : f.slug
                    }));
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#F28611]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Slug URL * <span className="font-normal text-slate-400">(/sites/{subdomain}?p=produit&product={slugifyProduct(form.slug || form.title)})</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm({ ...form, slug: e.target.value });
                  }}
                  onBlur={() => setForm((f) => ({ ...f, slug: slugifyProduct(f.slug || f.title) }))}
                  className="w-full p-2.5 rounded-xl border border-slate-200 font-mono outline-none focus:border-[#F28611]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Catégorie</label>
                  <select
                    value={form.category_name}
                    onChange={(e) => setForm({ ...form, category_name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white outline-none"
                  >
                    {catOptions.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Marque</label>
                  <select
                    value={form.brand_name}
                    onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white outline-none"
                  >
                    <option value="">Aucune</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">SKU</label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Étiquettes</label>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((t) => {
                    const active = form.tags.includes(t.name);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          setForm((f) => ({
                            ...f,
                            tags: active ? f.tags.filter((x) => x !== t.name) : [...f.tags, t.name]
                          }))
                        }
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                          active ? 'text-white border-transparent' : 'bg-white text-slate-600 border-slate-200'
                        }`}
                        style={active ? { backgroundColor: t.color } : undefined}
                      >
                        #{t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Prix *</label>
                  <input type="number" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Prix barré</label>
                  <input type="number" step="0.01" value={form.compare_price} onChange={(e) => setForm({ ...form, compare_price: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Stock</label>
                  <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
              </div>

              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="w-4 h-4 accent-[#F28611]" />
                <span>Mettre en avant sur la page d’accueil</span>
              </label>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#F28611] text-white font-extrabold cursor-pointer">
                  {saving ? 'Sauvegarde...' : editingId ? 'Mettre à jour' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 2. CATEGORIES VIEW
// ============================================================================
export function CategoriesView({
  siteId,
  categories,
  products,
  onSaveCategories,
  onTrashCategory,
  onToast
}: {
  siteId: string;
  categories: EcomCategory[];
  products: any[];
  onSaveCategories: (next: EcomCategory[], msg: string) => Promise<void>;
  onTrashCategory: (cat: EcomCategory) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', description: '', image: '/images/fahrrad/slide-1.png' });

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: '', slug: '', description: '', image: '/images/fahrrad/slide-1.png' });
    setModalOpen(true);
  };

  const openEdit = (cat: EcomCategory) => {
    setEditingId(cat.id);
    setForm({ name: cat.name, slug: cat.slug, description: cat.description, image: cat.image });
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      const { url } = await uploadMediaFile(f, { siteId });
      setForm((prev) => ({ ...prev, image: url }));
      onToast('Image catégorie importée');
    } catch {
      onToast('Erreur upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const slugVal =
      form.slug.trim() ||
      form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const entry: EcomCategory = {
      id: editingId || `cat-${Date.now()}`,
      name: form.name.trim(),
      slug: slugVal,
      description: form.description.trim(),
      image: form.image || '/images/fahrrad/slide-1.png',
      sortOrder: categories.length + 1
    };
    const next = editingId ? categories.map((c) => (c.id === editingId ? entry : c)) : [...categories, entry];
    setModalOpen(false);
    await onSaveCategories(next, editingId ? 'Catégorie mise à jour' : 'Nouvelle catégorie créée');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <FolderTree className="w-4 h-4 text-[#F28611]" />
          <span>{categories.length} catégorie(s) configurée(s)</span>
        </div>
        <button type="button" onClick={openAdd} className="px-4 py-2 rounded-xl bg-[#F28611] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Ajouter une catégorie</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const count = products.filter((p) => (p.category_name || '').toLowerCase() === cat.name.toLowerCase()).length;
          return (
            <div key={cat.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between">
              <div className="h-36 bg-slate-100 relative">
                <img src={cat.image || '/images/fahrrad/slide-1.png'} alt={cat.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-black bg-[#0B131E] text-white">
                  {count} produit(s)
                </span>
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <h4 className="text-sm font-black text-slate-900">{cat.name}</h4>
                  <p className="text-[11px] font-mono text-slate-400">/{cat.slug}</p>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
                </div>
                <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-100">
                  <button type="button" onClick={() => openEdit(cat)} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => onTrashCategory(cat)} className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-4 bg-[#0B131E] text-white flex items-center justify-between">
              <span className="text-sm font-black">{editingId ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</span>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-full bg-white/10 text-slate-300 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
              <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
                <img src={form.image} alt="" className="w-14 h-14 rounded-xl object-cover" />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B131E] text-white font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>{uploading ? 'Import...' : 'Photo (Turso)'}</span>
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nom catégorie *" className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
              <input type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Slug (auto si vide)" className="w-full p-2.5 rounded-xl border border-slate-200 outline-none font-mono" />
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description..." className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#F28611] text-white font-extrabold cursor-pointer">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 3. BRANDS VIEW
// ============================================================================
export function BrandsView({
  siteId,
  brands,
  products,
  onSaveBrands,
  onTrashBrand,
  onToast
}: {
  siteId: string;
  brands: EcomBrand[];
  products: any[];
  onSaveBrands: (next: EcomBrand[], msg: string) => Promise<void>;
  onTrashBrand: (brand: EcomBrand) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    logoUrl: '/images/fahrrad/cycle-store-logo.svg',
    description: '',
    website: '',
    isFeatured: true
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: '', slug: '', logoUrl: '/images/fahrrad/cycle-store-logo.svg', description: '', website: '', isFeatured: true });
    setModalOpen(true);
  };

  const openEdit = (b: EcomBrand) => {
    setEditingId(b.id);
    setForm({ name: b.name, slug: b.slug, logoUrl: b.logoUrl, description: b.description, website: b.website || '', isFeatured: b.isFeatured });
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      const { url } = await uploadMediaFile(f, { siteId });
      setForm((prev) => ({ ...prev, logoUrl: url }));
      onToast('Logo marque importé');
    } catch {
      onToast('Erreur upload logo');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const entry: EcomBrand = {
      id: editingId || `brand-${Date.now()}`,
      name: form.name.trim(),
      slug: form.slug.trim() || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      logoUrl: form.logoUrl || '/images/fahrrad/cycle-store-logo.svg',
      description: form.description.trim(),
      website: form.website.trim(),
      isFeatured: form.isFeatured
    };
    const next = editingId ? brands.map((b) => (b.id === editingId ? entry : b)) : [...brands, entry];
    setModalOpen(false);
    await onSaveBrands(next, editingId ? 'Marque mise à jour' : 'Nouvelle marque ajoutée');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <Award className="w-4 h-4 text-[#F28611]" />
          <span>{brands.length} marque(s) référencée(s)</span>
        </div>
        <button type="button" onClick={openAdd} className="px-4 py-2 rounded-xl bg-[#F28611] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Ajouter une marque</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {brands.map((b) => {
          const count = products.filter((p) => (p.brand_name || '').toLowerCase() === b.name.toLowerCase()).length;
          return (
            <div key={b.id} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#0B131E] p-2 flex items-center justify-center shrink-0">
                  <img src={b.logoUrl} alt={b.name} className="w-full h-full object-contain" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-sm font-black text-slate-900 truncate">{b.name}</h4>
                    {b.isFeatured && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{b.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                <span className="font-bold text-slate-500">{count} modèle(s)</span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => openEdit(b)} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => onTrashBrand(b)} className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-4 bg-[#0B131E] text-white flex items-center justify-between">
              <span className="text-sm font-black">{editingId ? 'Modifier la marque' : 'Nouvelle marque'}</span>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-full bg-white/10 text-slate-300 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
              <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-12 h-12 rounded-xl bg-[#0B131E] p-1.5 flex items-center justify-center">
                  <img src={form.logoUrl} alt="" className="w-full h-full object-contain" />
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B131E] text-white font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>{uploading ? 'Import...' : 'Logo (Turso)'}</span>
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nom marque *" className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
              <input type="text" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="Site web (optionnel)" className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
              <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description..." className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="w-4 h-4 accent-[#F28611]" />
                <span>Marque mise en avant</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#F28611] text-white font-extrabold cursor-pointer">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. TAGS VIEW
// ============================================================================
export function TagsView({
  tags,
  onSaveTags,
  onTrashTag
}: {
  tags: EcomTag[];
  onSaveTags: (next: EcomTag[], msg: string) => Promise<void>;
  onTrashTag: (tag: EcomTag) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#F28611');
  const [description, setDescription] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const entry: EcomTag = {
      id: `tag-${Date.now()}`,
      name: name.trim(),
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      color,
      description: description.trim()
    };
    setName('');
    setDescription('');
    await onSaveTags([...tags, entry], 'Étiquette créée');
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleAdd} className="bg-white p-4 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs items-end">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Nom étiquette *</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Édition Limitée" className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Description</label>
          <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Usage..." className="w-full p-2.5 rounded-xl border border-slate-200 outline-none" />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Couleur badge</label>
          <div className="flex items-center gap-2">
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer" />
            <span className="font-mono text-slate-500">{color}</span>
          </div>
        </div>
        <button type="submit" className="py-2.5 px-4 rounded-xl bg-[#F28611] text-white font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Créer l’étiquette</span>
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tags.map((t) => (
          <div key={t.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold text-white" style={{ backgroundColor: t.color }}>
                <Tag className="w-3 h-3" />
                {t.name}
              </span>
              {t.description && <p className="text-[11px] text-slate-500 truncate">{t.description}</p>}
            </div>
            <button type="button" onClick={() => onTrashTag(t)} className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer shrink-0">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
