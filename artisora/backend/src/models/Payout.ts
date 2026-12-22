import mongoose, { Schema, Document } from "mongoose";

export interface IPayout extends Document {
  sellerId: mongoose.Types.ObjectId;
  payoutNumber: string;
  amountUSD: number;
  payoutCurrency: string;
  payoutAmount: number;
  method: string;
  status: "requested" | "processing" | "paid" | "rejected";
  referenceNote?: string;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PayoutSchema = new Schema<IPayout>(
  {
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller", required: true, index: true },
    payoutNumber: { type: String, required: true, unique: true },
    amountUSD: { type: Number, required: true, min: 1 },
    payoutCurrency: { type: String, default: "USD" },
    payoutAmount: { type: Number, required: true },
    method: { type: String, default: "bank_transfer" },
    status: {
      type: String,
      enum: ["requested", "processing", "paid", "rejected"],
      default: "requested",
      index: true,
    },
    referenceNote: { type: String },
    processedAt: { type: Date },
  },
  { timestamps: true }
);

export const Payout = mongoose.model<IPayout>("Payout", PayoutSchema);
