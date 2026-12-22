import mongoose, { Schema, Document } from "mongoose";

export interface ICurrencyConversionSnapshot {
  originalAmount: number;
  originalCurrency: string;
  exchangeRate: number;
  displayCurrency: string;
  convertedAmount: number;
  conversionTimestamp: Date;
}

export interface IOrder extends Document {
  orderNumber: string;
  userId?: mongoose.Types.ObjectId;
  guestEmail?: string;
  customerInfo: {
    fullName: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    fullName: string;
    phone: string;
    street: string;
    apartment?: string;
    city: string;
    state: string;
    postalCode: string;
    countryCode: string;
    countryName: string;
  };
  deliveryMethod: {
    carrierCode: string;
    carrierName: string;
    estimatedDays: string;
    shippingCostUSD: number;
  };
  giftOptions: {
    isGift: boolean;
    giftMessage?: string;
    giftWrapFeeUSD: number;
  };
  couponCode?: string;
  subtotalUSD: number;
  discountUSD: number;
  shippingUSD: number;
  taxUSD: number;
  dutiesEstimateUSD: number;
  totalUSD: number;
  displayCurrency: string;
  displayTotal: number;
  paymentCurrency: string;
  paymentGateway: "stripe" | "razorpay" | "sandbox";
  paymentStatus: "pending" | "paid" | "failed" | "refunded" | "partially_refunded";
  orderStatus: "placed" | "confirmed" | "crafting" | "shipped" | "in_transit" | "delivered" | "cancelled" | "returned";
  currencyConversion: ICurrencyConversionSnapshot;
  invoiceNumber: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    guestEmail: { type: String, lowercase: true },
    customerInfo: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      apartment: { type: String },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      countryCode: { type: String, required: true },
      countryName: { type: String, required: true },
    },
    deliveryMethod: {
      carrierCode: { type: String, required: true },
      carrierName: { type: String, required: true },
      estimatedDays: { type: String, required: true },
      shippingCostUSD: { type: Number, required: true },
    },
    giftOptions: {
      isGift: { type: Boolean, default: false },
      giftMessage: { type: String },
      giftWrapFeeUSD: { type: Number, default: 0 },
    },
    couponCode: { type: String },
    subtotalUSD: { type: Number, required: true },
    discountUSD: { type: Number, default: 0 },
    shippingUSD: { type: Number, default: 0 },
    taxUSD: { type: Number, default: 0 },
    dutiesEstimateUSD: { type: Number, default: 0 },
    totalUSD: { type: Number, required: true },
    displayCurrency: { type: String, required: true, default: "USD" },
    displayTotal: { type: Number, required: true },
    paymentCurrency: { type: String, required: true, default: "USD" },
    paymentGateway: { type: String, enum: ["stripe", "razorpay", "sandbox"], default: "sandbox" },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded", "partially_refunded"],
      default: "pending",
      index: true,
    },
    orderStatus: {
      type: String,
      enum: ["placed", "confirmed", "crafting", "shipped", "in_transit", "delivered", "cancelled", "returned"],
      default: "placed",
      index: true,
    },
    currencyConversion: {
      originalAmount: { type: Number, required: true },
      originalCurrency: { type: String, required: true },
      exchangeRate: { type: Number, required: true },
      displayCurrency: { type: String, required: true },
      convertedAmount: { type: Number, required: true },
      conversionTimestamp: { type: Date, default: Date.now },
    },
    invoiceNumber: { type: String, required: true },
    notes: { type: String },
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>("Order", OrderSchema);
