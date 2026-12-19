const express = require('express');
const router = express.Router();
const Vendor = require('../models/Vendor');
const VendorAvailability = require('../models/VendorAvailability');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const City = require('../models/City');
const { protect, authorize } = require('../middleware/auth');
const { slugify } = require('../seed/indiaGeography');

// GET /api/vendor/my-profile
router.get('/my-profile', protect, authorize('vendor', 'admin'), async (req, res, next) => {
  try {
    let vendor = await Vendor.findOne({ user: req.user._id }).lean();
    if (!vendor && req.user.role === 'admin') {
      vendor = await Vendor.findOne({}).lean();
    }
    if (!vendor) return res.json({ success: true, data: null });

    const availability = await VendorAvailability.find({ vendor: vendor._id }).sort({ date: 1 }).lean();
    const bookings = await Booking.find({ selectedVendors: vendor._id })
      .select('bookingCode customerInfo locationSnapshot weddingStartDate weddingEndDate guestCount status pricingSummary')
      .sort({ createdAt: -1 })
      .lean();
    const reviews = await Review.find({ vendor: vendor._id }).sort({ createdAt: -1 }).lean();

    res.json({ success: true, data: { vendor, availability, bookings, reviews } });
  } catch (err) {
    next(err);
  }
});

// POST /api/vendor/profile - Create or update vendor profile
router.post('/profile', protect, authorize('vendor', 'admin'), async (req, res, next) => {
  try {
    const { businessName, category, cityId, bio, services, basePrice, pricingUnit, contact, portfolio } = req.body;
    let vendor = await Vendor.findOne({ user: req.user._id });
    const cityDoc = cityId ? await City.findById(cityId).lean() : await City.findOne({}).lean();

    if (vendor) {
      Object.assign(vendor, {
        ...(businessName ? { businessName } : {}),
        ...(category ? { category } : {}),
        ...(bio ? { bio } : {}),
        ...(services ? { services } : {}),
        ...(basePrice !== undefined ? { basePrice: basePrice === '' ? null : Number(basePrice), pricingAvailable: basePrice !== '' && basePrice != null } : {}),
        ...(pricingUnit ? { pricingUnit } : {}),
        ...(contact ? { contact } : {}),
        ...(portfolio ? { portfolio } : {}),
      });
      await vendor.save();
    } else {
      vendor = await Vendor.create({
        user: req.user._id,
        businessName: businessName || `${req.user.name} Studio`,
        slug: slugify(`${businessName || req.user.name}-${Date.now()}`),
        category: category || 'Wedding Photographers',
        state: cityDoc.state,
        district: cityDoc.district,
        city: cityDoc._id,
        cityName: cityDoc.name,
        stateName: cityDoc.stateName,
        bio: bio || 'Independent wedding service provider on VIVAAH VISTA.',
        services: services || [],
        basePrice: basePrice ? Number(basePrice) : null,
        pricingAvailable: Boolean(basePrice),
        pricingUnit: pricingUnit || 'per_event',
        contact: contact || { email: req.user.email, phone: req.user.phone },
        portfolio: portfolio || ['/images/hero-palace.jpg'],
        verificationStatus: 'pending_verification',
      });
    }
    res.json({ success: true, data: vendor });
  } catch (err) {
    next(err);
  }
});

// POST /api/vendor/availability
router.post('/availability', protect, authorize('vendor', 'admin'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) return res.status(404).json({ success: false, message: 'Create vendor profile first' });
    const { date, status, notes } = req.body;
    const record = await VendorAvailability.findOneAndUpdate(
      { vendor: vendor._id, date },
      { vendor: vendor._id, date, status, notes },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
