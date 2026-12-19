const mongoose = require('mongoose');

const DECOR_CATEGORIES = [
  'Royal Traditional',
  'Modern Luxury',
  'Floral',
  'Minimalist',
  'Pastel',
  'Bohemian',
  'Rajasthani Royal',
  'Mughal Theme',
  'Garden Theme',
  'Beach Theme',
  'LED Theme',
  'Crystal Theme',
  'White Wedding Theme',
  'Bollywood Theme',
];

const DECOR_SERVICES = [
  'Wedding Mandap',
  'Stage Design',
  'Entrance Gate',
  'Floral Decoration',
  'Table Decoration',
  'Ceiling Decoration',
  'Lighting',
  'Walkway Decoration',
  'Couple Seating',
  'Photo Booth',
  'Welcome Area',
  'Dining Area',
  'Poolside Decoration',
  'Theme Props',
];

const decorationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: DECOR_CATEGORIES, required: true, index: true },
    servicesIncluded: [{ type: String, enum: DECOR_SERVICES }],
    tier: {
      type: String,
      enum: ['Basic', 'Standard', 'Premium', 'Luxury', 'Ultra Luxury'],
      required: true,
      index: true,
    },
    basePrice: { type: Number, required: true, min: 0 },
    pricingUnit: { type: String, enum: ['per_event', 'fixed'], default: 'per_event' },
    description: { type: String, required: true },
    image: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Decoration', decorationSchema);
module.exports.DECOR_CATEGORIES = DECOR_CATEGORIES;
module.exports.DECOR_SERVICES = DECOR_SERVICES;
