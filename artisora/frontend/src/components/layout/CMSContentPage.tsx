"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { api } from "@/lib/api";

export function CMSContentPage({
  slug,
  fallbackTitle,
  fallbackSubtitle,
  fallbackBody,
}: {
  slug: string;
  fallbackTitle: string;
  fallbackSubtitle: string;
  fallbackBody: string;
}) {
  const { data } = useQuery({
    queryKey: ["cms-page", slug],
    queryFn: async () => (await api.get(`/support/cms/${slug}`)).data.data,
  });

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">ARTISORA Journal & Policies</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1F1B18] sm:text-5xl">
          {data?.title || fallbackTitle}
        </h1>
        <p className="mt-3 text-base text-[#7A5230]">{data?.subtitle || fallbackSubtitle}</p>
        <div className="mt-8 space-y-4 rounded-3xl border border-[#E8DFD1] bg-white p-7 text-sm leading-relaxed text-[#5E554D]">
          <p>{data?.contentMarkdown || fallbackBody}</p>
        </div>
        <div className="mt-8">
          <Link href="/shop" className="rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#FAF7F2]">
            Explore Marketplace
          </Link>
        </div>
      </div>
    </MarketplaceShell>
  );
}
