import mongoose, { Document, Schema } from 'mongoose';

export type VerificationStatus = 'pending' | 'under_review' | 'verified' | 'rejected' | 'suspended';

export interface IProvider extends Document {
  userId: mongoose.Types.ObjectId;
  businessName: string;
  categories: mongoose.Types.ObjectId[];
  skills: string[];
  experienceYears: number;
  serviceCities: string[];
  servicePinCodes: string[];
  serviceRadiusKm: number;
  baseLocation?: {
    lat: number;
    lng: number;
    address: string;
  };
  profilePhotoUrl?: string;
  identityDocuments: Array<{
    docType: string;
    docNumberMasked: string;
    fileUrl: string;
    verified: boolean;
  }>;
  certificatesAndLicenses: Array<{
    title: string;
    issuer: string;
    fileUrl: string;
    verified: boolean;
  }>;
  bankDetails: {
    accountHolderName?: string;
    accountNumberMasked?: string;
    ifscCode?: string;
    bankName?: string;
    upiId?: string;
  };
  verificationStatus: VerificationStatus;
  backgroundChecked: boolean;
  verifiedByAdmin?: mongoose.Types.ObjectId;
  verifiedAt?: Date;
  rejectionReason?: string;
  isAvailable: boolean;
  emergencyAvailable: boolean;
  ratingAverage: number;
  ratingCount: number;
  completedBookingsCount: number;
  performanceScore: number;
  totalEarnings: number;
  pendingPayout: number;
  liveLocation?: {
    lat: number;
    lng: number;
    consentGiven: boolean;
    updatedAt: Date;
  };
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProviderSchema = new Schema<IProvider>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    businessName: { type: String, required: true, trim: true },
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category', index: true }],
    skills: [{ type: String, trim: true }],
    experienceYears: { type: Number, default: 0, min: 0 },
    serviceCities: [{ type: String, trim: true, index: true }],
    servicePinCodes: [{ type: String, trim: true, index: true }],
    serviceRadiusKm: { type: Number, default: 15, min: 1 },
    baseLocation: {
      lat: Number,
      lng: Number,
      address: String,
    },
    profilePhotoUrl: String,
    identityDocuments: [
      {
        docType: { type: String, required: true },
        docNumberMasked: { type: String, required: true },
        fileUrl: { type: String, required: true },
        verified: { type: Boolean, default: false },
      },
    ],
    certificatesAndLicenses: [
      {
        title: { type: String, required: true },
        issuer: { type: String },
        fileUrl: { type: String, required: true },
        verified: { type: Boolean, default: false },
      },
    ],
    bankDetails: {
      accountHolderName: String,
      accountNumberMasked: String,
      ifscCode: String,
      bankName: String,
      upiId: String,
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'under_review', 'verified', 'rejected', 'suspended'],
      default: 'pending',
      index: true,
    },
    backgroundChecked: { type: Boolean, default: false },
    verifiedByAdmin: { type: Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,
    rejectionReason: String,
    isAvailable: { type: Boolean, default: true, index: true },
    emergencyAvailable: { type: Boolean, default: false },
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    completedBookingsCount: { type: Number, default: 0, min: 0 },
    performanceScore: { type: Number, default: 100, min: 0, max: 100 },
    totalEarnings: { type: Number, default: 0, min: 0 },
    pendingPayout: { type: Number, default: 0, min: 0 },
    liveLocation: {
      lat: Number,
      lng: Number,
      consentGiven: { type: Boolean, default: false },
      updatedAt: Date,
    },
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Providers' }
);

export const Provider = mongoose.model<IProvider>('Provider', ProviderSchema);
