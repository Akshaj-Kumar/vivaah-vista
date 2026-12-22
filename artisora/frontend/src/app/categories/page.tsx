"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { api, resolveImageUrl } from "@/lib/api";

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["all-categories"],
    queryFn: async () => (await api.get("/categories")).data.data,
  });

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="border-b border-[#E8DFD1] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">
            Complete Craft Directory
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1F1B18] sm:text-5xl">
            All 35 Global Handicraft Categories
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5E554D]">
            From wheel-thrown pottery and Pietra Dura marble inlay to natural indigo textiles and heritage woodcraft.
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
            {categories.map((cat: any) => (
              <Link
                key={cat._id}
                href={`/categories/${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8DFD1] bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-48 overflow-hidden bg-[#F4EFE6]">
                  <img
                    src={resolveImageUrl(cat.imageUrl)}
                    alt={cat.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute right-3 top-3 rounded-full bg-[#FAF7F2]/95 px-3 py-1 text-[11px] font-semibold text-[#1F1B18]">
                    {cat.productCount} works
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#1F1B18] group-hover:text-[#7A5230]">
                      {cat.name}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5E554D]">{cat.description}</p>
                    {cat.subcategories?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {cat.subcategories.map((sub: any) => (
                          <span
                            key={sub._id}
                            className="rounded-full bg-[#F4EFE6] px-2.5 py-0.5 text-[10px] font-medium text-[#7A5230]"
                          >
                            {sub.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1F1B18]">
                    Explore Category <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </MarketplaceShell>
  );
}
