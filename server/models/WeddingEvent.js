const mongoose = require('mongoose');

const weddingEventSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    typicalTimeOfDay: { type: String, default: 'Evening' },
    defaultDurationHours: { type: Number, default: 4 },
    defaultMealsCount: { type: Number, default: 1 },
    suggestedThemes: [{ type: String }],
    baseCoordinationFee: { type: Number, default: 25000 },
    sortOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeddingEvent', weddingEventSchema);
