"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ArrowRight, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl } from "@/lib/api";
import { formatMoney } from "@/lib/formatters";

export function SearchModal() {
  const router = useRouter();
  const { searchOpen, setSearchOpen, currency, language } = useAppStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/search/suggestions?q=${encodeURIComponent(query)}&currency=${currency}`);
        setResults(res.data?.data);
      } catch {
        // ignore
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, searchOpen, currency]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSearchOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-16 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-3xl border border-[#D8C8B4] bg-[#FAF7F2] shadow-2xl"
          >
            <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-[#E8DFD1] px-6 py-4">
              <Search className="h-5 w-5 text-[#7A5230]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search handmade pottery, Jaipur brass, Kyoto ceramics, rugs..."
                className="flex-1 bg-transparent text-sm text-[#1F1B18] placeholder-[#8E8275] focus:outline-none"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} className="text-xs text-[#5E554D] hover:text-[#1F1B18]">
                  Clear
                </button>
              )}
              <button type="button" onClick={() => setSearchOpen(false)} className="rounded-full p-1 hover:bg-[#EFE9DF]">
                <X className="h-5 w-5" />
              </button>
            </form>

            <div className="max-h-[70vh] overflow-y-auto p-6">
              {!query && results?.popularSearches && (
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#7A5230]">
                    Popular Craft Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {results.popularSearches.map((term: string) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="rounded-full border border-[#D8C8B4] bg-white px-3.5 py-1.5 text-xs text-[#1F1B18] hover:border-[#7A5230] hover:bg-[#F4EFE6]"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results?.products?.length > 0 && (
                <div className="mt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A5230]">Matching Works</p>
                    <Link
                      href={`/search?q=${encodeURIComponent(query)}`}
                      onClick={() => setSearchOpen(false)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F1B18] hover:text-[#7A5230]"
                    >
                      View all results <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {results.products.map((p: any) => (
                      <Link
                        key={p._id}
                        href={`/products/${p.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 rounded-2xl border border-[#E8DFD1] bg-white p-2.5 transition hover:border-[#7A5230]"
                      >
                        <img
                          src={resolveImageUrl(p.images?.[0])}
                          alt={p.title}
                          className="h-14 w-14 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-serif text-sm font-semibold text-[#1F1B18]">{p.title}</p>
                          <p className="text-[11px] text-[#5E554D]">{p.countryName} • {p.artisanName}</p>
                          <p className="text-xs font-semibold text-[#7A5230]">
                            {formatMoney(p.pricing.convertedAmount, p.pricing.displayCurrency, language)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results?.categories?.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#7A5230]">Categories</p>
                  <div className="flex flex-wrap gap-2">
                    {results.categories.map((c: any) => (
                      <Link
                        key={c.slug}
                        href={`/categories/${c.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="rounded-full bg-[#F4EFE6] px-3 py-1.5 text-xs font-medium text-[#1F1B18] hover:bg-[#E8DFD1]"
                      >
                        {c.name} ({c.productCount})
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between rounded-2xl bg-[#F4EFE6] px-4 py-3 text-xs">
                <span className="flex items-center gap-2 text-[#5E554D]">
                  <Sparkles className="h-4 w-4 text-[#B8863B]" />
                  Need curated gift recommendations? Ask our AI Craft Concierge.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    useAppStore.getState().setAiOpen(true);
                  }}
                  className="font-semibold text-[#7A5230] hover:underline"
                >
                  Open Assistant
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
