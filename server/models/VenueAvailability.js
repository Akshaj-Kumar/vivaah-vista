const mongoose = require('mongoose');

const venueAvailabilitySchema = new mongoose.Schema(
  {
    venue: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD for exact calendar conflict prevention
    status: {
      type: String,
      enum: ['available', 'held', 'booked', 'blocked'],
      default: 'available',
      index: true,
    },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    verifiedByAdmin: { type: Boolean, default: false },
    notes: { type: String },
  },
  { timestamps: true }
);

venueAvailabilitySchema.index({ venue: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('VenueAvailability', venueAvailabilitySchema);
