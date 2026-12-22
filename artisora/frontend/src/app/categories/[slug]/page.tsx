"use client";

import React, { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { ProductCard, ProductCardItem } from "@/components/products/ProductCard";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl } from "@/lib/api";

export default function CategoryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { currency } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: ["category-detail", slug, currency],
    queryFn: async () => (await api.get(`/categories/${slug}?currency=${currency}`)).data.data,
  });

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Link href="/categories" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A5230] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> All 35 Categories
        </Link>

        {isLoading ? (
          <div className="skeleton-shimmer mt-6 h-56 rounded-3xl" />
        ) : data?.category ? (
          <>
            <div className="mt-5 grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-[#D8C8B4] bg-[#F4EFE6] p-6 md:grid-cols-12 md:p-10">
              <div className="md:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">
                  Artisora Category Archive
                </p>
                <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1F1B18] sm:text-5xl">
                  {data.category.name}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#5E554D]">{data.category.description}</p>
                {data.subcategories?.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {data.subcategories.map((sub: any) => (
                      <span key={sub._id} className="rounded-full border border-[#D8C8B4] bg-white px-3 py-1 text-xs font-medium text-[#1F1B18]">
                        {sub.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="overflow-hidden rounded-2xl md:col-span-5">
                <img
                  src={resolveImageUrl(data.category.imageUrl)}
                  alt={data.category.name}
                  className="h-56 w-full object-cover"
                />
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(data.products || []).map((p: ProductCardItem) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </>
        ) : (
          <p className="mt-8 text-sm text-[#5E554D]">Category not found.</p>
        )}
      </div>
    </MarketplaceShell>
  );
}
