"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Globe,
  ChevronDown,
  LogOut,
  Store,
  ShieldCheck,
  LayoutDashboard,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { CURRENCY_META, LANGUAGE_OPTIONS } from "@/lib/formatters";
import { api } from "@/lib/api";

const COUNTRY_QUICK_LIST = [
  { code: "US", name: "United States", flag: "🇺🇸", currency: "USD", lang: "en" },
  { code: "IN", name: "India", flag: "🇮🇳", currency: "INR", lang: "hi" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", currency: "GBP", lang: "en" },
  { code: "FR", name: "France", flag: "🇫🇷", currency: "EUR", lang: "fr" },
  { code: "DE", name: "Germany", flag: "🇩🇪", currency: "EUR", lang: "de" },
  { code: "IT", name: "Italy", flag: "🇮🇹", currency: "EUR", lang: "en" },
  { code: "JP", name: "Japan", flag: "🇯🇵", currency: "JPY", lang: "ja" },
  { code: "AE", name: "UAE", flag: "🇦🇪", currency: "AED", lang: "ar" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦", currency: "SAR", lang: "ar" },
  { code: "CA", name: "Canada", flag: "🇨🇦", currency: "CAD", lang: "en" },
  { code: "AU", name: "Australia", flag: "🇦🇺", currency: "AUD", lang: "en" },
  { code: "SG", name: "Singapore", flag: "🇸🇬", currency: "SGD", lang: "en" },
  { code: "MX", name: "Mexico", flag: "🇲🇽", currency: "MXN", lang: "es" },
  { code: "MA", name: "Morocco", flag: "🇲🇦", currency: "MAD", lang: "ar" },
  { code: "TR", name: "Turkey", flag: "🇹🇷", currency: "TRY", lang: "en" },
  { code: "BR", name: "Brazil", flag: "🇧🇷", currency: "BRL", lang: "pt" },
  { code: "CN", name: "China", flag: "🇨🇳", currency: "CNY", lang: "zh" },
];

export function Navbar() {
  const t = useTranslations("nav");
  const {
    user,
    logout,
    countryCode,
    countryFlag,
    currency,
    language,
    setCountry,
    setCurrency,
    setLanguage,
    setCartOpen,
    setSearchOpen,
    cartCount,
    wishlistIds,
  } = useAppStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleCountryChange = async (code: string) => {
    const chosen = COUNTRY_QUICK_LIST.find((c) => c.code === code);
    if (!chosen) return;
    setCountry({
      code: chosen.code,
      name: chosen.name,
      flagEmoji: chosen.flag,
      currency: chosen.currency,
      suggestedLanguage: chosen.lang,
    });
    try {
      await api.get(`/country/detect?country=${code}`);
      if (user) {
        await api.patch("/customer/profile", { countryCode: code, preferredCurrency: chosen.currency });
      }
    } catch {
      // Non-blocking
    }
  };

  const handleCurrencyChange = async (curr: string) => {
    setCurrency(curr);
    try {
      await api.patch("/cart/options", { displayCurrency: curr }).catch(() => {});
      if (user) {
        await api.patch("/customer/profile", { preferredCurrency: curr }).catch(() => {});
      }
    } catch {
      // Non-blocking
    }
  };

  const handleLogout = async () => {
    await api.post("/auth/logout").catch(() => {});
    logout();
    setAccountOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[#E8DFD1] transition-all duration-300 ${
        scrolled ? "bg-[#FAF7F2]/95 shadow-sm backdrop-blur-md" : "bg-[#FAF7F2]"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Mobile Hamburger + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-[#1F1B18] hover:bg-[#EFE9DF] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="flex flex-col">
            <span className="font-serif text-2xl font-bold tracking-[0.14em] text-[#1F1B18]">ARTISORA</span>
            <span className="-mt-1 text-[9px] uppercase tracking-[0.26em] text-[#7A5230]">
              The World of Handmade
            </span>
          </Link>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-5 text-[13px] font-medium text-[#1F1B18] lg:flex">
          <Link href="/" className="transition hover:text-[#7A5230]">
            {t("home")}
          </Link>
          <Link href="/shop" className="transition hover:text-[#7A5230]">
            {t("shop")}
          </Link>
          <Link href="/categories" className="transition hover:text-[#7A5230]">
            {t("categories")}
          </Link>
          <Link href="/artisans" className="transition hover:text-[#7A5230]">
            {t("artisans")}
          </Link>
          <Link href="/countries" className="transition hover:text-[#7A5230]">
            {t("countries")}
          </Link>
          <Link href="/shop?flag=new" className="transition hover:text-[#7A5230]">
            {t("newArrivals")}
          </Link>
          <Link href="/shop?flag=bestseller" className="transition hover:text-[#7A5230]">
            {t("bestSellers")}
          </Link>
          <Link href="/about" className="transition hover:text-[#7A5230]">
            {t("about")}
          </Link>
        </nav>

        {/* Right Controls: Search, Country, Currency, Language, Account, Wishlist, Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open product search"
            className="flex items-center gap-1.5 rounded-full border border-[#D8C8B4] bg-[#F4EFE6] px-2.5 py-1.5 text-xs text-[#5E554D] transition hover:border-[#7A5230] hover:text-[#1F1B18]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Search</span>
          </button>

          {/* Country Selector */}
          <div className="hidden items-center rounded-full border border-[#E8DFD1] bg-white px-2 py-1 text-xs sm:flex">
            <span className="mr-1">{countryFlag}</span>
            <select
              aria-label="Select country"
              value={countryCode}
              onChange={(e) => handleCountryChange(e.target.value)}
              className="bg-transparent text-xs font-medium text-[#1F1B18] focus:outline-none"
            >
              {COUNTRY_QUICK_LIST.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>

          {/* Currency Selector */}
          <select
            aria-label="Select currency"
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value)}
            className="rounded-full border border-[#E8DFD1] bg-white px-2.5 py-1 text-xs font-semibold text-[#1F1B18] focus:border-[#7A5230] focus:outline-none"
          >
            {Object.entries(CURRENCY_META).map(([code, meta]) => (
              <option key={code} value={code}>
                {code} ({meta.symbol})
              </option>
            ))}
          </select>

          {/* Language Selector */}
          <div className="hidden items-center rounded-full border border-[#E8DFD1] bg-white px-2 py-1 text-xs md:flex">
            <Globe className="mr-1 h-3.5 w-3.5 text-[#7A5230]" />
            <select
              aria-label="Select language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-xs font-medium text-[#1F1B18] focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.native}
                </option>
              ))}
            </select>
          </div>

          {/* Account Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((v) => !v)}
              aria-label="Account menu"
              className="flex items-center gap-1 rounded-full p-2 text-[#1F1B18] transition hover:bg-[#EFE9DF]"
            >
              <User className="h-4.5 w-4.5" />
              <ChevronDown className="hidden h-3 w-3 sm:block" />
            </button>

            <AnimatePresence>
              {accountOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#D8C8B4] bg-[#FAF7F2] p-2 shadow-xl"
                >
                  {user ? (
                    <>
                      <div className="border-b border-[#E8DFD1] px-3 py-2">
                        <p className="truncate text-sm font-semibold text-[#1F1B18]">{user.fullName}</p>
                        <p className="truncate text-[11px] text-[#5E554D]">{user.email}</p>
                        <span className="mt-1 inline-block rounded-full bg-[#E8DFD1] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#7A5230]">
                          {user.role.replace("_", " ")}
                        </span>
                      </div>
                      <Link
                        href="/dashboard"
                        onClick={() => setAccountOpen(false)}
                        className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#1F1B18] hover:bg-[#EFE9DF]"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#7A5230]" /> Customer Dashboard
                      </Link>
                      {(user.role === "seller" || user.role === "admin" || user.role === "super_admin") && (
                        <Link
                          href="/seller"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#1F1B18] hover:bg-[#EFE9DF]"
                        >
                          <Store className="h-4 w-4 text-[#7A5230]" /> Seller Studio
                        </Link>
                      )}
                      {(user.role === "admin" || user.role === "super_admin" || user.role === "support_staff") && (
                        <Link
                          href="/admin"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#1F1B18] hover:bg-[#EFE9DF]"
                        >
                          <ShieldCheck className="h-4 w-4 text-[#7A5230]" /> Admin Console
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </>
                  ) : (
                    <div className="space-y-1 p-1">
                      <Link
                        href="/login"
                        onClick={() => setAccountOpen(false)}
                        className="block rounded-xl bg-[#1F1B18] px-3 py-2 text-center text-xs font-semibold text-[#FAF7F2] hover:bg-[#7A5230]"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setAccountOpen(false)}
                        className="block rounded-xl border border-[#D8C8B4] px-3 py-2 text-center text-xs font-semibold text-[#1F1B18] hover:bg-[#EFE9DF]"
                      >
                        Create Customer Account
                      </Link>
                      <Link
                        href="/seller/register"
                        onClick={() => setAccountOpen(false)}
                        className="block rounded-xl px-3 py-2 text-center text-xs font-medium text-[#7A5230] hover:bg-[#EFE9DF]"
                      >
                        {t("sellWithUs")}
                      </Link>
                      <Link
                        href="/admin/login"
                        onClick={() => setAccountOpen(false)}
                        className="block rounded-xl px-3 py-1.5 text-center text-[11px] text-[#5E554D] hover:bg-[#EFE9DF]"
                      >
                        Admin Portal
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Wishlist */}
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative rounded-full p-2 text-[#1F1B18] transition hover:bg-[#EFE9DF]"
          >
            <Heart className="h-4.5 w-4.5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#7A5230] px-1 text-[10px] font-bold text-[#FAF7F2]">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Cart Trigger */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open shopping cart"
            className="relative rounded-full p-2 text-[#1F1B18] transition hover:bg-[#EFE9DF]"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1F1B18] px-1 text-[10px] font-bold text-[#FAF7F2]">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs lg:hidden"
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="flex h-full w-80 max-w-[85vw] flex-col justify-between bg-[#FAF7F2] p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#E8DFD1] pb-4">
                  <span className="font-serif text-xl font-bold tracking-[0.14em]">ARTISORA</span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close mobile menu"
                    className="rounded-lg p-1.5 hover:bg-[#EFE9DF]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-5 flex flex-col gap-3 text-sm font-medium">
                  {[
                    { href: "/", label: t("home") },
                    { href: "/shop", label: t("shop") },
                    { href: "/categories", label: t("categories") },
                    { href: "/artisans", label: t("artisans") },
                    { href: "/countries", label: t("countries") },
                    { href: "/shop?flag=new", label: t("newArrivals") },
                    { href: "/shop?flag=bestseller", label: t("bestSellers") },
                    { href: "/about", label: t("about") },
                    { href: "/track-order", label: "Track Order" },
                    { href: "/seller/register", label: t("sellWithUs") },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-2 py-1.5 hover:bg-[#EFE9DF]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-[#E8DFD1] pt-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#5E554D]">Country</span>
                  <select
                    value={countryCode}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className="rounded-lg border border-[#D8C8B4] bg-white px-2 py-1"
                  >
                    {COUNTRY_QUICK_LIST.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5E554D]">Language</span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="rounded-lg border border-[#D8C8B4] bg-white px-2 py-1"
                  >
                    {LANGUAGE_OPTIONS.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.native}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
