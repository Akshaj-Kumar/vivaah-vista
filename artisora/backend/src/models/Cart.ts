import mongoose, { Schema, Document } from "mongoose";

export interface ICart extends Document {
  userId?: mongoose.Types.ObjectId;
  guestSessionId?: string;
  couponCode?: string;
  displayCurrency: string;
  destinationCountry: string;
  giftWrap: boolean;
  giftMessage?: string;
  updatedAt: Date;
  createdAt: Date;
}

const CartSchema = new Schema<ICart>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", sparse: true, index: true },
    guestSessionId: { type: String, sparse: true, index: true },
    couponCode: { type: String, uppercase: true, trim: true },
    displayCurrency: { type: String, default: "USD", uppercase: true },
    destinationCountry: { type: String, default: "US", uppercase: true },
    giftWrap: { type: Boolean, default: false },
    giftMessage: { type: String, maxlength: 500 },
  },
  { timestamps: true }
);

export const Cart = mongoose.model<ICart>("Cart", CartSchema);
