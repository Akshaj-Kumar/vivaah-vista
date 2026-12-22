import mongoose, { Schema, Document } from "mongoose";

export interface IReview extends Document {
  productId: mongoose.Types.ObjectId;
  sellerId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  reviewerName: string;
  reviewerCountry: string;
  rating: number;
  title: string;
  comment: string;
  photos: string[];
  verifiedPurchase: boolean;
  helpfulCount: number;
  helpfulVoters: string[];
  moderationStatus: "approved" | "pending" | "rejected";
  sellerReply?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    reviewerName: { type: String, required: true },
    reviewerCountry: { type: String, default: "United States" },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, maxlength: 140 },
    comment: { type: String, required: true, maxlength: 2000 },
    photos: [{ type: String }],
    verifiedPurchase: { type: Boolean, default: false },
    helpfulCount: { type: Number, default: 0 },
    helpfulVoters: [{ type: String }],
    moderationStatus: {
      type: String,
      enum: ["approved", "pending", "rejected"],
      default: "approved",
      index: true,
    },
    sellerReply: { type: String },
  },
  { timestamps: true }
);

export const Review = mongoose.model<IReview>("Review", ReviewSchema);
