const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    itemType: { type: String, enum: ['venue', 'destination', 'vendor', 'package'], required: true },
    venue: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue' },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    packageItem: { type: mongoose.Schema.Types.ObjectId, ref: 'WeddingPackage' },
    notes: { type: String },
  },
  { timestamps: true }
);

wishlistSchema.index({ user: 1, itemType: 1, venue: 1, destination: 1, vendor: 1 });

module.exports = mongoose.model('Wishlist', wishlistSchema);
