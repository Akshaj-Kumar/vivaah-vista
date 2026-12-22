import crypto from "crypto";
import { ShippingMethod, Country } from "../models";

export async function calculateShippingAndTaxes(params: {
  destinationCountryCode: string;
  subtotalUSD: number;
  totalWeightKg: number;
  carrierCode?: string;
}) {
  const code = (params.destinationCountryCode || "US").toUpperCase();
  const country = await Country.findOne({ code, isActive: true }).lean();
  const methods = await ShippingMethod.find({ isActive: true }).lean();

  const available = methods.filter((m) => !m.restrictedCountries.includes(code));
  const selected =
    available.find((m) => m.carrierCode === (params.carrierCode || "").toUpperCase()) ||
    available[0] || {
      carrierCode: "DHL_INTL",
      name: "DHL Express Worldwide",
      baseFeeUSD: 18,
      perKgFeeUSD: 7,
      estimatedDaysMin: 4,
      estimatedDaysMax: 7,
    };

  const weight = Math.max(0.5, params.totalWeightKg);
  const rawShipping = selected.baseFeeUSD + Math.max(0, weight - 0.5) * selected.perKgFeeUSD;
  // Complimentary express shipping on luxury orders over $280 USD
  const shippingUSD =
    params.subtotalUSD >= 280 && selected.carrierCode !== "FEDEX_PRIORITY"
      ? 0
      : Math.round(rawShipping * 100) / 100;

  const vatRate = country?.vatOrTaxRate ?? 0.08;
  const dutyRate = country?.estimatedDutyRate ?? 0.02;

  const taxUSD = Math.round(params.subtotalUSD * vatRate * 100) / 100;
  const dutiesEstimateUSD = Math.round(params.subtotalUSD * dutyRate * 100) / 100;

  return {
    carrierCode: selected.carrierCode,
    carrierName: selected.name,
    estimatedDays: `${selected.estimatedDaysMin}-${selected.estimatedDaysMax} business days`,
    estimatedDaysMin: selected.estimatedDaysMin,
    estimatedDaysMax: selected.estimatedDaysMax,
    shippingUSD,
    taxUSD,
    dutiesEstimateUSD,
    vatRate,
    dutyRate,
    countryName: country?.name || "United States",
    availableMethods: available.map((m) => ({
      carrierCode: m.carrierCode,
      name: m.name,
      description: m.description,
      estimatedDays: `${m.estimatedDaysMin}-${m.estimatedDaysMax} business days`,
      feeUSD:
        params.subtotalUSD >= 280 && m.carrierCode !== "FEDEX_PRIORITY"
          ? 0
          : Math.round((m.baseFeeUSD + Math.max(0, weight - 0.5) * m.perKgFeeUSD) * 100) / 100,
    })),
  };
}

export function generateTrackingNumber(carrierCode: string): string {
  const prefix = carrierCode.slice(0, 3).toUpperCase();
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `ART-${prefix}-${suffix}`;
}
