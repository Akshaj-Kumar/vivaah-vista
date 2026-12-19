const mongoose = require('mongoose');

const stateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    type: { type: String, enum: ['state', 'union_territory'], required: true, index: true },
    region: {
      type: String,
      enum: ['North', 'South', 'East', 'West', 'Central', 'North East', 'Islands'],
      required: true,
    },
    capital: { type: String, trim: true },
    description: { type: String, trim: true },
    image: { type: String },
    coordinates: {
      lat: { type: Number, default: 20.5937 },
      lng: { type: Number, default: 78.9629 },
    },
    isActive: { type: Boolean, default: true },
    seoTitle: { type: String },
    seoDescription: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('State', stateSchema);
