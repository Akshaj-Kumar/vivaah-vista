import mongoose, { Schema, Document } from "mongoose";

export interface ICurrency extends Document {
  code: string;
  name: string;
  symbol: string;
  decimals: number;
  stripeSupported: boolean;
  razorpaySupported: boolean;
  fallbackRateFromUSD: number;
  isActive: boolean;
  createdAt: Date;
}

const CurrencySchema = new Schema<ICurrency>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, index: true },
    name: { type: String, required: true },
    symbol: { type: String, required: true },
    decimals: { type: Number, default: 2 },
    stripeSupported: { type: Boolean, default: true },
    razorpaySupported: { type: Boolean, default: false },
    fallbackRateFromUSD: { type: Number, required: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Currency = mongoose.model<ICurrency>("Currency", CurrencySchema);
