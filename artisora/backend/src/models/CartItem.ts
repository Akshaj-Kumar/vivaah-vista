import mongoose, { Schema, Document } from "mongoose";

export interface ICartItem extends Document {
  cartId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  variantId?: mongoose.Types.ObjectId;
  selectedSize?: string;
  selectedColor?: string;
  customizationNote?: string;
  quantity: number;
  savedForLater: boolean;
  addedAt: Date;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    cartId: { type: Schema.Types.ObjectId, ref: "Cart", required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantId: { type: Schema.Types.ObjectId, ref: "ProductVariant" },
    selectedSize: { type: String },
    selectedColor: { type: String },
    customizationNote: { type: String, maxlength: 300 },
    quantity: { type: Number, required: true, min: 1, max: 99, default: 1 },
    savedForLater: { type: Boolean, default: false },
    addedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const CartItem = mongoose.model<ICartItem>("CartItem", CartItemSchema);
