import mongoose, { Schema, Document } from "mongoose";

export interface IOrderItem extends Document {
  orderId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  sellerId: mongoose.Types.ObjectId;
  title: string;
  imageUrl: string;
  artisanName: string;
  selectedSize?: string;
  selectedColor?: string;
  customizationNote?: string;
  quantity: number;
  originalAmount: number;
  originalCurrency: string;
  exchangeRateToDisplay: number;
  displayCurrency: string;
  convertedUnitAmount: number;
  unitPriceUSD: number;
  lineTotalUSD: number;
  conversionTimestamp: Date;
  itemStatus: "pending" | "crafting" | "shipped" | "delivered" | "returned";
  createdAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller", required: true, index: true },
    title: { type: String, required: true },
    imageUrl: { type: String, required: true },
    artisanName: { type: String, required: true },
    selectedSize: { type: String },
    selectedColor: { type: String },
    customizationNote: { type: String },
    quantity: { type: Number, required: true, min: 1 },
    originalAmount: { type: Number, required: true },
    originalCurrency: { type: String, required: true },
    exchangeRateToDisplay: { type: Number, required: true },
    displayCurrency: { type: String, required: true },
    convertedUnitAmount: { type: Number, required: true },
    unitPriceUSD: { type: Number, required: true },
    lineTotalUSD: { type: Number, required: true },
    conversionTimestamp: { type: Date, default: Date.now },
    itemStatus: {
      type: String,
      enum: ["pending", "crafting", "shipped", "delivered", "returned"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export const OrderItem = mongoose.model<IOrderItem>("OrderItem", OrderItemSchema);
