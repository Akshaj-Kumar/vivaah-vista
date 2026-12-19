const mongoose = require('mongoose');

const eventSelectionSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    weddingEvent: { type: mongoose.Schema.Types.ObjectId, ref: 'WeddingEvent' },
    eventName: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, default: '18:00' },
    venue: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue' },
    venueSpaceName: { type: String },
    theme: { type: String, default: 'Royal Traditional' },
    decoration: { type: mongoose.Schema.Types.ObjectId, ref: 'Decoration' },
    decorationTier: { type: String, enum: ['Basic', 'Standard', 'Premium', 'Luxury', 'Ultra Luxury'], default: 'Premium' },
    decorationServices: [{ type: String }],
    referenceImages: [{ type: String }],
    catering: {
      cuisineType: String,
      dietaryType: { type: String, enum: ['Vegetarian', 'Non-Vegetarian', 'Jain', 'Mixed'], default: 'Vegetarian' },
      mealsCount: { type: Number, default: 1 },
      pricePerGuest: { type: Number, default: 0 },
    },
    entertainment: [{ type: String }],
    photography: { type: String, default: 'Standard Coverage' },
    videography: { type: String, default: 'Candid & Traditional' },
    lighting: { type: String, default: 'Ambient Architectural' },
    sound: { type: String, default: 'Concert Line Array' },
    stage: { type: String, default: 'Custom Designer Stage' },
    guestCount: { type: Number, default: 150 },
    guestArrangements: { type: String, default: 'VIP lounge seating & hospitality desk' },
    specialEffects: [{ type: String }],
    eventSubtotal: { type: Number, default: 0 },
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EventSelection', eventSelectionSchema);
