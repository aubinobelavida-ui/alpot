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

interface StoreCartContextValue {
  siteId: string;
  currencySymbol: string;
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
  total: number;
}

const StoreCartContext = createContext<StoreCartContextValue | null>(null);

export function StoreCartProvider({
  siteId,
  currency = 'EUR',
  children
}: {
  siteId: string;
  currency?: string;
  children: React.ReactNode;
}) {
  const safeSiteId = siteId || 'default-store';
  const currencySymbol =
    currency === 'USD' ? '$' : currency === 'GBP' ? '£' : currency === 'XOF' ? 'CFA' : '€';
  const freeShippingThreshold = 150;

  const [items, setItems] = useState<StoreCartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<StoreQuickViewProduct | null>(null);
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
  const shippingCost = subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : 29;
  const total = Math.round((subtotal + shippingCost) * 100) / 100;

  return (
    <StoreCartContext.Provider
      value={{
        siteId: safeSiteId,
        currencySymbol,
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
        total
      }}
    >
      {children}
    </StoreCartContext.Provider>
  );
}

const FALLBACK_CTX: StoreCartContextValue = {
  siteId: 'default-store',
  currencySymbol: '€',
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
  total: 0
};

export function useStoreCart() {
  return useContext(StoreCartContext) || FALLBACK_CTX;
}
