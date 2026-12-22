import mongoose, { Schema, Document } from "mongoose";

export interface IHomepageBanner extends Document {
  placement: "announcement" | "hero" | "editorial_collection" | "promo";
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl?: string;
  badgeText?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
}

const HomepageBannerSchema = new Schema<IHomepageBanner>(
  {
    placement: {
      type: String,
      enum: ["announcement", "hero", "editorial_collection", "promo"],
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    ctaText: { type: String, default: "Explore" },
    ctaLink: { type: String, default: "/shop" },
    imageUrl: { type: String },
    badgeText: { type: String },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const HomepageBanner = mongoose.model<IHomepageBanner>("HomepageBanner", HomepageBannerSchema);
