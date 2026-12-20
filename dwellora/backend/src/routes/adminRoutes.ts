import { Response, Router } from 'express';
import { z } from 'zod';
import { authenticate, AuthenticatedRequest, authorizeRoles } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import {
  Admin,
  Agency,
  AuditLog,
  Booking,
  Category,
  Coupon,
  Customer,
  Payment,
  PlatformSetting,
  Provider,
  ProviderPayout,
  Refund,
  Review,
  SecurityPersonnel,
  Service,
  ServiceArea,
  SupportTicket,
  Transaction,
  User,
} from '../models';
import { dispatchNotification, logAudit } from '../services/auditService';

const router = Router();
router.use(authenticate, authorizeRoles('admin'));

router.get('/overview', async (_req: AuthenticatedRequest, res: Response, next) => {
  try {
    const [
      totalCustomers,
      totalProviders,
      totalAgencies,
      totalBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
      pendingPayoutsCount,
      refundRequestsCount,
      recentUsers,
      paidPayments,
      recentBookings,
    ] = await Promise.all([
      User.countDocuments({ role: { $in: ['customer', 'corporate'] } }),
      Provider.countDocuments(),
      Agency.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: { $nin: ['Completed', 'Cancelled', 'Refunded'] } }),
      Booking.countDocuments({ status: 'Completed' }),
      Booking.countDocuments({ status: 'Cancelled' }),
      ProviderPayout.countDocuments({ status: 'pending' }),
      Refund.countDocuments({ status: 'requested' }),
      User.find().select('-passwordHash -refreshTokenHash -otpCodeHash').sort({ createdAt: -1 }).limit(8).lean(),
      Payment.aggregate([
        { $match: { status: 'captured' } },
        { $group: { _id: null, total: { $sum: '$amountINR' } } },
      ]),
      Booking.find()
        .populate('customerId', 'fullName email')
        .populate('serviceId', 'name')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const totalRevenue = paidPayments[0]?.total || 0;
    const platformCommission = Math.round(totalRevenue * 0.15);

    res.json({
      success: true,
      overview: {
        totalCustomers,
        totalProviders,
        totalAgencies,
        totalBookings,
        activeBookings,
        completedBookings,
        cancelledBookings,
        totalRevenue,
        platformCommission,
        pendingPayouts: pendingPayoutsCount,
        refundRequests: refundRequestsCount,
        newRegistrations: recentUsers.length,
      },
      recentUsers,
      recentBookings,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/customers', async (_req, res, next) => {
  try {
    const customers = await Customer.find().populate('userId', 'fullName email mobile role isActive isSuspended isSampleData createdAt').sort({ createdAt: -1 }).lean();
    res.json({ success: true, customers });
  } catch (err) {
    next(err);
  }
});

router.get('/providers', async (_req, res, next) => {
  try {
    const providers = await Provider.find()
      .populate('userId', 'fullName email mobile isActive isSuspended')
      .populate('categories', 'name slug')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, providers });
  } catch (err) {
    next(err);
  }
});

router.patch('/providers/:id/status', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { verificationStatus, backgroundChecked, reason } = z
      .object({
        verificationStatus: z.enum(['pending', 'under_review', 'verified', 'rejected', 'suspended']),
        backgroundChecked: z.boolean().optional(),
        reason: z.string().optional(),
      })
      .parse(req.body);

    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus,
        ...(backgroundChecked !== undefined ? { backgroundChecked } : {}),
        ...(verificationStatus === 'verified' ? { verifiedByAdmin: req.user!.userId, verifiedAt: new Date() } : {}),
        ...(reason ? { rejectionReason: reason } : {}),
        ...(verificationStatus === 'suspended' ? { isAvailable: false } : {}),
      },
      { new: true }
    );
    if (!provider) throw new AppError('Provider not found', 404);

    await User.findByIdAndUpdate(provider.userId, { isSuspended: verificationStatus === 'suspended' });
    await dispatchNotification({
      userId: provider.userId,
      category: 'verification',
      title: `Provider Verification: ${verificationStatus.toUpperCase()}`,
      message: reason || `Your provider verification status has been updated to ${verificationStatus}.`,
    });
    await logAudit({
      actorId: req.user!.userId,
      actorRole: 'admin',
      action: `PROVIDER_${verificationStatus.toUpperCase()}`,
      targetCollection: 'Providers',
      targetId: String(provider._id),
      details: { reason },
    });

    res.json({ success: true, provider });
  } catch (err) {
    next(err);
  }
});

