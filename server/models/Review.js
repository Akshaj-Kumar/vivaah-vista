const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    targetType: { type: String, enum: ['venue', 'vendor', 'destination'], required: true, index: true },
    venue: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', index: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', index: true },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination', index: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, trim: true },
    comment: { type: String, required: true, trim: true },
    isVerifiedBooking: { type: Boolean, default: false },
    isDemoSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
