import mongoose, { Schema, Document } from "mongoose";

export interface ICoupon extends Document {
  code: string;
  title: string;
  discountType: "percentage" | "fixed_usd";
  discountValue: number;
  minOrderUSD: number;
  maxDiscountUSD?: number;
  usageLimit: number;
  usedCount: number;
  validFrom: Date;
  validUntil: Date;
  isActive: boolean;
  applicableCountries: string[];
  createdAt: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    title: { type: String, required: true },
    discountType: { type: String, enum: ["percentage", "fixed_usd"], required: true },
    discountValue: { type: Number, required: true, min: 1 },
    minOrderUSD: { type: Number, default: 0 },
    maxDiscountUSD: { type: Number },
    usageLimit: { type: Number, default: 1000 },
    usedCount: { type: Number, default: 0 },
    validFrom: { type: Date, default: Date.now },
    validUntil: { type: Date, required: true },
    isActive: { type: Boolean, default: true, index: true },
    applicableCountries: [{ type: String }],
  },
  { timestamps: true }
);

export const Coupon = mongoose.model<ICoupon>("Coupon", CouponSchema);
