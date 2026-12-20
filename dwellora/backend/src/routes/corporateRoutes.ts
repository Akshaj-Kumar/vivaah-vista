import { Response, Router } from 'express';
import { z } from 'zod';
import { authenticate, AuthenticatedRequest, authorizeRoles } from '../middleware/auth';
import { Booking, Contract, Customer, Invoice, Quotation } from '../models';

const router = Router();
router.use(authenticate, authorizeRoles('corporate', 'customer', 'admin'));

router.get('/dashboard', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const userId = req.user!.userId;
    const [customer, contracts, bookings, quotations, invoices] = await Promise.all([
      Customer.findOne({ userId }).lean(),
      Contract.find({ clientId: userId }).populate('agencyId', 'companyName psaraLicense').sort({ createdAt: -1 }).lean(),
      Booking.find({ customerId: userId }).populate('serviceId', 'name slug').sort({ createdAt: -1 }).limit(20).lean(),
      Quotation.find({ customerId: userId }).populate('serviceId', 'name slug').sort({ createdAt: -1 }).lean(),
      Invoice.find({ userId }).sort({ createdAt: -1 }).lean(),
    ]);

    res.json({
      success: true,
      corporateProfile: customer?.corporateProfile || null,
      contracts,
      bookings,
      quotations,
      invoices,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/bulk-request', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        companyName: z.string().min(2),
        companyType: z.string().min(2),
        gstNumber: z.string().optional(),
        serviceType: z.enum([
          'corporate_amc',
          'facility_management',
          'security_full_team',
          'property_management',
        ]),
        title: z.string().min(4),
        propertyAddress: z.string().min(5),
        city: z.string().min(2),
        staffOrUnitCount: z.number().min(1).default(5),
        monthlyBudgetINR: z.number().min(5000).default(50000),
      })
      .parse(req.body);

    await Customer.findOneAndUpdate(
      { userId: req.user!.userId },
      {
        corporateProfile: {
          companyName: data.companyName,
          companyType: data.companyType,
          gstNumber: data.gstNumber,
          dedicatedAccountManager: 'Assigned upon SLA review',
          slaTier: 'Enterprise SLA (4-Hr Response)',
        },
      }
    );

    const contract = await Contract.create({
      contractNumber: `DW-B2B-${Date.now().toString().slice(-6)}`,
      clientId: req.user!.userId,
      contractType: data.serviceType,
      title: data.title,
      propertyAddress: data.propertyAddress,
      city: data.city,
      guardCount: data.staffOrUnitCount,
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 86400000),
      monthlyBillingINR: data.monthlyBudgetINR,
      status: 'pending_approval',
    });

    res.status(201).json({ success: true, contract });
  } catch (err) {
    next(err);
  }
});

export default router;
