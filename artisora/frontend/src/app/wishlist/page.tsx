"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { ProductCard, ProductCardItem } from "@/components/products/ProductCard";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";

export default function WishlistPage() {
  const { currency, wishlistIds } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: ["wishlist-page", currency, wishlistIds.join(",")],
    queryFn: async () => (await api.get(`/wishlist?currency=${currency}`)).data.data,
  });

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-center gap-3 border-b border-[#E8DFD1] pb-5">
          <Heart className="h-6 w-6 text-[#7A5230]" />
          <div>
            <h1 className="font-serif text-4xl font-semibold text-[#1F1B18]">Saved Collector Wishlist</h1>
            <p className="text-xs text-[#5E554D]">{data?.products?.length || 0} saved handcrafted works</p>
          </div>
        </div>

        {isLoading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-72 rounded-2xl" />
            ))}
          </div>
        ) : !data?.products?.length ? (
          <div className="mt-10 rounded-3xl border border-[#E8DFD1] bg-white p-12 text-center">
            <p className="font-serif text-2xl text-[#1F1B18]">Your wishlist is empty</p>
            <p className="mt-2 text-xs text-[#5E554D]">Tap the heart icon on any handcrafted creation to save it here.</p>
            <Link href="/shop" className="mt-5 inline-block rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#FAF7F2]">
              Discover Marketplace
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.products.map((p: ProductCardItem) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </div>
    </MarketplaceShell>
  );
}
