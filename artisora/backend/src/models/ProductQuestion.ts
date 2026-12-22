import mongoose, { Schema, Document } from "mongoose";

export interface IProductQuestion extends Document {
  productId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  askerName: string;
  question: string;
  answer?: string;
  answeredBy?: string;
  answeredAt?: Date;
  createdAt: Date;
}

const ProductQuestionSchema = new Schema<IProductQuestion>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    askerName: { type: String, required: true },
    question: { type: String, required: true, maxlength: 600 },
    answer: { type: String, maxlength: 1200 },
    answeredBy: { type: String },
    answeredAt: { type: Date },
  },
  { timestamps: true }
);

export const ProductQuestion = mongoose.model<IProductQuestion>("ProductQuestion", ProductQuestionSchema);
