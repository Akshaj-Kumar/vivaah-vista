const mongoose = require('mongoose');

const CUISINE_TYPES = [
  'North Indian',
  'South Indian',
  'Rajasthani',
  'Gujarati',
  'Punjabi',
  'Mughlai',
  'Continental',
  'Italian',
  'Chinese',
  'Japanese',
  'Mediterranean',
  'Live Counters',
  'Street Food',
  'Dessert Counters',
  'Mocktail Counters',
  'Premium Buffet',
  'Customized Menu',
];

const cateringSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    cuisineType: { type: String, enum: CUISINE_TYPES, required: true, index: true },
    dietaryOptions: [{ type: String, enum: ['Vegetarian', 'Non-Vegetarian', 'Jain'] }],
    pricePerGuestPerMeal: { type: Number, default: null },
    pricingAvailable: { type: Boolean, default: true },
    sampleMenuItems: [{ type: String }],
    liveCountersIncluded: { type: Number, default: 2 },
    description: { type: String, required: true },
    image: { type: String },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    verificationStatus: {
      type: String,
      enum: ['verified_partner', 'independently_listed', 'sample_demo'],
      default: 'sample_demo',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Catering', cateringSchema);
module.exports.CUISINE_TYPES = CUISINE_TYPES;
