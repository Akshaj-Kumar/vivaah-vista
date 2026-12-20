import mongoose, { Document, Schema } from 'mongoose';

export interface ISecurityPersonnel extends Document {
  agencyId: mongoose.Types.ObjectId;
  fullName: string;
  mobile: string;
  gender: 'Male' | 'Female' | 'Other';
  roleType:
    | 'Residential Guard'
    | 'Commercial Guard'
    | 'Society Security'
    | 'Armed Guard'
    | 'Unarmed Guard'
    | 'Bouncer'
    | 'VIP Personal Security'
    | 'Bodyguard'
    | 'Security Supervisor'
    | 'CCTV Monitoring'
    | 'Gate Management';
  shiftPreference: 'day' | 'night' | '12_hour' | '24_hour_rotational';
  city: string;
  identityVerified: boolean;
  policeVerificationStatus: 'pending' | 'submitted' | 'verified' | 'rejected';
  policeVerificationDocUrl?: string;
  armsLicenseRequired: boolean;
  armsLicenseNumber?: string;
  armsLicenseVerified: boolean;
  psaraTrained: boolean;
  availabilityStatus: 'available' | 'deployed' | 'on_leave' | 'suspended';
  currentContractId?: mongoose.Types.ObjectId;
  monthlySalaryINR: number;
  photoUrl?: string;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SecurityPersonnelSchema = new Schema<ISecurityPersonnel>(
  {
    agencyId: { type: Schema.Types.ObjectId, ref: 'Agency', required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Male' },
    roleType: {
      type: String,
      enum: [
        'Residential Guard',
        'Commercial Guard',
        'Society Security',
        'Armed Guard',
        'Unarmed Guard',
        'Bouncer',
        'VIP Personal Security',
        'Bodyguard',
        'Security Supervisor',
        'CCTV Monitoring',
        'Gate Management',
      ],
      required: true,
      index: true,
    },
    shiftPreference: {
      type: String,
      enum: ['day', 'night', '12_hour', '24_hour_rotational'],
      default: '12_hour',
    },
    city: { type: String, required: true, trim: true, index: true },
    identityVerified: { type: Boolean, default: false },
    policeVerificationStatus: {
      type: String,
      enum: ['pending', 'submitted', 'verified', 'rejected'],
      default: 'pending',
    },
    policeVerificationDocUrl: String,
    armsLicenseRequired: { type: Boolean, default: false },
    armsLicenseNumber: String,
    armsLicenseVerified: { type: Boolean, default: false },
    psaraTrained: { type: Boolean, default: false },
    availabilityStatus: {
      type: String,
      enum: ['available', 'deployed', 'on_leave', 'suspended'],
      default: 'available',
      index: true,
    },
    currentContractId: { type: Schema.Types.ObjectId, ref: 'Contract' },
    monthlySalaryINR: { type: Number, default: 18000, min: 0 },
    photoUrl: String,
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'SecurityPersonnel' }
);

export const SecurityPersonnel = mongoose.model<ISecurityPersonnel>('SecurityPersonnel', SecurityPersonnelSchema);
