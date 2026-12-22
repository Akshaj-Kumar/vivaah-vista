import mongoose, { Schema, Document } from "mongoose";

export interface IShipment extends Document {
  orderId: mongoose.Types.ObjectId;
  orderNumber: string;
  sellerId?: mongoose.Types.ObjectId;
  carrierCode: string;
  carrierName: string;
  trackingNumber: string;
  status: "label_created" | "picked_up" | "in_transit" | "customs_clearance" | "out_for_delivery" | "delivered";
  customsDeclaration: string;
  estimatedDeliveryDate: Date;
  deliveredAt?: Date;
  events: Array<{
    status: string;
    location: string;
    note: string;
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const ShipmentSchema = new Schema<IShipment>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    orderNumber: { type: String, required: true, index: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller" },
    carrierCode: { type: String, required: true },
    carrierName: { type: String, required: true },
    trackingNumber: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: ["label_created", "picked_up", "in_transit", "customs_clearance", "out_for_delivery", "delivered"],
      default: "label_created",
      index: true,
    },
    customsDeclaration: { type: String, default: "Handcrafted Artisanal Goods — Non-Commercial Heritage Export" },
    estimatedDeliveryDate: { type: Date, required: true },
    deliveredAt: { type: Date },
    events: [
      {
        status: { type: String, required: true },
        location: { type: String, required: true },
        note: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const Shipment = mongoose.model<IShipment>("Shipment", ShipmentSchema);
