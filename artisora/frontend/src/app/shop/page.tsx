"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal, X } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { ProductCard, ProductCardItem } from "@/components/products/ProductCard";
import { ProductCardSkeleton } from "@/components/products/ProductCardSkeleton";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";

function ShopCatalogInner() {
  const searchParams = useSearchParams();
  const { currency } = useAppStore();

  const [category, setCategory] = useState(searchParams?.get("category") || "");
  const [country, setCountry] = useState(searchParams?.get("country") || "");
  const [material, setMaterial] = useState("");
  const [minRating, setMinRating] = useState("");
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState(searchParams?.get("sort") || "popular");
  const [flag, setFlag] = useState(searchParams?.get("flag") || "");
  const [search, setSearch] = useState(searchParams?.get("q") || "");
  const [page, setPage] = useState(1);

  const { data: meta } = useQuery({
    queryKey: ["catalog-filter-meta"],
    queryFn: async () => (await api.get("/products/filters/meta")).data.data,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["shop-products", category, country, material, minRating, inStock, sort, flag, search, page, currency],
    queryFn: async () => {
      const params = new URLSearchParams({
        currency,
        sort,
        page: String(page),
        limit: "24",
      });
      if (category) params.set("category", category);
      if (country) params.set("country", country);
      if (material) params.set("material", material);
      if (minRating) params.set("minRating", minRating);
      if (inStock) params.set("inStock", "true");
      if (flag) params.set("flag", flag);
      if (search) params.set("search", search);
      return (await api.get(`/products?${params.toString()}`)).data.data;
    },
  });

  const clearFilters = () => {
    setCategory("");
    setCountry("");
    setMaterial("");
    setMinRating("");
    setInStock(false);
    setFlag("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="border-b border-[#E8DFD1] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">International Catalog</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-serif text-4xl font-semibold text-[#1F1B18]">Shop Handcrafted Creations</h1>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#5E554D]">{data?.pagination?.total ?? 0} works</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-full border border-[#D8C8B4] bg-white px-4 py-2 text-xs font-medium text-[#1F1B18]"
            >
              <option value="popular">Sort: Popularity</option>
              <option value="newest">Sort: Newest</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="price_asc">Sort: Price Low → High</option>
              <option value="price_desc">Sort: Price High → Low</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside className="space-y-5 rounded-2xl border border-[#E8DFD1] bg-white p-5 lg:col-span-3 lg:self-start">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1F1B18]">
              <SlidersHorizontal className="h-4 w-4 text-[#7A5230]" /> Filters
            </span>
            <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1 text-xs text-[#7A5230] hover:underline">
              <X className="h-3 w-3" /> Reset
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#5E554D]">Keyword</label>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Brass, stoneware, wool..."
              className="w-full rounded-xl border border-[#D8C8B4] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#5E554D]">Category (35)</label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs"
            >
              <option value="">All Categories</option>
              {(meta?.categories || []).map((c: any) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} ({c.productCount})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#5E554D]">Country Code</label>
            <select
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs"
            >
              <option value="">All Countries</option>
              <option value="IN">India</option>
              <option value="JP">Japan</option>
              <option value="IT">Italy</option>
              <option value="FR">France</option>
              <option value="MX">Mexico</option>
              <option value="MA">Morocco</option>
              <option value="TR">Turkey</option>
              <option value="ID">Indonesia</option>
              <option value="TH">Thailand</option>
              <option value="NP">Nepal</option>
              <option value="VN">Vietnam</option>
              <option value="CN">China</option>
              <option value="GB">United Kingdom</option>
              <option value="DE">Germany</option>
              <option value="BR">Brazil</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#5E554D]">Material</label>
            <input
              type="text"
              value={material}
              onChange={(e) => {
                setMaterial(e.target.value);
                setPage(1);
              }}
              placeholder="e.g. Brass, Marble, Silk"
              className="w-full rounded-xl border border-[#D8C8B4] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#5E554D]">Minimum Rating</label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className="w-full rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs"
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5★ & Up</option>
              <option value="4.8">4.8★ & Up</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#1F1B18]">
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
            Ready to ship (In Stock only)
          </label>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : data?.products?.length === 0 ? (
            <div className="rounded-3xl border border-[#E8DFD1] bg-white p-12 text-center">
              <p className="font-serif text-2xl text-[#1F1B18]">No matching creations found</p>
              <p className="mt-2 text-xs text-[#5E554D]">Try clearing one or more filters to explore our full catalog.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#FAF7F2]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.products.map((p: ProductCardItem) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {data?.pagination?.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  {Array.from({ length: data.pagination.totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPage(idx + 1)}
                      className={`h-9 w-9 rounded-full text-xs font-semibold transition ${
                        page === idx + 1
                          ? "bg-[#1F1B18] text-[#FAF7F2]"
                          : "border border-[#D8C8B4] bg-white text-[#1F1B18] hover:bg-[#F4EFE6]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <MarketplaceShell>
      <Suspense fallback={<div className="p-12 text-center text-sm">Loading catalog...</div>}>
        <ShopCatalogInner />
      </Suspense>
    </MarketplaceShell>
  );
}
