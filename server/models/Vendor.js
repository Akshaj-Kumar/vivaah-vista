const mongoose = require('mongoose');
const { SERVICE_CATEGORIES } = require('./Service');

const vendorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    businessName: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: { type: String, enum: SERVICE_CATEGORIES, required: true, index: true },
    state: { type: mongoose.Schema.Types.ObjectId, ref: 'State', required: true, index: true },
    district: { type: mongoose.Schema.Types.ObjectId, ref: 'District' },
    city: { type: mongoose.Schema.Types.ObjectId, ref: 'City', required: true, index: true },
    cityName: { type: String, required: true },
    stateName: { type: String, required: true },
    address: { type: String },
    portfolio: [{ type: String }],
    bio: { type: String, required: true },
    services: [{ type: String }],
    pricingUnit: {
      type: String,
      enum: ['per_guest', 'per_event', 'per_day', 'per_room_night', 'per_hour', 'per_trip', 'fixed', 'custom_quote'],
      default: 'per_event',
    },
    basePrice: { type: Number, default: null },
    pricingAvailable: { type: Boolean, default: false },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    contact: {
      phone: String,
      email: String,
      whatsapp: String,
    },
    verificationStatus: {
      type: String,
      enum: ['verified_partner', 'independently_listed', 'sample_demo', 'pending_verification'],
      default: 'sample_demo',
      required: true,
      index: true,
    },
    licenseNumber: { type: String },
    insuranceValid: { type: Boolean, default: false },
    contractStatus: { type: String, enum: ['active', 'pending', 'suspended'], default: 'active' },
    earningsTotal: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

vendorSchema.index({ businessName: 'text', cityName: 'text', stateName: 'text', category: 'text' });

module.exports = mongoose.model('Vendor', vendorSchema);
