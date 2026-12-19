const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, index: true },
    city: { type: mongoose.Schema.Types.ObjectId, ref: 'City', required: true, index: true },
    district: { type: mongoose.Schema.Types.ObjectId, ref: 'District', required: true },
    state: { type: mongoose.Schema.Types.ObjectId, ref: 'State', required: true, index: true },
    stateName: { type: String, required: true },
    stateSlug: { type: String, required: true },
    cityName: { type: String, required: true },
    citySlug: { type: String, required: true },
    destinationType: {
      type: String,
      enum: [
        'Royal Heritage',
        'Beachfront',
        'Hill & Mountain',
        'Backwaters',
        'Spiritual & Cultural',
        'Urban Luxury',
        'Island & Exotic',
        'Desert & Fort',
        'Lakeside',
      ],
      required: true,
      index: true,
    },
    overview: { type: String, required: true },
    popularLocations: [{ type: String }],
    photographs: [{ type: String }],
    travelConnectivity: {
      airport: String,
      railway: String,
      highway: String,
    },
    accommodationOptions: [{ type: String }],
    seasonalInfo: {
      bestMonths: String,
      climateNote: String,
    },
    estimatedBudgetMin: { type: Number, default: 0 },
    estimatedBudgetMax: { type: Number, default: 0 },
    weddingStyles: [{ type: String }],
    localAttractions: [{ type: String }],
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    verificationStatus: {
      type: String,
      enum: ['active_destination', 'coming_soon'],
      default: 'active_destination',
      index: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    seoTitle: { type: String },
    seoDescription: { type: String },
  },
  { timestamps: true }
);

destinationSchema.index({ stateSlug: 1, citySlug: 1 }, { unique: true });

module.exports = mongoose.model('Destination', destinationSchema);
