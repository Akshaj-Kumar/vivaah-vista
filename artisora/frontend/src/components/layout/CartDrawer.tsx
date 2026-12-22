"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Bookmark } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl } from "@/lib/api";
import { formatMoney } from "@/lib/formatters";

export function CartDrawer() {
  const { cartOpen, setCartOpen, currency, countryCode, language, setCartCount } = useAppStore();
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const loadCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/cart?currency=${currency}&country=${countryCode}`);
      if (res.data?.data) {
        setCart(res.data.data);
        setCartCount(res.data.data.itemCount || 0);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [currency, countryCode, setCartCount]);

  useEffect(() => {
    if (cartOpen) loadCart();
  }, [cartOpen, loadCart]);

  const updateQty = async (itemId: string, quantity: number) => {
    const res = await api.patch(`/cart/items/${itemId}?currency=${currency}&country=${countryCode}`, { quantity });
    if (res.data?.data) {
      setCart(res.data.data);
      setCartCount(res.data.data.itemCount || 0);
    }
  };

  const removeItem = async (itemId: string) => {
    const res = await api.delete(`/cart/items/${itemId}?currency=${currency}&country=${countryCode}`);
    if (res.data?.data) {
      setCart(res.data.data);
      setCartCount(res.data.data.itemCount || 0);
    }
  };

  const moveToSaved = async (itemId: string, savedForLater: boolean) => {
    const res = await api.patch(`/cart/items/${itemId}?currency=${currency}&country=${countryCode}`, { savedForLater });
    if (res.data?.data) {
      setCart(res.data.data);
      setCartCount(res.data.data.itemCount || 0);
    }
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setCartOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-[#FAF7F2] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E8DFD1] px-6 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-[#7A5230]" />
                <h2 className="font-serif text-xl font-semibold text-[#1F1B18]">
                  Your Collector Bag ({cart?.itemCount || 0})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart drawer"
                className="rounded-full p-1.5 hover:bg-[#EFE9DF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {loading && !cart ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="skeleton-shimmer h-24 rounded-xl" />
                  ))}
                </div>
              ) : !cart?.items?.length ? (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <ShoppingBag className="mb-3 h-10 w-10 text-[#C8B6A0]" />
                  <p className="font-serif text-lg text-[#1F1B18]">Your bag is currently empty</p>
                  <p className="mt-1 text-xs text-[#5E554D]">
                    Discover handcrafted pottery, textiles, brassware, and sculptures worldwide.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-5 rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#7A5230]"
                  >
                    Explore Marketplace
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.items.map((item: any) => (
                    <div
                      key={item._id}
                      className="flex gap-3.5 rounded-2xl border border-[#E8DFD1] bg-white p-3"
                    >
                      <img
                        src={resolveImageUrl(item.imageUrl)}
                        alt={item.title}
                        className="h-22 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={() => setCartOpen(false)}
                              className="line-clamp-2 font-serif text-sm font-semibold text-[#1F1B18] hover:text-[#7A5230]"
                            >
                              {item.title}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item._id)}
                              aria-label="Remove item"
                              className="text-[#5E554D] hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-[11px] text-[#5E554D]">
                            {item.artisanName} • {item.countryName}
                          </p>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-1 rounded-full border border-[#D8C8B4] px-2 py-0.5">
                            <button
                              type="button"
                              onClick={() => updateQty(item._id, item.quantity - 1)}
                              className="p-0.5 hover:text-[#7A5230]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-5 text-center text-xs font-medium">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(item._id, item.quantity + 1)}
                              className="p-0.5 hover:text-[#7A5230]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-[#1F1B18]">
                              {formatMoney(item.pricing.convertedLineAmount, item.pricing.displayCurrency, language)}
                            </p>
                            <button
                              type="button"
                              onClick={() => moveToSaved(item._id, true)}
                              className="inline-flex items-center gap-1 text-[10px] text-[#7A5230] hover:underline"
                            >
                              <Bookmark className="h-2.5 w-2.5" /> Save for later
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {cart.savedForLater?.length > 0 && (
                    <div className="border-t border-[#E8DFD1] pt-3">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#5E554D]">
                        Saved for Later ({cart.savedForLater.length})
                      </p>
                      {cart.savedForLater.map((s: any) => (
                        <div key={s._id} className="mb-2 flex items-center justify-between rounded-xl bg-[#F4EFE6] p-2.5 text-xs">
                          <span className="truncate font-medium">{s.title}</span>
                          <button
                            type="button"
                            onClick={() => moveToSaved(s._id, false)}
                            className="shrink-0 font-semibold text-[#7A5230] hover:underline"
                          >
                            Move to Bag
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {cart?.items?.length > 0 && (
              <div className="border-t border-[#E8DFD1] bg-[#F4EFE6] px-6 py-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#5E554D]">
                    <span>Subtotal ({cart.totalsDisplay.currency})</span>
                    <span className="font-semibold text-[#1F1B18]">
                      {formatMoney(cart.totalsDisplay.subtotal, cart.totalsDisplay.currency, language)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5E554D]">
                    <span>Estimated Shipping ({cart.destinationCountry})</span>
                    <span>
                      {cart.totalsDisplay.shipping === 0
                        ? "Complimentary"
                        : formatMoney(cart.totalsDisplay.shipping, cart.totalsDisplay.currency, language)}
                    </span>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setCartOpen(false)}
                    className="rounded-xl border border-[#1F1B18] py-2.5 text-center text-xs font-semibold text-[#1F1B18] hover:bg-[#E8DFD1]"
                  >
                    View Full Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1F1B18] py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#7A5230]"
                  >
                    Checkout <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
