const mongoose = require('mongoose');

const specialEffectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Pyrotechnics & Aerial', 'Light & Laser', 'Atmospheric & Confetti', 'Indoor Safe Effects'],
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    isPyrotechnicOrAerial: { type: Boolean, default: false, index: true },
    complianceRequirements: {
      localLegalPermissionRequired: { type: Boolean, default: false },
      venueApprovalRequired: { type: Boolean, default: true },
      licensedOperatorRequired: { type: Boolean, default: false },
      safetyInspectionRequired: { type: Boolean, default: false },
      insuranceRequired: { type: Boolean, default: false },
      weatherRestrictions: { type: String, default: 'Subject to wind/rain clearance' },
      noiseRestrictions: { type: String, default: '10:00 PM statutory decibel limits apply' },
      environmentalRestrictions: { type: String, default: 'No-fly / eco-sensitive zone restrictions apply' },
    },
    legalAlternatives: [{ type: String }],
    authorizedVendorOnly: { type: Boolean, default: false },
    basePrice: { type: Number, default: null },
    pricingUnit: { type: String, enum: ['per_event', 'fixed', 'custom_quote'], default: 'per_event' },
    pricingAvailable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SpecialEffect', specialEffectSchema);
