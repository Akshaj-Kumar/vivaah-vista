const mongoose = require('mongoose');

const SERVICE_CATEGORIES = [
  'Wedding Photographers',
  'Cinematographers',
  'Drone Operators',
  'Makeup Artists',
  'Hairstylists',
  'Wedding Decorators',
  'Florists',
  'Caterers',
  'Wedding Planners',
  'DJs',
  'Live Bands',
  'Singers',
  'Mehendi Artists',
  'Choreographers',
  'Invitation Designers',
  'Transportation',
  'Security',
  'Guest Hospitality',
  'Hotels',
  'Event Equipment',
  'Sound and Lighting',
  'Fireworks and Special Effects',
];

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: SERVICE_CATEGORIES, required: true, index: true },
    pricingUnit: {
      type: String,
      enum: ['per_guest', 'per_event', 'per_day', 'per_room_night', 'per_hour', 'per_trip', 'fixed', 'custom_quote'],
      default: 'per_event',
    },
    basePrice: { type: Number, default: null },
    pricingAvailable: { type: Boolean, default: true },
    description: { type: String, required: true },
    inclusions: [{ type: String }],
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

module.exports = mongoose.model('Service', serviceSchema);
module.exports.SERVICE_CATEGORIES = SERVICE_CATEGORIES;
