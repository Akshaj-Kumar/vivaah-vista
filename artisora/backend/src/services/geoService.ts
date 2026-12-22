import axios from "axios";
import { Request } from "express";
import { Country, Currency, ShippingMethod } from "../models";
import { env } from "../config/env";

function isPrivateIp(ip: string): boolean {
  return (
    !ip ||
    ip === "::1" ||
    ip === "127.0.0.1" ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    ip.startsWith("172.16.") ||
    ip.startsWith("::ffff:127.")
  );
}

export function extractClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "";
}

function inferCountryFromAcceptLanguage(req: Request): string {
  const langHeader = req.headers["accept-language"] || "";
  if (langHeader.includes("en-IN") || langHeader.includes("hi")) return "IN";
  if (langHeader.includes("en-GB")) return "GB";
  if (langHeader.includes("ja")) return "JP";
  if (langHeader.includes("fr")) return "FR";
  if (langHeader.includes("de")) return "DE";
  if (langHeader.includes("es-MX")) return "MX";
  if (langHeader.includes("es")) return "ES";
  if (langHeader.includes("ar-AE")) return "AE";
  if (langHeader.includes("ar-SA")) return "SA";
  if (langHeader.includes("pt-BR")) return "BR";
  if (langHeader.includes("zh")) return "CN";
  return "US";
}

export async function detectVisitorCountry(req: Request, overrideCountry?: string) {
  let detectedCode = (overrideCountry || "").toUpperCase();
  let detectionMethod = overrideCountry ? "manual_override" : "header_fallback";

  if (!detectedCode) {
    const cdnCountry =
      (req.headers["x-vercel-ip-country"] as string) ||
      (req.headers["cf-ipcountry"] as string) ||
      (req.headers["x-country-code"] as string);

    if (cdnCountry && cdnCountry.length === 2 && cdnCountry !== "XX") {
      detectedCode = cdnCountry.toUpperCase();
      detectionMethod = "cdn_geo_header";
    }
  }

  if (!detectedCode) {
    const ip = extractClientIp(req);
    if (!isPrivateIp(ip)) {
      try {
        const url = env.ipGeoApiKey
          ? `https://ipapi.co/${encodeURIComponent(ip)}/json/?key=${env.ipGeoApiKey}`
          : `https://ipwho.is/${encodeURIComponent(ip)}`;
        const res = await axios.get(url, { timeout: 3000 });
        const code = res.data?.country_code;
        if (code && typeof code === "string") {
          detectedCode = code.toUpperCase();
          detectionMethod = "ip_geolocation_api";
        }
      } catch {
        // Fallback smoothly
      }
    }
  }

  if (!detectedCode) {
    detectedCode = inferCountryFromAcceptLanguage(req);
    detectionMethod = "accept_language_fallback";
  }

  let countryDoc = await Country.findOne({ code: detectedCode, isActive: true }).lean();
  if (!countryDoc) {
    countryDoc = await Country.findOne({ code: "US", isActive: true }).lean();
  }

  const currencyCode = countryDoc?.defaultCurrency || "USD";
  const currencyDoc = await Currency.findOne({ code: currencyCode, isActive: true }).lean();
  const shippingMethods = await ShippingMethod.find({ isActive: true }).lean();

  const applicableShipping = shippingMethods.filter(
    (m) => !m.restrictedCountries.includes(countryDoc?.code || "US")
  );

  return {
    country: countryDoc || {
      code: "US",
      name: "United States",
      region: "North America",
      flagEmoji: "🇺🇸",
      defaultCurrency: "USD",
      defaultLanguage: "en",
      vatOrTaxRate: 0.07,
      estimatedDutyRate: 0.02,
      shippingZone: "Zone-NA",
      supportedPaymentMethods: ["stripe_card", "apple_pay", "google_pay"],
    },
    currency: currencyDoc || {
      code: "USD",
      name: "US Dollar",
      symbol: "$",
      decimals: 2,
      stripeSupported: true,
      razorpaySupported: false,
      fallbackRateFromUSD: 1,
    },
    suggestedLanguage: countryDoc?.defaultLanguage || "en",
    shippingOptions: applicableShipping,
    taxRule: {
      vatOrTaxRate: countryDoc?.vatOrTaxRate ?? 0.07,
      estimatedDutyRate: countryDoc?.estimatedDutyRate ?? 0.02,
      note:
        countryDoc?.code === "IN"
          ? "GST applied per handcrafted goods bracket."
          : "Estimated import duties & regional VAT shown transparently before checkout.",
    },
    detectionMethod,
  };
}
