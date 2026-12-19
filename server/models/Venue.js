const mongoose = require('mongoose');

const PROPERTY_TYPES = [
  'Royal Palaces',
  'Luxury Hotels',
  'Heritage Hotels',
  'Forts',
  'Beach Resorts',
  'Mountain Resorts',
  'Private Villas',
  'Farmhouses',
  'Banquet Halls',
  'Gardens',
  'Luxury Lawns',
  'Private Estates',
  'Temples and Approved Ceremonial Venues',
  'Destination Resorts',
  'Lakeside Properties',
  'Backwater Resorts',
];

const venueSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    propertyType: { type: String, enum: PROPERTY_TYPES, required: true, index: true },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination', index: true },
    city: { type: mongoose.Schema.Types.ObjectId, ref: 'City', required: true, index: true },
    district: { type: mongoose.Schema.Types.ObjectId, ref: 'District', required: true },
    state: { type: mongoose.Schema.Types.ObjectId, ref: 'State', required: true, index: true },
    cityName: { type: String, required: true },
    stateName: { type: String, required: true },
    address: { type: String, required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    gallery: [{ type: String }],
    videos: [{ type: String }],
    description: { type: String, required: true },
    guestCapacityMin: { type: Number, required: true, min: 10 },
    guestCapacityMax: { type: Number, required: true, min: 10 },
    indoorCapacity: { type: Number, default: 0 },
    outdoorCapacity: { type: Number, default: 0 },
    indoorOutdoor: { type: String, enum: ['Indoor', 'Outdoor', 'Both'], default: 'Both', index: true },
    roomsCount: { type: Number, default: 0 },
    roomRatePerNight: { type: Number, default: 0 },
    pricePerDay: { type: Number, default: null },
    pricingAvailable: { type: Boolean, default: false },
    priceDisclaimer: {
      type: String,
      default: 'Sample / indicative reference tariff. Confirmed pricing requires quotation approval.',
    },
    luxuryLevel: {
      type: String,
      enum: ['Essential', 'Standard', 'Premium', 'Luxury', 'Ultra Luxury'],
      default: 'Luxury',
      index: true,
    },
    foodPolicy: { type: String, default: 'In-house and approved panel caterers permitted' },
    decorationPolicy: { type: String, default: 'Approved empaneled decorators and custom themes allowed' },
    amenities: [{ type: String }],
    parkingCapacity: { type: Number, default: 50 },
    accessibilityFeatures: [{ type: String }],
    policies: {
      noiseCurfew: { type: String, default: '10:00 PM outdoor music per local law' },
      fireworksPolicy: { type: String, default: 'Requires local authority and venue NOC' },
      cancellationPolicy: { type: String, default: 'Standard milestone-based cancellation policy' },
    },
    fireworksPermitted: { type: Boolean, default: false },
    contactDetails: {
      phone: String,
      email: String,
      managerName: String,
    },
    verificationStatus: {
      type: String,
      enum: ['verified_partner', 'independently_listed', 'sample_demo', 'coming_soon'],
      default: 'sample_demo',
      required: true,
      index: true,
    },
    ownerVendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

venueSchema.index({ state: 1, city: 1, propertyType: 1, luxuryLevel: 1 });
venueSchema.index({ name: 'text', cityName: 'text', stateName: 'text', description: 'text' });

module.exports = mongoose.model('Venue', venueSchema);
module.exports.PROPERTY_TYPES = PROPERTY_TYPES;
