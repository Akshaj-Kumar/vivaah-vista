import mongoose, { Schema, Document } from "mongoose";

export interface ICommission extends Document {
  orderId: mongoose.Types.ObjectId;
  sellerId: mongoose.Types.ObjectId;
  grossAmountUSD: number;
  commissionRatePercent: number;
  commissionAmountUSD: number;
  sellerNetUSD: number;
  status: "pending" | "settled" | "refunded";
  createdAt: Date;
}

const CommissionSchema = new Schema<ICommission>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller", required: true, index: true },
    grossAmountUSD: { type: Number, required: true },
    commissionRatePercent: { type: Number, required: true },
    commissionAmountUSD: { type: Number, required: true },
    sellerNetUSD: { type: Number, required: true },
    status: { type: String, enum: ["pending", "settled", "refunded"], default: "settled" },
  },
  { timestamps: true }
);

export const Commission = mongoose.model<ICommission>("Commission", CommissionSchema);
