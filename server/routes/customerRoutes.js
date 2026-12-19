const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const WeddingChecklist = require('../models/WeddingChecklist');
const WeddingTimeline = require('../models/WeddingTimeline');
const Notification = require('../models/Notification');
const Review = require('../models/Review');
const Quotation = require('../models/Quotation');
const Booking = require('../models/Booking');
const { protect } = require('../middleware/auth');

// WISHLIST
router.get('/wishlist', protect, async (req, res, next) => {
  try {
    const items = await Wishlist.find({ user: req.user._id })
      .populate('venue', 'name cityName stateName propertyType pricePerDay gallery verificationStatus')
      .populate('destination', 'name stateSlug citySlug photographs destinationType')
      .populate('vendor', 'businessName category cityName basePrice verificationStatus')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.post('/wishlist', protect, async (req, res, next) => {
  try {
    const { itemType, venue, destination, vendor, packageItem, notes } = req.body;
    const existing = await Wishlist.findOne({
      user: req.user._id,
      itemType,
      ...(venue ? { venue } : {}),
      ...(destination ? { destination } : {}),
      ...(vendor ? { vendor } : {}),
    });
    if (existing) return res.json({ success: true, data: existing, alreadySaved: true });
    const created = await Wishlist.create({ user: req.user._id, itemType, venue, destination, vendor, packageItem, notes });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

router.delete('/wishlist/:id', protect, async (req, res, next) => {
  try {
    await Wishlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// CHECKLIST
router.get('/checklist', protect, async (req, res, next) => {
  try {
    const items = await WeddingChecklist.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.post('/checklist', protect, async (req, res, next) => {
  try {
    const created = await WeddingChecklist.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

router.patch('/checklist/:id', protect, async (req, res, next) => {
  try {
    const updated = await WeddingChecklist.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/checklist/:id', protect, async (req, res, next) => {
  try {
    await WeddingChecklist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// TIMELINE
router.get('/timeline', protect, async (req, res, next) => {
  try {
    const items = await WeddingTimeline.find({ user: req.user._id }).sort({ date: 1, time: 1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.post('/timeline', protect, async (req, res, next) => {
  try {
    const created = await WeddingTimeline.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

// QUOTATIONS FOR CUSTOMER
router.get('/quotations', protect, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id }).select('_id bookingCode locationSnapshot status').lean();
    const bookingIds = bookings.map((b) => b._id);
    const quotations = await Quotation.find({ booking: { $in: bookingIds } })
      .populate('booking', 'bookingCode locationSnapshot weddingStartDate status quotationApproved totalPaid')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: quotations });
  } catch (err) {
    next(err);
  }
});

// NOTIFICATIONS
router.get('/notifications', protect, async (req, res, next) => {
  try {
    const items = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.patch('/notifications/:id/read', protect, async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// REVIEWS (Only genuine verified bookings allowed for verified badge)
router.post('/reviews', protect, async (req, res, next) => {
  try {
    const { targetType, venue, vendor, destination, rating, title, comment, bookingId } = req.body;
    let isVerifiedBooking = false;
    if (bookingId) {
      const b = await Booking.findOne({ _id: bookingId, customer: req.user._id, status: { $in: ['Confirmed', 'Completed'] } });
      if (b) isVerifiedBooking = true;
    }

    const review = await Review.create({
      author: req.user._id,
      authorName: req.user.name,
      targetType,
      venue,
      vendor,
      destination,
      booking: bookingId,
      rating,
      title,
      comment,
      isVerifiedBooking,
      isDemoSample: false,
    });
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
