import { Response, Router } from 'express';
import { z } from 'zod';
import { authenticate, AuthenticatedRequest, authorizeRoles } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { uploadMiddleware } from '../middleware/upload';
import {
  Booking,
  BookingStatus,
  Coupon,
  Customer,
  Invoice,
  Message,
  Provider,
  Quotation,
  Review,
  Service,
  ServiceArea,
  Transaction,
} from '../models';
import { dispatchNotification, logAudit } from '../services/auditService';
import { uploadMediaFile } from '../services/integrationService';
import { calculateBookingEstimate } from '../services/pricingService';

const router = Router();

const createBookingSchema = z.object({
  serviceId: z.string(),
  propertyType: z
    .enum(['Home', 'Apartment', 'Villa', 'Office', 'Shop', 'Commercial property', 'Society', 'Event venue'])
    .default('Home'),
  address: z.object({
    label: z.string().min(1),
    line1: z.string().min(4),
    line2: z.string().optional(),
    landmark: z.string().optional(),
    city: z.string().min(2),
    state: z.string().min(2),
    pinCode: z.string().min(5),
    lat: z.number().optional(),
    lng: z.number().optional(),
  }),
  problemDescription: z.string().min(5),
  mediaAttachments: z
    .array(z.object({ url: z.string(), type: z.enum(['image', 'video']) }))
    .optional()
    .default([]),
  scheduledDate: z.string(),
  timeSlot: z.string().min(3),
  assignmentMode: z.enum(['manual', 'automatic']).default('automatic'),
  providerId: z.string().optional(),
  quantity: z.number().min(1).optional().default(1),
  isEmergency: z.boolean().optional().default(false),
  couponCode: z.string().optional(),
  paymentMethod: z.enum(['upi', 'card', 'netbanking', 'wallet', 'cod', 'razorpay']).default('razorpay'),
});

router.post('/estimate', async (req, res, next) => {
  try {
    const schema = z.object({
      serviceId: z.string(),
      quantity: z.number().min(1).optional().default(1),
      isEmergency: z.boolean().optional().default(false),
      couponCode: z.string().optional(),
      userId: z.string().optional(),
    });
    const body = schema.parse(req.body);
    const service = await Service.findById(body.serviceId);
    if (!service) throw new AppError('Service not found', 404);

    const estimate = await calculateBookingEstimate({
      service,
      quantity: body.quantity,
      isEmergency: body.isEmergency,
      couponCode: body.couponCode,
      userId: body.userId,
    });

    res.json({ success: true, estimate });
  } catch (err) {
    next(err);
  }
});

