import { Response, Router } from 'express';
import { z } from 'zod';
import { authenticate, AuthenticatedRequest, authorizeRoles } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import {
  AvailabilitySlot,
  Booking,
  Notification,
  PricingRule,
  Provider,
  ProviderPayout,
  Review,
  Service,
  SupportTicket,
} from '../models';
import { dispatchNotification } from '../services/auditService';

const router = Router();
router.use(authenticate, authorizeRoles('provider', 'admin'));

router.get('/dashboard', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user!.userId }).populate('categories', 'name slug').lean();
    if (!provider) throw new AppError('Provider profile not found', 404);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [bookings, slots, payouts, reviews, notifications, tickets] = await Promise.all([
      Booking.find({ providerId: provider._id })
        .populate('serviceId', 'name slug pricingModel')
        .populate('customerId', 'fullName mobile email')
        .sort({ scheduledDate: -1 })
        .lean(),
      AvailabilitySlot.find({ providerId: provider._id }).lean(),
      ProviderPayout.find({ providerId: provider._id }).sort({ createdAt: -1 }).lean(),
      Review.find({ providerId: provider._id }).populate('customerId', 'fullName').sort({ createdAt: -1 }).lean(),
      Notification.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).limit(15).lean(),
      SupportTicket.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).lean(),
    ]);

    const todayBookings = bookings.filter((b) => {
      const d = new Date(b.scheduledDate);
      return d >= todayStart && d <= todayEnd;
    });
    const pendingRequests = bookings.filter((b) => ['Pending', 'Professional Assigned'].includes(b.status));
    const acceptedBookings = bookings.filter((b) =>
      ['Accepted', 'On The Way', 'Arrived', 'Service Started', 'Confirmed'].includes(b.status)
    );
    const completedServices = bookings.filter((b) => b.status === 'Completed');

    res.json({
      success: true,
      provider,
      stats: {
        totalEarnings: provider.totalEarnings,
        pendingPayout: provider.pendingPayout,
        todayCount: todayBookings.length,
        pendingCount: pendingRequests.length,
        acceptedCount: acceptedBookings.length,
        completedCount: completedServices.length,
        ratingAverage: provider.ratingAverage,
        performanceScore: provider.performanceScore,
      },
      bookings,
      slots,
      payouts,
      reviews,
      notifications,
      tickets,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/bookings/:bookingId/respond', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { action, reason } = z.object({ action: z.enum(['accept', 'reject']), reason: z.string().optional() }).parse(req.body);
    const provider = await Provider.findOne({ userId: req.user!.userId });
    if (!provider) throw new AppError('Provider not found', 404);

    const booking = await Booking.findOne({ _id: req.params.bookingId, providerId: provider._id });
    if (!booking) throw new AppError('Booking not found for this provider', 404);

    if (action === 'accept') {
      booking.status = 'Accepted';
      booking.statusHistory.push({
        status: 'Accepted',
        changedBy: req.user!.userId as unknown as typeof booking.customerId,
        note: `Accepted by ${provider.businessName}`,
        timestamp: new Date(),
      });
    } else {
      booking.status = 'Pending';
      booking.providerId = undefined;
      booking.statusHistory.push({
        status: 'Pending',
        changedBy: req.user!.userId as unknown as typeof booking.customerId,
        note: `Declined by ${provider.businessName}: ${reason || 'Unavailable'}`,
        timestamp: new Date(),
      });
    }
    await booking.save();

    await dispatchNotification({
      userId: booking.customerId,
      category: 'booking',
      title: `Booking ${booking.bookingNumber} ${action === 'accept' ? 'Accepted' : 'Reassigning'}`,
      message:
        action === 'accept'
          ? `${provider.businessName} accepted your booking for ${booking.timeSlot}.`
          : `Provider declined the slot; DWELLORA is assigning the next verified expert.`,
    });

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
});

