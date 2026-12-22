"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2, Plus, Minus, Tag, Gift, ArrowRight, ShoppingBag } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl, extractErrorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/formatters";

export default function CartPage() {
  const queryClient = useQueryClient();
  const { currency, countryCode, language, setCartCount } = useAppStore();
  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState("");
  const [giftMessage, setGiftMessage] = useState("");

  const { data: cart, isLoading } = useQuery({
    queryKey: ["full-cart", currency, countryCode],
    queryFn: async () => {
      const res = await api.get(`/cart?currency=${currency}&country=${countryCode}`);
      setCartCount(res.data.data?.itemCount || 0);
      return res.data.data;
    },
  });

  const refreshCart = () => queryClient.invalidateQueries({ queryKey: ["full-cart"] });

  const updateQty = async (itemId: string, quantity: number) => {
    await api.patch(`/cart/items/${itemId}?currency=${currency}&country=${countryCode}`, { quantity });
    refreshCart();
  };

  const removeItem = async (itemId: string) => {
    await api.delete(`/cart/items/${itemId}?currency=${currency}&country=${countryCode}`);
    refreshCart();
  };

  const toggleGiftWrap = async (giftWrap: boolean) => {
    await api.patch("/cart/options", { giftWrap, giftMessage, currency, country: countryCode });
    refreshCart();
  };

  const applyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg("");
    try {
      await api.post("/cart/coupon", { code: couponInput, currency, country: countryCode });
      setCouponMsg("Promotional code applied.");
      refreshCart();
    } catch (err) {
      setCouponMsg(extractErrorMessage(err));
    }
  };

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h1 className="font-serif text-4xl font-semibold text-[#1F1B18]">Your Collector Bag</h1>

        {isLoading ? (
          <div className="skeleton-shimmer mt-8 h-64 rounded-3xl" />
        ) : !cart?.items?.length ? (
          <div className="mt-8 rounded-3xl border border-[#E8DFD1] bg-white p-14 text-center">
            <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-[#C8B6A0]" />
            <p className="font-serif text-2xl text-[#1F1B18]">Your collector bag is empty</p>
            <Link href="/shop" className="mt-5 inline-block rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#FAF7F2]">
              Explore Handcrafted Works
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {cart.items.map((item: any) => (
                <div
                  key={item._id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#E8DFD1] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={resolveImageUrl(item.imageUrl)}
                    alt={item.title}
                    className="h-24 w-24 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex-1">
                    <Link href={`/products/${item.slug}`} className="font-serif text-lg font-semibold text-[#1F1B18] hover:text-[#7A5230]">
                      {item.title}
                    </Link>
                    <p className="text-xs text-[#5E554D]">
                      {item.artisanName} • {item.countryName}
                    </p>
                    {item.selectedSize && <p className="mt-1 text-[11px] text-[#7A5230]">Edition: {item.selectedSize}</p>}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 rounded-full border border-[#D8C8B4] px-2.5 py-1">
                      <button type="button" onClick={() => updateQty(item._id, item.quantity - 1)}>
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-6 text-center text-xs font-semibold">{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item._id, item.quantity + 1)}>
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="min-w-24 text-right">
                      <p className="text-sm font-semibold text-[#1F1B18]">
                        {formatMoney(item.pricing.convertedLineAmount, item.pricing.displayCurrency, language)}
                      </p>
                      <p className="text-[10px] text-[#5E554D]">
                        Base: {formatMoney(item.pricing.originalAmount * item.quantity, item.pricing.originalCurrency)}
                      </p>
                    </div>
                    <button type="button" onClick={() => removeItem(item._id)} className="text-[#5E554D] hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Gift Wrap */}
              <div className="rounded-2xl border border-[#E8DFD1] bg-[#F4EFE6] p-5">
                <label className="flex items-center gap-2.5 text-sm font-semibold text-[#1F1B18]">
                  <input
                    type="checkbox"
                    checked={Boolean(cart.giftWrap)}
                    onChange={(e) => toggleGiftWrap(e.target.checked)}
                  />
                  <Gift className="h-4 w-4 text-[#7A5230]" /> Add Archival Linen Gift Wrapping (+$8 USD equivalent)
                </label>
                <input
                  type="text"
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  onBlur={() => toggleGiftWrap(Boolean(cart.giftWrap))}
                  placeholder="Optional handwritten collector card message..."
                  className="mt-3 w-full rounded-xl border border-[#D8C8B4] bg-white px-3.5 py-2 text-xs"
                />
              </div>
            </div>

            {/* Summary */}
            <aside className="rounded-3xl border border-[#D8C8B4] bg-white p-6 lg:col-span-4 lg:self-start">
              <h2 className="font-serif text-2xl font-semibold text-[#1F1B18]">Order Summary</h2>

              <form onSubmit={applyCoupon} className="mt-4 flex gap-2">
                <div className="flex flex-1 items-center gap-1.5 rounded-xl border border-[#D8C8B4] px-3 py-2">
                  <Tag className="h-3.5 w-3.5 text-[#7A5230]" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (WELCOME10, ARTISAN15)"
                    className="w-full bg-transparent text-xs focus:outline-none"
                  />
                </div>
                <button type="submit" className="rounded-xl bg-[#1F1B18] px-4 text-xs font-semibold text-[#FAF7F2]">
                  Apply
                </button>
              </form>
              {couponMsg && <p className="mt-1.5 text-[11px] text-[#7A5230]">{couponMsg}</p>}

              <div className="mt-5 space-y-2.5 border-t border-[#E8DFD1] pt-4 text-xs">
                <div className="flex justify-between text-[#5E554D]">
                  <span>Subtotal</span>
                  <span>{formatMoney(cart.totalsDisplay.subtotal, cart.totalsDisplay.currency, language)}</span>
                </div>
                {cart.totalsDisplay.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({cart.appliedCoupon?.code})</span>
                    <span>-{formatMoney(cart.totalsDisplay.discount, cart.totalsDisplay.currency, language)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5E554D]">
                  <span>Shipping ({cart.shipping?.carrierName})</span>
                  <span>
                    {cart.totalsDisplay.shipping === 0
                      ? "Complimentary"
                      : formatMoney(cart.totalsDisplay.shipping, cart.totalsDisplay.currency, language)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5E554D]">
                  <span>Estimated Regional Tax / VAT</span>
                  <span>{formatMoney(cart.totalsDisplay.tax, cart.totalsDisplay.currency, language)}</span>
                </div>
                {cart.totalsDisplay.giftWrapFee > 0 && (
                  <div className="flex justify-between text-[#5E554D]">
                    <span>Archival Gift Wrap</span>
                    <span>{formatMoney(cart.totalsDisplay.giftWrapFee, cart.totalsDisplay.currency, language)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#E8DFD1] pt-3 text-base font-bold text-[#1F1B18]">
                  <span>Total ({cart.totalsDisplay.currency})</span>
                  <span>{formatMoney(cart.totalsDisplay.total, cart.totalsDisplay.currency, language)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#1F1B18] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] transition hover:bg-[#7A5230]"
              >
                Proceed to International Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </MarketplaceShell>
  );
}
