import mongoose, { Document, Schema } from 'mongoose';

export interface ICustomer extends Document {
  userId: mongoose.Types.ObjectId;
  city: string;
  pinCode: string;
  defaultPropertyType: 'Home' | 'Apartment' | 'Villa' | 'Office' | 'Shop' | 'Commercial property' | 'Society' | 'Event venue';
  primeMembership: {
    active: boolean;
    planName?: string;
    startedAt?: Date;
    expiresAt?: Date;
    discountPercent: number;
  };
  walletBalance: number;
  savedProviders: mongoose.Types.ObjectId[];
  wishlistServices: mongoose.Types.ObjectId[];
  corporateProfile?: {
    companyName?: string;
    companyType?: string;
    gstNumber?: string;
    dedicatedAccountManager?: string;
    slaTier?: string;
  };
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    city: { type: String, required: true, trim: true, index: true },
    pinCode: { type: String, required: true, trim: true, index: true },
    defaultPropertyType: {
      type: String,
      enum: ['Home', 'Apartment', 'Villa', 'Office', 'Shop', 'Commercial property', 'Society', 'Event venue'],
      default: 'Home',
    },
    primeMembership: {
      active: { type: Boolean, default: false },
      planName: { type: String },
      startedAt: { type: Date },
      expiresAt: { type: Date },
      discountPercent: { type: Number, default: 0 },
    },
    walletBalance: { type: Number, default: 0, min: 0 },
    savedProviders: [{ type: Schema.Types.ObjectId, ref: 'Provider' }],
    wishlistServices: [{ type: Schema.Types.ObjectId, ref: 'Service' }],
    corporateProfile: {
      companyName: String,
      companyType: String,
      gstNumber: String,
      dedicatedAccountManager: String,
      slaTier: String,
    },
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Customers' }
);

export const Customer = mongoose.model<ICustomer>('Customer', CustomerSchema);
