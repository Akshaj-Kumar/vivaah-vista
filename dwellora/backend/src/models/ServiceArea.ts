import mongoose, { Document, Schema } from 'mongoose';

export interface IServiceArea extends Document {
  city: string;
  state: string;
  country: string;
  pinCodes: string[];
  centerLat: number;
  centerLng: number;
  defaultRadiusKm: number;
  isActive: boolean;
  isLaunchCity: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceAreaSchema = new Schema<IServiceArea>(
  {
    city: { type: String, required: true, unique: true, trim: true, index: true },
    state: { type: String, required: true, trim: true },
    country: { type: String, default: 'India' },
    pinCodes: [{ type: String, index: true }],
    centerLat: { type: Number, required: true },
    centerLng: { type: Number, required: true },
    defaultRadiusKm: { type: Number, default: 25 },
    isActive: { type: Boolean, default: true, index: true },
    isLaunchCity: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'ServiceAreas' }
);

export const ServiceArea = mongoose.model<IServiceArea>('ServiceArea', ServiceAreaSchema);
