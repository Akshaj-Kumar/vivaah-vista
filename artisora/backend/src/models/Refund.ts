import mongoose, { Schema, Document } from "mongoose";

export interface IRefund extends Document {
  orderId: mongoose.Types.ObjectId;
  paymentId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  sellerId?: mongoose.Types.ObjectId;
  reason: string;
  amountUSD: number;
  refundCurrency: string;
  refundAmount: number;
  status: "requested" | "under_review" | "approved" | "processed" | "rejected";
  gatewayRefundId?: string;
  adminNote?: string;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RefundSchema = new Schema<IRefund>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment" },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller" },
    reason: { type: String, required: true },
    amountUSD: { type: Number, required: true },
    refundCurrency: { type: String, default: "USD" },
    refundAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["requested", "under_review", "approved", "processed", "rejected"],
      default: "requested",
      index: true,
    },
    gatewayRefundId: { type: String },
    adminNote: { type: String },
    processedAt: { type: Date },
  },
  { timestamps: true }
);

export const Refund = mongoose.model<IRefund>("Refund", RefundSchema);
