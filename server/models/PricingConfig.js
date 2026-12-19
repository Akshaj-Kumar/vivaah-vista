const mongoose = require('mongoose');

const pricingConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    gstPercentage: { type: Number, default: 18 },
    serviceChargePercentage: { type: Number, default: 5 },
    contingencyPercentage: { type: Number, default: 3 },
    platformCommissionPercentage: { type: Number, default: 7 },
    managementFeePercentage: { type: Number, default: 8 },
    managementFeeFixedMinimum: { type: Number, default: 75000 },
    advancePaymentPercentage: { type: Number, default: 25 },
    peakSeasonMonths: { type: [Number], default: [11, 12, 1, 2] }, // Nov - Feb
    peakSeasonMultiplier: { type: Number, default: 1.15 },
    weekendMultiplier: { type: Number, default: 1.08 },
    defaultTravelLogisticsPerEvent: { type: Number, default: 18000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PricingConfig', pricingConfigSchema);
