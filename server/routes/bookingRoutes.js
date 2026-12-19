const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Quotation = require('../models/Quotation');
const QuotationItem = require('../models/QuotationItem');
const EventSelection = require('../models/EventSelection');
const Venue = require('../models/Venue');
const Vendor = require('../models/Vendor');
const City = require('../models/City');
const State = require('../models/State');
const WeddingPackage = require('../models/WeddingPackage');
const PricingConfig = require('../models/PricingConfig');
const Coupon = require('../models/Coupon');
const Notification = require('../models/Notification');
const VenueAvailability = require('../models/VenueAvailability');
const VendorAvailability = require('../models/VendorAvailability');
const WeddingChecklist = require('../models/WeddingChecklist');
const WeddingTimeline = require('../models/WeddingTimeline');
const { protect, authorize } = require('../middleware/auth');
const { calculateWeddingBudget } = require('../services/pricingEngine');
const { generateQuotationPDF } = require('../services/pdfService');
const { expandDateRange } = require('./availabilityRoutes');
const { logAudit } = require('../middleware/audit');

// Helper to hydrate pricing inputs from DB records
async function computeServerQuotation(payload) {
  const config = (await PricingConfig.findOne({ key: 'global' }).lean()) || {};
  const venue = payload.venueId ? await Venue.findById(payload.venueId).lean() : null;
  const pkg = payload.packageCode
    ? await WeddingPackage.findOne({ code: payload.packageCode }).lean()
    : null;
  const vendors =
    Array.isArray(payload.vendorIds) && payload.vendorIds.length > 0
      ? await Vendor.find({ _id: { $in: payload.vendorIds } }).lean()
      : [];
  const coupon = payload.couponCode
    ? await Coupon.findOne({ code: payload.couponCode.toUpperCase().trim(), isActive: true }).lean()
    : null;

  const calculation = calculateWeddingBudget(
    {
      ...payload,
      venue,
      packageTier: pkg ? pkg.tier : payload.packageTier || 'Build Your Own Wedding',
      packageBasePrice: pkg ? pkg.basePrice : 0,
    },
    config,
    { vendors }
  );

  return { calculation, venue, pkg, vendors, coupon, config };
}

// POST /api/bookings/calculate-quote - Live decimal-safe budget calculation
router.post('/calculate-quote', async (req, res, next) => {
  try {
    const { calculation } = await computeServerQuotation(req.body);
    res.json({ success: true, data: calculation });
  } catch (err) {
    next(err);
  }
});

