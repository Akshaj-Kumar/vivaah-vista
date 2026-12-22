"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface AuthUser {
  _id: string;
  fullName: string;
  email: string;
  role: "super_admin" | "admin" | "seller" | "customer" | "support_staff";
  isVerified: boolean;
  countryCode: string;
  preferredCurrency: string;
  preferredLanguage: string;
  avatarUrl?: string;
}

export interface DetectedCountryInfo {
  code: string;
  name: string;
  flagEmoji: string;
  defaultCurrency: string;
  defaultLanguage: string;
  vatOrTaxRate: number;
  estimatedDutyRate: number;
  supportedPaymentMethods: string[];
}

interface AppState {
  user: AuthUser | null;
  token: string | null;
  countryCode: string;
  countryName: string;
  countryFlag: string;
  currency: string;
  language: string;
  suggestedLanguage: string | null;
  exchangeRates: Record<string, number>;
  exchangeRateSource: string;
  exchangeRateUpdatedAt: string | null;
  detectedTaxRate: number;
  detectedDutyRate: number;
  cartOpen: boolean;
  searchOpen: boolean;
  aiOpen: boolean;
  cartCount: number;
  wishlistIds: string[];
  hasDetectedGeo: boolean;

  setAuth: (user: AuthUser | null, token: string | null) => void;
  logout: () => void;
  setCountry: (info: {
    code: string;
    name: string;
    flagEmoji: string;
    currency?: string;
    suggestedLanguage?: string;
    taxRate?: number;
    dutyRate?: number;
  }) => void;
  setCurrency: (currency: string) => void;
  setLanguage: (language: string) => void;
  dismissLanguageSuggestion: () => void;
  setExchangeRates: (rates: Record<string, number>, source: string, updatedAt: string) => void;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setAiOpen: (open: boolean) => void;
  setCartCount: (count: number) => void;
  setWishlistIds: (ids: string[]) => void;
  setHasDetectedGeo: (val: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      countryCode: "US",
      countryName: "United States",
      countryFlag: "🇺🇸",
      currency: "USD",
      language: "en",
      suggestedLanguage: null,
      exchangeRates: { USD: 1, INR: 85.4, EUR: 0.92, GBP: 0.79, JPY: 156.2, AED: 3.67 },
      exchangeRateSource: "baseline",
      exchangeRateUpdatedAt: null,
      detectedTaxRate: 0.07,
      detectedDutyRate: 0.02,
      cartOpen: false,
      searchOpen: false,
      aiOpen: false,
      cartCount: 0,
      wishlistIds: [],
      hasDetectedGeo: false,

      setAuth: (user, token) => {
        if (typeof window !== "undefined") {
          if (token) localStorage.setItem("artisora_token", token);
          else localStorage.removeItem("artisora_token");
        }
        set({ user, token });
      },

      logout: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem("artisora_token");
        }
        set({ user: null, token: null });
      },

      setCountry: (info) =>
        set((state) => ({
          countryCode: info.code,
          countryName: info.name,
          countryFlag: info.flagEmoji,
          currency: info.currency || state.currency,
          suggestedLanguage:
            info.suggestedLanguage && info.suggestedLanguage !== state.language
              ? info.suggestedLanguage
              : null,
          detectedTaxRate: info.taxRate ?? state.detectedTaxRate,
          detectedDutyRate: info.dutyRate ?? state.detectedDutyRate,
        })),

      setCurrency: (currency) => set({ currency: currency.toUpperCase() }),

      setLanguage: (language) => {
        if (typeof document !== "undefined") {
          document.cookie = `artisora_locale=${language}; path=/; max-age=31536000; SameSite=Lax`;
          document.documentElement.lang = language;
          document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
        }
        set({ language, suggestedLanguage: null });
      },

      dismissLanguageSuggestion: () => set({ suggestedLanguage: null }),

      setExchangeRates: (exchangeRates, exchangeRateSource, exchangeRateUpdatedAt) =>
        set({ exchangeRates, exchangeRateSource, exchangeRateUpdatedAt }),

      setCartOpen: (cartOpen) => set({ cartOpen }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      setAiOpen: (aiOpen) => set({ aiOpen }),
      setCartCount: (cartCount) => set({ cartCount }),
      setWishlistIds: (wishlistIds) => set({ wishlistIds }),
      setHasDetectedGeo: (hasDetectedGeo) => set({ hasDetectedGeo }),
    }),
    {
      name: "artisora-global-store",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        countryCode: state.countryCode,
        countryName: state.countryName,
        countryFlag: state.countryFlag,
        currency: state.currency,
        language: state.language,
        cartCount: state.cartCount,
        wishlistIds: state.wishlistIds,
        hasDetectedGeo: state.hasDetectedGeo,
      }),
    }
  )
);
