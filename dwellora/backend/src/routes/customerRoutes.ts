import { Response, Router } from 'express';
import { z } from 'zod';
import { authenticate, AuthenticatedRequest, authorizeRoles } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import {
  Address,
  Booking,
  Customer,
  Notification,
  Service,
  Subscription,
  SupportTicket,
  Transaction,
  User,
} from '../models';

const router = Router();
router.use(authenticate, authorizeRoles('customer', 'corporate', 'admin'));

router.get('/dashboard', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const userId = req.user!.userId;
    const [customer, bookings, addresses, notifications, subscriptions, recommendations] = await Promise.all([
      Customer.findOne({ userId })
        .populate('savedProviders', 'businessName ratingAverage verificationStatus isSampleData serviceCities')
        .populate('wishlistServices', 'name slug basePriceINR imageUrl')
        .lean(),
      Booking.find({ customerId: userId })
        .populate('serviceId', 'name slug imageUrl')
        .populate('providerId', 'businessName ratingAverage verificationStatus isSampleData')
        .sort({ scheduledDate: -1 })
        .limit(20)
        .lean(),
      Address.find({ userId }).sort({ isDefault: -1 }).lean(),
      Notification.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
      Subscription.find({ userId }).sort({ createdAt: -1 }).lean(),
      Service.find({ isActive: true, isMostBooked: true }).limit(4).lean(),
    ]);

    const upcoming = bookings.filter((b) => !['Completed', 'Cancelled', 'Refunded'].includes(b.status));
    const history = bookings.filter((b) => ['Completed', 'Cancelled', 'Refunded'].includes(b.status));

    res.json({
      success: true,
      customer,
      stats: {
        totalBookings: bookings.length,
        upcomingCount: upcoming.length,
        completedCount: history.filter((b) => b.status === 'Completed').length,
        walletBalance: customer?.walletBalance || 0,
        primeActive: Boolean(customer?.primeMembership?.active),
      },
      upcoming,
      history,
      addresses,
      notifications,
      subscriptions,
      recommendations,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/profile', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        fullName: z.string().min(2).optional(),
        city: z.string().min(2).optional(),
        pinCode: z.string().min(5).optional(),
        defaultPropertyType: z
          .enum(['Home', 'Apartment', 'Villa', 'Office', 'Shop', 'Commercial property', 'Society', 'Event venue'])
          .optional(),
      })
      .parse(req.body);

    if (data.fullName) {
      await User.findByIdAndUpdate(req.user!.userId, { fullName: data.fullName });
    }
    const customer = await Customer.findOneAndUpdate(
      { userId: req.user!.userId },
      {
        ...(data.city ? { city: data.city } : {}),
        ...(data.pinCode ? { pinCode: data.pinCode } : {}),
        ...(data.defaultPropertyType ? { defaultPropertyType: data.defaultPropertyType } : {}),
      },
      { new: true }
    );
    res.json({ success: true, customer });
  } catch (err) {
    next(err);
  }
});

router.get('/addresses', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const addresses = await Address.find({ userId: req.user!.userId }).sort({ isDefault: -1, createdAt: -1 }).lean();
    res.json({ success: true, addresses });
  } catch (err) {
    next(err);
  }
});

router.post('/addresses', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        label: z.string().min(1),
        propertyType: z
          .enum(['Home', 'Apartment', 'Villa', 'Office', 'Shop', 'Commercial property', 'Society', 'Event venue'])
          .default('Home'),
        line1: z.string().min(4),
        line2: z.string().optional(),
        landmark: z.string().optional(),
        city: z.string().min(2),
        state: z.string().min(2),
        pinCode: z.string().min(5),
        isDefault: z.boolean().optional().default(false),
      })
      .parse(req.body);

    if (data.isDefault) {
      await Address.updateMany({ userId: req.user!.userId }, { isDefault: false });
    }
    const address = await Address.create({ ...data, userId: req.user!.userId });
    res.status(201).json({ success: true, address });
  } catch (err) {
    next(err);
  }
});

router.delete('/addresses/:id', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    await Address.findOneAndDelete({ _id: req.params.id, userId: req.user!.userId });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.post('/wishlist/:serviceId', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const customer = await Customer.findOne({ userId: req.user!.userId });
    if (!customer) throw new AppError('Customer profile not found', 404);
    const exists = customer.wishlistServices.some((id) => String(id) === req.params.serviceId);
    if (exists) {
      customer.wishlistServices = customer.wishlistServices.filter((id) => String(id) !== req.params.serviceId);
    } else {
      customer.wishlistServices.push(req.params.serviceId as unknown as typeof customer.wishlistServices[0]);
    }
    await customer.save();
    res.json({ success: true, wishlistServices: customer.wishlistServices });
  } catch (err) {
    next(err);
  }
});

