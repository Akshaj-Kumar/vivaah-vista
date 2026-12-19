const mongoose = require('mongoose');

const weddingPackageSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    tier: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ['Core Tier', 'Royal Palace', 'Beach & Island', 'Mountain & Hill', 'Cultural & Sacred', 'Boutique & Intimate', 'Custom'],
      default: 'Core Tier',
    },
    name: { type: String, required: true },
    tagline: { type: String },
    description: { type: String, required: true },
    basePrice: { type: Number, default: 0 },
    pricingUnit: { type: String, enum: ['fixed', 'per_day', 'custom_quote'], default: 'fixed' },
    venueCategory: { type: String },
    decorTier: { type: String, enum: ['Basic', 'Standard', 'Premium', 'Luxury', 'Ultra Luxury', 'Custom'] },
    recommendedGuests: { type: String, default: '150–300 Guests' },
    durationDays: { type: Number, default: 2 },
    idealLocations: [{ type: String }],
    image: { type: String, default: '/images/hero-palace.jpg' },
    includedServices: [{ type: String }],
    highlights: [{ type: String }],
    isCustomizable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeddingPackage', weddingPackageSchema);
