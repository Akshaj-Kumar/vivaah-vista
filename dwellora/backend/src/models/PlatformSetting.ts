import mongoose, { Document, Schema } from 'mongoose';

export interface IPlatformSetting extends Document {
  key: string;
  defaultCommissionPercent: number;
  defaultTaxPercent: number;
  platformChargePercent: number;
  emergencySurchargeINR: number;
  banners: Array<{
    title: string;
    subtitle: string;
    badgeText: string;
    ctaLabel: string;
    ctaLink: string;
    isActive: boolean;
  }>;
  promotionalCampaigns: Array<{
    name: string;
    couponCode: string;
    discountLabel: string;
    isActive: boolean;
  }>;
  newsletterSubscribers: Array<{
    email: string;
    subscribedAt: Date;
  }>;
  updatedBy?: mongoose.Types.ObjectId;
  updatedAt: Date;
}

const PlatformSettingSchema = new Schema<IPlatformSetting>(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    defaultCommissionPercent: { type: Number, default: 15 },
    defaultTaxPercent: { type: Number, default: 18 },
    platformChargePercent: { type: Number, default: 5 },
    emergencySurchargeINR: { type: Number, default: 299 },
    banners: [
      {
        title: String,
        subtitle: String,
        badgeText: String,
        ctaLabel: String,
        ctaLink: String,
        isActive: { type: Boolean, default: true },
      },
    ],
    promotionalCampaigns: [
      {
        name: String,
        couponCode: String,
        discountLabel: String,
        isActive: { type: Boolean, default: true },
      },
    ],
    newsletterSubscribers: [
      {
        email: { type: String, lowercase: true, trim: true },
        subscribedAt: { type: Date, default: Date.now },
      },
    ],
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'PlatformSettings' }
);

export const PlatformSetting = mongoose.model<IPlatformSetting>('PlatformSetting', PlatformSettingSchema);
