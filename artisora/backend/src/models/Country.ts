import mongoose, { Schema, Document } from "mongoose";

export interface ICountry extends Document {
  code: string;
  name: string;
  region: string;
  flagEmoji: string;
  defaultCurrency: string;
  defaultLanguage: string;
  vatOrTaxRate: number;
  estimatedDutyRate: number;
  shippingZone: string;
  supportedPaymentMethods: string[];
  craftHeritageHeadline: string;
  craftHeritageDescription: string;
  heroImageUrl: string;
  signatureCrafts: string[];
  shippingRestrictions: string[];
  isActive: boolean;
  featured: boolean;
  createdAt: Date;
}

const CountrySchema = new Schema<ICountry>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, index: true },
    name: { type: String, required: true },
    region: { type: String, required: true },
    flagEmoji: { type: String, default: "🌍" },
    defaultCurrency: { type: String, required: true, uppercase: true },
    defaultLanguage: { type: String, default: "en", lowercase: true },
    vatOrTaxRate: { type: Number, default: 0.08, min: 0, max: 0.5 },
    estimatedDutyRate: { type: Number, default: 0.03, min: 0, max: 0.5 },
    shippingZone: { type: String, default: "Zone-Intl" },
    supportedPaymentMethods: [{ type: String }],
    craftHeritageHeadline: { type: String, default: "Timeless Regional Craftsmanship" },
    craftHeritageDescription: { type: String, default: "" },
    heroImageUrl: { type: String, default: "" },
    signatureCrafts: [{ type: String }],
    shippingRestrictions: [{ type: String }],
    isActive: { type: Boolean, default: true, index: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Country = mongoose.model<ICountry>("Country", CountrySchema);
