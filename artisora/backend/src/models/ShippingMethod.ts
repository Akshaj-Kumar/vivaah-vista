import mongoose, { Schema, Document } from "mongoose";

export interface IShippingMethod extends Document {
  carrierCode: string;
  name: string;
  description: string;
  serviceType: "domestic" | "international" | "express";
  baseFeeUSD: number;
  perKgFeeUSD: number;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  supportedZones: string[];
  restrictedCountries: string[];
  trackingUrlTemplate: string;
  isActive: boolean;
  createdAt: Date;
}

const ShippingMethodSchema = new Schema<IShippingMethod>(
  {
    carrierCode: { type: String, required: true, unique: true, uppercase: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    serviceType: { type: String, enum: ["domestic", "international", "express"], default: "international" },
    baseFeeUSD: { type: Number, required: true },
    perKgFeeUSD: { type: Number, required: true },
    estimatedDaysMin: { type: Number, required: true },
    estimatedDaysMax: { type: Number, required: true },
    supportedZones: [{ type: String }],
    restrictedCountries: [{ type: String }],
    trackingUrlTemplate: { type: String, default: "https://artisora.world/track-order?tracking={trackingNumber}" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ShippingMethod = mongoose.model<IShippingMethod>("ShippingMethod", ShippingMethodSchema);
