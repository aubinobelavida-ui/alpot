'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

export interface StoreCartItem {
  productId: string;
  title: string;
  slug?: string;
  price: number;
  comparePrice?: number | null;
  image?: string;
  categoryName?: string;
  quantity: number;
}

export interface StoreQuickViewProduct {
  id: string;
  title: string;
  slug?: string;
  description?: string;
  price: number;
  compare_price?: number | null;
  stock?: number;
  sku?: string;
  category_name?: string;
  badge?: string;
  image?: string;
}

export interface StoreConfigOptions {
  freeShippingThreshold?: number;
  minOrderAmount?: number;
  shippingMethods?: Array<{ id: string; name: string; zone?: string; price: number; delay?: string; isActive?: boolean }>;
  chatEnabled?: boolean;
  chatWelcomeMessage?: string;
  chatAgentName?: string;
  brandName?: string;
  language?: string;
  currencyPosition?: 'before' | 'after';
}

interface StoreCartContextValue {
  siteId: string;
  currency: string;
  currencySymbol: string;
  currencyPosition: 'before' | 'after';
  items: StoreCartItem[];
  wishlistIds: string[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  quickViewProduct: StoreQuickViewProduct | null;
  setQuickViewProduct: (prod: StoreQuickViewProduct | null) => void;
  addItem: (item: Omit<StoreCartItem, 'quantity'>, qty?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  totalItems: number;
  subtotal: number;
  shippingCost: number;
  freeShippingThreshold: number;
  minOrderAmount: number;
  shippingMethods: Array<{ id: string; name: string; zone?: string; price: number; delay?: string }>;
  selectedShippingId: string;
  setSelectedShippingId: (id: string) => void;
  appliedCoupon: { code: string; discountAmount: number; description?: string } | null;
  setAppliedCoupon: (c: { code: string; discountAmount: number; description?: string } | null) => void;
  total: number;
}

const StoreCartContext = createContext<StoreCartContextValue | null>(null);

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: '€',
  USD: '$',
  GBP: '£',
  CHF: 'CHF',
  CAD: '$CA',
  XOF: 'CFA'
};

export function StoreCartProvider({
  siteId,
  currency = 'EUR',
  storeConfig,
  children
}: {
  siteId: string;
  currency?: string;
  storeConfig?: StoreConfigOptions;
  children: React.ReactNode;
}) {
  const safeSiteId = siteId || 'default-store';
  const activeCurrency = currency || 'EUR';
  const currencySymbol = CURRENCY_SYMBOLS[activeCurrency] || '€';
  const currencyPosition = storeConfig?.currencyPosition || 'after';
  const freeShippingThreshold = Number(storeConfig?.freeShippingThreshold ?? 150);
  const minOrderAmount = Number(storeConfig?.minOrderAmount ?? 0);
  const shippingMethods = useMemo(
    () =>
      (storeConfig?.shippingMethods || []).filter((m) => m.isActive !== false),
    [storeConfig?.shippingMethods]
  );

  const [items, setItems] = useState<StoreCartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<StoreQuickViewProduct | null>(null);
  const [selectedShippingId, setSelectedShippingId] = useState<string>(shippingMethods[0]?.id || '');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number; description?: string } | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(`helpot_store_cart_${safeSiteId}`);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const savedWishlist = localStorage.getItem(`helpot_store_wishlist_${safeSiteId}`);
      if (savedWishlist) {
        const parsedW = JSON.parse(savedWishlist);
        if (Array.isArray(parsedW)) setWishlistIds(parsedW);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [safeSiteId]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(`helpot_store_cart_${safeSiteId}`, JSON.stringify(items));
    } catch {}
  }, [items, safeSiteId, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(`helpot_store_wishlist_${safeSiteId}`, JSON.stringify(wishlistIds));
    } catch {}
  }, [wishlistIds, safeSiteId, hydrated]);

  const addItem = (item: Omit<StoreCartItem, 'quantity'>, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === item.productId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + Math.max(1, qty) };
        return next;
      }
      return [...prev, { ...item, quantity: Math.max(1, qty) }];
    });
    setIsCartOpen(true);
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => setItems([]);

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const totalItems = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity, 0),
    [items]
  );
  const subtotal = useMemo(
    () => Math.round(items.reduce((sum, it) => sum + Number(it.price || 0) * it.quantity, 0) * 100) / 100,
    [items]
  );
  const activeMethod = shippingMethods.find((m) => m.id === selectedShippingId) || shippingMethods[0];
  const baseShipping = activeMethod ? Number(activeMethod.price || 0) : 29;
  const shippingCost =
    subtotal === 0
      ? 0
      : freeShippingThreshold > 0 && subtotal >= freeShippingThreshold && baseShipping <= 35
        ? 0
        : baseShipping;
  const discountVal = appliedCoupon ? Math.min(subtotal, Number(appliedCoupon.discountAmount || 0)) : 0;
  const total = Math.max(0, Math.round((subtotal - discountVal + shippingCost) * 100) / 100);

  return (
    <StoreCartContext.Provider
      value={{
        siteId: safeSiteId,
        currency: activeCurrency,
        currencySymbol,
        currencyPosition,
        items,
        wishlistIds,
        isCartOpen,
        setIsCartOpen,
        quickViewProduct,
        setQuickViewProduct,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        toggleWishlist,
        totalItems,
        subtotal,
        shippingCost,
        freeShippingThreshold,
        minOrderAmount,
        shippingMethods,
        selectedShippingId,
        setSelectedShippingId,
        appliedCoupon,
        setAppliedCoupon,
        total
      }}
    >
      {children}
    </StoreCartContext.Provider>
  );
}

const FALLBACK_CTX: StoreCartContextValue = {
  siteId: 'default-store',
  currency: 'EUR',
  currencySymbol: '€',
  currencyPosition: 'after',
  items: [],
  wishlistIds: [],
  isCartOpen: false,
  setIsCartOpen: () => {},
  quickViewProduct: null,
  setQuickViewProduct: () => {},
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  toggleWishlist: () => {},
  totalItems: 0,
  subtotal: 0,
  shippingCost: 0,
  freeShippingThreshold: 150,
  minOrderAmount: 0,
  shippingMethods: [],
  selectedShippingId: '',
  setSelectedShippingId: () => {},
  appliedCoupon: null,
  setAppliedCoupon: () => {},
  total: 0
};

export function useStoreCart() {
  return useContext(StoreCartContext) || FALLBACK_CTX;
}
