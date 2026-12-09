'use client';

import React, { useState } from 'react';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Heart,
  CreditCard,
  Loader2
} from 'lucide-react';
import { useStoreCart } from './StoreCartContext';

export default function StoreCartDrawer({
  siteId,
  isEditor = false
}: {
  siteId?: string;
  isEditor?: boolean;
}) {
  const {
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
    subtotal,
    shippingCost,
    freeShippingThreshold,
    total
  } = useStoreCart();

  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [qvQty, setQvQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalAmount: number;
  } | null>(null);

  const [checkoutForm, setCheckoutForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    paymentMethod: 'card',
    notes: ''
  });

  const handleCloseDrawer = () => {
    setIsCartOpen(false);
    if (step === 'success') {
      setStep('cart');
      setConfirmedOrder(null);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!checkoutForm.customerName.trim() || !checkoutForm.customerEmail.trim() || !checkoutForm.shippingAddress.trim()) {
      setErrorMsg('Veuillez compléter votre nom, votre e-mail et votre adresse de livraison.');
      return;
    }

    setErrorMsg(null);

    // Demo / Editor mode local simulation when no persistent live siteId or inside preview
    if (isEditor || !siteId || siteId.startsWith('tpl-')) {
      setConfirmedOrder({
        orderNumber: `FF-DEMO-${Math.floor(1000 + Math.random() * 8999)}`,
        totalAmount: total
      });
      clearCart();
      setStep('success');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/sites/${siteId}/data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityType: 'store_order',
          data: {
            customerName: checkoutForm.customerName,
            customerEmail: checkoutForm.customerEmail,
            customerPhone: checkoutForm.customerPhone,
            shippingAddress: checkoutForm.shippingAddress,
            paymentMethod: checkoutForm.paymentMethod,
            notes: checkoutForm.notes,
            shippingCost,
            items
          }
        })
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Erreur lors de la validation de votre commande.');
      }
      setConfirmedOrder({
        orderNumber: json.orderNumber || `FF-${Date.now()}`,
        totalAmount: json.totalAmount ?? total
      });
      clearCart();
      setStep('success');
    } catch (err: any) {
      setErrorMsg(err.message || 'Impossible de finaliser la commande.');
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remainingForFree = Math.max(0, Math.round((freeShippingThreshold - subtotal) * 100) / 100);

  return (
    <>
      {/* 1. QUICK-VIEW MODAL FOR PRODUCT DETAILS */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Fermer"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700 cursor-pointer shadow-sm"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="bg-stone-50 p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-stone-100">
              {quickViewProduct.image ? (
                <img
                  src={quickViewProduct.image}
                  alt={quickViewProduct.title}
                  className="w-full max-h-80 object-contain rounded-xl"
                />
              ) : (
                <div className="h-64 flex items-center justify-center text-stone-300">
                  <ShoppingBag className="w-16 h-16" />
                </div>
              )}
            </div>

            <div className="p-6 sm:p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {quickViewProduct.category_name && (
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-50 text-[#F28611]">
                      {quickViewProduct.category_name}
                    </span>
                  )}
                  {(quickViewProduct.stock ?? 10) > 0 ? (
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      En stock · Expédition 48h
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full">
                      Rupture temporaire
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-extrabold text-stone-900 leading-snug">
                  {quickViewProduct.title}
                </h3>

                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-black text-stone-900">
                    {Number(quickViewProduct.price || 0).toLocaleString('fr-FR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}{' '}
                    {currencySymbol}
                  </span>
                  {quickViewProduct.compare_price && quickViewProduct.compare_price > quickViewProduct.price && (
                    <span className="text-sm text-stone-400 line-through font-semibold">
                      {Number(quickViewProduct.compare_price).toLocaleString('fr-FR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}{' '}
                      {currencySymbol}
                    </span>
                  )}
                </div>

                {quickViewProduct.description && (
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {quickViewProduct.description}
                  </p>
                )}

                <div className="pt-2 space-y-1.5 text-xs text-stone-600 border-t border-stone-100">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#F28611]" />
                    <span>Livré 100 % monté et réglé par transporteur spécialisé</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Garantie constructeur 2 ans & retour 30 jours</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center border border-stone-200 rounded-xl bg-stone-50">
                    <button
                      type="button"
                      onClick={() => setQvQty((q) => Math.max(1, q - 1))}
                      className="p-2.5 text-stone-600 hover:text-stone-900 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-stone-900">{qvQty}</span>
                    <button
                      type="button"
                      onClick={() => setQvQty((q) => q + 1)}
                      className="p-2.5 text-stone-600 hover:text-stone-900 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addItem(
                        {
                          productId: quickViewProduct.id,
                          title: quickViewProduct.title,
                          slug: quickViewProduct.slug,
                          price: Number(quickViewProduct.price || 0),
                          comparePrice: quickViewProduct.compare_price,
                          image: quickViewProduct.image,
                          categoryName: quickViewProduct.category_name
                        },
                        qvQty
                      );
                      setQuickViewProduct(null);
                      setQvQty(1);
                    }}
                    className="flex-1 py-3 px-4 rounded-xl bg-[#F28611] hover:bg-[#d97706] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Ajouter au panier</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(quickViewProduct.id)}
                    aria-label="Ajouter aux favoris"
                    className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                      wishlistIds.includes(quickViewProduct.id)
                        ? 'bg-rose-50 border-rose-200 text-rose-600'
                        : 'bg-white border-stone-200 text-stone-500 hover:text-rose-500'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        wishlistIds.includes(quickViewProduct.id) ? 'fill-rose-500' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SLIDE-OVER CART & CHECKOUT DRAWER */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/70 backdrop-blur-xs flex justify-end"
          onClick={handleCloseDrawer}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#0B131E] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#F59E0B]" />
                <div>
                  <h3 className="text-sm font-extrabold tracking-tight">
                    {step === 'cart'
                      ? `Votre Panier (${items.reduce((s, i) => s + i.quantity, 0)})`
                      : step === 'checkout'
                        ? 'Finaliser la commande'
                        : 'Commande confirmée'}
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Expédition atelier sécurisée
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free Shipping Meter (Cart Step) */}
            {step === 'cart' && items.length > 0 && (
              <div className="px-5 py-3 bg-orange-50/70 border-b border-orange-100 space-y-1.5 shrink-0">
                <div className="flex items-center justify-between text-[11px] font-bold text-stone-800">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#F28611]" />
                    {remainingForFree === 0
                      ? 'Livraison offerte débloquée !'
                      : `Plus que ${remainingForFree.toFixed(2)} ${currencySymbol} pour la livraison gratuite`}
                  </span>
                  <span>{progressPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-orange-200/70 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#F28611] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Main Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {step === 'success' && confirmedOrder ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h4 className="text-xl font-black text-stone-900">
                    Merci pour votre commande !
                  </h4>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    Votre commande <span className="font-mono font-bold text-stone-900">{confirmedOrder.orderNumber}</span> d&apos;un montant de{' '}
                    <strong>
                      {confirmedOrder.totalAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                    </strong>{' '}
                    a bien été transmise à notre atelier.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="mt-4 w-full py-3 rounded-xl bg-[#0B131E] text-white text-xs font-bold cursor-pointer hover:bg-slate-800"
                  >
                    Continuer mes achats
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <h4 className="text-sm font-bold text-stone-800">Votre panier est vide</h4>
                  <p className="text-xs text-stone-500 max-w-xs mx-auto">
                    Ajoutez un E-Bike, VTT, Gravel ou vélo cargo pour profiter de la livraison atelier offerte dès 150 €.
                  </p>
                </div>
              ) : step === 'cart' ? (
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.productId}
                      className="p-3 rounded-2xl border border-stone-200 bg-white flex gap-3 items-center shadow-2xs"
                    >
                      <div className="w-16 h-16 rounded-xl bg-stone-50 border border-stone-100 overflow-hidden shrink-0 flex items-center justify-center">
                        {item.image ? (
                          <img src={item.image} alt={item.title} className="w-full h-full object-contain p-1" />
                        ) : (
                          <ShoppingBag className="w-6 h-6 text-stone-300" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="text-xs font-bold text-stone-900 line-clamp-2 leading-snug">
                          {item.title}
                        </div>
                        <div className="text-xs font-extrabold text-[#F28611]">
                          {(item.price * item.quantity).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center border border-stone-200 rounded-lg bg-stone-50">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="p-1 text-stone-600 hover:text-stone-900 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-[11px] font-bold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="p-1 text-stone-600 hover:text-stone-900 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                            title="Retirer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <form id="store-checkout-form" onSubmit={handleSubmitOrder} className="space-y-3.5">
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="text-xs font-bold text-[#F28611] hover:underline cursor-pointer"
                  >
                    ← Retour au panier
                  </button>

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Nom complet *</label>
                    <input
                      type="text"
                      required
                      value={checkoutForm.customerName}
                      onChange={(e) => setCheckoutForm((f) => ({ ...f, customerName: e.target.value }))}
                      placeholder="Ex: Marc-Antoine Lefèvre"
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-none focus:border-[#F28611]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">E-mail *</label>
                      <input
                        type="email"
                        required
                        value={checkoutForm.customerEmail}
                        onChange={(e) => setCheckoutForm((f) => ({ ...f, customerEmail: e.target.value }))}
                        placeholder="client@email.fr"
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-none focus:border-[#F28611]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Téléphone</label>
                      <input
                        type="tel"
                        value={checkoutForm.customerPhone}
                        onChange={(e) => setCheckoutForm((f) => ({ ...f, customerPhone: e.target.value }))}
                        placeholder="06 12 34 56 78"
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-none focus:border-[#F28611]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Adresse complète de livraison *</label>
                    <textarea
                      rows={2}
                      required
                      value={checkoutForm.shippingAddress}
                      onChange={(e) => setCheckoutForm((f) => ({ ...f, shippingAddress: e.target.value }))}
                      placeholder="N°, Rue, Code postal, Ville..."
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-none focus:border-[#F28611] resize-y"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Moyen de paiement</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'card', label: 'Carte CB' },
                        { id: 'paypal', label: 'PayPal' },
                        { id: 'transfer', label: 'Virement' }
                      ].map((pm) => (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setCheckoutForm((f) => ({ ...f, paymentMethod: pm.id }))}
                          className={`py-2 rounded-xl border text-[11px] font-bold cursor-pointer ${
                            checkoutForm.paymentMethod === pm.id
                              ? 'bg-[#0B131E] text-white border-[#0B131E]'
                              : 'bg-stone-50 text-stone-700 border-stone-200'
                          }`}
                        >
                          {pm.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Instructions livraison / taille cadre</label>
                    <input
                      type="text"
                      value={checkoutForm.notes}
                      onChange={(e) => setCheckoutForm((f) => ({ ...f, notes: e.target.value }))}
                      placeholder="Optionnel (ex: taille M / 1m78)"
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-none focus:border-[#F28611]"
                    />
                  </div>
                </form>
              )}
            </div>

            {/* Footer Summary */}
            {items.length > 0 && step !== 'success' && (
              <div className="p-5 bg-stone-50 border-t border-stone-200 space-y-3 shrink-0">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Sous-total</span>
                    <span className="font-semibold">
                      {subtotal.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Livraison atelier</span>
                    <span className="font-semibold text-emerald-700">
                      {shippingCost === 0 ? 'Offerte' : `${shippingCost.toFixed(2)} ${currencySymbol}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-stone-900 pt-1.5 border-t border-stone-200">
                    <span>Total TTC</span>
                    <span>
                      {total.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {currencySymbol}
                    </span>
                  </div>
                </div>

                {step === 'cart' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full py-3.5 rounded-xl bg-[#F28611] hover:bg-[#d97706] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
                  >
                    <span>Passer commande</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="store-checkout-form"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-[#F28611] hover:bg-[#d97706] disabled:opacity-50 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                    <span>
                      {submitting
                        ? 'Validation en cours...'
                        : `Confirmer & Payer (${total.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} ${currencySymbol})`}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
