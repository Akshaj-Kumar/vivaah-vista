"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { api, resolveImageUrl } from "@/lib/api";

export default function CountriesPage() {
  const { data: countries = [], isLoading } = useQuery({
    queryKey: ["all-countries"],
    queryFn: async () => (await api.get("/country")).data.data,
  });

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="border-b border-[#E8DFD1] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">International Craft Atlas</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1F1B18] sm:text-5xl">
            Explore Crafts by Country
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5E554D]">
            Travel across regional workshops — from India, Japan, Italy, France, Mexico, and Morocco to Peru, Nepal, Brazil, and beyond.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-64 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {countries.map((c: any) => (
              <Link
                key={c.code}
                href={`/countries/${c.code}`}
                className="group overflow-hidden rounded-3xl border border-[#E8DFD1] bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-44 overflow-hidden bg-[#F4EFE6]">
                  <img
                    src={resolveImageUrl(c.heroImageUrl)}
                    alt={c.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#FAF7F2]/95 px-3 py-1 text-xs font-semibold">
                    {c.flagEmoji} {c.name}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-[#1F1B18]/85 px-2.5 py-1 text-[10px] font-semibold text-[#FAF7F2]">
                    {c.defaultCurrency}
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7A5230]">{c.region}</p>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-[#1F1B18]">{c.craftHeritageHeadline}</h2>
                  <p className="mt-2 line-clamp-2 text-xs text-[#5E554D]">{c.craftHeritageDescription}</p>
                  <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[#1F1B18]">
                    <span>{c.productCount || 0} works listed</span>
                    <span className="inline-flex items-center gap-1 text-[#7A5230]">
                      Explore <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </MarketplaceShell>
  );
}
