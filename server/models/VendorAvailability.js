const mongoose = require('mongoose');

const vendorAvailabilitySchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    status: {
      type: String,
      enum: ['available', 'held', 'booked', 'unavailable'],
      default: 'available',
      index: true,
    },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    verifiedByAdmin: { type: Boolean, default: false },
    notes: { type: String },
  },
  { timestamps: true }
);

vendorAvailabilitySchema.index({ vendor: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('VendorAvailability', vendorAvailabilitySchema);
