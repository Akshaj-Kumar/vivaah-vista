import mongoose, { Schema, Document } from "mongoose";

export interface ITransaction extends Document {
  referenceId: string;
  orderId?: mongoose.Types.ObjectId;
  paymentId?: mongoose.Types.ObjectId;
  sellerId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  type: "order_payment" | "commission_deduction" | "seller_payout" | "refund";
  amountUSD: number;
  currency: string;
  displayAmount: number;
  status: "completed" | "pending" | "failed";
  description: string;
  createdAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    referenceId: { type: String, required: true, unique: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment" },
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller", index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    type: {
      type: String,
      enum: ["order_payment", "commission_deduction", "seller_payout", "refund"],
      required: true,
      index: true,
    },
    amountUSD: { type: Number, required: true },
    currency: { type: String, default: "USD" },
    displayAmount: { type: Number, required: true },
    status: { type: String, enum: ["completed", "pending", "failed"], default: "completed" },
    description: { type: String, required: true },
  },
  { timestamps: true }
);

export const Transaction = mongoose.model<ITransaction>("Transaction", TransactionSchema);
