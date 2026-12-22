import mongoose, { Schema, Document } from "mongoose";

export interface IProductInventory extends Document {
  productId: mongoose.Types.ObjectId;
  sellerId: mongoose.Types.ObjectId;
  sku: string;
  quantityAvailable: number;
  quantityReserved: number;
  lowStockThreshold: number;
  warehouseCountry: string;
  restockLeadDays: number;
  updatedAt: Date;
}

const ProductInventorySchema = new Schema<IProductInventory>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, unique: true, index: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller", required: true, index: true },
    sku: { type: String, required: true, unique: true },
    quantityAvailable: { type: Number, required: true, default: 10, min: 0 },
    quantityReserved: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 3, min: 0 },
    warehouseCountry: { type: String, default: "IN" },
    restockLeadDays: { type: Number, default: 7 },
  },
  { timestamps: true }
);

export const ProductInventory = mongoose.model<IProductInventory>("ProductInventory", ProductInventorySchema);
