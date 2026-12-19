const mongoose = require('mongoose');

const districtSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, index: true },
    state: { type: mongoose.Schema.Types.ObjectId, ref: 'State', required: true, index: true },
    stateName: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  { timestamps: true }
);

districtSchema.index({ state: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model('District', districtSchema);
