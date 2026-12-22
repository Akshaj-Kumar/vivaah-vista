"use client";

import React, { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { ProductCard, ProductCardItem } from "@/components/products/ProductCard";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl } from "@/lib/api";

export default function CountryCollectionPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const { currency } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: ["country-collection", code, currency],
    queryFn: async () => (await api.get(`/country/${code}?currency=${currency}`)).data.data,
  });

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Link href="/countries" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A5230] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> All Countries
        </Link>

        {isLoading ? (
          <div className="skeleton-shimmer mt-6 h-60 rounded-3xl" />
        ) : data?.country ? (
          <>
            <div className="mt-5 grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#D8C8B4] bg-[#F4EFE6] p-6 md:grid-cols-12 md:p-10">
              <div className="md:col-span-7">
                <span className="text-3xl">{data.country.flagEmoji}</span>
                <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1F1B18] sm:text-5xl">
                  {data.country.name} Craft Collection
                </h1>
                <p className="mt-2 text-sm font-medium text-[#7A5230]">{data.country.craftHeritageHeadline}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#5E554D]">{data.country.craftHeritageDescription}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {data.country.signatureCrafts?.map((s: string) => (
                    <span key={s} className="rounded-full border border-[#D8C8B4] bg-white px-3 py-1 text-xs font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl md:col-span-5">
                <img
                  src={resolveImageUrl(data.country.heroImageUrl)}
                  alt={data.country.name}
                  className="h-60 w-full object-cover"
                />
              </div>
            </div>

            <h2 className="mt-12 font-serif text-3xl font-semibold text-[#1F1B18]">
              Handicrafts from {data.country.name} ({data.products?.length || 0})
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(data.products || []).map((p: ProductCardItem) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </>
        ) : (
          <p className="mt-10 text-sm text-[#5E554D]">Country collection not found.</p>
        )}
      </div>
    </MarketplaceShell>
  );
}
