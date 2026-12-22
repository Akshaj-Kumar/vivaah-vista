import mongoose, { Schema, Document } from "mongoose";

export interface ISupportTicket extends Document {
  ticketNumber: string;
  userId?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  subject: string;
  category: "order" | "payment" | "shipping" | "seller_support" | "general";
  priority: "low" | "medium" | "high";
  status: "open" | "in_progress" | "resolved" | "closed";
  messages: Array<{
    senderRole: "customer" | "seller" | "support" | "admin";
    senderName: string;
    body: string;
    sentAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const SupportTicketSchema = new Schema<ISupportTicket>(
  {
    ticketNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, required: true },
    category: {
      type: String,
      enum: ["order", "payment", "shipping", "seller_support", "general"],
      default: "general",
    },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    status: {
      type: String,
      enum: ["open", "in_progress", "resolved", "closed"],
      default: "open",
      index: true,
    },
    messages: [
      {
        senderRole: { type: String, enum: ["customer", "seller", "support", "admin"], required: true },
        senderName: { type: String, required: true },
        body: { type: String, required: true },
        sentAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const SupportTicket = mongoose.model<ISupportTicket>("SupportTicket", SupportTicketSchema);
