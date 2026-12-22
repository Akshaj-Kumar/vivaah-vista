import mongoose, { Schema, Document } from "mongoose";

export interface IExchangeRate extends Document {
  baseCurrency: string;
  rates: Record<string, number>;
  source: string;
  fetchedAt: Date;
  expiresAt: Date;
}

const ExchangeRateSchema = new Schema<IExchangeRate>(
  {
    baseCurrency: { type: String, required: true, unique: true, uppercase: true },
    rates: { type: Schema.Types.Mixed, required: true },
    source: { type: String, required: true },
    fetchedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

export const ExchangeRate = mongoose.model<IExchangeRate>("ExchangeRate", ExchangeRateSchema);
