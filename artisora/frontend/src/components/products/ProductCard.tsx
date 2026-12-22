"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Box, Star, Check } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl } from "@/lib/api";
import { formatMoney } from "@/lib/formatters";

export interface ProductCardItem {
  _id: string;
  title: string;
  slug: string;
  images: string[];
  artisanName: string;
  countryName: string;
  countryOfOrigin: string;
  categoryName: string;
  material: string;
  ratingAverage: number;
  ratingCount: number;
  stockQuantity: number;
  isTrending?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isSeedDemo?: boolean;
  pricing: {
    originalAmount: number;
    originalDiscountAmount?: number | null;
    originalCurrency: string;
    displayCurrency: string;
    convertedAmount: number;
    convertedOriginalAmount: number;
  };
}

export function ProductCard({ product }: { product: ProductCardItem }) {
  const { currency, language, countryCode, wishlistIds, setWishlistIds, setCartCount, setCartOpen } = useAppStore();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [heartPulse, setHeartPulse] = useState(false);

  const isWishlisted = wishlistIds.includes(product._id);
  const hasDiscount =
    product.pricing.originalDiscountAmount && product.pricing.convertedOriginalAmount > product.pricing.convertedAmount;

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHeartPulse(true);
    setTimeout(() => setHeartPulse(false), 400);
    try {
      const res = await api.post("/wishlist/toggle", { productId: product._id });
      if (res.data?.data?.productIds) {
        setWishlistIds(res.data.data.productIds);
      }
    } catch {
      // Ignore transient errors
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stockQuantity < 1 || adding) return;
    setAdding(true);
    try {
      const res = await api.post("/cart/items", {
        productId: product._id,
        quantity: 1,
        currency,
        country: countryCode,
      });
      if (res.data?.data) {
        setCartCount(res.data.data.itemCount || 0);
        setAdded(true);
        setTimeout(() => {
          setAdded(false);
          setCartOpen(true);
        }, 500);
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E8DFD1] bg-[#FFFFFF] shadow-[0_6px_24px_rgba(31,27,24,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(31,27,24,0.08)]"
    >
      <Link href={`/products/${product.slug}`} className="relative aspect-[4/4.4] w-full overflow-hidden bg-[#F4EFE6]">
        <img
          src={resolveImageUrl(product.images?.[0])}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#FAF7F2]/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#1F1B18] backdrop-blur-sm">
            {product.countryName}
          </span>
          {product.isBestSeller && (
            <span className="rounded-full bg-[#7A5230] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#FAF7F2]">
              Best Seller
            </span>
          )}
          {!product.isBestSeller && product.isNewArrival && (
            <span className="rounded-full bg-[#1F1B18] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#FAF7F2]">
              New
            </span>
          )}
        </div>

        {/* Wishlist & 3D Quick Indicator */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <motion.button
            type="button"
            animate={heartPulse ? { scale: [1, 1.35, 1] } : {}}
            onClick={handleToggleWishlist}
            aria-label="Toggle wishlist"
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
              isWishlisted
                ? "border-[#7A5230] bg-[#7A5230] text-[#FAF7F2]"
                : "border-[#D8C8B4]/80 bg-[#FAF7F2]/90 text-[#1F1B18] hover:border-[#7A5230]"
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
          </motion.button>
          <span
            title="3D Interactive View Available"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1F1B18]/75 text-[#FAF7F2] backdrop-blur-sm"
          >
            <Box className="h-3.5 w-3.5" />
          </span>
        </div>

        {/* Hover Add-to-Bag bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stockQuantity < 1 || adding}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F1B18]/92 px-4 py-2.5 text-xs font-medium tracking-wide text-[#FAF7F2] backdrop-blur-md transition hover:bg-[#7A5230] disabled:opacity-60"
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" /> Added to Bag
              </>
            ) : product.stockQuantity < 1 ? (
              "Sold Out"
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" /> {adding ? "Adding..." : "Quick Add to Bag"}
              </>
            )}
          </button>
        </div>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between text-[11px] text-[#7A5230]">
            <span className="font-medium uppercase tracking-wider">{product.categoryName}</span>
            <span className="flex items-center gap-0.5 font-medium text-[#1F1B18]">
              <Star className="h-3 w-3 fill-[#B8863B] text-[#B8863B]" />
              {product.ratingAverage?.toFixed(1)}
            </span>
          </div>

          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-1.5 line-clamp-2 font-serif text-lg font-semibold leading-snug text-[#1F1B18] transition-colors group-hover:text-[#7A5230]">
              {product.title}
            </h3>
          </Link>

          <p className="mt-1 text-xs text-[#5E554D]">
            By <span className="font-medium text-[#1F1B18]">{product.artisanName}</span>
          </p>
        </div>

        <div className="mt-3.5 flex items-baseline justify-between border-t border-[#F4EFE6] pt-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-semibold text-[#1F1B18]">
                {formatMoney(product.pricing.convertedAmount, product.pricing.displayCurrency, language)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-[#5E554D] line-through">
                  {formatMoney(product.pricing.convertedOriginalAmount, product.pricing.displayCurrency, language)}
                </span>
              )}
            </div>
            {product.pricing.originalCurrency !== product.pricing.displayCurrency && (
              <p className="text-[10px] text-[#5E554D]">
                Atelier base: {formatMoney(product.pricing.originalDiscountAmount || product.pricing.originalAmount, product.pricing.originalCurrency)}
              </p>
            )}
          </div>
          <span className="text-[10px] uppercase tracking-wider text-[#5E554D]">
            {product.isSeedDemo ? "Curated Showcase" : "Verified Live"}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
