const mongoose = require('mongoose');

const weddingPlannerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    specialty: { type: String, default: 'Royal & Destination Weddings' },
    experienceYears: { type: Number, default: 6 },
    languages: [{ type: String }],
    citiesCovered: [{ type: String }],
    bio: { type: String },
    phone: { type: String },
    maxConcurrentWeddings: { type: Number, default: 8 },
    activeAssignmentsCount: { type: Number, default: 0 },
    ratingAvg: { type: Number, default: 4.9 },
    isAvailable: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeddingPlanner', weddingPlannerSchema);
