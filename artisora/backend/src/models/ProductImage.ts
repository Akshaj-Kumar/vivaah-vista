import mongoose, { Schema, Document } from "mongoose";

export interface IProductImage extends Document {
  productId: mongoose.Types.ObjectId;
  url: string;
  altText: string;
  isPrimary: boolean;
  is360Frame: boolean;
  frameIndex?: number;
  displayOrder: number;
  createdAt: Date;
}

const ProductImageSchema = new Schema<IProductImage>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    url: { type: String, required: true },
    altText: { type: String, default: "" },
    isPrimary: { type: Boolean, default: false },
    is360Frame: { type: Boolean, default: false },
    frameIndex: { type: Number },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const ProductImage = mongoose.model<IProductImage>("ProductImage", ProductImageSchema);
