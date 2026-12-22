"use client";

import React, { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";

import enMessages from "@/i18n/messages/en.json";
import hiMessages from "@/i18n/messages/hi.json";
import esMessages from "@/i18n/messages/es.json";
import frMessages from "@/i18n/messages/fr.json";
import deMessages from "@/i18n/messages/de.json";
import arMessages from "@/i18n/messages/ar.json";
import jaMessages from "@/i18n/messages/ja.json";
import zhMessages from "@/i18n/messages/zh.json";
import ptMessages from "@/i18n/messages/pt.json";

const MESSAGES_MAP: Record<string, Record<string, unknown>> = {
  en: enMessages,
  hi: hiMessages,
  es: esMessages,
  fr: frMessages,
  de: deMessages,
  ar: arMessages,
  ja: jaMessages,
  zh: zhMessages,
  pt: ptMessages,
};

export function AppProviders({
  children,
  initialLocale = "en",
}: {
  children: React.ReactNode;
  initialLocale?: string;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const {
    language,
    hasDetectedGeo,
    setCountry,
    setExchangeRates,
    setHasDetectedGeo,
    setCartCount,
    setWishlistIds,
    currency,
    countryCode,
  } = useAppStore();

  const activeLocale = MESSAGES_MAP[language] ? language : initialLocale;

  // Keep HTML dir & lang synced for RTL Arabic support without page reload
  useEffect(() => {
    document.documentElement.lang = activeLocale;
    document.documentElement.dir = activeLocale === "ar" ? "rtl" : "ltr";
  }, [activeLocale]);

  // Bootstrap IP geolocation + Live Exchange Rates + Cart/Wishlist sync
  useEffect(() => {
    let mounted = true;
    async function bootstrapGlobalState() {
      try {
        const ratesRes = await api.get("/currency");
        if (mounted && ratesRes.data?.data) {
          setExchangeRates(
            ratesRes.data.data.rates,
            ratesRes.data.data.source,
            ratesRes.data.data.fetchedAt
          );
        }

        if (!hasDetectedGeo) {
          const geoRes = await api.get("/country/detect");
          const geo = geoRes.data?.data;
          if (mounted && geo?.country) {
            setCountry({
              code: geo.country.code,
              name: geo.country.name,
              flagEmoji: geo.country.flagEmoji || "🌍",
              currency: geo.currency?.code || geo.country.defaultCurrency,
              suggestedLanguage: geo.suggestedLanguage,
              taxRate: geo.taxRule?.vatOrTaxRate,
              dutyRate: geo.taxRule?.estimatedDutyRate,
            });
            setHasDetectedGeo(true);
          }
        }

        const [cartRes, wlRes] = await Promise.all([
          api.get(`/cart?currency=${currency}&country=${countryCode}`).catch(() => null),
          api.get("/wishlist").catch(() => null),
        ]);
        if (mounted && cartRes?.data?.data) {
          setCartCount(cartRes.data.data.itemCount || 0);
        }
        if (mounted && wlRes?.data?.data?.productIds) {
          setWishlistIds(wlRes.data.data.productIds);
        }
      } catch {
        // Resilient initialization
      }
    }
    bootstrapGlobalState();
    return () => {
      mounted = false;
    };
  }, [hasDetectedGeo, setCountry, setExchangeRates, setHasDetectedGeo, setCartCount, setWishlistIds, currency, countryCode]);

  return (
    <QueryClientProvider client={queryClient}>
      <NextIntlClientProvider
        locale={activeLocale}
        messages={MESSAGES_MAP[activeLocale] || enMessages}
        timeZone="UTC"
      >
        {children}
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
}
