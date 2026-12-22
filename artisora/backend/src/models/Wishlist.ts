import mongoose, { Schema, Document } from "mongoose";

export interface IWishlist extends Document {
  userId?: mongoose.Types.ObjectId;
  guestSessionId?: string;
  productIds: mongoose.Types.ObjectId[];
  updatedAt: Date;
}

const WishlistSchema = new Schema<IWishlist>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", sparse: true, index: true },
    guestSessionId: { type: String, sparse: true, index: true },
    productIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
  },
  { timestamps: true }
);

export const Wishlist = mongoose.model<IWishlist>("Wishlist", WishlistSchema);
