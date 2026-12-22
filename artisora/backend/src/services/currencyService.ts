import axios from "axios";
import { Currency, ExchangeRate } from "../models";
import { env } from "../config/env";

const BASELINE_RATES_USD: Record<string, number> = {
  USD: 1,
  INR: 85.4,
  GBP: 0.79,
  EUR: 0.92,
  JPY: 156.2,
  AED: 3.6725,
  CAD: 1.43,
  AUD: 1.59,
  SGD: 1.35,
  SAR: 3.75,
  MXN: 20.15,
  TRY: 35.2,
  MAD: 9.98,
  IDR: 16150,
  THB: 34.1,
  NPR: 136.6,
  VND: 25450,
  CNY: 7.29,
  BRL: 6.08,
};

export interface ExchangeRatesResult {
  baseCurrency: string;
  rates: Record<string, number>;
  source: string;
  fetchedAt: Date;
  expiresAt: Date;
  isFallback: boolean;
}

export interface PriceConversionResult {
  originalAmount: number;
  originalCurrency: string;
  exchangeRate: number;
  displayCurrency: string;
  convertedAmount: number;
  unitPriceUSD: number;
  conversionTimestamp: Date;
}

export async function getLiveExchangeRates(forceRefresh = false): Promise<ExchangeRatesResult> {
  const now = new Date();
  const cached = await ExchangeRate.findOne({ baseCurrency: "USD" }).lean();

  if (!forceRefresh && cached && cached.expiresAt && new Date(cached.expiresAt) > now) {
    return {
      baseCurrency: "USD",
      rates: cached.rates,
      source: cached.source,
      fetchedAt: new Date(cached.fetchedAt),
      expiresAt: new Date(cached.expiresAt),
      isFallback: cached.source.includes("fallback"),
    };
  }

  // Attempt live exchange rate API call
  try {
    const endpoint = env.exchangeRateApiKey
      ? `https://v6.exchangerate-api.com/v6/${env.exchangeRateApiKey}/latest/USD`
      : "https://open.er-api.com/v6/latest/USD";

    const response = await axios.get(endpoint, { timeout: 4500 });
    const rawRates = response.data?.conversion_rates || response.data?.rates;

    if (rawRates && typeof rawRates === "object" && rawRates.EUR && rawRates.INR) {
      const mergedRates: Record<string, number> = { ...BASELINE_RATES_USD, ...rawRates, USD: 1 };
      const expiresAt = new Date(Date.now() + 6 * 60 * 60 * 1000);
      const source = env.exchangeRateApiKey ? "exchangerate-api-v6" : "open.er-api.com";

      await ExchangeRate.findOneAndUpdate(
        { baseCurrency: "USD" },
        {
          baseCurrency: "USD",
          rates: mergedRates,
          source,
          fetchedAt: now,
          expiresAt,
        },
        { upsert: true, new: true }
      );

      return {
        baseCurrency: "USD",
        rates: mergedRates,
        source,
        fetchedAt: now,
        expiresAt,
        isFallback: false,
      };
    }
  } catch {
    // Graceful fallback below
  }

  if (cached?.rates) {
    return {
      baseCurrency: "USD",
      rates: cached.rates,
      source: `${cached.source} (cached-stale)`,
      fetchedAt: new Date(cached.fetchedAt),
      expiresAt: new Date(cached.expiresAt),
      isFallback: true,
    };
  }

  // Build fallback from DB Currency docs or static baseline
  const dbCurrencies = await Currency.find({ isActive: true }).lean();
  const rates: Record<string, number> = { ...BASELINE_RATES_USD };
  for (const c of dbCurrencies) {
    rates[c.code] = c.fallbackRateFromUSD;
  }

  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await ExchangeRate.findOneAndUpdate(
    { baseCurrency: "USD" },
    {
      baseCurrency: "USD",
      rates,
      source: "baseline-fallback",
      fetchedAt: now,
      expiresAt,
    },
    { upsert: true, new: true }
  );

  return {
    baseCurrency: "USD",
    rates,
    source: "baseline-fallback",
    fetchedAt: now,
    expiresAt,
    isFallback: true,
  };
}

export function roundCurrencyAmount(amount: number, currencyCode: string): number {
  const zeroDecimal = new Set(["JPY", "VND", "IDR"]);
  if (zeroDecimal.has(currencyCode.toUpperCase())) {
    return Math.round(amount);
  }
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function convertAmount(
  originalAmount: number,
  originalCurrency: string,
  targetCurrency: string,
  ratesFromUSD: Record<string, number>,
  timestamp = new Date()
): PriceConversionResult {
  const origCurr = (originalCurrency || "USD").toUpperCase();
  const dispCurr = (targetCurrency || "USD").toUpperCase();

  const origRate = ratesFromUSD[origCurr] || BASELINE_RATES_USD[origCurr] || 1;
  const dispRate = ratesFromUSD[dispCurr] || BASELINE_RATES_USD[dispCurr] || 1;

  const unitPriceUSD = origCurr === "USD" ? originalAmount : originalAmount / origRate;
  const exchangeRate = origCurr === dispCurr ? 1 : dispRate / origRate;
  const convertedAmount = roundCurrencyAmount(
    origCurr === dispCurr ? originalAmount : unitPriceUSD * dispRate,
    dispCurr
  );

  return {
    originalAmount: roundCurrencyAmount(originalAmount, origCurr),
    originalCurrency: origCurr,
    exchangeRate: Number(exchangeRate.toFixed(6)),
    displayCurrency: dispCurr,
    convertedAmount,
    unitPriceUSD: Math.round((unitPriceUSD + Number.EPSILON) * 100) / 100,
    conversionTimestamp: timestamp,
  };
}