// POST /api/bookings - Submit a complete wedding booking request
router.post('/', protect, async (req, res, next) => {
  try {
    const payload = req.body;
    if (!payload.cityId || !payload.weddingStartDate || !payload.guestCount) {
      return res.status(400).json({
        success: false,
        message: 'City, wedding start date, and guest count are required',
      });
    }

    const cityDoc = await City.findById(payload.cityId).lean();
    if (!cityDoc) return res.status(404).json({ success: false, message: 'Selected city not found' });
    const stateDoc = await State.findById(cityDoc.state).lean();

    const numberOfDays = Math.max(1, Number(payload.numberOfDays || 2));
    const dates = expandDateRange(payload.weddingStartDate, numberOfDays);
    const weddingEndDate = payload.weddingEndDate || dates[dates.length - 1];

    // Check venue availability conflict (no confirmed double bookings!)
    if (payload.venueId) {
      const conflicts = await VenueAvailability.find({
        venue: payload.venueId,
        date: { $in: dates },
        status: { $in: ['booked', 'blocked'] },
      }).lean();
      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          message: `Selected venue is already booked on ${conflicts.map((c) => c.date).join(', ')}`,
          conflicts,
        });
      }
    }

    const { calculation, venue, pkg, vendors } = await computeServerQuotation(payload);
    const bookingCode = `VV-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const booking = await Booking.create({
      bookingCode,
      customer: req.user._id,
      customerInfo: {
        fullName: payload.customerInfo?.fullName || req.user.name,
        email: payload.customerInfo?.email || req.user.email,
        phone: payload.customerInfo?.phone || req.user.phone || '+91 98000 00000',
        partnerName: payload.customerInfo?.partnerName || '',
        specialNotes: payload.customerInfo?.specialNotes || '',
      },
      state: stateDoc._id,
      district: cityDoc.district,
      city: cityDoc._id,
      venue: venue ? venue._id : undefined,
      locationSnapshot: {
        stateName: stateDoc.name,
        districtName: cityDoc.districtName,
        cityName: cityDoc.name,
        venueName: venue ? venue.name : 'Custom / To Be Sourced by Planner',
      },
      weddingStartDate: payload.weddingStartDate,
      weddingEndDate,
      numberOfDays,
      numberOfEvents: Math.max(1, (payload.events || []).length || Number(payload.numberOfEvents || 1)),
      guestCount: Number(payload.guestCount),
      roomsCount: Number(payload.accommodation?.roomsCount || 0),
      nightsCount: Number(payload.accommodation?.nightsCount || numberOfDays),
      selectedPackage: pkg ? pkg._id : undefined,
      packageCode: pkg ? pkg.code : payload.packageCode || 'F',
      packageTier: pkg ? pkg.tier : 'Build Your Own Wedding',
      events: payload.events || [],
      accommodationDetails: payload.accommodation || {},
      transportationDetails: payload.transportation || {},
      selectedVendors: vendors.map((v) => v._id),
      couponCode: payload.couponCode || undefined,
      pricingSummary: {
        baseCost: calculation.baseCost,
        venueCost: calculation.venueCost,
        foodCost: calculation.foodCost,
        accommodationCost: calculation.accommodationCost,
        decorationCost: calculation.decorationCost,
        photographyCost: calculation.photographyCost,
        entertainmentCost: calculation.entertainmentCost,
        specialEffectsCost: calculation.specialEffectsCost,
        transportationCost: calculation.transportationCost,
        managementFee: calculation.managementFee,
        logisticsAndTravel: calculation.logisticsAndTravel,
        seasonalAdjustment: calculation.seasonalAdjustment,
        weekendAdjustment: calculation.weekendAdjustment,
        serviceCharges: calculation.serviceCharges,
        contingency: calculation.contingency,
        platformCommission: calculation.platformCommission,
        taxes: calculation.taxes,
        discounts: calculation.discounts,
        totalEstimatedCost: calculation.totalEstimatedCost,
        perPersonCost: calculation.perPersonCost,
        advancePayment: calculation.advancePayment,
        remainingPayment: calculation.remainingPayment,
        hasCustomQuoteItems: calculation.hasCustomQuoteItems,
        priceStatusLabel: calculation.priceStatusLabel,
      },
      status: 'Quotation Requested',
      availabilityVerified: false,
      quotationApproved: false,
    });

    // Save EventSelection docs
    if (Array.isArray(payload.events) && payload.events.length > 0) {
      await EventSelection.insertMany(
        payload.events.map((e) => ({
          booking: booking._id,
          eventName: e.eventName,
          date: e.date || payload.weddingStartDate,
          time: e.time || '18:00',
          venue: venue ? venue._id : undefined,
          theme: e.theme || 'Royal Traditional',
          decorationTier: e.decorationTier || 'Premium',
          decorationServices: e.decorationServices || [],
          referenceImages: e.referenceImages || [],
          catering: {
            cuisineType: e.cateringCuisine || 'North Indian',
            dietaryType: e.dietaryType || 'Vegetarian',
            mealsCount: e.mealsCount ?? 1,
            pricePerGuest: e.cateringPricePerGuest || 1750,
          },
          entertainment: e.entertainmentItems || [],
          specialEffects: e.specialEffectsItems || [],
          photography: e.photographyTier || payload.photographyTier || 'Standard Coverage',
          guestCount: Number(e.guestCount || payload.guestCount),
          eventSubtotal: Number(e.eventEstimatedCost || 0),
        }))
      );

      // Seed Timeline items for Customer & Planner dashboards
      await WeddingTimeline.insertMany(
        payload.events.map((e) => ({
          user: req.user._id,
          booking: booking._id,
          eventTitle: e.eventName,
          date: e.date || payload.weddingStartDate,
          time: e.time || '18:00',
          location: venue ? venue.name : cityDoc.name,
          responsiblePerson: 'Assigned Planner',
          status: 'Upcoming',
        }))
      );
    }

    // Create initial WeddingChecklist
    await WeddingChecklist.insertMany([
      { user: req.user._id, booking: booking._id, title: 'Confirm venue availability & date hold', category: 'Venue', priority: 'High' },
      { user: req.user._id, booking: booking._id, title: 'Review & approve VIVAAH VISTA quotation', category: 'Finance', priority: 'High' },
      { user: req.user._id, booking: booking._id, title: 'Finalize guest list & hotel rooming block', category: 'Hospitality', priority: 'Medium' },
      { user: req.user._id, booking: booking._id, title: 'Verify local NOCs for any special effects or outdoor sound', category: 'Compliance', priority: 'High' },
    ]);

    // Create initial Quotation & QuotationItems
    const quotation = await Quotation.create({
      quotationNumber: `QT-${bookingCode}`,
      booking: booking._id,
      status: 'sent',
      subtotal: calculation.baseCost,
      seasonalAdjustment: calculation.seasonalAdjustment,
      weekendAdjustment: calculation.weekendAdjustment,
      serviceCharges: calculation.serviceCharges,
      contingency: calculation.contingency,
      platformCommission: calculation.platformCommission,
      taxes: calculation.taxes,
      discountAmount: calculation.discounts,
      couponCode: payload.couponCode,
      totalEstimatedCost: calculation.totalEstimatedCost,
      perPersonCost: calculation.perPersonCost,
      advancePaymentAmount: calculation.advancePayment,
      remainingPaymentAmount: calculation.remainingPayment,
      hasUnpricedCustomQuotes: calculation.hasCustomQuoteItems,
      validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });

    if (calculation.lineItems.length > 0) {
      await QuotationItem.insertMany(
        calculation.lineItems.map((li) => ({ ...li, quotation: quotation._id }))
      );
    }

    await Notification.create({
      user: req.user._id,
      title: `Booking Request Received (${bookingCode})`,
      message: `Your wedding plan for ${cityDoc.name} is logged as "${booking.status}". Next: availability verification & quotation approval before payment.`,
      type: 'booking',
      relatedBooking: booking._id,
      link: '/dashboard/customer',
    });

    await logAudit(req, 'BOOKING_CREATED', 'Booking', booking._id, { bookingCode, city: cityDoc.name }, 201);

    res.status(201).json({
      success: true,
      data: { booking, quotation },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/my
router.get('/my', protect, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate('venue', 'name propertyType cityName stateName gallery verificationStatus')
      .populate('assignedPlanner', 'fullName phone specialty')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/:id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('venue')
      .populate('selectedVendors')
      .populate('assignedPlanner')
      .lean();
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const isOwner = String(booking.customer) === String(req.user._id);
    if (!isOwner && !['admin', 'planner'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this booking' });
    }

    const quotation = await Quotation.findOne({ booking: booking._id }).sort({ version: -1 }).lean();
    const quotationItems = quotation
      ? await QuotationItem.find({ quotation: quotation._id }).lean()
      : [];

    res.json({ success: true, data: { booking, quotation, quotationItems } });
  } catch (err) {
    next(err);
  }
});

// PUT /api/bookings/:id - Allow customer edits BEFORE confirmation
router.put('/:id', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (String(booking.customer) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    if (['Confirmed', 'In Progress', 'Completed', 'Cancelled'].includes(booking.status) && req.user.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Confirmed bookings cannot be edited directly; contact your planner or admin.',
      });
    }

    const { guestCount, numberOfDays, events, customerInfo } = req.body;
    if (guestCount) booking.guestCount = Number(guestCount);
    if (numberOfDays) booking.numberOfDays = Number(numberOfDays);
    if (events) {
      booking.events = events;
      booking.numberOfEvents = events.length;
    }
    if (customerInfo) booking.customerInfo = { ...booking.customerInfo, ...customerInfo };

    // Recalculate server quotation
    const { calculation } = await computeServerQuotation({
      venueId: booking.venue,
      packageCode: booking.packageCode,
      guestCount: booking.guestCount,
      numberOfDays: booking.numberOfDays,
      weddingStartDate: booking.weddingStartDate,
      events: booking.events,
      accommodation: booking.accommodationDetails,
      transportation: booking.transportationDetails,
      vendorIds: booking.selectedVendors,
      couponCode: booking.couponCode,
    });

    booking.pricingSummary = { ...booking.pricingSummary, ...calculation };
    await booking.save();

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
});

// POST /api/bookings/:id/quotation/approve - Customer approves quotation -> Awaiting Advance
router.post('/:id/quotation/approve', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (String(booking.customer) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const quotation = await Quotation.findOne({ booking: booking._id }).sort({ version: -1 });
    if (quotation) {
      quotation.status = 'approved';
      quotation.approvedByCustomerAt = new Date();
      await quotation.save();
    }

    booking.quotationApproved = true;
    booking.status = 'Awaiting Advance';
    await booking.save();

    await Notification.create({
      user: booking.customer,
      title: `Quotation Approved — ${booking.bookingCode}`,
      message: 'Quotation approved. You may now complete the advance payment via Razorpay Test Mode.',
      type: 'quotation',
      relatedBooking: booking._id,
    });

    res.json({ success: true, data: { booking, quotation } });
  } catch (err) {
    next(err);
  }
});

// POST /api/bookings/:id/quotation/negotiate
router.post('/:id/quotation/negotiate', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    booking.status = 'Negotiation';
    await booking.save();

    const quotation = await Quotation.findOne({ booking: booking._id }).sort({ version: -1 });
    if (quotation) {
      quotation.status = 'negotiation';
      quotation.customerFeedback = req.body.message || 'Requested custom pricing review';
      await quotation.save();
    }

    res.json({ success: true, data: { booking, quotation } });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/:id/quotation/pdf - Download PDF Quotation
router.get('/:id/quotation/pdf', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).lean();
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const isOwner = String(booking.customer) === String(req.user._id);
    if (!isOwner && !['admin', 'planner'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const quotation = await Quotation.findOne({ booking: booking._id }).sort({ version: -1 }).lean();
    const items = quotation ? await QuotationItem.find({ quotation: quotation._id }).lean() : [];
    generateQuotationPDF(res, booking, quotation, items);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
