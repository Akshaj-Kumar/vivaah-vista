"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { ProductCard, ProductCardItem } from "@/components/products/ProductCard";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";

function SearchResultsInner() {
  const sp = useSearchParams();
  const initialQ = sp?.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const { currency } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: ["search-results", query, currency],
    queryFn: async () =>
      (await api.get(`/products?search=${encodeURIComponent(query)}&currency=${currency}&limit=48`)).data.data,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="font-serif text-4xl font-semibold text-[#1F1B18]">Search Global Crafts</h1>
      <div className="mt-4 flex max-w-xl items-center gap-2 rounded-full border border-[#D8C8B4] bg-white px-4 py-2.5">
        <Search className="h-4 w-4 text-[#7A5230]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search pottery, silk, brass, Jaipur, Kyoto..."
          className="flex-1 bg-transparent text-sm focus:outline-none"
        />
      </div>

      <p className="mt-4 text-xs text-[#5E554D]">
        {isLoading ? "Searching..." : `Showing ${data?.products?.length || 0} handcrafted results`}
        {query ? ` for "${query}"` : ""}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {(data?.products || []).map((p: ProductCardItem) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <MarketplaceShell>
      <Suspense fallback={<div className="p-12 text-center text-sm">Loading search...</div>}>
        <SearchResultsInner />
      </Suspense>
    </MarketplaceShell>
  );
}
