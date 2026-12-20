import mongoose, { Document, Schema } from 'mongoose';

export type PricingModelType =
  | 'fixed'
  | 'hourly'
  | 'per_day'
  | 'per_visit'
  | 'per_sqft'
  | 'per_room'
  | 'per_item'
  | 'custom_quotation'
  | 'inspection_based'
  | 'monthly_subscription'
  | 'annual_maintenance_contract'
  | 'contract_security';

export interface IService extends Document {
  categoryId: mongoose.Types.ObjectId;
  categorySlug: string;
  name: string;
  nameHi?: string;
  slug: string;
  shortDescription: string;
  description: string;
  pricingModel: PricingModelType;
  basePriceINR: number | null; // null when inspection/custom quotation required (no fake fixed prices!)
  inspectionFeeINR?: number;
  unitLabel?: string;
  estimatedDurationMinutes: number;
  requiresInspection: boolean;
  requiresCustomQuotation: boolean;
  supportsEmergency: boolean;
  emergencySurchargeINR: number;
  supportsSubscription: boolean;
  psaraComplianceRequired: boolean;
  supportedPropertyTypes: string[];
  availableCities: string[];
  imageUrl: string;
  checklist: string[];
  isMostBooked: boolean;
  isFeatured: boolean;
  isActive: boolean;
  taxRatePercent: number;
  platformChargePercent: number;
  ratingAverage: number;
  ratingCount: number;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    categorySlug: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    nameHi: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    shortDescription: { type: String, required: true },
    description: { type: String, required: true },
    pricingModel: {
      type: String,
      enum: [
        'fixed',
        'hourly',
        'per_day',
        'per_visit',
        'per_sqft',
        'per_room',
        'per_item',
        'custom_quotation',
        'inspection_based',
        'monthly_subscription',
        'annual_maintenance_contract',
        'contract_security',
      ],
      required: true,
    },
    basePriceINR: { type: Number, default: null },
    inspectionFeeINR: { type: Number, default: 0 },
    unitLabel: { type: String, default: 'service' },
    estimatedDurationMinutes: { type: Number, default: 60 },
    requiresInspection: { type: Boolean, default: false },
    requiresCustomQuotation: { type: Boolean, default: false },
    supportsEmergency: { type: Boolean, default: false, index: true },
    emergencySurchargeINR: { type: Number, default: 299 },
    supportsSubscription: { type: Boolean, default: false },
    psaraComplianceRequired: { type: Boolean, default: false },
    supportedPropertyTypes: [{ type: String }],
    availableCities: [{ type: String, index: true }],
    imageUrl: { type: String, required: true },
    checklist: [{ type: String }],
    isMostBooked: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    taxRatePercent: { type: Number, default: 18 },
    platformChargePercent: { type: Number, default: 5 },
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Services' }
);

ServiceSchema.index({ name: 'text', shortDescription: 'text', description: 'text' });

export const Service = mongoose.model<IService>('Service', ServiceSchema);