router.patch('/availability', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        isAvailable: z.boolean().optional(),
        emergencyAvailable: z.boolean().optional(),
        dayOfWeek: z.number().min(0).max(6).optional(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        slotLabels: z.array(z.string()).optional(),
      })
      .parse(req.body);

    const provider = await Provider.findOneAndUpdate(
      { userId: req.user!.userId },
      {
        ...(data.isAvailable !== undefined ? { isAvailable: data.isAvailable } : {}),
        ...(data.emergencyAvailable !== undefined ? { emergencyAvailable: data.emergencyAvailable } : {}),
      },
      { new: true }
    );
    if (!provider) throw new AppError('Provider not found', 404);

    if (data.dayOfWeek !== undefined && data.startTime && data.endTime) {
      await AvailabilitySlot.findOneAndUpdate(
        { providerId: provider._id, dayOfWeek: data.dayOfWeek },
        {
          providerId: provider._id,
          dayOfWeek: data.dayOfWeek,
          startTime: data.startTime,
          endTime: data.endTime,
          slotLabels: data.slotLabels || ['09:00 AM - 11:00 AM', '11:30 AM - 01:30 PM', '03:00 PM - 05:00 PM'],
          isBlocked: false,
        },
        { upsert: true, new: true }
      );
    }

    res.json({ success: true, provider });
  } catch (err) {
    next(err);
  }
});

router.get('/services-catalog', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user!.userId });
    if (!provider) throw new AppError('Provider not found', 404);
    const services = await Service.find({ categoryId: { $in: provider.categories }, isActive: true }).lean();
    const rules = await PricingRule.find({ providerId: provider._id }).lean();
    res.json({ success: true, services, pricingRules: rules });
  } catch (err) {
    next(err);
  }
});

router.post('/pricing-rule', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        serviceId: z.string(),
        pricingModel: z.string(),
        basePriceINR: z.number().nullable(),
      })
      .parse(req.body);
    const provider = await Provider.findOne({ userId: req.user!.userId });
    if (!provider) throw new AppError('Provider not found', 404);

    const rule = await PricingRule.findOneAndUpdate(
      { serviceId: data.serviceId, providerId: provider._id },
      { ...data, providerId: provider._id, isActive: true },
      { upsert: true, new: true }
    );
    res.status(201).json({ success: true, rule });
  } catch (err) {
    next(err);
  }
});

router.post('/payouts', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { amountINR } = z.object({ amountINR: z.number().min(100) }).parse(req.body);
    const provider = await Provider.findOne({ userId: req.user!.userId });
    if (!provider) throw new AppError('Provider not found', 404);
    if (amountINR > provider.pendingPayout) throw new AppError('Requested amount exceeds pending payout balance.', 400);

    const commission = Math.round(amountINR * 0.15);
    const payout = await ProviderPayout.create({
      providerId: provider._id,
      amountINR,
      commissionDeductedINR: commission,
      netPayoutINR: amountINR - commission,
      status: 'pending',
    });

    provider.pendingPayout -= amountINR;
    await provider.save();

    res.status(201).json({ success: true, payout });
  } catch (err) {
    next(err);
  }
});

router.patch('/profile', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        businessName: z.string().min(2).optional(),
        skills: z.array(z.string()).optional(),
        serviceCities: z.array(z.string()).optional(),
        upiId: z.string().optional(),
        liveLocation: z
          .object({ lat: z.number(), lng: z.number(), consentGiven: z.boolean() })
          .optional(),
      })
      .parse(req.body);

    const update: Record<string, unknown> = {};
    if (data.businessName) update.businessName = data.businessName;
    if (data.skills) update.skills = data.skills;
    if (data.serviceCities) update.serviceCities = data.serviceCities;
    if (data.upiId) update['bankDetails.upiId'] = data.upiId;
    if (data.liveLocation && data.liveLocation.consentGiven) {
      update.liveLocation = { ...data.liveLocation, updatedAt: new Date() };
    }

    const provider = await Provider.findOneAndUpdate({ userId: req.user!.userId }, update, { new: true });
    res.json({ success: true, provider });
  } catch (err) {
    next(err);
  }
});

export default router;
