import mongoose, { Schema, Document } from "mongoose";

export interface IPayment extends Document {
  orderId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  gateway: "stripe" | "razorpay" | "sandbox";
  gatewayPaymentId: string;
  gatewayOrderId?: string;
  idempotencyKey: string;
  amount: number;
  currency: string;
  amountUSD: number;
  paymentMethodType: string;
  status: "initiated" | "authorized" | "captured" | "failed" | "refunded";
  webhookVerified: boolean;
  failureReason?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    gateway: { type: String, enum: ["stripe", "razorpay", "sandbox"], required: true },
    gatewayPaymentId: { type: String, required: true, index: true },
    gatewayOrderId: { type: String },
    idempotencyKey: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true, uppercase: true },
    amountUSD: { type: Number, required: true },
    paymentMethodType: { type: String, default: "card" },
    status: {
      type: String,
      enum: ["initiated", "authorized", "captured", "failed", "refunded"],
      default: "initiated",
      index: true,
    },
    webhookVerified: { type: Boolean, default: false },
    failureReason: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>("Payment", PaymentSchema);
