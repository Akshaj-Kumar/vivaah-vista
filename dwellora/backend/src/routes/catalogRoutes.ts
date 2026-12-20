import { Request, Response, Router } from 'express';
import { z } from 'zod';
import { integrationStatus } from '../config/env';
import {
  Category,
  Coupon,
  PlatformSetting,
  Provider,
  Review,
  Service,
  ServiceArea,
} from '../models';

const router = Router();

router.get('/health/integrations', (_req: Request, res: Response) => {
  res.json({ success: true, integrations: integrationStatus });
});

router.get('/categories', async (_req: Request, res: Response, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean();
    const counts = await Service.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    res.json({
      success: true,
      categories: categories.map((c) => ({ ...c, serviceCount: countMap.get(String(c._id)) || 0 })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/cities', async (_req: Request, res: Response, next) => {
  try {
    const cities = await ServiceArea.find({ isActive: true }).sort({ city: 1 }).lean();
    res.json({ success: true, cities });
  } catch (err) {
    next(err);
  }
});

router.get('/location/check', async (req: Request, res: Response, next) => {
  try {
    const city = String(req.query.city || '').trim();
    const pinCode = String(req.query.pinCode || '').trim();

    const query: Record<string, unknown> = { isActive: true };
    if (pinCode) query.pinCodes = pinCode;
    else if (city) query.city = new RegExp(`^${city}$`, 'i');

    const area = await ServiceArea.findOne(query).lean();
    if (!area) {
      res.json({
        success: true,
        available: false,
        message: 'Service is not yet active in this location. Request city expansion from our team.',
      });
      return;
    }

    const activeProviders = await Provider.countDocuments({
      serviceCities: area.city,
      isAvailable: true,
      verificationStatus: { $ne: 'suspended' },
    });

    res.json({
      success: true,
      available: activeProviders > 0,
      area,
      availableProvidersCount: activeProviders,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/services', async (req: Request, res: Response, next) => {
  try {
    const category = req.query.category ? String(req.query.category) : undefined;
    const city = req.query.city ? String(req.query.city) : undefined;
    const search = req.query.search ? String(req.query.search).trim() : undefined;
    const emergency = req.query.emergency === 'true';
    const mostBooked = req.query.mostBooked === 'true';
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 24)));

    const filter: Record<string, unknown> = { isActive: true };
    if (category) filter.categorySlug = category;
    if (city) {
      // Strictly check city availability (Prompt Sec 13: "Do not show a service as available unless the service and provider are actually available in that location.")
      const providersInCity = await Provider.find({
        serviceCities: city,
        isAvailable: true,
        verificationStatus: { $in: ['verified', 'pending', 'under_review'] },
      }).distinct('categories');

      const serviceArea = await ServiceArea.findOne({ city, isActive: true });
      if (!serviceArea || providersInCity.length === 0) {
        res.json({
          success: true,
          services: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
          locationWarning: `No active providers currently serving ${city}.`,
        });
        return;
      }
      filter.availableCities = city;
    }
    if (emergency) filter.supportsEmergency = true;
    if (mostBooked) filter.isMostBooked = true;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { shortDescription: new RegExp(search, 'i') },
        { categorySlug: new RegExp(search, 'i') },
      ];
    }

    const [services, total] = await Promise.all([
      Service.find(filter)
        .populate('categoryId', 'name slug code iconName')
        .sort({ isMostBooked: -1, isFeatured: -1, name: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Service.countDocuments(filter),
    ]);

    res.json({
      success: true,
      services,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/services/:slug', async (req: Request, res: Response, next) => {
  try {
    const city = req.query.city ? String(req.query.city) : undefined;
    const service = await Service.findOne({ slug: req.params.slug, isActive: true })
      .populate('categoryId', 'name slug code complianceNote')
      .lean();

    if (!service) {
      res.status(404).json({ success: false, message: 'Service not found' });
      return;
    }

    const providerFilter: Record<string, unknown> = {
      categories: service.categoryId._id,
      isAvailable: true,
      verificationStatus: { $ne: 'suspended' },
    };
    if (city) providerFilter.serviceCities = city;

    const providers = await Provider.find(providerFilter)
      .populate('userId', 'fullName')
      .select('businessName experienceYears skills serviceCities ratingAverage ratingCount verificationStatus backgroundChecked isSampleData completedBookingsCount emergencyAvailable')
      .limit(12)
      .lean();

    const reviews = await Review.find({ serviceId: service._id, isPublished: true })
      .populate('customerId', 'fullName')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.json({
      success: true,
      service,
      availableInSelectedCity: city ? service.availableCities.includes(city) && providers.length > 0 : providers.length > 0,
      providers,
      reviews,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/homepage', async (req: Request, res: Response, next) => {
  try {
    const city = String(req.query.city || 'Bengaluru');
    const [categories, mostBooked, emergencyServices, coupons, reviews, cities, providers, settings] = await Promise.all([
      Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
      Service.find({ isActive: true, isMostBooked: true }).limit(8).populate('categoryId', 'name slug').lean(),
      Service.find({ isActive: true, supportsEmergency: true }).limit(6).lean(),
      Coupon.find({ isActive: true, validUntil: { $gte: new Date() } }).limit(6).lean(),
      Review.find({ isPublished: true }).populate('customerId', 'fullName').populate('serviceId', 'name slug').sort({ createdAt: -1 }).limit(6).lean(),
      ServiceArea.find({ isActive: true }).sort({ city: 1 }).lean(),
      Provider.find({ isAvailable: true, serviceCities: city, verificationStatus: { $ne: 'suspended' } })
        .populate('userId', 'fullName')
        .populate('categories', 'name slug')
        .limit(6)
        .lean(),
      PlatformSetting.findOne({ key: 'global' }).lean(),
    ]);

    res.json({
      success: true,
      categories,
      mostBooked,
      emergencyServices,
      coupons,
      reviews,
      cities,
      providers,
      banners: settings?.banners || [],
      campaigns: settings?.promotionalCampaigns || [],
    });
  } catch (err) {
    next(err);
  }
});

router.get('/coupons', async (_req: Request, res: Response, next) => {
  try {
    const coupons = await Coupon.find({ isActive: true, validUntil: { $gte: new Date() } }).lean();
    res.json({ success: true, coupons });
  } catch (err) {
    next(err);
  }
});

router.post('/newsletter', async (req: Request, res: Response, next) => {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    await PlatformSetting.findOneAndUpdate(
      { key: 'global' },
      { $addToSet: { newsletterSubscribers: { email: email.toLowerCase(), subscribedAt: new Date() } } },
      { upsert: true }
    );
    res.json({ success: true, message: 'Subscribed to DWELLORA seasonal care updates.' });
  } catch (err) {
    next(err);
  }
});

export default router;
