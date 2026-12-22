import mongoose, { Schema, Document } from "mongoose";

export interface ICMSPage extends Document {
  slug: string;
  title: string;
  subtitle?: string;
  contentMarkdown: string;
  metaDescription?: string;
  isPublished: boolean;
  updatedBy?: string;
  updatedAt: Date;
}

const CMSPageSchema = new Schema<ICMSPage>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    title: { type: String, required: true },
    subtitle: { type: String },
    contentMarkdown: { type: String, required: true },
    metaDescription: { type: String },
    isPublished: { type: Boolean, default: true },
    updatedBy: { type: String },
  },
  { timestamps: true }
);

export const CMSPage = mongoose.model<ICMSPage>("CMSPage", CMSPageSchema);
