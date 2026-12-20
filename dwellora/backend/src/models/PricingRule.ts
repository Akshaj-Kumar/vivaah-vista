import mongoose, { Document, Schema } from 'mongoose';
import { PricingModelType } from './Service';

export interface IPricingRule extends Document {
  serviceId: mongoose.Types.ObjectId;
  providerId?: mongoose.Types.ObjectId;
  city?: string;
  pricingModel: PricingModelType;
  basePriceINR: number | null;
  hourlyRateINR?: number;
  perSqftRateINR?: number;
  perRoomRateINR?: number;
  perItemRateINR?: number;
  perDayRateINR?: number;
  emergencyMultiplier?: number;
  taxPercent: number;
  platformChargePercent: number;
  commissionPercent: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PricingRuleSchema = new Schema<IPricingRule>(
  {
    serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true, index: true },
    providerId: { type: Schema.Types.ObjectId, ref: 'Provider', index: true },
    city: { type: String, trim: true, index: true },
    pricingModel: { type: String, required: true },
    basePriceINR: { type: Number, default: null },
    hourlyRateINR: Number,
    perSqftRateINR: Number,
    perRoomRateINR: Number,
    perItemRateINR: Number,
    perDayRateINR: Number,
    emergencyMultiplier: { type: Number, default: 1.25 },
    taxPercent: { type: Number, default: 18 },
    platformChargePercent: { type: Number, default: 5 },
    commissionPercent: { type: Number, default: 15 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'PricingRules' }
);

export const PricingRule = mongoose.model<IPricingRule>('PricingRule', PricingRuleSchema);
