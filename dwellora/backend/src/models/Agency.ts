import mongoose, { Document, Schema } from 'mongoose';
import { VerificationStatus } from './Provider';

export interface IAgency extends Document {
  userId: mongoose.Types.ObjectId;
  companyName: string;
  agencyType: 'security' | 'cleaning' | 'facility_management' | 'multi_service';
  registrationNumber: string;
  gstNumber?: string;
  psaraLicense: {
    applicable: boolean;
    licenseNumber?: string;
    issuingState?: string;
    validUntil?: Date;
    documentUrl?: string;
    verified: boolean;
  };
  serviceCities: string[];
  serviceAreas: string[];
  staffCount: number;
  description: string;
  businessDocuments: Array<{
    docType: string;
    fileUrl: string;
    verified: boolean;
  }>;
  verificationStatus: VerificationStatus;
  verifiedByAdmin?: mongoose.Types.ObjectId;
  verifiedAt?: Date;
  rejectionReason?: string;
  ratingAverage: number;
  ratingCount: number;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AgencySchema = new Schema<IAgency>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    companyName: { type: String, required: true, trim: true },
    agencyType: {
      type: String,
      enum: ['security', 'cleaning', 'facility_management', 'multi_service'],
      default: 'security',
      index: true,
    },
    registrationNumber: { type: String, required: true, trim: true },
    gstNumber: { type: String, trim: true },
    psaraLicense: {
      applicable: { type: Boolean, default: true },
      licenseNumber: String,
      issuingState: String,
      validUntil: Date,
      documentUrl: String,
      verified: { type: Boolean, default: false },
    },
    serviceCities: [{ type: String, trim: true, index: true }],
    serviceAreas: [{ type: String, trim: true }],
    staffCount: { type: Number, default: 0, min: 0 },
    description: { type: String, default: '' },
    businessDocuments: [
      {
        docType: { type: String, required: true },
        fileUrl: { type: String, required: true },
        verified: { type: Boolean, default: false },
      },
    ],
    verificationStatus: {
      type: String,
      enum: ['pending', 'under_review', 'verified', 'rejected', 'suspended'],
      default: 'pending',
      index: true,
    },
    verifiedByAdmin: { type: Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,
    rejectionReason: String,
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Agencies' }
);

export const Agency = mongoose.model<IAgency>('Agency', AgencySchema);
