import mongoose, { Document, Schema } from 'mongoose';

export type UserRole = 'customer' | 'provider' | 'agency' | 'corporate' | 'admin';

export interface IUser extends Document {
  fullName: string;
  email: string;
  mobile: string;
  passwordHash: string;
  role: UserRole;
  isEmailVerified: boolean;
  isMobileVerified: boolean;
  isActive: boolean;
  isSuspended: boolean;
  language: 'en' | 'hi';
  refreshTokenHash?: string;
  otpCodeHash?: string;
  otpExpiresAt?: Date;
  lastLoginAt?: Date;
  referralCode: string;
  referredBy?: mongoose.Types.ObjectId;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    mobile: { type: String, required: true, unique: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['customer', 'provider', 'agency', 'corporate', 'admin'],
      default: 'customer',
      index: true,
    },
    isEmailVerified: { type: Boolean, default: false },
    isMobileVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isSuspended: { type: Boolean, default: false },
    language: { type: String, enum: ['en', 'hi'], default: 'en' },
    refreshTokenHash: { type: String },
    otpCodeHash: { type: String },
    otpExpiresAt: { type: Date },
    lastLoginAt: { type: Date },
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: Schema.Types.ObjectId, ref: 'User' },
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Users' }
);

export const User = mongoose.model<IUser>('User', UserSchema);
