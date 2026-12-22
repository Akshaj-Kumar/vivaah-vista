import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  fullName: string;
  email: string;
  passwordHash?: string;
  googleId?: string;
  phone?: string;
  avatarUrl?: string;
  role: "super_admin" | "admin" | "seller" | "customer" | "support_staff";
  status: "active" | "suspended" | "banned";
  isVerified: boolean;
  verificationToken?: string;
  verificationExpires?: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  countryCode: string;
  preferredCurrency: string;
  preferredLanguage: string;
  newsletterOptIn: boolean;
  followedArtisans: mongoose.Types.ObjectId[];
  recentlyViewedProducts: mongoose.Types.ObjectId[];
  searchHistory: string[];
  refreshTokens: string[];
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String },
    googleId: { type: String, sparse: true, index: true },
    phone: { type: String, trim: true },
    avatarUrl: { type: String },
    role: {
      type: String,
      enum: ["super_admin", "admin", "seller", "customer", "support_staff"],
      default: "customer",
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended", "banned"],
      default: "active",
      index: true,
    },
    isVerified: { type: Boolean, default: false },
    verificationToken: { type: String },
    verificationExpires: { type: Date },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    countryCode: { type: String, default: "US", uppercase: true },
    preferredCurrency: { type: String, default: "USD", uppercase: true },
    preferredLanguage: { type: String, default: "en", lowercase: true },
    newsletterOptIn: { type: Boolean, default: false },
    followedArtisans: [{ type: Schema.Types.ObjectId, ref: "ArtisanProfile" }],
    recentlyViewedProducts: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    searchHistory: [{ type: String }],
    refreshTokens: [{ type: String }],
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", UserSchema);
