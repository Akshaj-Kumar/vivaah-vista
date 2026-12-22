"use client";

import React, { use, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, MapPin, Award, Users } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { ProductCard, ProductCardItem } from "@/components/products/ProductCard";
import { LoadingScreen } from "@/components/motion/LoadingScreen";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl } from "@/lib/api";

export default function ArtisanDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const queryClient = useQueryClient();
  const { currency, user } = useAppStore();
  const [followNotice, setFollowNotice] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["artisan-detail", slug, currency],
    queryFn: async () => (await api.get(`/artisans/${slug}?currency=${currency}`)).data.data,
  });

  const handleFollow = async () => {
    setFollowNotice("");
    if (!user) {
      setFollowNotice("Please sign in to follow this artisan workshop.");
      return;
    }
    await api.post(`/artisans/${slug}/follow`);
    queryClient.invalidateQueries({ queryKey: ["artisan-detail", slug, currency] });
  };

  if (isLoading) {
    return (
      <MarketplaceShell>
        <LoadingScreen label="Entering Artisan Workshop..." />
      </MarketplaceShell>
    );
  }

  const artisan = data?.artisan;
  if (!artisan) {
    return (
      <MarketplaceShell>
        <div className="p-16 text-center font-serif text-2xl">Artisan not found.</div>
      </MarketplaceShell>
    );
  }

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-[#D8C8B4] bg-[#F4EFE6] p-6 md:p-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <img
                src={resolveImageUrl(artisan.portraitUrl)}
                alt={artisan.name}
                className="h-24 w-24 rounded-full border-2 border-[#7A5230] object-cover"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">{artisan.name}</h1>
                  {artisan.verifiedArtisan && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#1F1B18] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#FAF7F2]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#B8863B]" /> Verified Artisan
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-medium text-[#7A5230]">{artisan.title}</p>
                <p className="mt-1 flex items-center gap-2 text-xs text-[#5E554D]">
                  <MapPin className="h-3.5 w-3.5" /> {artisan.cityRegion}, {artisan.countryName} •{" "}
                  {artisan.yearsOfExperience} years experience
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 md:items-end">
              <button
                type="button"
                onClick={handleFollow}
                className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold transition ${
                  data.isFollowing
                    ? "border border-[#1F1B18] bg-white text-[#1F1B18]"
                    : "bg-[#1F1B18] text-[#FAF7F2] hover:bg-[#7A5230]"
                }`}
              >
                <Users className="h-4 w-4" />
                {data.isFollowing ? "Following Studio" : "Follow Artisan"} ({artisan.followersCount})
              </button>
              {followNotice && <p className="text-[11px] text-[#7A5230]">{followNotice}</p>}
            </div>
          </div>

          <p className="mt-6 max-w-4xl text-sm leading-relaxed text-[#1F1B18]">{artisan.story}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {artisan.techniques?.map((t: string) => (
              <span key={t} className="rounded-full border border-[#D8C8B4] bg-white px-3.5 py-1 text-xs font-medium">
                {t}
              </span>
            ))}
            {artisan.awards?.map((a: string) => (
              <span key={a} className="inline-flex items-center gap-1 rounded-full bg-[#7A5230] px-3.5 py-1 text-xs font-medium text-[#FAF7F2]">
                <Award className="h-3.5 w-3.5" /> {a}
              </span>
            ))}
          </div>

          {artisan.workshopPhotos?.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {artisan.workshopPhotos.map((img: string, idx: number) => (
                <img key={idx} src={resolveImageUrl(img)} alt="Workshop" className="h-56 w-full rounded-2xl object-cover" />
              ))}
            </div>
          )}
        </div>

        <h2 className="mt-12 font-serif text-3xl font-semibold text-[#1F1B18]">
          Works from {artisan.name} ({data.products?.length || 0})
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(data.products || []).map((p: ProductCardItem) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </div>
    </MarketplaceShell>
  );
}
