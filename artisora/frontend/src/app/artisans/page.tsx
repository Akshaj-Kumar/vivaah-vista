"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, ArrowRight, MapPin } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { api, resolveImageUrl } from "@/lib/api";

export default function ArtisansPage() {
  const { data: artisans = [], isLoading } = useQuery({
    queryKey: ["all-artisans"],
    queryFn: async () => (await api.get("/artisans")).data.data,
  });

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="border-b border-[#E8DFD1] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Living Craft Heritage</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1F1B18] sm:text-5xl">
            Explore Verified Master Artisans
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5E554D]">
            Meet the workshops, family cooperatives, and independent creators preserving generational techniques worldwide.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-72 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {artisans.map((art: any) => (
              <Link
                key={art._id}
                href={`/artisans/${art.slug}`}
                className="group flex flex-col justify-between rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <img
                      src={resolveImageUrl(art.portraitUrl)}
                      alt={art.name}
                      className="h-18 w-18 rounded-full border-2 border-[#D8C8B4] object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h2 className="font-serif text-xl font-semibold text-[#1F1B18] group-hover:text-[#7A5230]">
                          {art.name}
                        </h2>
                        {art.verifiedArtisan && <ShieldCheck className="h-4 w-4 text-[#B8863B]" />}
                      </div>
                      <p className="text-xs font-medium text-[#7A5230]">{art.title}</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#5E554D]">
                        <MapPin className="h-3 w-3" /> {art.cityRegion}, {art.countryName}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-[#5E554D]">{art.story}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {art.techniques?.slice(0, 3).map((tech: string) => (
                      <span key={tech} className="rounded-full bg-[#F4EFE6] px-2.5 py-0.5 text-[10px] font-medium text-[#7A5230]">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#F4EFE6] pt-4 text-xs">
                  <span className="text-[#5E554D]">
                    {art.yearsOfExperience} yrs exp • {art.followersCount} followers
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1F1B18]">
                    Visit Studio <ArrowRight className="h-3.5 w-3.5" />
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
