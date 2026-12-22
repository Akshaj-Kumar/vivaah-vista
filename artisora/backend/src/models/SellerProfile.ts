import mongoose, { Schema, Document } from "mongoose";

export interface ISellerProfile extends Document {
  sellerId: mongoose.Types.ObjectId;
  businessDescription: string;
  address: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    countryCode: string;
  };
  profileImageUrl: string;
  shopBannerUrl: string;
  shippingDestinations: string[];
  defaultProcessingDays: number;
  shippingPolicy: string;
  returnPolicy: string;
  bankOrPayoutDetails: {
    method: "stripe_connect" | "bank_transfer" | "razorpay_route" | "paypal";
    accountLabel?: string;
    payoutCurrency?: string;
  };
  socialLinks: {
    website?: string;
    instagram?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const SellerProfileSchema = new Schema<ISellerProfile>(
  {
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller", required: true, unique: true, index: true },
    businessDescription: { type: String, required: true, maxlength: 2500 },
    address: {
      street: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      postalCode: { type: String, default: "" },
      countryCode: { type: String, default: "US" },
    },
    profileImageUrl: { type: String, default: "" },
    shopBannerUrl: { type: String, default: "" },
    shippingDestinations: [{ type: String }],
    defaultProcessingDays: { type: Number, default: 3, min: 1, max: 45 },
    shippingPolicy: {
      type: String,
      default: "Ships internationally with insured archival packaging and tracking.",
    },
    returnPolicy: {
      type: String,
      default: "14-day artisanal return guarantee in original condition.",
    },
    bankOrPayoutDetails: {
      method: {
        type: String,
        enum: ["stripe_connect", "bank_transfer", "razorpay_route", "paypal"],
        default: "bank_transfer",
      },
      accountLabel: { type: String },
      payoutCurrency: { type: String, default: "USD" },
    },
    socialLinks: {
      website: { type: String },
      instagram: { type: String },
    },
  },
  { timestamps: true }
);

export const SellerProfile = mongoose.model<ISellerProfile>("SellerProfile", SellerProfileSchema);
