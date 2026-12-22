import mongoose, { Schema, Document } from "mongoose";

export interface ISeller extends Document {
  userId: mongoose.Types.ObjectId;
  shopName: string;
  slug: string;
  email: string;
  phone: string;
  countryCode: string;
  countryName: string;
  baseCurrency: string;
  approvalStatus: "pending" | "approved" | "rejected" | "suspended";
  isVerifiedSeller: boolean;
  isSeedDemo: boolean;
  commissionRate: number;
  verificationDocs: Array<{
    type: string;
    url: string;
    uploadedAt: Date;
    status: "pending" | "verified" | "rejected";
  }>;
  totalSalesCount: number;
  totalRevenueBase: number;
  totalEarningsUSD: number;
  availableBalanceUSD: number;
  ratingAverage: number;
  ratingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const SellerSchema = new Schema<ISeller>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    shopName: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    countryCode: { type: String, required: true, uppercase: true, index: true },
    countryName: { type: String, required: true },
    baseCurrency: { type: String, default: "USD", uppercase: true },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
      index: true,
    },
    isVerifiedSeller: { type: Boolean, default: false },
    isSeedDemo: { type: Boolean, default: false, index: true },
    commissionRate: { type: Number, default: 12, min: 0, max: 50 },
    verificationDocs: [
      {
        type: { type: String, required: true },
        url: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
        status: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
      },
    ],
    totalSalesCount: { type: Number, default: 0 },
    totalRevenueBase: { type: Number, default: 0 },
    totalEarningsUSD: { type: Number, default: 0 },
    availableBalanceUSD: { type: Number, default: 0 },
    ratingAverage: { type: Number, default: 4.8 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Seller = mongoose.model<ISeller>("Seller", SellerSchema);
