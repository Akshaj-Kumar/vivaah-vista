import mongoose, { Document, Schema } from 'mongoose';

export interface IAddress extends Document {
  userId: mongoose.Types.ObjectId;
  label: string;
  propertyType: 'Home' | 'Apartment' | 'Villa' | 'Office' | 'Shop' | 'Commercial property' | 'Society' | 'Event venue';
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pinCode: string;
  lat?: number;
  lng?: number;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<IAddress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    label: { type: String, required: true, trim: true },
    propertyType: {
      type: String,
      enum: ['Home', 'Apartment', 'Villa', 'Office', 'Shop', 'Commercial property', 'Society', 'Event venue'],
      default: 'Home',
    },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    landmark: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pinCode: { type: String, required: true, trim: true },
    lat: Number,
    lng: Number,
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Addresses' }
);

export const Address = mongoose.model<IAddress>('Address', AddressSchema);