router.get('/agencies', async (_req, res, next) => {
  try {
    const [agencies, personnel] = await Promise.all([
      Agency.find().populate('userId', 'fullName email mobile isActive isSuspended').sort({ createdAt: -1 }).lean(),
      SecurityPersonnel.find().populate('agencyId', 'companyName').sort({ createdAt: -1 }).lean(),
    ]);
    res.json({ success: true, agencies, personnel });
  } catch (err) {
    next(err);
  }
});

router.patch('/agencies/:id/status', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { verificationStatus, psaraVerified, reason } = z
      .object({
        verificationStatus: z.enum(['pending', 'under_review', 'verified', 'rejected', 'suspended']),
        psaraVerified: z.boolean().optional(),
        reason: z.string().optional(),
      })
      .parse(req.body);

    const agency = await Agency.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus,
        ...(psaraVerified !== undefined ? { 'psaraLicense.verified': psaraVerified } : {}),
        ...(verificationStatus === 'verified' ? { verifiedByAdmin: req.user!.userId, verifiedAt: new Date() } : {}),
        ...(reason ? { rejectionReason: reason } : {}),
      },
      { new: true }
    );
    if (!agency) throw new AppError('Agency not found', 404);

    await User.findByIdAndUpdate(agency.userId, { isSuspended: verificationStatus === 'suspended' });
    await logAudit({
      actorId: req.user!.userId,
      actorRole: 'admin',
      action: `AGENCY_${verificationStatus.toUpperCase()}`,
      targetCollection: 'Agencies',
      targetId: String(agency._id),
      details: { psaraVerified, reason },
    });

    res.json({ success: true, agency });
  } catch (err) {
    next(err);
  }
});

router.patch('/security-personnel/:id/verify', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { policeVerificationStatus, identityVerified, armsLicenseVerified } = z
      .object({
        policeVerificationStatus: z.enum(['pending', 'submitted', 'verified', 'rejected']),
        identityVerified: z.boolean(),
        armsLicenseVerified: z.boolean().optional(),
      })
      .parse(req.body);

    const staff = await SecurityPersonnel.findByIdAndUpdate(
      req.params.id,
      {
        policeVerificationStatus,
        identityVerified,
        ...(armsLicenseVerified !== undefined ? { armsLicenseVerified } : {}),
      },
      { new: true }
    );
    if (!staff) throw new AppError('Security personnel not found', 404);
    res.json({ success: true, staff });
  } catch (err) {
    next(err);
  }
});

router.get('/bookings', async (_req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('customerId', 'fullName email mobile')
      .populate('serviceId', 'name slug')
      .populate('providerId', 'businessName verificationStatus')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
});

router.get('/services', async (_req, res, next) => {
  try {
    const [categories, services, cities] = await Promise.all([
      Category.find().sort({ displayOrder: 1 }).lean(),
      Service.find().populate('categoryId', 'name slug').sort({ categorySlug: 1, name: 1 }).lean(),
      ServiceArea.find().sort({ city: 1 }).lean(),
    ]);
    res.json({ success: true, categories, services, cities });
  } catch (err) {
    next(err);
  }
});

router.post('/services', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        categoryId: z.string(),
        name: z.string().min(2),
        slug: z.string().min(2),
        shortDescription: z.string().min(5),
        pricingModel: z.string(),
        basePriceINR: z.number().nullable(),
        availableCities: z.array(z.string()).min(1),
        supportsEmergency: z.boolean().default(false),
        requiresInspection: z.boolean().default(false),
      })
      .parse(req.body);

    const cat = await Category.findById(data.categoryId);
    if (!cat) throw new AppError('Category not found', 404);

    const svc = await Service.create({
      ...data,
      categorySlug: cat.slug,
      description: data.shortDescription,
      imageUrl: cat.imageUrl,
    });
    res.status(201).json({ success: true, service: svc });
  } catch (err) {
    next(err);
  }
});

router.post('/cities', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        city: z.string().min(2),
        state: z.string().min(2),
        pinCodes: z.array(z.string()),
        centerLat: z.number(),
        centerLng: z.number(),
      })
      .parse(req.body);
    const city = await ServiceArea.create({ ...data, isActive: true });
    res.status(201).json({ success: true, city });
  } catch (err) {
    next(err);
  }
});

