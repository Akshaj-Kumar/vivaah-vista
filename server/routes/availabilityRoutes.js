const express = require('express');
const router = express.Router();
const VenueAvailability = require('../models/VenueAvailability');
const VendorAvailability = require('../models/VendorAvailability');
const { protect, authorize } = require('../middleware/auth');

function expandDateRange(startStr, days = 1) {
  const dates = [];
  const start = new Date(`${startStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) return dates;
  for (let i = 0; i < Math.max(1, Number(days)); i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

// GET /api/availability/venue/:venueId
router.get('/venue/:venueId', async (req, res, next) => {
  try {
    const records = await VenueAvailability.find({ venue: req.params.venueId }).sort({ date: 1 }).lean();
    res.json({ success: true, data: records });
  } catch (err) {
    next(err);
  }
});

// GET /api/availability/vendor/:vendorId
router.get('/vendor/:vendorId', async (req, res, next) => {
  try {
    const records = await VendorAvailability.find({ vendor: req.params.vendorId }).sort({ date: 1 }).lean();
    res.json({ success: true, data: records });
  } catch (err) {
    next(err);
  }
});

// POST /api/availability/check-conflicts - Prevents confirmed double bookings
router.post('/check-conflicts', async (req, res, next) => {
  try {
    const { venueId, vendorIds = [], startDate, numberOfDays = 1 } = req.body;
    if (!startDate) {
      return res.status(400).json({ success: false, message: 'startDate is required' });
    }
    const dates = expandDateRange(startDate, numberOfDays);
    const conflicts = [];

    if (venueId) {
      const venueConflicts = await VenueAvailability.find({
        venue: venueId,
        date: { $in: dates },
        status: { $in: ['booked', 'blocked'] },
      }).lean();
      venueConflicts.forEach((c) =>
        conflicts.push({ type: 'venue', id: venueId, date: c.date, status: c.status })
      );
    }

    if (Array.isArray(vendorIds) && vendorIds.length > 0) {
      const vendorConflicts = await VendorAvailability.find({
        vendor: { $in: vendorIds },
        date: { $in: dates },
        status: { $in: ['booked', 'unavailable'] },
      })
        .populate('vendor', 'businessName')
        .lean();
      vendorConflicts.forEach((c) =>
        conflicts.push({
          type: 'vendor',
          id: c.vendor?._id,
          name: c.vendor?.businessName,
          date: c.date,
          status: c.status,
        })
      );
    }

    res.json({
      success: true,
      available: conflicts.length === 0,
      datesChecked: dates,
      conflicts,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/availability/admin/set - Admin availability update
router.post('/admin/set', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { targetType, targetId, date, status, notes } = req.body;
    if (targetType === 'venue') {
      const record = await VenueAvailability.findOneAndUpdate(
        { venue: targetId, date },
        { venue: targetId, date, status, notes, verifiedByAdmin: true },
        { upsert: true, new: true }
      );
      return res.json({ success: true, data: record });
    }
    const record = await VendorAvailability.findOneAndUpdate(
      { vendor: targetId, date },
      { vendor: targetId, date, status, notes, verifiedByAdmin: true },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
module.exports.expandDateRange = expandDateRange;
