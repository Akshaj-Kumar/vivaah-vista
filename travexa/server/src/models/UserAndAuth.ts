import mongoose, { Schema, Document } from 'mongoose';

export type UserRoleName =
  | 'customer'
  | 'super_admin'
  | 'admin'
  | 'booking_manager'
  | 'customer_support'
  | 'finance_manager'
  | 'content_manager'
  | 'travel_partner';

export interface IRole extends Document {
  name: UserRoleName;
  label: string;
  permissions: string[];
  description: string;
}

const roleSchema = new Schema<IRole>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: [
        'customer',
        'super_admin',
        'admin',
        'booking_manager',
        'customer_support',
        'finance_manager',
        'content_manager',
        'travel_partner',
      ],
    },
    label: { type: String, required: true },
    permissions: [{ type: String }],
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Role = mongoose.model<IRole>('Role', roleSchema);

export interface ISavedAddress {
  label: string;
  line1: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: UserRoleName;
  roleRef?: mongoose.Types.ObjectId;
  avatarUrl?: string;
  isVerified: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  googleId?: string;
  otpCode?: string;
  otpExpiresAt?: Date;
  resetToken?: string;
  resetTokenExpiresAt?: Date;
  refreshTokens: string[];
  savedAddresses: ISavedAddress[];
  travelPreferences: {
    seatPreference: 'window' | 'aisle' | 'any';
    mealPreference: 'veg' | 'non_veg' | 'vegan' | 'jain' | 'any';
    cabinClass: 'economy' | 'premium_economy' | 'business' | 'first';
    currency: 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';
    theme: 'light' | 'dark';
  };
  status: 'active' | 'suspended';
  isDemoAccount: boolean;
  lastLoginAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true, sparse: true, index: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: [
        'customer',
        'super_admin',
        'admin',
        'booking_manager',
        'customer_support',
        'finance_manager',
        'content_manager',
        'travel_partner',
      ],
      default: 'customer',
      index: true,
    },
    roleRef: { type: Schema.Types.ObjectId, ref: 'Role' },
    avatarUrl: { type: String, default: '' },
    isVerified: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    googleId: { type: String, sparse: true },
    otpCode: { type: String },
    otpExpiresAt: { type: Date },
    resetToken: { type: String },
    resetTokenExpiresAt: { type: Date },
    refreshTokens: [{ type: String }],
    savedAddresses: [
      {
        label: String,
        line1: String,
        city: String,
        state: String,
        country: String,
        postalCode: String,
      },
    ],
    travelPreferences: {
      seatPreference: { type: String, enum: ['window', 'aisle', 'any'], default: 'window' },
      mealPreference: { type: String, enum: ['veg', 'non_veg', 'vegan', 'jain', 'any'], default: 'any' },
      cabinClass: {
        type: String,
        enum: ['economy', 'premium_economy', 'business', 'first'],
        default: 'economy',
      },
      currency: { type: String, enum: ['INR', 'USD', 'EUR', 'GBP', 'AED'], default: 'INR' },
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    },
    status: { type: String, enum: ['active', 'suspended'], default: 'active', index: true },
    isDemoAccount: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);

export interface ITraveller extends Document {
  userId: mongoose.Types.ObjectId;
  firstName: string;
  lastName: string;
  gender: 'male' | 'female' | 'other';
  dateOfBirth?: string;
  nationality: string;
  passportNumber?: string;
  passportExpiry?: string;
  email?: string;
  phone?: string;
  mealPreference?: string;
  seatPreference?: string;
  isDefault: boolean;
}

const travellerSchema = new Schema<ITraveller>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'male' },
    dateOfBirth: { type: String },
    nationality: { type: String, default: 'Indian' },
    passportNumber: { type: String },
    passportExpiry: { type: String },
    email: { type: String },
    phone: { type: String },
    mealPreference: { type: String, default: 'Standard' },
    seatPreference: { type: String, default: 'Window' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Traveller = mongoose.model<ITraveller>('Traveller', travellerSchema);
