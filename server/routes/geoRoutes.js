const express = require('express');
const router = express.Router();
const State = require('../models/State');
const District = require('../models/District');
const City = require('../models/City');
const Destination = require('../models/Destination');
const Venue = require('../models/Venue');
const Vendor = require('../models/Vendor');
const { protect, authorize } = require('../middleware/auth');
const { slugify } = require('../seed/indiaGeography');
const { logAudit } = require('../middleware/audit');

// GET /api/geo/states - All 28 States & 8 UTs
router.get('/states', async (req, res, next) => {
  try {
    const { type, region, activeOnly } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (region) filter.region = region;
    if (activeOnly === 'true') filter.isActive = true;

    const states = await State.find(filter).sort({ name: 1 }).lean();
    res.json({ success: true, count: states.length, data: states });
  } catch (err) {
    next(err);
  }
});

// GET /api/geo/districts?stateId=...
router.get('/districts', async (req, res, next) => {
  try {
    const { stateId, stateSlug } = req.query;
    const filter = {};
    if (stateId) filter.state = stateId;
    if (stateSlug) {
      const st = await State.findOne({ slug: stateSlug });
      if (st) filter.state = st._id;
    }
    const districts = await District.find(filter).sort({ name: 1 }).lean();
    res.json({ success: true, count: districts.length, data: districts });
  } catch (err) {
    next(err);
  }
});

// GET /api/geo/cities?stateId=...&districtId=...&q=...&popular=true
router.get('/cities', async (req, res, next) => {
  try {
    const { stateId, stateSlug, districtId, q, popular, status } = req.query;
    const filter = {};
    if (stateId) filter.state = stateId;
    if (stateSlug) filter.stateSlug = stateSlug.toLowerCase();
    if (districtId) filter.district = districtId;
    if (popular === 'true') filter.isPopularWeddingHub = true;
    if (status) filter.status = status;
    if (q) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ name: regex }, { districtName: regex }, { stateName: regex }];
    }

    const cities = await City.find(filter).sort({ isPopularWeddingHub: -1, name: 1 }).lean();
    res.json({ success: true, count: cities.length, data: cities });
  } catch (err) {
    next(err);
  }
});

// GET /api/geo/destinations - Advanced filtering for destination discovery
router.get('/destinations', async (req, res, next) => {
  try {
    const { state, district, city, destinationType, q, featured, status } = req.query;
    const filter = {};
    if (state) filter.stateSlug = state.toLowerCase();
    if (city) filter.citySlug = city.toLowerCase();
    if (destinationType && destinationType !== 'All') filter.destinationType = destinationType;
    if (featured === 'true') filter.isFeatured = true;
    if (status) filter.verificationStatus = status;
    if (district) {
      const dist = await District.findOne({ slug: district.toLowerCase() });
      if (dist) filter.district = dist._id;
    }
    if (q) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ name: regex }, { cityName: regex }, { stateName: regex }, { destinationType: regex }];
    }

    const destinations = await Destination.find(filter)
      .populate('city', 'districtName status estimatedBudgetRange travelConnectivity seasonalInfo')
      .sort({ isFeatured: -1, cityName: 1 })
      .lean();

    // Attach accurate venue count per city without inventing venues
    const venueCounts = await Venue.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$city', count: { $sum: 1 } } },
    ]);
    const countMap = {};
    venueCounts.forEach((v) => {
      countMap[String(v._id)] = v.count;
    });

    const enriched = destinations.map((d) => ({
      ...d,
      venuesCount: countMap[String(d.city?._id || d.city)] || 0,
    }));

    res.json({ success: true, count: enriched.length, data: enriched });
  } catch (err) {
    next(err);
  }
});

