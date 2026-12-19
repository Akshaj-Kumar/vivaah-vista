const express = require('express');
const router = express.Router();
const WeddingPlanner = require('../models/WeddingPlanner');
const Booking = require('../models/Booking');
const WeddingTimeline = require('../models/WeddingTimeline');
const WeddingChecklist = require('../models/WeddingChecklist');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');

// GET /api/planner/dashboard
router.get('/dashboard', protect, authorize('planner', 'admin'), async (req, res, next) => {
  try {
    let planner = await WeddingPlanner.findOne({ user: req.user._id }).lean();
    if (!planner && req.user.role === 'admin') {
      planner = await WeddingPlanner.findOne({}).lean();
    }

    const bookingFilter = planner ? { assignedPlanner: planner._id } : {};
    let assignments = await Booking.find(bookingFilter)
      .populate('venue', 'name cityName stateName propertyType')
      .populate('selectedVendors', 'businessName category contact verificationStatus')
      .sort({ weddingStartDate: 1 })
      .lean();

    // If newly registered planner has no assigned bookings yet, show pending unassigned requests for review
    const unassigned = await Booking.find({ assignedPlanner: { $exists: false } })
      .select('bookingCode locationSnapshot weddingStartDate guestCount status')
      .limit(10)
      .lean();

    const bookingIds = assignments.map((b) => b._id);
    const timelines = await WeddingTimeline.find({ booking: { $in: bookingIds } }).sort({ date: 1 }).lean();
    const tasks = await WeddingChecklist.find({ booking: { $in: bookingIds } }).sort({ createdAt: -1 }).lean();

    res.json({
      success: true,
      data: { planner, assignments, unassigned, timelines, tasks },
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/planner/bookings/:id/progress
router.patch('/bookings/:id/progress', protect, authorize('planner', 'admin'), async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (status) booking.status = status;
    await booking.save();

    if (note) {
      await Notification.create({
        user: booking.customer,
        title: `Planner Update — ${booking.bookingCode}`,
        message: note,
        type: 'planner',
        relatedBooking: booking._id,
      });
    }

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
});

// POST /api/planner/tasks
router.post('/tasks', protect, authorize('planner', 'admin'), async (req, res, next) => {
  try {
    const { bookingId, title, category, dueDate, priority } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    const task = await WeddingChecklist.create({
      user: booking.customer,
      booking: booking._id,
      title,
      category: category || 'Planner Coordination',
      dueDate,
      priority: priority || 'Medium',
      assignedTo: 'Wedding Planner',
    });
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
