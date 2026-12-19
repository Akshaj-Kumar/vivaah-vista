const mongoose = require('mongoose');

const entertainmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Music', 'Grand Entry', 'Additional Experience'],
      required: true,
      index: true,
    },
    subType: { type: String, required: true, index: true },
    description: { type: String, required: true },
    basePrice: { type: Number, default: null },
    pricingUnit: {
      type: String,
      enum: ['per_event', 'per_hour', 'fixed', 'custom_quote'],
      default: 'per_event',
    },
    pricingAvailable: { type: Boolean, default: true },
    durationHours: { type: Number, default: 3 },
    requiresComplianceCheck: { type: Boolean, default: false },
    complianceNotes: { type: String },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    verificationStatus: {
      type: String,
      enum: ['verified_partner', 'independently_listed', 'sample_demo'],
      default: 'sample_demo',
    },
    image: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Entertainment', entertainmentSchema);
