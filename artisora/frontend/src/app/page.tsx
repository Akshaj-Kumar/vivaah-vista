"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Star, ShieldCheck, Globe, Sparkles, CheckCircle2 } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { ProductCard, ProductCardItem } from "@/components/products/ProductCard";
import { ProductCardSkeleton } from "@/components/products/ProductCardSkeleton";
import { Hero3DShowcase } from "@/components/three/Hero3DShowcase";
import { LuxuryReveal } from "@/components/motion/LuxuryReveal";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl } from "@/lib/api";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const tHero = useTranslations("hero");
  const tSec = useTranslations("sections");
  const { currency, language, countryCode } = useAppStore();

  const heroRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLImageElement>(null);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
      });

      if (parallaxRef.current) {
        gsap.to(parallaxRef.current, {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const { data: categories = [], isLoading: catLoading } = useQuery({
    queryKey: ["home-categories"],
    queryFn: async () => (await api.get("/categories")).data.data,
  });

  const { data: trendingRes, isLoading: trendLoading } = useQuery({
    queryKey: ["home-trending", currency],
    queryFn: async () => (await api.get(`/products?flag=trending&limit=8&currency=${currency}`)).data.data,
  });

  const { data: bestSellersRes } = useQuery({
    queryKey: ["home-bestsellers", currency],
    queryFn: async () => (await api.get(`/products?flag=bestseller&limit=4&currency=${currency}`)).data.data,
  });

  const { data: newArrivalsRes } = useQuery({
    queryKey: ["home-newarrivals", currency],
    queryFn: async () => (await api.get(`/products?flag=new&limit=4&currency=${currency}`)).data.data,
  });

  const { data: featuredRes } = useQuery({
    queryKey: ["home-featured", currency],
    queryFn: async () => (await api.get(`/products?flag=featured&limit=4&currency=${currency}`)).data.data,
  });

  const { data: artisans = [] } = useQuery({
    queryKey: ["home-artisans"],
    queryFn: async () => (await api.get("/artisans?featured=true")).data.data,
  });

  const { data: countries = [] } = useQuery({
    queryKey: ["home-countries"],
    queryFn: async () => (await api.get("/country")).data.data,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["home-reviews"],
    queryFn: async () => (await api.get("/reviews/featured")).data.data,
  });

  const { data: stats } = useQuery({
    queryKey: ["home-stats"],
    queryFn: async () => (await api.get("/analytics/marketplace-stats")).data.data,
  });

  const { data: banners = [] } = useQuery({
    queryKey: ["home-banners"],
    queryFn: async () => (await api.get("/support/banners")).data.data,
  });

  const editorialCollections = banners.filter((b: any) => b.placement === "editorial_collection");

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    await api.post("/support/newsletter", {
      email: newsletterEmail,
      language,
      country: countryCode,
    });
    setNewsletterDone(true);
    setNewsletterEmail("");
  };

  return (
    <MarketplaceShell>
      {/* C. Full-Width Luxury Hero Section */}
      <section ref={heroRef} className="relative overflow-hidden border-b border-[#E8DFD1] bg-[#F4EFE6]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <span className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#D8C8B4] bg-[#FAF7F2] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A5230]">
              <Sparkles className="h-3.5 w-3.5 text-[#B8863B]" />
              {tHero("badge")}
            </span>

            <h1 className="hero-stagger mt-5 font-serif text-5xl font-semibold leading-[1.05] text-[#1F1B18] sm:text-6xl lg:text-[66px]">
              {tHero("headline")}
            </h1>

            <p className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-[#5E554D] sm:text-lg">
              {tHero("subheading")}
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#1F1B18] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF7F2] shadow-md transition hover:bg-[#7A5230]"
              >
                {tHero("exploreCta")} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/seller/register"
                className="inline-flex items-center gap-2 rounded-full border border-[#1F1B18] bg-transparent px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1F1B18] transition hover:bg-[#E8DFD1]"
              >
                {tHero("sellerCta")}
              </Link>
            </div>

            <div className="hero-stagger mt-10 grid grid-cols-3 gap-4 border-t border-[#D8C8B4]/70 pt-6">
              <div>
                <p className="font-serif text-2xl font-bold text-[#1F1B18]">{stats?.craftCategories || 35}</p>
                <p className="text-[11px] uppercase tracking-wider text-[#5E554D]">Craft Categories</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-[#1F1B18]">{stats?.activeCountries || 21}+</p>
                <p className="text-[11px] uppercase tracking-wider text-[#5E554D]">Artisan Countries</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-[#1F1B18]">{stats?.handcraftedWorks || 105}+</p>
                <p className="text-[11px] uppercase tracking-wider text-[#5E554D]">Curated Works</p>
              </div>
            </div>
          </div>

          {/* Right Editorial Photography + Interactive 3D Studio Centerpiece */}
          <div className="relative lg:col-span-6">
            <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="overflow-hidden rounded-3xl border border-[#D8C8B4] bg-white shadow-lg sm:col-span-5">
                <img
                  ref={parallaxRef}
                  src="https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80"
                  alt="Wheel-thrown artisanal pottery studio"
                  className="h-full min-h-[260px] w-full object-cover"
                />
              </div>
              <div className="sm:col-span-7">
                <Hero3DShowcase />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <LuxuryReveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">35 Global Craft Disciplines</p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">
                {tSec("shopByCategory")}
              </h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7A5230] hover:text-[#1F1B18]"
            >
              Explore All 35 Categories <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </LuxuryReveal>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {catLoading
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton-shimmer h-56 rounded-2xl" />)
            : categories.slice(0, 12).map((cat: any) => (
                <Link
                  key={cat._id}
                  href={`/categories/${cat.slug}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E8DFD1] bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="aspect-[4/3.5] overflow-hidden bg-[#F4EFE6]">
                    <img
                      src={resolveImageUrl(cat.imageUrl)}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="font-serif text-base font-semibold text-[#1F1B18] group-hover:text-[#7A5230]">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#5E554D]">{cat.productCount} handcrafted pieces</p>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* E. Trending Worldwide */}
      <section className="border-y border-[#E8DFD1] bg-[#F4EFE6]/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <LuxuryReveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Collector Favorites</p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">
                  {tSec("trendingWorldwide")}
                </h2>
              </div>
              <Link
                href="/shop?flag=trending"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7A5230] hover:text-[#1F1B18]"
              >
                View All Trending <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </LuxuryReveal>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {trendLoading
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : (trendingRes?.products || []).slice(0, 8).map((p: ProductCardItem) => (
                  <ProductCard key={p._id} product={p} />
                ))}
          </div>
        </div>
      </section>

      {/* F. Featured Editorial Collections */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <LuxuryReveal>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Editorial Curations</p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">
            {tSec("featuredCollections")}
          </h2>
        </LuxuryReveal>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {editorialCollections.map((col: any) => (
            <Link
              key={col._id}
              href={col.ctaLink || "/shop"}
              className="group relative overflow-hidden rounded-3xl border border-[#D8C8B4] bg-[#1F1B18]"
            >
              <img
                src={resolveImageUrl(col.imageUrl)}
                alt={col.title}
                className="h-80 w-full object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-65"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#1F1B18]/90 via-[#1F1B18]/30 to-transparent p-6 text-[#FAF7F2]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B8863B]">
                  {col.badgeText || "Editorial"}
                </span>
                <h3 className="mt-1 font-serif text-2xl font-semibold leading-snug">{col.title}</h3>
                <p className="mt-1.5 text-xs text-[#E8DFD1]">{col.subtitle}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FAF7F2]">
                  {col.ctaText} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* G. Meet the Artisans */}
      <section className="border-y border-[#E8DFD1] bg-[#FAF7F2] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <LuxuryReveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Living Heritage Guilds</p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">
                  {tSec("meetTheArtisans")}
                </h2>
              </div>
              <Link
                href="/artisans"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7A5230] hover:text-[#1F1B18]"
              >
                Explore All Artisans <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </LuxuryReveal>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {artisans.slice(0, 4).map((art: any) => (
              <Link
                key={art._id}
                href={`/artisans/${art.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#E8DFD1] bg-white p-4 shadow-xs transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={resolveImageUrl(art.portraitUrl)}
                    alt={art.name}
                    className="h-16 w-16 rounded-full border border-[#D8C8B4] object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <h3 className="truncate font-serif text-lg font-semibold text-[#1F1B18] group-hover:text-[#7A5230]">
                        {art.name}
                      </h3>
                      {art.verifiedArtisan && <ShieldCheck className="h-4 w-4 shrink-0 text-[#B8863B]" />}
                    </div>
                    <p className="truncate text-xs font-medium text-[#7A5230]">{art.countryName}</p>
                    <p className="text-[11px] text-[#5E554D]">{art.yearsOfExperience} yrs mastery</p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#5E554D]">{art.story}</p>
                <p className="mt-3 text-[11px] font-semibold text-[#1F1B18]">{art.craftSpecialization}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* H. Explore by Country */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <LuxuryReveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Global Craft Geography</p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">
                {tSec("exploreByCountry")}
              </h2>
            </div>
            <Link
              href="/countries"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7A5230] hover:text-[#1F1B18]"
            >
              All 21+ Countries <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </LuxuryReveal>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {countries.slice(0, 12).map((c: any) => (
            <Link
              key={c.code}
              href={`/countries/${c.code}`}
              className="group relative overflow-hidden rounded-2xl border border-[#E8DFD1] bg-white p-4 transition hover:-translate-y-1 hover:border-[#7A5230] hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{c.flagEmoji}</span>
                <span className="rounded-full bg-[#F4EFE6] px-2 py-0.5 text-[10px] font-semibold text-[#7A5230]">
                  {c.defaultCurrency}
                </span>
              </div>
              <h3 className="mt-3 font-serif text-lg font-semibold text-[#1F1B18] group-hover:text-[#7A5230]">
                {c.name}
              </h3>
              <p className="mt-0.5 text-[11px] text-[#5E554D]">{c.region}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* I. Best Sellers & J. New Arrivals */}
      <section className="border-t border-[#E8DFD1] bg-[#F4EFE6]/60 py-16">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6">
          <div>
            <div className="flex items-end justify-between">
              <h2 className="font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">{tSec("bestSellers")}</h2>
              <Link href="/shop?flag=bestseller" className="text-xs font-semibold uppercase tracking-wider text-[#7A5230]">
                View All →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(bestSellersRes?.products || []).map((p: ProductCardItem) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between">
              <h2 className="font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">{tSec("newArrivals")}</h2>
              <Link href="/shop?flag=new" className="text-xs font-semibold uppercase tracking-wider text-[#7A5230]">
                View All →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(newArrivalsRes?.products || []).map((p: ProductCardItem) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* K. Premium Handmade Collections */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Gallery Editions</p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">
              {tSec("premiumCollections")}
            </h2>
          </div>
          <Link href="/shop?flag=featured" className="text-xs font-semibold uppercase tracking-wider text-[#7A5230]">
            Explore Museum Editions →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(featuredRes?.products || []).map((p: ProductCardItem) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>

      {/* L. Customer Reviews */}
      <section className="border-y border-[#E8DFD1] bg-[#FAF7F2] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <LuxuryReveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Verified Acquisitions</p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">
              {tSec("customerReviews")}
            </h2>
          </LuxuryReveal>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-4">
            {reviews.slice(0, 4).map((rev: any) => (
              <div key={rev._id} className="rounded-2xl border border-[#E8DFD1] bg-white p-5 shadow-xs">
                <div className="flex items-center gap-1 text-[#B8863B]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <h4 className="mt-3 font-serif text-base font-semibold text-[#1F1B18]">{rev.title}</h4>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#5E554D]">{rev.comment}</p>
                <div className="mt-4 flex items-center justify-between border-t border-[#F4EFE6] pt-3 text-[11px]">
                  <span className="font-semibold text-[#1F1B18]">{rev.reviewerName}</span>
                  <span className="inline-flex items-center gap-1 text-[#7A5230]">
                    <CheckCircle2 className="h-3 w-3" /> Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* M. Global Marketplace Statistics */}
      <section className="bg-[#5C3D24] py-14 text-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-serif text-3xl font-semibold">{tSec("globalStats")}</h2>
            <Globe className="h-7 w-7 text-[#D8C8B4]" />
          </div>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <div className="rounded-2xl border border-[#7A5230] bg-[#4A301B]/60 p-5">
              <p className="font-serif text-4xl font-bold">{stats?.verifiedArtisans || 16}+</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#E8DFD1]">Master Artisan Guilds</p>
            </div>
            <div className="rounded-2xl border border-[#7A5230] bg-[#4A301B]/60 p-5">
              <p className="font-serif text-4xl font-bold">{stats?.supportedCurrencies || 19}</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#E8DFD1]">Live International Currencies</p>
            </div>
            <div className="rounded-2xl border border-[#7A5230] bg-[#4A301B]/60 p-5">
              <p className="font-serif text-4xl font-bold">{stats?.handcraftedWorks || 105}+</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#E8DFD1]">Authenticated Creations</p>
            </div>
            <div className="rounded-2xl border border-[#7A5230] bg-[#4A301B]/60 p-5">
              <p className="font-serif text-4xl font-bold">{stats?.completedAcquisitions || 1480}+</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#E8DFD1]">Global Collector Deliveries</p>
            </div>
          </div>
        </div>
      </section>

      {/* N. Newsletter Subscription */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <LuxuryReveal>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Private Dispatches</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1F1B18] sm:text-4xl">
            {tSec("newsletterTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#5E554D]">{tSec("newsletterSubtitle")}</p>

          {newsletterDone ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E8DFD1] px-6 py-3 text-xs font-semibold text-[#5C3D24]">
              <CheckCircle2 className="h-4 w-4 text-[#7A5230]" /> Welcome to the ARTISORA Collector Journal.
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="mx-auto mt-7 flex max-w-md flex-col gap-2.5 sm:flex-row">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-full border border-[#D8C8B4] bg-white px-5 py-3 text-sm text-[#1F1B18] focus:border-[#7A5230] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[#1F1B18] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] transition hover:bg-[#7A5230]"
              >
                Subscribe
              </button>
            </form>
          )}
        </LuxuryReveal>
      </section>
    </MarketplaceShell>
  );
}
