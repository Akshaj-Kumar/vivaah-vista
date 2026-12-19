const mongoose = require('mongoose');

const citySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, lowercase: true, index: true },
    district: { type: mongoose.Schema.Types.ObjectId, ref: 'District', required: true, index: true },
    districtName: { type: String, required: true, trim: true },
    state: { type: mongoose.Schema.Types.ObjectId, ref: 'State', required: true, index: true },
    stateName: { type: String, required: true, trim: true },
    stateSlug: { type: String, required: true, lowercase: true, index: true },
    destinationTypes: [{ type: String }],
    isPopularWeddingHub: { type: Boolean, default: false, index: true },
    isDestinationActive: { type: Boolean, default: true, index: true },
    status: {
      type: String,
      enum: ['active', 'coming_soon'],
      default: 'active',
      index: true,
    },
    description: { type: String },
    image: { type: String },
    coordinates: {
      lat: { type: Number, default: 20.5937 },
      lng: { type: Number, default: 78.9629 },
    },
    travelConnectivity: {
      nearestAirport: String,
      nearestRailway: String,
      roadAccess: String,
    },
    seasonalInfo: {
      bestMonths: String,
      peakSeason: String,
      monsoonNotes: String,
    },
    estimatedBudgetRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      note: { type: String, default: 'Indicative planning estimate; final quotation depends on venue and services.' },
    },
    localAttractions: [{ type: String }],
    weddingStyles: [{ type: String }],
    seoTitle: { type: String },
    seoDescription: { type: String },
  },
  { timestamps: true }
);

citySchema.index({ state: 1, slug: 1 }, { unique: true });
citySchema.index({ name: 'text', districtName: 'text', stateName: 'text' });

module.exports = mongoose.model('City', citySchema);
