const express = require('express');
const router = express.Router();
const User = require('../models/User');
const State = require('../models/State');
const District = require('../models/District');
const City = require('../models/City');
const Destination = require('../models/Destination');
const Venue = require('../models/Venue');
const Vendor = require('../models/Vendor');
const WeddingPackage = require('../models/WeddingPackage');
const Booking = require('../models/Booking');
const Quotation = require('../models/Quotation');
const Payment = require('../models/Payment');
const PricingConfig = require('../models/PricingConfig');
const Coupon = require('../models/Coupon');
const ContentItem = require('../models/ContentItem');
const WeddingPlanner = require('../models/WeddingPlanner');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');
const { slugify } = require('../seed/indiaGeography');
const { logAudit } = require('../middleware/audit');

router.use(protect, authorize('admin'));

// GET /api/admin/analytics - Comprehensive Business Control metrics
router.get('/analytics', async (req, res, next) => {
  try {
    const [
      totalBookings,
      confirmedBookings,
      pendingQuotations,
      customersCount,
      vendorsCount,
      venuesCount,
      statesCount,
      citiesCount,
      packagesCount,
      verifiedPayments,
      bookingsByCity,
      bookingsByStatus,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: { $in: ['Confirmed', 'In Progress', 'Completed'] } }),
      Booking.countDocuments({ status: { $in: ['Pending', 'Under Review', 'Quotation Requested', 'Negotiation'] } }),
      User.countDocuments({ role: 'customer' }),
      Vendor.countDocuments(),
      Venue.countDocuments(),
      State.countDocuments(),
      City.countDocuments(),
      WeddingPackage.countDocuments(),
      Payment.find({ serverVerified: true }).lean(),
      Booking.aggregate([
        { $group: { _id: '$locationSnapshot.cityName', count: { $sum: 1 }, estimatedValue: { $sum: '$pricingSummary.totalEstimatedCost' } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const verifiedRevenue = verifiedPayments.reduce((acc, p) => acc + (p.amount || 0), 0);

    res.json({
      success: true,
      data: {
        kpis: {
          verifiedRevenue,
          totalBookings,
          confirmedBookings,
          pendingQuotations,
          customersCount,
          vendorsCount,
          venuesCount,
          statesCount,
          citiesCount,
          packagesCount,
          verifiedPaymentsCount: verifiedPayments.length,
        },
        popularCities: bookingsByCity,
        bookingsByStatus,
      },
    });
  } catch (err) {
    next(err);
  }
});

// BOOKING MANAGEMENT
router.get('/bookings', async (req, res, next) => {
  try {
    const bookings = await Booking.find({})
      .populate('customer', 'name email phone')
      .populate('venue', 'name cityName verificationStatus')
      .populate('assignedPlanner', 'fullName phone')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
});

router.patch('/bookings/:id', async (req, res, next) => {
  try {
    const { status, assignedPlanner, availabilityVerified, quotationApproved, totalEstimatedCost, adminNotes } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (status) booking.status = status;
    if (assignedPlanner) booking.assignedPlanner = assignedPlanner;
    if (availabilityVerified !== undefined) booking.availabilityVerified = Boolean(availabilityVerified);
    if (quotationApproved !== undefined) booking.quotationApproved = Boolean(quotationApproved);

    if (totalEstimatedCost !== undefined) {
      booking.pricingSummary.totalEstimatedCost = Number(totalEstimatedCost);
      const adv = Math.round((Number(totalEstimatedCost) * 25) / 100);
      booking.pricingSummary.advancePayment = adv;
      booking.pricingSummary.remainingPayment = Number(totalEstimatedCost) - adv;
      booking.pricingSummary.priceStatusLabel = 'Admin-Verified Confirmed Quotation';

      await Quotation.findOneAndUpdate(
        { booking: booking._id },
        {
          totalEstimatedCost: Number(totalEstimatedCost),
          advancePaymentAmount: adv,
          remainingPaymentAmount: Number(totalEstimatedCost) - adv,
          approvedByAdmin: true,
          status: 'sent',
          adminNotes: adminNotes || 'Updated by Admin Business Desk',
        },
        { sort: { version: -1 } }
      );
    }

    await booking.save();
    await Notification.create({
      user: booking.customer,
      title: `Booking Updated — ${booking.bookingCode}`,
      message: `Status is now "${booking.status}".${adminNotes ? ` Note: ${adminNotes}` : ''}`,
      type: 'booking',
      relatedBooking: booking._id,
    });

    await logAudit(req, 'ADMIN_UPDATE_BOOKING', 'Booking', booking._id, { status: booking.status });
    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
});

// VENUE MANAGEMENT (Add venue in ANY Indian city)
router.post('/venues', async (req, res, next) => {
  try {
    const { name, propertyType, cityId, address, description, guestCapacityMin, guestCapacityMax, roomsCount, pricePerDay, luxuryLevel, verificationStatus, gallery, indoorOutdoor } = req.body;
    const cityDoc = await City.findById(cityId).lean();
    if (!cityDoc) return res.status(404).json({ success: false, message: 'City not found' });

    const venue = await Venue.create({
      name,
      slug: slugify(`${name}-${cityDoc.name}-${Date.now()}`),
      propertyType,
      city: cityDoc._id,
      district: cityDoc.district,
      state: cityDoc.state,
      cityName: cityDoc.name,
      stateName: cityDoc.stateName,
      address: address || `${cityDoc.name}, ${cityDoc.stateName}`,
      coordinates: cityDoc.coordinates,
      description,
      guestCapacityMin: Number(guestCapacityMin || 50),
      guestCapacityMax: Number(guestCapacityMax || 400),
      roomsCount: Number(roomsCount || 25),
      pricePerDay: pricePerDay ? Number(pricePerDay) : null,
      pricingAvailable: Boolean(pricePerDay),
      luxuryLevel: luxuryLevel || 'Premium',
      indoorOutdoor: indoorOutdoor || 'Both',
      verificationStatus: verificationStatus || 'independently_listed',
      gallery: gallery?.length ? gallery : ['/images/hero-palace.jpg'],
    });

    // Ensure city & destination become active if previously coming_soon
    await City.findByIdAndUpdate(cityDoc._id, { status: 'active', isDestinationActive: true });
    await Destination.findOneAndUpdate({ city: cityDoc._id }, { verificationStatus: 'active_destination' });

    await logAudit(req, 'ADMIN_CREATE_VENUE', 'Venue', venue._id, { city: cityDoc.name });
    res.status(201).json({ success: true, data: venue });
  } catch (err) {
    next(err);
  }
});

router.delete('/venues/:id', async (req, res, next) => {
  try {
    await Venue.findByIdAndDelete(req.params.id);
    await logAudit(req, 'ADMIN_DELETE_VENUE', 'Venue', req.params.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// VENDOR MANAGEMENT & VERIFICATION
router.patch('/vendors/:id/verify', async (req, res, next) => {
  try {
    const { verificationStatus, contractStatus } = req.body;
    const vendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      {
        ...(verificationStatus ? { verificationStatus } : {}),
        ...(contractStatus ? { contractStatus } : {}),
      },
      { new: true }
    );
    await logAudit(req, 'ADMIN_VERIFY_VENDOR', 'Vendor', req.params.id, { verificationStatus });
    res.json({ success: true, data: vendor });
  } catch (err) {
    next(err);
  }
});

// PRICING & TAX CONFIGURATION
router.put('/pricing-config', async (req, res, next) => {
  try {
    const updated = await PricingConfig.findOneAndUpdate({ key: 'global' }, req.body, { upsert: true, new: true });
    await logAudit(req, 'ADMIN_UPDATE_PRICING', 'PricingConfig', 'global', req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// PACKAGE MANAGEMENT
router.put('/packages/:id', async (req, res, next) => {
  try {
    const updated = await WeddingPackage.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// CONTENT MANAGEMENT (Banners, FAQs, Blogs, Offers, Testimonials)
router.post('/content', async (req, res, next) => {
  try {
    const created = await ContentItem.create(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

router.delete('/content/:id', async (req, res, next) => {
  try {
    await ContentItem.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// COUPONS
router.get('/coupons', async (req, res, next) => {
  try {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: coupons });
  } catch (err) {
    next(err);
  }
});

router.post('/coupons', async (req, res, next) => {
  try {
    const created = await Coupon.create(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

// PLANNERS LIST & AUDIT LOGS
router.get('/planners', async (req, res, next) => {
  try {
    const planners = await WeddingPlanner.find({}).lean();
    res.json({ success: true, data: planners });
  } catch (err) {
    next(err);
  }
});

router.get('/audit-logs', async (req, res, next) => {
  try {
    const logs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(50).lean();
    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
