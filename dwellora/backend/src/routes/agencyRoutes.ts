import { Response, Router } from 'express';
import { z } from 'zod';
import { authenticate, AuthenticatedRequest, authorizeRoles } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { Agency, Contract, SecurityPersonnel, StaffAttendance } from '../models';
import { dispatchNotification } from '../services/auditService';

const router = Router();

// Public list of security agencies (verified vs sample clearly marked)
router.get('/public/list', async (_req, res, next) => {
  try {
    const agencies = await Agency.find({ verificationStatus: { $ne: 'suspended' } })
      .select('companyName agencyType psaraLicense serviceCities serviceAreas staffCount ratingAverage verificationStatus isSampleData description')
      .lean();
    res.json({ success: true, agencies });
  } catch (err) {
    next(err);
  }
});

// Authenticated customers/corporates can request a security contract
router.post('/contracts/request', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        agencyId: z.string().optional(),
        contractType: z.enum([
          'security_single_guard',
          'security_multiple_guards',
          'security_full_team',
          'security_event',
          'security_monthly',
          'security_long_term',
          'corporate_amc',
          'facility_management',
          'property_management',
        ]),
        title: z.string().min(4),
        propertyAddress: z.string().min(5),
        city: z.string().min(2),
        guardCount: z.number().min(1).default(1),
        shiftType: z.enum(['8_hour', '12_hour', '24_hour', 'event']).default('12_hour'),
        armedRequired: z.boolean().default(false),
        psaraAgreementAccepted: z.boolean().refine((v) => v === true, 'PSARA service agreement must be accepted'),
        startDate: z.string(),
        endDate: z.string(),
        monthlyBillingINR: z.number().min(1000),
      })
      .parse(req.body);

    let targetAgencyId = data.agencyId;
    if (!targetAgencyId) {
      const firstAgency = await Agency.findOne({ serviceCities: data.city, verificationStatus: { $ne: 'suspended' } });
      targetAgencyId = firstAgency ? String(firstAgency._id) : undefined;
    }

    const contract = await Contract.create({
      contractNumber: `DW-CON-${Date.now().toString().slice(-6)}`,
      clientId: req.user!.userId,
      agencyId: targetAgencyId,
      contractType: data.contractType,
      title: data.title,
      propertyAddress: data.propertyAddress,
      city: data.city,
      guardCount: data.guardCount,
      shiftType: data.shiftType,
      armedRequired: data.armedRequired,
      psaraAgreementAccepted: data.psaraAgreementAccepted,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      monthlyBillingINR: data.monthlyBillingINR,
      status: 'pending_approval',
    });

    res.status(201).json({ success: true, contract });
  } catch (err) {
    next(err);
  }
});

// Client emergency replacement request
router.post('/contracts/:contractId/replacement', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = z
      .object({
        personnelId: z.string(),
        reason: z.string().min(4),
        urgency: z.enum(['normal', 'emergency']).default('emergency'),
      })
      .parse(req.body);

    const contract = await Contract.findById(req.params.contractId);
    if (!contract) throw new AppError('Contract not found', 404);

    contract.replacementRequests.push({
      personnelId: data.personnelId as unknown as typeof contract.assignedPersonnelIds[0],
      reason: data.reason,
      urgency: data.urgency,
      status: 'pending',
      requestedAt: new Date(),
    });
    await contract.save();

    if (contract.agencyId) {
      const agency = await Agency.findById(contract.agencyId);
      if (agency) {
        await dispatchNotification({
          userId: agency.userId,
          category: 'contract',
          title: `${data.urgency === 'emergency' ? 'URGENT ' : ''}Guard Replacement Request`,
          message: `Client requested guard replacement for contract ${contract.contractNumber}: ${data.reason}`,
        });
      }
    }

    res.status(201).json({ success: true, contract });
  } catch (err) {
    next(err);
  }
});

// Agency-only portal routes
router.use(authenticate, authorizeRoles('agency', 'admin'));

