import mongoose, { Schema, Document } from "mongoose";

export interface IProductVariant extends Document {
  productId: mongoose.Types.ObjectId;
  sku: string;
  name: string;
  size?: string;
  color?: string;
  materialOption?: string;
  priceDeltaBase: number;
  stockQuantity: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    size: { type: String },
    color: { type: String },
    materialOption: { type: String },
    priceDeltaBase: { type: Number, default: 0 },
    stockQuantity: { type: Number, default: 5, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ProductVariant = mongoose.model<IProductVariant>("ProductVariant", ProductVariantSchema);
