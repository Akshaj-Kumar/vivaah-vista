import mongoose, { Document, Schema } from 'mongoose';

export interface ICategory extends Document {
  code: string; // A..Q
  name: string;
  nameHi?: string;
  slug: string;
  description: string;
  iconName: string;
  imageUrl: string;
  displayOrder: number;
  isPopular: boolean;
  isActive: boolean;
  complianceNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    nameHi: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, required: true },
    iconName: { type: String, required: true },
    imageUrl: { type: String, required: true },
    displayOrder: { type: Number, default: 0 },
    isPopular: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    complianceNote: String,
  },
  { timestamps: true, collection: 'Categories' }
);

export const Category = mongoose.model<ICategory>('Category', CategorySchema);