router.get('/dashboard', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const agency = await Agency.findOne({ userId: req.user!.userId }).lean();
    if (!agency) throw new AppError('Agency profile not found', 404);

    const [staff, contracts, attendance] = await Promise.all([
      SecurityPersonnel.find({ agencyId: agency._id }).sort({ createdAt: -1 }).lean(),
      Contract.find({ agencyId: agency._id })
        .populate('clientId', 'fullName email mobile')
        .populate('assignedPersonnelIds', 'fullName roleType shiftPreference policeVerificationStatus')
        .sort({ createdAt: -1 })
        .lean(),
      StaffAttendance.find({ agencyId: agency._id })
        .populate('personnelId', 'fullName roleType')
        .populate('contractId', 'contractNumber title')
        .sort({ date: -1 })
        .limit(40)
        .lean(),
    ]);

    const monthlyPayrollINR = staff.reduce((acc, s) => acc + (s.monthlySalaryINR || 0), 0);
    const activeContracts = contracts.filter((c) => c.status === 'active');
    const monthlyContractRevenueINR = activeContracts.reduce((acc, c) => acc + (c.monthlyBillingINR || 0), 0);

    res.json({
      success: true,
      agency,
      stats: {
        totalStaff: staff.length,
        availableStaff: staff.filter((s) => s.availabilityStatus === 'available').length,
        deployedStaff: staff.filter((s) => s.availabilityStatus === 'deployed').length,
        activeContracts: activeContracts.length,
        monthlyPayrollINR,
        monthlyContractRevenueINR,
      },
      staff,
      contracts,
      attendance,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/staff', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const agency = await Agency.findOne({ userId: req.user!.userId });
    if (!agency) throw new AppError('Agency not found', 404);

    const data = z
      .object({
        fullName: z.string().min(2),
        mobile: z.string().min(10),
        gender: z.enum(['Male', 'Female', 'Other']).default('Male'),
        roleType: z.enum([
          'Residential Guard',
          'Commercial Guard',
          'Society Security',
          'Armed Guard',
          'Unarmed Guard',
          'Bouncer',
          'VIP Personal Security',
          'Bodyguard',
          'Security Supervisor',
          'CCTV Monitoring',
          'Gate Management',
        ]),
        shiftPreference: z.enum(['day', 'night', '12_hour', '24_hour_rotational']).default('12_hour'),
        city: z.string().min(2),
        armsLicenseRequired: z.boolean().default(false),
        armsLicenseNumber: z.string().optional(),
        psaraTrained: z.boolean().default(true),
        monthlySalaryINR: z.number().min(5000).default(19000),
      })
      .parse(req.body);

    const person = await SecurityPersonnel.create({
      agencyId: agency._id,
      ...data,
      identityVerified: false,
      policeVerificationStatus: 'pending',
    });

    await Agency.findByIdAndUpdate(agency._id, { $inc: { staffCount: 1 } });
    res.status(201).json({ success: true, staffMember: person });
  } catch (err) {
    next(err);
  }
});

router.patch('/contracts/:contractId/deploy', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { personnelIds, status } = z
      .object({
        personnelIds: z.array(z.string()),
        status: z.enum(['active', 'pending_approval', 'completed']).optional().default('active'),
      })
      .parse(req.body);

    const agency = await Agency.findOne({ userId: req.user!.userId });
    if (!agency) throw new AppError('Agency not found', 404);

    const contract = await Contract.findOneAndUpdate(
      { _id: req.params.contractId, agencyId: agency._id },
      { assignedPersonnelIds: personnelIds, status },
      { new: true }
    );
    if (!contract) throw new AppError('Contract not found', 404);

    await SecurityPersonnel.updateMany(
      { _id: { $in: personnelIds }, agencyId: agency._id },
      { availabilityStatus: 'deployed', currentContractId: contract._id }
    );

    res.json({ success: true, contract });
  } catch (err) {
    next(err);
  }
});

router.post('/attendance', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const agency = await Agency.findOne({ userId: req.user!.userId });
    if (!agency) throw new AppError('Agency not found', 404);

    const data = z
      .object({
        personnelId: z.string(),
        contractId: z.string(),
        date: z.string(),
        shift: z.enum(['day', 'night', '12_hour', '24_hour']).default('12_hour'),
        status: z.enum(['present', 'absent', 'late', 'replaced', 'on_leave']).default('present'),
        notes: z.string().optional(),
      })
      .parse(req.body);

    const record = await StaffAttendance.create({
      agencyId: agency._id,
      ...data,
      date: new Date(data.date),
      checkInTime: data.status === 'present' ? new Date() : undefined,
    });
    res.status(201).json({ success: true, attendance: record });
  } catch (err) {
    next(err);
  }
});

export default router;