// GET /api/geo/destinations/:stateSlug/:citySlug - SEO Destination Detail Page
router.get('/destinations/:stateSlug/:citySlug', async (req, res, next) => {
  try {
    const { stateSlug, citySlug } = req.params;
    const destination = await Destination.findOne({
      stateSlug: stateSlug.toLowerCase(),
      citySlug: citySlug.toLowerCase(),
    })
      .populate('state')
      .populate('district')
      .populate('city')
      .lean();

    if (!destination) {
      return res.status(404).json({ success: false, message: 'Destination not found' });
    }

    const venues = await Venue.find({ city: destination.city._id, isActive: true }).lean();
    const vendors = await Vendor.find({
      $or: [{ city: destination.city._id }, { state: destination.state._id }],
      isActive: true,
    })
      .limit(12)
      .lean();

    res.json({
      success: true,
      data: {
        destination,
        venues,
        vendors,
        hasVerifiedVenues: venues.some((v) => v.verificationStatus === 'verified_partner'),
        note:
          venues.length === 0
            ? 'No partner venues are currently listed in this city. Submit a custom planner request to source vetted local venues without invented listings.'
            : undefined,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/geo/import - Admin bulk CSV/JSON city & district import
router.post('/import', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { entries } = req.body; // Array of { stateName, districtName, cityName, destinationType, lat, lng, comingSoon }
    if (!Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({ success: false, message: 'Provide an array of geographical entries' });
    }

    let importedCount = 0;
    for (const item of entries) {
      if (!item.stateName || !item.districtName || !item.cityName) continue;
      const stateDoc = await State.findOne({
        $or: [{ slug: slugify(item.stateName) }, { name: new RegExp(`^${item.stateName.trim()}$`, 'i') }],
      });
      if (!stateDoc) continue;

      const distSlug = slugify(item.districtName);
      let distDoc = await District.findOne({ state: stateDoc._id, slug: distSlug });
      if (!distDoc) {
        distDoc = await District.create({
          name: item.districtName.trim(),
          slug: distSlug,
          state: stateDoc._id,
          stateName: stateDoc.name,
        });
      }

      const citySlug = slugify(item.cityName);
      const isComingSoon = item.comingSoon === true || item.comingSoon === 'true';
      let cityDoc = await City.findOne({ state: stateDoc._id, slug: citySlug });
      if (!cityDoc) {
        cityDoc = await City.create({
          name: item.cityName.trim(),
          slug: citySlug,
          district: distDoc._id,
          districtName: distDoc.name,
          state: stateDoc._id,
          stateName: stateDoc.name,
          stateSlug: stateDoc.slug,
          destinationTypes: [item.destinationType || 'Urban Luxury'],
          isDestinationActive: !isComingSoon,
          status: isComingSoon ? 'coming_soon' : 'active',
          image: stateDoc.image || '/images/hero-palace.jpg',
          coordinates: {
            lat: Number(item.lat) || stateDoc.coordinates.lat,
            lng: Number(item.lng) || stateDoc.coordinates.lng,
          },
          seoTitle: `Destination Wedding in ${item.cityName.trim()}, ${stateDoc.name} | VIVAAH VISTA`,
          seoDescription: `Plan your wedding in ${item.cityName.trim()}, ${stateDoc.name} with VIVAAH VISTA.`,
        });

        await Destination.create({
          name: `${cityDoc.name}, ${stateDoc.name}`,
          slug: citySlug,
          city: cityDoc._id,
          district: distDoc._id,
          state: stateDoc._id,
          stateName: stateDoc.name,
          stateSlug: stateDoc.slug,
          cityName: cityDoc.name,
          citySlug,
          destinationType: item.destinationType || 'Urban Luxury',
          overview: `${cityDoc.name} in ${distDoc.name} district, ${stateDoc.name}.`,
          photographs: [stateDoc.image || '/images/hero-palace.jpg'],
          coordinates: cityDoc.coordinates,
          verificationStatus: isComingSoon ? 'coming_soon' : 'active_destination',
          seoTitle: `${cityDoc.name} Destination Weddings | VIVAAH VISTA`,
        });
        importedCount++;
      }
    }

    await logAudit(req, 'GEO_BULK_IMPORT', 'City', 'bulk', { importedCount });
    res.json({ success: true, message: `Imported ${importedCount} new city/destination records`, importedCount });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