router.post('/saved-providers/:providerId', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const customer = await Customer.findOne({ userId: req.user!.userId });
    if (!customer) throw new AppError('Customer profile not found', 404);
    const exists = customer.savedProviders.some((id) => String(id) === req.params.providerId);
    if (exists) {
      customer.savedProviders = customer.savedProviders.filter((id) => String(id) !== req.params.providerId);
    } else {
      customer.savedProviders.push(req.params.providerId as unknown as typeof customer.savedProviders[0]);
    }
    await customer.save();
    res.json({ success: true, savedProviders: customer.savedProviders });
  } catch (err) {
    next(err);
  }
});

router.post('/subscriptions', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        planType: z.enum([
          'prime_membership',
          'amc_electrical',
          'amc_plumbing',
          'amc_ac',
          'amc_complete_home',
          'weekly_cleaning',
          'monthly_cleaning',
          'regular_gardening',
          'scheduled_maintenance',
        ]),
        city: z.string().default('Bengaluru'),
      })
      .parse(req.body);

    const planCatalog: Record<string, { title: string; frequency: 'weekly' | 'monthly' | 'annual'; price: number; days: number }> = {
      prime_membership: { title: 'DWELLORA Prime Membership', frequency: 'annual', price: 999, days: 365 },
      amc_electrical: { title: 'Annual Electrical Maintenance Plan', frequency: 'annual', price: 2499, days: 365 },
      amc_plumbing: { title: 'Annual Plumbing Maintenance Plan', frequency: 'annual', price: 2499, days: 365 },
      amc_ac: { title: 'Annual AC Maintenance Plan', frequency: 'annual', price: 1999, days: 365 },
      amc_complete_home: { title: 'Complete Home AMC Plan', frequency: 'annual', price: 4999, days: 365 },
      weekly_cleaning: { title: 'Weekly Deep Cleaning Subscription', frequency: 'weekly', price: 2999, days: 30 },
      monthly_cleaning: { title: 'Monthly Home Cleaning Subscription', frequency: 'monthly', price: 1499, days: 30 },
      regular_gardening: { title: 'Regular Gardening Care Plan', frequency: 'monthly', price: 1999, days: 30 },
      scheduled_maintenance: { title: 'Scheduled Property Maintenance', frequency: 'monthly', price: 2499, days: 30 },
    };

    const plan = planCatalog[data.planType];
    const subscription = await Subscription.create({
      userId: req.user!.userId,
      planType: data.planType,
      title: plan.title,
      frequency: plan.frequency,
      priceINR: plan.price,
      city: data.city,
      nextScheduledDate: new Date(Date.now() + 7 * 86400000),
      expiresAt: new Date(Date.now() + plan.days * 86400000),
    });

    if (data.planType === 'prime_membership') {
      await Customer.findOneAndUpdate(
        { userId: req.user!.userId },
        {
          primeMembership: {
            active: true,
            planName: plan.title,
            startedAt: new Date(),
            expiresAt: subscription.expiresAt,
            discountPercent: 10,
          },
        }
      );
    }

    await Transaction.create({
      userId: req.user!.userId,
      type: 'payment',
      direction: 'debit',
      amountINR: plan.price,
      description: `Subscribed to ${plan.title}`,
      referenceId: `SUB-${Date.now()}`,
    });

    res.status(201).json({ success: true, subscription });
  } catch (err) {
    next(err);
  }
});

router.get('/support', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const tickets = await SupportTicket.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, tickets });
  } catch (err) {
    next(err);
  }
});

router.post('/support', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        bookingId: z.string().optional(),
        subject: z.string().min(4),
        category: z
          .enum(['booking_issue', 'payment_issue', 'provider_complaint', 'refund', 'safety_emergency', 'general'])
          .default('general'),
        priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
        description: z.string().min(10),
      })
      .parse(req.body);

    const ticket = await SupportTicket.create({
      ticketNumber: `TKT-${Date.now().toString().slice(-6)}`,
      userId: req.user!.userId,
      ...data,
    });
    res.status(201).json({ success: true, ticket });
  } catch (err) {
    next(err);
  }
});

router.patch('/notifications/read-all', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    await Notification.updateMany({ userId: req.user!.userId, isRead: false }, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