router.get('/payments-and-refunds', async (_req, res, next) => {
  try {
    const [payments, payouts, refunds, coupons] = await Promise.all([
      Payment.find().populate('userId', 'fullName email').sort({ createdAt: -1 }).limit(50).lean(),
      ProviderPayout.find().populate('providerId', 'businessName').sort({ createdAt: -1 }).lean(),
      Refund.find().populate('customerId', 'fullName email').populate('bookingId', 'bookingNumber').sort({ createdAt: -1 }).lean(),
      Coupon.find().sort({ createdAt: -1 }).lean(),
    ]);
    res.json({ success: true, payments, payouts, refunds, coupons });
  } catch (err) {
    next(err);
  }
});

router.patch('/refunds/:id', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { status } = z.object({ status: z.enum(['approved', 'processed', 'rejected']) }).parse(req.body);
    const refund = await Refund.findByIdAndUpdate(
      req.params.id,
      { status, processedBy: req.user!.userId, processedAt: new Date() },
      { new: true }
    );
    if (!refund) throw new AppError('Refund not found', 404);

    if (status === 'processed') {
      if (refund.refundMethod === 'dwellora_wallet') {
        await Customer.findOneAndUpdate({ userId: refund.customerId }, { $inc: { walletBalance: refund.amountINR } });
        await Transaction.create({
          userId: refund.customerId,
          bookingId: refund.bookingId,
          type: 'refund_credit',
          direction: 'credit',
          amountINR: refund.amountINR,
          description: `Wallet refund processed for booking`,
          referenceId: `RFD-${Date.now()}`,
        });
      }
      await Booking.findByIdAndUpdate(refund.bookingId, { status: 'Refunded', paymentStatus: 'refunded' });
    }
    res.json({ success: true, refund });
  } catch (err) {
    next(err);
  }
});

router.patch('/payouts/:id', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { status, payoutReference } = z
      .object({ status: z.enum(['approved', 'paid', 'rejected']), payoutReference: z.string().optional() })
      .parse(req.body);
    const payout = await ProviderPayout.findByIdAndUpdate(
      req.params.id,
      { status, payoutReference, processedBy: req.user!.userId, processedAt: new Date() },
      { new: true }
    );
    res.json({ success: true, payout });
  } catch (err) {
    next(err);
  }
});

router.post('/coupons', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        code: z.string().min(3),
        title: z.string().min(3),
        description: z.string().min(4),
        discountType: z.enum(['percentage', 'flat']),
        discountValue: z.number().min(1),
        minOrderAmountINR: z.number().default(0),
        validDays: z.number().default(90),
      })
      .parse(req.body);

    const coupon = await Coupon.create({
      ...data,
      code: data.code.toUpperCase(),
      validFrom: new Date(),
      validUntil: new Date(Date.now() + data.validDays * 86400000),
      isActive: true,
    });
    res.status(201).json({ success: true, coupon });
  } catch (err) {
    next(err);
  }
});

router.get('/reports-and-moderation', async (_req, res, next) => {
  try {
    const [reviews, tickets, auditLogs, admins, settings] = await Promise.all([
      Review.find().populate('customerId', 'fullName').populate('serviceId', 'name').sort({ createdAt: -1 }).limit(30).lean(),
      SupportTicket.find().populate('userId', 'fullName email').sort({ createdAt: -1 }).limit(30).lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(50).lean(),
      Admin.find().populate('userId', 'fullName email role').lean(),
      PlatformSetting.findOne({ key: 'global' }).lean(),
    ]);
    res.json({ success: true, reviews, tickets, auditLogs, admins, settings });
  } catch (err) {
    next(err);
  }
});

router.patch('/settings', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        defaultCommissionPercent: z.number().min(0).max(50).optional(),
        defaultTaxPercent: z.number().min(0).max(28).optional(),
        platformChargePercent: z.number().min(0).max(25).optional(),
        emergencySurchargeINR: z.number().min(0).optional(),
      })
      .parse(req.body);

    const settings = await PlatformSetting.findOneAndUpdate(
      { key: 'global' },
      { ...data, updatedBy: req.user!.userId },
      { upsert: true, new: true }
    );
    await logAudit({
      actorId: req.user!.userId,
      actorRole: 'admin',
      action: 'SETTINGS_UPDATED',
      targetCollection: 'PlatformSettings',
      details: data,
    });
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
});

export default router;
