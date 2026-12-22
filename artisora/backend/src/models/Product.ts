import mongoose, { Schema, Document } from "mongoose";

export type Craft3DPreset =
  | "amphora_vase"
  | "carved_bowl"
  | "brass_lantern"
  | "woven_basket"
  | "sculpture_bust"
  | "jewellery_pendant"
  | "glass_decanter"
  | "stone_mandala"
  | "wooden_chair"
  | "candle_vessel"
  | "woven_rug";

export interface IProduct extends Document {
  title: string;
  slug: string;
  description: string;
  shortStory: string;
  sellerId: mongoose.Types.ObjectId;
  artisanId?: mongoose.Types.ObjectId;
  artisanName: string;
  categoryId: mongoose.Types.ObjectId;
  categorySlug: string;
  categoryName: string;
  subcategoryId?: mongoose.Types.ObjectId;
  collectionTags: string[];
  images: string[];
  images360: string[];
  model3dUrl?: string;
  model3dPreset: Craft3DPreset;
  model3dColors: { primary: string; secondary: string; accent: string };
  videoUrl?: string;
  basePrice: number;
  discountPrice?: number;
  baseCurrency: string;
  countryOfOrigin: string;
  countryName: string;
  material: string;
  craftingTechnique: string;
  dimensions: string;
  weightKg: number;
  color: string;
  stockQuantity: number;
  availableSizes: string[];
  customizationOptions: string[];
  productionTimeDays: number;
  shippingInfo: string;
  shippingDestinations: string[];
  estimatedDeliveryDays: { min: number; max: number };
  returnPolicy: string;
  ratingAverage: number;
  ratingCount: number;
  salesCount: number;
  viewCount: number;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  isSeedDemo: boolean;
  approvalStatus: "pending" | "approved" | "rejected";
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, required: true },
    shortStory: { type: String, default: "" },
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller", required: true, index: true },
    artisanId: { type: Schema.Types.ObjectId, ref: "ArtisanProfile", index: true },
    artisanName: { type: String, required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    categorySlug: { type: String, required: true, index: true },
    categoryName: { type: String, required: true },
    subcategoryId: { type: Schema.Types.ObjectId, ref: "Subcategory" },
    collectionTags: [{ type: String, index: true }],
    images: [{ type: String, required: true }],
    images360: [{ type: String }],
    model3dUrl: { type: String },
    model3dPreset: {
      type: String,
      enum: [
        "amphora_vase",
        "carved_bowl",
        "brass_lantern",
        "woven_basket",
        "sculpture_bust",
        "jewellery_pendant",
        "glass_decanter",
        "stone_mandala",
        "wooden_chair",
        "candle_vessel",
        "woven_rug",
      ],
      default: "amphora_vase",
    },
    model3dColors: {
      primary: { type: String, default: "#8C5A3C" },
      secondary: { type: String, default: "#D8C8B4" },
      accent: { type: String, default: "#C49A45" },
    },
    videoUrl: { type: String },
    basePrice: { type: Number, required: true, min: 0.01 },
    discountPrice: { type: Number, min: 0.01 },
    baseCurrency: { type: String, required: true, default: "USD", uppercase: true },
    countryOfOrigin: { type: String, required: true, uppercase: true, index: true },
    countryName: { type: String, required: true },
    material: { type: String, required: true, index: true },
    craftingTechnique: { type: String, required: true },
    dimensions: { type: String, required: true },
    weightKg: { type: Number, default: 1.2, min: 0.05 },
    color: { type: String, default: "Natural Earth" },
    stockQuantity: { type: Number, required: true, default: 10, min: 0 },
    availableSizes: [{ type: String }],
    customizationOptions: [{ type: String }],
    productionTimeDays: { type: Number, default: 3, min: 0 },
    shippingInfo: {
      type: String,
      default: "Insured international artisan dispatch with moisture-sealed eco packaging.",
    },
    shippingDestinations: [{ type: String }],
    estimatedDeliveryDays: {
      min: { type: Number, default: 5 },
      max: { type: Number, default: 12 },
    },
    returnPolicy: {
      type: String,
      default: "14-day return policy in original handcrafted condition.",
    },
    ratingAverage: { type: Number, default: 4.8, min: 0, max: 5, index: true },
    ratingCount: { type: Number, default: 0 },
    salesCount: { type: Number, default: 0, index: true },
    viewCount: { type: Number, default: 0 },
    isTrending: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isSeedDemo: { type: Boolean, default: false, index: true },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

ProductSchema.index({ title: "text", description: "text", material: "text", craftingTechnique: "text", artisanName: "text", countryName: "text", categoryName: "text" });

export const Product = mongoose.model<IProduct>("Product", ProductSchema);