router.post('/upload-media', authenticate, uploadMiddleware.array('files', 5), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const files = (req.files as Express.Multer.File[]) || [];
    const uploaded = [];
    for (const f of files) {
      const result = await uploadMediaFile(f.path, f.filename);
      uploaded.push({
        url: result.url,
        type: f.mimetype.startsWith('video/') ? 'video' : 'image',
        storage: result.storage,
      });
    }
    res.json({ success: true, files: uploaded });
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticate, authorizeRoles('customer', 'corporate', 'admin'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = createBookingSchema.parse(req.body);
    const service = await Service.findById(data.serviceId);
    if (!service || !service.isActive) throw new AppError('Selected service is not available.', 404);

    const area = await ServiceArea.findOne({ city: data.address.city, isActive: true });
    if (!area || !service.availableCities.includes(data.address.city)) {
      throw new AppError(`Service is not currently available in ${data.address.city}.`, 400);
    }

    let assignedProvider = null;
    if (data.assignmentMode === 'manual' && data.providerId) {
      assignedProvider = await Provider.findOne({
        _id: data.providerId,
        serviceCities: data.address.city,
        isAvailable: true,
        verificationStatus: { $ne: 'suspended' },
      });
      if (!assignedProvider) throw new AppError('Selected professional is not available in this city.', 400);
    } else {
      assignedProvider = await Provider.findOne({
        categories: service.categoryId,
        serviceCities: data.address.city,
        isAvailable: true,
        verificationStatus: { $ne: 'suspended' },
      }).sort({ ratingAverage: -1, performanceScore: -1 });
    }

    const estimate = await calculateBookingEstimate({
      service,
      quantity: data.quantity,
      isEmergency: data.isEmergency,
      couponCode: data.couponCode,
      userId: req.user!.userId,
    });

    let initialPaymentStatus: 'unpaid' | 'pending' | 'paid' = 'unpaid';
    let initialStatus: BookingStatus = assignedProvider ? 'Professional Assigned' : 'Pending';

    if (data.paymentMethod === 'wallet') {
      const customer = await Customer.findOne({ userId: req.user!.userId });
      if (!customer || customer.walletBalance < estimate.finalAmount) {
        throw new AppError('Insufficient DWELLORA Wallet balance.', 400);
      }
      customer.walletBalance -= estimate.finalAmount;
      await customer.save();
      initialPaymentStatus = 'paid';
      initialStatus = assignedProvider ? 'Professional Assigned' : 'Confirmed';
    } else if (data.paymentMethod === 'cod') {
      initialPaymentStatus = 'pending';
      initialStatus = assignedProvider ? 'Professional Assigned' : 'Confirmed';
    }

    const bookingNumber = `DW-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const booking = await Booking.create({
      bookingNumber,
      customerId: req.user!.userId,
      serviceId: service._id,
      categoryId: service.categoryId,
      providerId: assignedProvider?._id,
      assignmentMode: data.assignmentMode,
      propertyType: data.propertyType,
      addressSnapshot: data.address,
      problemDescription: data.problemDescription,
      mediaAttachments: data.mediaAttachments,
      scheduledDate: new Date(data.scheduledDate),
      timeSlot: data.timeSlot,
      isEmergency: data.isEmergency,
      pricingBreakdown: {
        pricingModel: estimate.pricingModel,
        basePrice: estimate.basePrice,
        labourCharges: estimate.labourCharges,
        materialCharges: estimate.materialCharges,
        additionalWorkCharges: estimate.additionalWorkCharges,
        emergencyFee: estimate.emergencyFee,
        applicableTaxes: estimate.applicableTaxes,
        platformCharges: estimate.platformCharges,
        discountAmount: estimate.discountAmount,
        finalAmount: estimate.finalAmount,
        couponCode: estimate.couponApplied,
      },
      paymentMethod: data.paymentMethod,
      paymentStatus: initialPaymentStatus,
      status: initialStatus,
      statusHistory: [
        {
          status: initialStatus,
          changedBy: req.user!.userId,
          note: assignedProvider ? `Assigned to ${assignedProvider.businessName}` : 'Booking created and queued for assignment',
          timestamp: new Date(),
        },
      ],
    });

    if (estimate.couponApplied) {
      await Coupon.findOneAndUpdate({ code: estimate.couponApplied }, { $inc: { usedCount: 1 } });
    }

    if (data.paymentMethod === 'wallet') {
      await Transaction.create({
        userId: req.user!.userId,
        bookingId: booking._id,
        type: 'wallet_debit',
        direction: 'debit',
        amountINR: estimate.finalAmount,
        description: `Wallet payment for booking ${booking.bookingNumber}`,
        referenceId: `WLT-${booking.bookingNumber}`,
      });
    }

    // Generate GST Invoice record
    const subtotal = estimate.basePrice + estimate.labourCharges + estimate.materialCharges + estimate.emergencyFee;
    const halfTax = Math.round(estimate.applicableTaxes / 2);
    await Invoice.create({
      invoiceNumber: `INV-${booking.bookingNumber}`,
      bookingId: booking._id,
      userId: req.user!.userId,
      customerName: req.user!.email,
      billingAddress: `${data.address.line1}, ${data.address.city} - ${data.address.pinCode}`,
      lineItems: [
        {
          description: `${service.name} (${service.requiresInspection ? 'Inspection / Base' : 'Service'})`,
          quantity: data.quantity,
          unitPriceINR: estimate.basePrice / Math.max(1, data.quantity),
          totalINR: estimate.basePrice,
        },
      ],
      subtotalINR: subtotal,
      cgstINR: halfTax,
      sgstINR: estimate.applicableTaxes - halfTax,
      platformChargeINR: estimate.platformCharges,
      discountINR: estimate.discountAmount,
      totalAmountINR: estimate.finalAmount,
      status: initialPaymentStatus === 'paid' ? 'paid' : 'issued',
    });

    await dispatchNotification({
      userId: req.user!.userId,
      category: 'booking',
      title: `Booking ${booking.bookingNumber} Created`,
      message: `Your ${service.name} appointment is scheduled for ${data.timeSlot}. Status: ${initialStatus}.`,
      actionUrl: `/customer/bookings`,
      sendEmail: true,
    });

    if (assignedProvider) {
      await dispatchNotification({
        userId: assignedProvider.userId,
        category: 'booking',
        title: `New Booking Assignment (${booking.bookingNumber})`,
        message: `${service.name} requested in ${data.address.city} for ${data.timeSlot}.`,
        actionUrl: `/provider/bookings`,
        sendEmail: true,
      });
    }

    await logAudit({
      actorId: req.user!.userId,
      actorRole: req.user!.role,
      action: 'BOOKING_CREATED',
      targetCollection: 'Bookings',
      targetId: String(booking._id),
      details: { bookingNumber: booking.bookingNumber, finalAmount: estimate.finalAmount },
    });

    res.status(201).json({ success: true, booking });
  } catch (err) {
    next(err);
  }
});

router.get('/', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const filter: Record<string, unknown> = {};
    if (req.user!.role === 'customer' || req.user!.role === 'corporate') {
      filter.customerId = req.user!.userId;
    } else if (req.user!.role === 'provider') {
      const prov = await Provider.findOne({ userId: req.user!.userId });
      if (!prov) throw new AppError('Provider profile not found', 404);
      filter.providerId = prov._id;
    }
    if (req.query.status) filter.status = String(req.query.status);

    const bookings = await Booking.find(filter)
      .populate('serviceId', 'name slug pricingModel imageUrl requiresInspection')
      .populate('categoryId', 'name slug')
      .populate({ path: 'providerId', select: 'businessName ratingAverage verificationStatus isSampleData userId', populate: { path: 'userId', select: 'fullName mobile' } })
      .populate('customerId', 'fullName mobile email')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('serviceId')
      .populate('categoryId', 'name slug')
      .populate({ path: 'providerId', populate: { path: 'userId', select: 'fullName mobile' } })
      .populate('customerId', 'fullName mobile email');
    if (!booking) throw new AppError('Booking not found', 404);

    const messages = await Message.find({ bookingId: booking._id }).sort({ createdAt: 1 }).lean();
    res.json({ success: true, booking, messages });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const schema = z.object({
      status: z.enum([
        'Confirmed',
        'Professional Assigned',
        'Accepted',
        'On The Way',
        'Arrived',
        'Service Started',
        'Completed',
        'Cancelled',
        'Refund Initiated',
        'Refunded',
      ]),
      note: z.string().optional(),
    });
    const { status, note } = schema.parse(req.body);

    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new AppError('Booking not found', 404);

    booking.status = status;
    booking.statusHistory.push({
      status,
      changedBy: req.user!.userId as unknown as typeof booking.customerId,
      note,
      timestamp: new Date(),
    });
    if (status === 'Completed') {
      booking.completedAt = new Date();
      if (booking.paymentMethod === 'cod') booking.paymentStatus = 'paid';
      if (booking.providerId) {
        const providerShare = Math.round(booking.pricingBreakdown.finalAmount * 0.85);
        await Provider.findByIdAndUpdate(booking.providerId, {
          $inc: { completedBookingsCount: 1, totalEarnings: providerShare, pendingPayout: providerShare },
        });
      }
    }
    if (status === 'Cancelled') {
      booking.cancelledAt = new Date();
      booking.cancellationReason = note || 'Cancelled by user';
    }
    await booking.save();

    await dispatchNotification({
      userId: booking.customerId,
      category: 'booking',
      title: `Booking ${booking.bookingNumber} Update`,
      message: `Status updated to: ${status}${note ? ` (${note})` : ''}.`,
      actionUrl: '/customer/bookings',
    });

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/reschedule', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { scheduledDate, timeSlot } = z
      .object({ scheduledDate: z.string(), timeSlot: z.string().min(3) })
      .parse(req.body);

    const booking = await Booking.findOne({ _id: req.params.id, customerId: req.user!.userId });
    if (!booking) throw new AppError('Booking not found', 404);
    if (['Completed', 'Cancelled'].includes(booking.status)) {
      throw new AppError('Completed or cancelled bookings cannot be rescheduled.', 400);
    }

    booking.scheduledDate = new Date(scheduledDate);
    booking.timeSlot = timeSlot;
    booking.statusHistory.push({
      status: booking.status,
      changedBy: req.user!.userId as unknown as typeof booking.customerId,
      note: `Rescheduled to ${scheduledDate} (${timeSlot})`,
      timestamp: new Date(),
    });
    await booking.save();
    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
});

// Provider requests additional charges; Customer MUST approve before added to final bill (Prompt Sec 7)
router.post('/:id/additional-charges', authenticate, authorizeRoles('provider', 'admin'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { description, category, amountINR } = z
      .object({
        description: z.string().min(3),
        category: z.enum(['labour', 'material', 'additional_work']),
        amountINR: z.number().min(1),
      })
      .parse(req.body);

    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new AppError('Booking not found', 404);

    booking.additionalCharges.push({
      description,
      category,
      amountINR,
      customerApproved: false,
      requestedAt: new Date(),
    });
    await booking.save();

    await dispatchNotification({
      userId: booking.customerId,
      category: 'booking',
      title: `Additional Charge Approval Needed (${booking.bookingNumber})`,
      message: `Provider requested ₹${amountINR} for "${description}". Please review and approve before billing.`,
      actionUrl: '/customer/bookings',
    });

    res.status(201).json({ success: true, booking });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/additional-charges/:chargeId/approve', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, customerId: req.user!.userId });
    if (!booking) throw new AppError('Booking not found', 404);

    const charge = booking.additionalCharges.find((c) => String(c._id) === req.params.chargeId);
    if (!charge) throw new AppError('Charge item not found', 404);
    if (charge.customerApproved) {
      res.json({ success: true, booking });
      return;
    }

    charge.customerApproved = true;
    charge.approvedAt = new Date();
    if (charge.category === 'labour') booking.pricingBreakdown.labourCharges += charge.amountINR;
    else if (charge.category === 'material') booking.pricingBreakdown.materialCharges += charge.amountINR;
    else booking.pricingBreakdown.additionalWorkCharges += charge.amountINR;

    const addedTax = Math.round(charge.amountINR * 0.18);
    booking.pricingBreakdown.applicableTaxes += addedTax;
    booking.pricingBreakdown.finalAmount += charge.amountINR + addedTax;
    await booking.save();

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
});

// In-platform customer-provider messaging
router.post('/:id/messages', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { content } = z.object({ content: z.string().min(1).max(2000) }).parse(req.body);
    const booking = await Booking.findById(req.params.id).populate('providerId', 'userId');
    if (!booking) throw new AppError('Booking not found', 404);

    const providerUser = (booking.providerId as unknown as { userId?: string })?.userId;
    const receiverId = String(booking.customerId) === req.user!.userId ? providerUser || booking.customerId : booking.customerId;

    const msg = await Message.create({
      bookingId: booking._id,
      senderId: req.user!.userId,
      receiverId,
      senderRole: req.user!.role,
      content,
    });
    res.status(201).json({ success: true, message: msg });
  } catch (err) {
    next(err);
  }
});

// Verified booking review
router.post('/:id/review', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { rating, comment } = z.object({ rating: z.number().min(1).max(5), comment: z.string().min(5).max(1200) }).parse(req.body);
    const booking = await Booking.findOne({ _id: req.params.id, customerId: req.user!.userId });
    if (!booking) throw new AppError('Booking not found', 404);
    if (booking.status !== 'Completed') throw new AppError('You can only review completed services.', 400);

    const review = await Review.create({
      bookingId: booking._id,
      customerId: req.user!.userId,
      providerId: booking.providerId,
      serviceId: booking.serviceId,
      rating,
      comment,
      isVerifiedBooking: true,
    });

    if (booking.providerId) {
      const stats = await Review.aggregate([
        { $match: { providerId: booking.providerId } },
        { $group: { _id: '$providerId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]);
      if (stats[0]) {
        await Provider.findByIdAndUpdate(booking.providerId, {
          ratingAverage: Math.round(stats[0].avg * 10) / 10,
          ratingCount: stats[0].count,
        });
      }
    }

    res.status(201).json({ success: true, review });
  } catch (err) {
    next(err);
  }
});

// Custom Quotations System (Prompt Sec 7 & 19.7)
router.post('/quotations', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const schema = z.object({
      serviceId: z.string(),
      city: z.string().min(2),
      propertyType: z.string().default('Home'),
      projectTitle: z.string().min(4),
      requirements: z.string().min(10),
      areaSqft: z.number().optional(),
      attachmentUrls: z.array(z.string()).optional().default([]),
      inspectionPreferredDate: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const quotationNumber = `QT-${Date.now().toString().slice(-6)}`;
    const quotation = await Quotation.create({
      quotationNumber,
      customerId: req.user!.userId,
      serviceId: data.serviceId,
      city: data.city,
      propertyType: data.propertyType,
      projectTitle: data.projectTitle,
      requirements: data.requirements,
      areaSqft: data.areaSqft,
      attachmentUrls: data.attachmentUrls,
      inspectionPreferredDate: data.inspectionPreferredDate ? new Date(data.inspectionPreferredDate) : undefined,
      status: 'open',
    });
    res.status(201).json({ success: true, quotation });
  } catch (err) {
    next(err);
  }
});

router.get('/quotations/list', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const filter: Record<string, unknown> = {};
    if (req.user!.role === 'customer' || req.user!.role === 'corporate') filter.customerId = req.user!.userId;
    const quotations = await Quotation.find(filter).populate('serviceId', 'name slug').sort({ createdAt: -1 }).lean();
    res.json({ success: true, quotations });
  } catch (err) {
    next(err);
  }
});

router.post('/quotations/:id/offers', authenticate, authorizeRoles('provider', 'agency', 'admin'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        quotedAmountINR: z.number().min(100),
        labourEstimateINR: z.number().min(0).default(0),
        materialEstimateINR: z.number().min(0).default(0),
        estimatedDays: z.number().min(1).default(1),
        scopeNotes: z.string().min(5),
      })
      .parse(req.body);

    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) throw new AppError('Quotation request not found', 404);

    const provider = await Provider.findOne({ userId: req.user!.userId });
    quotation.offers.push({
      providerId: provider?._id,
      providerName: provider?.businessName || req.user!.email,
      quotedAmountINR: data.quotedAmountINR,
      labourEstimateINR: data.labourEstimateINR,
      materialEstimateINR: data.materialEstimateINR,
      estimatedDays: data.estimatedDays,
      scopeNotes: data.scopeNotes,
      validUntil: new Date(Date.now() + 14 * 86400000),
      status: 'pending',
      createdAt: new Date(),
    });
    quotation.status = 'quotes_received';
    await quotation.save();
    res.status(201).json({ success: true, quotation });
  } catch (err) {
    next(err);
  }
});

router.patch('/quotations/:id/offers/:offerId/decision', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { decision } = z.object({ decision: z.enum(['accepted', 'rejected']) }).parse(req.body);
    const quotation = await Quotation.findOne({ _id: req.params.id, customerId: req.user!.userId });
    if (!quotation) throw new AppError('Quotation not found', 404);

    const offer = quotation.offers.find((o) => String(o._id) === req.params.offerId);
    if (!offer) throw new AppError('Offer not found', 404);
    offer.status = decision;
    if (decision === 'accepted') {
      quotation.status = 'accepted';
      quotation.acceptedOfferId = offer._id;
    }
    await quotation.save();
    res.json({ success: true, quotation });
  } catch (err) {
    next(err);
  }
});

export default router;
