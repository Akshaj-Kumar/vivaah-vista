const express = require('express');
const router = express.Router();
const Venue = require('../models/Venue');
const WeddingPackage = require('../models/WeddingPackage');
const WeddingEvent = require('../models/WeddingEvent');
const Decoration = require('../models/Decoration');
const Entertainment = require('../models/Entertainment');
const SpecialEffect = require('../models/SpecialEffect');
const Catering = require('../models/Catering');
const Service = require('../models/Service');
const Vendor = require('../models/Vendor');
const ContentItem = require('../models/ContentItem');
const PricingConfig = require('../models/PricingConfig');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');
const VenueAvailability = require('../models/VenueAvailability');

// GET /api/marketplace/venues - 13-filter advanced search
router.get('/venues', async (req, res, next) => {
  try {
    const {
      state,
      district,
      city,
      destinationType,
      propertyType,
      budgetMax,
      budgetMin,
      guestCapacity,
      roomsMin,
      indoorOutdoor,
      luxuryLevel,
      weddingDate,
      verificationStatus,
      q,
    } = req.query;

    const filter = { isActive: true };
    if (state) filter.stateName = new RegExp(`^${state}$`, 'i');
    if (city) filter.cityName = new RegExp(city, 'i');
    if (district) filter.district = district;
    if (propertyType && propertyType !== 'All') filter.propertyType = propertyType;
    if (indoorOutdoor && indoorOutdoor !== 'All') {
      filter.indoorOutdoor = indoorOutdoor === 'Both' ? 'Both' : { $in: [indoorOutdoor, 'Both'] };
    }
    if (luxuryLevel && luxuryLevel !== 'All') filter.luxuryLevel = luxuryLevel;
    if (verificationStatus && verificationStatus !== 'All') filter.verificationStatus = verificationStatus;
    if (guestCapacity) filter.guestCapacityMax = { $gte: Number(guestCapacity) };
    if (roomsMin) filter.roomsCount = { $gte: Number(roomsMin) };
    if (budgetMax) {
      filter.$or = [{ pricePerDay: { $lte: Number(budgetMax) } }, { pricingAvailable: false }];
    }
    if (budgetMin) {
      filter.pricePerDay = { ...(filter.pricePerDay || {}), $gte: Number(budgetMin) };
    }
    if (q) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$and = [
        ...(filter.$and || []),
        { $or: [{ name: regex }, { cityName: regex }, { stateName: regex }, { propertyType: regex }] },
      ];
    }

    let venues = await Venue.find(filter)
      .populate('destination', 'destinationType slug stateSlug citySlug')
      .sort({ verificationStatus: 1, ratingAvg: -1 })
      .lean();

    if (destinationType && destinationType !== 'All') {
      venues = venues.filter((v) => v.destination?.destinationType === destinationType);
    }

    if (weddingDate) {
      const booked = await VenueAvailability.find({
        date: weddingDate,
        status: { $in: ['booked', 'blocked'] },
      }).lean();
      const unavailableIds = new Set(booked.map((b) => String(b.venue)));
      venues = venues.filter((v) => !unavailableIds.has(String(v._id)));
    }

    res.json({ success: true, count: venues.length, data: venues });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/venues/compare?ids=id1,id2,id3
router.get('/venues/compare', async (req, res, next) => {
  try {
    const ids = String(req.query.ids || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
    const venues = await Venue.find({ _id: { $in: ids } }).lean();
    res.json({ success: true, data: venues });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/venues/:id
router.get('/venues/:id', async (req, res, next) => {
  try {
    const venue = await Venue.findById(req.params.id)
      .populate('city')
      .populate('state')
      .populate('destination')
      .lean();
    if (!venue) return res.status(404).json({ success: false, message: 'Venue not found' });

    const reviews = await Review.find({ venue: venue._id }).sort({ createdAt: -1 }).lean();
    const availability = await VenueAvailability.find({ venue: venue._id }).sort({ date: 1 }).lean();
    res.json({ success: true, data: { venue, reviews, availability } });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/packages
router.get('/packages', async (req, res, next) => {
  try {
    const packages = await WeddingPackage.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
    res.json({ success: true, data: packages });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/events
router.get('/events', async (req, res, next) => {
  try {
    const events = await WeddingEvent.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
    res.json({ success: true, data: events });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/decorations
router.get('/decorations', async (req, res, next) => {
  try {
    const { category, tier } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'All') filter.category = category;
    if (tier && tier !== 'All') filter.tier = tier;
    const decorations = await Decoration.find(filter).sort({ basePrice: 1 }).lean();
    res.json({ success: true, data: decorations });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/entertainment
router.get('/entertainment', async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'All') filter.category = category;
    const items = await Entertainment.find(filter).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/special-effects
router.get('/special-effects', async (req, res, next) => {
  try {
    const items = await SpecialEffect.find({ isActive: true }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/catering
router.get('/catering', async (req, res, next) => {
  try {
    const { dietary } = req.query;
    const filter = { isActive: true };
    if (dietary && dietary !== 'All') filter.dietaryOptions = dietary;
    const items = await Catering.find(filter).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/services
router.get('/services', async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'All') filter.category = category;
    const services = await Service.find(filter).populate('vendor', 'businessName verificationStatus cityName').lean();
    res.json({ success: true, data: services });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/vendors
router.get('/vendors', async (req, res, next) => {
  try {
    const { category, city, state, verificationStatus, q } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'All') filter.category = category;
    if (city) filter.cityName = new RegExp(city, 'i');
    if (state) filter.stateName = new RegExp(state, 'i');
    if (verificationStatus && verificationStatus !== 'All') filter.verificationStatus = verificationStatus;
    if (q) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ businessName: regex }, { category: regex }, { cityName: regex }];
    }
    const vendors = await Vendor.find(filter).sort({ verificationStatus: 1, ratingAvg: -1 }).lean();
    res.json({ success: true, count: vendors.length, data: vendors });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/vendors/:id
router.get('/vendors/:id', async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id).lean();
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    const reviews = await Review.find({ vendor: vendor._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: { vendor, reviews } });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/content?type=blog|faq|offer|testimonial|inspiration|banner
router.get('/content', async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.type) filter.type = req.query.type;
    const items = await ContentItem.find(filter).sort({ sortOrder: 1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

// GET /api/marketplace/pricing-config
router.get('/pricing-config', async (req, res, next) => {
  try {
    const config = await PricingConfig.findOne({ key: 'global' }).lean();
    res.json({ success: true, data: config });
  } catch (err) {
    next(err);
  }
});

// POST /api/marketplace/coupons/validate
router.post('/coupons/validate', async (req, res, next) => {
  try {
    const { code, amount } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code is required' });
    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim(), isActive: true }).lean();
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid or expired coupon code' });
    if (coupon.minBookingAmount && Number(amount || 0) < coupon.minBookingAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum booking amount of ₹${coupon.minBookingAmount.toLocaleString('en-IN')} required for ${coupon.code}`,
      });
    }
    res.json({ success: true, data: coupon });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
