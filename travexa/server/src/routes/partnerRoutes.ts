import { Router, Response } from 'express';
import { Partner, PartnerService, BookingItem, Review, User, Notification } from '../models';
import { AuthRequest, protect, authorizeRoles } from '../middleware/auth';
import { logAudit } from '../middleware/security';

const router = Router();

// Register as a Travel Partner (upgrades or links user account to pending partner profile)
router.post('/register', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await Partner.findOne({ userId: req.user!._id });
    if (existing) {
      res.status(409).json({ success: false, message: 'Partner profile already registered for this account.', data: existing });
      return;
    }

    const {
      businessName,
      partnerType,
      registrationNumber,
      gstin,
      panNumber,
      contactPerson,
      contactEmail,
      contactPhone,
      city,
      country,
      description,
      documents,
      bankDetails,
    } = req.body;

    const partner = await Partner.create({
      userId: req.user!._id,
      businessName,
      partnerType,
      registrationNumber,
      gstin,
      panNumber,
      contactPerson: contactPerson || req.user!.name,
      contactEmail: contactEmail || req.user!.email,
      contactPhone: contactPhone || req.user!.phone || '+91-9000000000',
      city,
      country: country || 'India',
      description,
      documents: documents || [{ name: 'Business Registration Certificate', url: '/uploads/sample-doc.pdf', verified: false }],
      bankDetails,
      verificationStatus: 'pending',
    });

    if (req.user!.role === 'customer') {
      await User.findByIdAndUpdate(req.user!._id, { role: 'travel_partner' });
    }

    await Notification.create({
      userId: req.user!._id,
      title: 'Partner Application Submitted',
      message: `${businessName} has been submitted for TRAVEXA verification. Services become publicly bookable after Admin approval.`,
      category: 'system',
      link: '/partner/dashboard',
    });

    await logAudit(req, 'PARTNER_REGISTERED', 'Partner', String(partner._id), { businessName });
    res.status(201).json({ success: true, message: 'Partner application submitted for Admin approval.', data: partner });
  } catch (err) {
    res.status(400).json({ success: false, message: (err as Error).message });
  }
});

router.get('/me', protect, authorizeRoles('travel_partner', 'admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  const partner = await Partner.findOne({ userId: req.user!._id });
  if (!partner) {
    res.status(404).json({ success: false, message: 'No partner profile found. Please register first.' });
    return;
  }

  const services = await PartnerService.find({ partnerId: partner._id }).sort({ createdAt: -1 });
  const bookings = await BookingItem.find({ supplierName: partner.businessName }).sort({ createdAt: -1 }).limit(30);
  const reviews = await Review.find({ serviceTitle: { $in: services.map((s) => s.title) } }).limit(20);

  res.json({
    success: true,
    data: {
      partner,
      services,
      bookings,
      reviews,
      settlementSummary: {
        grossRevenue: partner.totalEarnings,
        commissionPercent: partner.commissionPercent,
        netPayable: Math.round(partner.totalEarnings * (1 - partner.commissionPercent / 100)),
        pendingSettlement: partner.pendingSettlement,
      },
    },
  });
});

router.put('/me', protect, authorizeRoles('travel_partner', 'admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  const partner = await Partner.findOneAndUpdate({ userId: req.user!._id }, req.body, { new: true });
  res.json({ success: true, data: partner });
});

router.get('/services', protect, authorizeRoles('travel_partner', 'admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  const partner = await Partner.findOne({ userId: req.user!._id });
  if (!partner) {
    res.status(404).json({ success: false, message: 'Partner profile not found.' });
    return;
  }
  const services = await PartnerService.find({ partnerId: partner._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: services });
});

router.post('/services', protect, authorizeRoles('travel_partner', 'admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  const partner = await Partner.findOne({ userId: req.user!._id });
  if (!partner) {
    res.status(404).json({ success: false, message: 'Partner profile not found.' });
    return;
  }
  const service = await PartnerService.create({
    ...req.body,
    partnerId: partner._id,
    approvalStatus: partner.verificationStatus === 'approved' ? 'approved' : 'pending',
  });
  res.status(201).json({
    success: true,
    message:
      partner.verificationStatus === 'approved'
        ? 'Service listing published.'
        : 'Service saved. It will become publicly bookable once your Partner account is approved by Admin.',
    data: service,
  });
});

router.put('/services/:id', protect, authorizeRoles('travel_partner', 'admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  const partner = await Partner.findOne({ userId: req.user!._id });
  const service = await PartnerService.findOneAndUpdate(
    { _id: req.params.id, partnerId: partner?._id },
    req.body,
    { new: true }
  );
  res.json({ success: true, data: service });
});

router.delete('/services/:id', protect, authorizeRoles('travel_partner', 'admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  const partner = await Partner.findOne({ userId: req.user!._id });
  await PartnerService.findOneAndDelete({ _id: req.params.id, partnerId: partner?._id });
  res.json({ success: true, message: 'Partner service deleted.' });
});

export default router;
