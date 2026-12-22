import mongoose, { Schema, Document } from "mongoose";

export interface IArtisanProfile extends Document {
  sellerId?: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  title: string;
  story: string;
  countryCode: string;
  countryName: string;
  cityRegion: string;
  craftSpecialization: string;
  yearsOfExperience: number;
  techniques: string[];
  portraitUrl: string;
  workshopPhotos: string[];
  verifiedArtisan: boolean;
  isSeedDemo: boolean;
  followersCount: number;
  ratingAverage: number;
  reviewCount: number;
  featured: boolean;
  awards: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ArtisanProfileSchema = new Schema<IArtisanProfile>(
  {
    sellerId: { type: Schema.Types.ObjectId, ref: "Seller", index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    title: { type: String, required: true },
    story: { type: String, required: true },
    countryCode: { type: String, required: true, uppercase: true, index: true },
    countryName: { type: String, required: true },
    cityRegion: { type: String, required: true },
    craftSpecialization: { type: String, required: true },
    yearsOfExperience: { type: Number, required: true, min: 1 },
    techniques: [{ type: String }],
    portraitUrl: { type: String, required: true },
    workshopPhotos: [{ type: String }],
    verifiedArtisan: { type: Boolean, default: true },
    isSeedDemo: { type: Boolean, default: true },
    followersCount: { type: Number, default: 0 },
    ratingAverage: { type: Number, default: 4.9 },
    reviewCount: { type: Number, default: 0 },
    featured: { type: Boolean, default: false, index: true },
    awards: [{ type: String }],
  },
  { timestamps: true }
);

export const ArtisanProfile = mongoose.model<IArtisanProfile>("ArtisanProfile", ArtisanProfileSchema);
