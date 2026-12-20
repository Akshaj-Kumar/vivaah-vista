import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Request, Response, Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env, integrationStatus } from '../config/env';
import { authenticate, AuthenticatedRequest, signAccessToken, signRefreshToken } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { Address, Admin, Agency, Customer, Provider, Transaction, User } from '../models';
import { dispatchNotification, logAudit } from '../services/auditService';
import { sendSmsOtp } from '../services/integrationService';

const router = Router();

const registerCustomerSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  mobile: z.string().min(10).max(16),
  password: z.string().min(8),
  address: z.string().min(4),
  city: z.string().min(2),
  state: z.string().optional().default('India'),
  pinCode: z.string().min(5).max(10),
  propertyType: z
    .enum(['Home', 'Apartment', 'Villa', 'Office', 'Shop', 'Commercial property', 'Society', 'Event venue'])
    .optional()
    .default('Home'),
  referralCodeUsed: z.string().optional(),
  role: z.enum(['customer', 'corporate']).optional().default('customer'),
  companyName: z.string().optional(),
  companyType: z.string().optional(),
  gstNumber: z.string().optional(),
});

const registerProviderSchema = z.object({
  fullName: z.string().min(2),
  businessName: z.string().min(2),
  mobile: z.string().min(10).max(16),
  email: z.string().email(),
  password: z.string().min(8),
  categoryIds: z.array(z.string()).min(1),
  experienceYears: z.number().min(0).max(60),
  skills: z.array(z.string()).min(1),
  serviceCities: z.array(z.string()).min(1),
  servicePinCodes: z.array(z.string()).optional().default([]),
  identityDocType: z.string().min(2),
  identityDocNumberMasked: z.string().min(4),
  identityDocUrl: z.string().optional().default('/uploads/pending-doc'),
  profilePhotoUrl: z.string().optional(),
  bankAccountHolder: z.string().optional(),
  bankAccountMasked: z.string().optional(),
  ifscCode: z.string().optional(),
  upiId: z.string().optional(),
  certificateTitle: z.string().optional(),
  certificateUrl: z.string().optional(),
});

const registerAgencySchema = z.object({
  fullName: z.string().min(2),
  companyName: z.string().min(2),
  email: z.string().email(),
  mobile: z.string().min(10).max(16),
  password: z.string().min(8),
  agencyType: z.enum(['security', 'cleaning', 'facility_management', 'multi_service']).default('security'),
  registrationNumber: z.string().min(3),
  gstNumber: z.string().optional(),
  psaraApplicable: z.boolean().default(true),
  psaraLicenseNumber: z.string().optional(),
  psaraIssuingState: z.string().optional(),
  serviceCities: z.array(z.string()).min(1),
  serviceAreas: z.array(z.string()).optional().default([]),
  description: z.string().optional().default(''),
});

const issueTokensAndSetCookies = async (res: Response, user: { _id: unknown; role: 'customer' | 'provider' | 'agency' | 'corporate' | 'admin'; email: string }) => {
  const payload = { userId: String(user._id), role: user.role, email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  const refreshTokenHash = await bcrypt.hash(refreshToken, 8);
  await User.findByIdAndUpdate(user._id, { refreshTokenHash, lastLoginAt: new Date() });

  res.cookie('dwellora_access', accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('dwellora_refresh', refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return { accessToken, refreshToken };
};

router.post('/register', async (req: Request, res: Response, next) => {
  try {
    const data = registerCustomerSchema.parse(req.body);
    const existing = await User.findOne({ $or: [{ email: data.email.toLowerCase() }, { mobile: data.mobile }] });
    if (existing) {
      throw new AppError('An account with this email or mobile already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpCodeHash = await bcrypt.hash(otp, 8);

    let referrerId;
    if (data.referralCodeUsed) {
      const refUser = await User.findOne({ referralCode: data.referralCodeUsed.trim().toUpperCase() });
      if (refUser) referrerId = refUser._id;
    }

    const referralCode = `DW${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const user = await User.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      mobile: data.mobile,
      passwordHash,
      role: data.role,
      otpCodeHash,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      referralCode,
      referredBy: referrerId,
    });

    await Customer.create({
      userId: user._id,
      city: data.city,
      pinCode: data.pinCode,
      defaultPropertyType: data.propertyType,
      walletBalance: referrerId ? 150 : 0,
      corporateProfile:
        data.role === 'corporate'
          ? {
              companyName: data.companyName || data.fullName,
              companyType: data.companyType || 'Offices',
              gstNumber: data.gstNumber,
              slaTier: 'Standard Enterprise',
            }
          : undefined,
    });

    if (referrerId) {
      await Customer.findOneAndUpdate({ userId: referrerId }, { $inc: { walletBalance: 150 } });
      await Transaction.create({
        userId: referrerId,
        type: 'referral_reward',
        direction: 'credit',
        amountINR: 150,
        description: `Referral reward for inviting ${user.fullName}`,
        referenceId: `REF-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      });
    }

    await Address.create({
      userId: user._id,
      label: data.propertyType,
      propertyType: data.propertyType,
      line1: data.address,
      city: data.city,
      state: data.state,
      pinCode: data.pinCode,
      isDefault: true,
    });

    const smsRes = await sendSmsOtp(data.mobile, otp);
    const tokens = await issueTokensAndSetCookies(res, user);

    await dispatchNotification({
      userId: user._id,
      category: 'system',
      title: 'Welcome to DWELLORA',
      message: 'Your account has been created. Please complete OTP verification for full booking access.',
      sendEmail: true,
    });

    res.status(201).json({
      success: true,
      message: 'Account registered successfully. Verify OTP to confirm mobile number.',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        isMobileVerified: user.isMobileVerified,
        referralCode: user.referralCode,
      },
      otpDelivery: {
        smsConfigured: integrationStatus.smsConfigured,
        status: smsRes.status,
        devOtpPreview: !integrationStatus.smsConfigured && env.nodeEnv !== 'production' ? otp : undefined,
      },
      ...tokens,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/register/provider', async (req: Request, res: Response, next) => {
  try {
    const data = registerProviderSchema.parse(req.body);
    const existing = await User.findOne({ $or: [{ email: data.email.toLowerCase() }, { mobile: data.mobile }] });
    if (existing) throw new AppError('Email or mobile already registered.', 409);

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      mobile: data.mobile,
      passwordHash,
      role: 'provider',
      referralCode: `PRV${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    });

    const provider = await Provider.create({
      userId: user._id,
      businessName: data.businessName,
      categories: data.categoryIds,
      skills: data.skills,
      experienceYears: data.experienceYears,
      serviceCities: data.serviceCities,
      servicePinCodes: data.servicePinCodes,
      profilePhotoUrl: data.profilePhotoUrl,
      identityDocuments: [
        {
          docType: data.identityDocType,
          docNumberMasked: data.identityDocNumberMasked,
          fileUrl: data.identityDocUrl,
          verified: false,
        },
      ],
      certificatesAndLicenses: data.certificateTitle
        ? [
            {
              title: data.certificateTitle,
              issuer: 'Submitted by Provider',
              fileUrl: data.certificateUrl || '/uploads/pending-cert',
              verified: false,
            },
          ]
        : [],
      bankDetails: {
        accountHolderName: data.bankAccountHolder,
        accountNumberMasked: data.bankAccountMasked,
        ifscCode: data.ifscCode,
        upiId: data.upiId,
      },
      verificationStatus: 'pending',
      backgroundChecked: false,
    });

    const tokens = await issueTokensAndSetCookies(res, user);
    await logAudit({
      actorId: user._id,
      actorRole: 'provider',
      action: 'PROVIDER_REGISTERED',
      targetCollection: 'Providers',
      targetId: String(provider._id),
      details: { businessName: provider.businessName },
    });

    res.status(201).json({
      success: true,
      message: 'Provider registration submitted. Admin document verification is required before activation.',
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role },
      provider,
      ...tokens,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/register/agency', async (req: Request, res: Response, next) => {
  try {
    const data = registerAgencySchema.parse(req.body);
    const existing = await User.findOne({ $or: [{ email: data.email.toLowerCase() }, { mobile: data.mobile }] });
    if (existing) throw new AppError('Email or mobile already registered.', 409);

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      mobile: data.mobile,
      passwordHash,
      role: 'agency',
      referralCode: `AGN${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    });

    const agency = await Agency.create({
      userId: user._id,
      companyName: data.companyName,
      agencyType: data.agencyType,
      registrationNumber: data.registrationNumber,
      gstNumber: data.gstNumber,
      psaraLicense: {
        applicable: data.psaraApplicable,
        licenseNumber: data.psaraLicenseNumber,
        issuingState: data.psaraIssuingState,
        verified: false,
      },
      serviceCities: data.serviceCities,
      serviceAreas: data.serviceAreas,
      description: data.description,
      verificationStatus: 'pending',
    });

    const tokens = await issueTokensAndSetCookies(res, user);
    await logAudit({
      actorId: user._id,
      actorRole: 'agency',
      action: 'AGENCY_REGISTERED',
      targetCollection: 'Agencies',
      targetId: String(agency._id),
      details: { companyName: agency.companyName, psaraApplicable: data.psaraApplicable },
    });

    res.status(201).json({
      success: true,
      message: 'Agency registration submitted. PSARA & business verification by Admin is pending.',
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role },
      agency,
      ...tokens,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req: Request, res: Response, next) => {
  try {
    const schema = z.object({
      emailOrMobile: z.string().min(3),
      password: z.string().min(6),
      expectedRole: z.enum(['customer', 'provider', 'agency', 'corporate', 'admin']).optional(),
    });
    const { emailOrMobile, password, expectedRole } = schema.parse(req.body);
    const identifier = emailOrMobile.trim();

    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { mobile: identifier }],
    });
    if (!user) throw new AppError('Invalid credentials.', 401);
    if (user.isSuspended || !user.isActive) throw new AppError('Account is suspended or inactive.', 403);
    if (expectedRole === 'admin' && user.role !== 'admin') {
      throw new AppError('Admin credentials required for admin portal.', 403);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new AppError('Invalid credentials.', 401);

    const tokens = await issueTokensAndSetCookies(res, user);
    res.json({
      success: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        language: user.language,
        isMobileVerified: user.isMobileVerified,
        referralCode: user.referralCode,
      },
      ...tokens,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/otp/send', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) throw new AppError('User not found', 404);

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.otpCodeHash = await bcrypt.hash(otp, 8);
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const smsRes = await sendSmsOtp(user.mobile, otp);
    res.json({
      success: true,
      message: smsRes.sent ? 'OTP sent via SMS.' : 'SMS gateway not configured; development OTP generated.',
      smsConfigured: integrationStatus.smsConfigured,
      devOtpPreview: !integrationStatus.smsConfigured && env.nodeEnv !== 'production' ? otp : undefined,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/otp/verify', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { otp } = z.object({ otp: z.string().length(6) }).parse(req.body);
    const user = await User.findById(req.user!.userId);
    if (!user || !user.otpCodeHash || !user.otpExpiresAt) {
      throw new AppError('No active OTP found. Request a new OTP.', 400);
    }
    if (user.otpExpiresAt < new Date()) throw new AppError('OTP has expired.', 400);

    const match = await bcrypt.compare(otp, user.otpCodeHash);
    if (!match) throw new AppError('Invalid OTP code.', 400);

    user.isMobileVerified = true;
    user.otpCodeHash = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    res.json({ success: true, message: 'Mobile number verified successfully.' });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req: Request, res: Response, next) => {
  try {
    const token = req.body?.refreshToken || req.cookies?.dwellora_refresh;
    if (!token) throw new AppError('Refresh token missing.', 401);

    const decoded = jwt.verify(token, env.jwtRefreshSecret) as { userId: string };
    const user = await User.findById(decoded.userId);
    if (!user || !user.refreshTokenHash) throw new AppError('Session invalid.', 401);

    const valid = await bcrypt.compare(token, user.refreshTokenHash);
    if (!valid) throw new AppError('Refresh token mismatch.', 401);

    const tokens = await issueTokensAndSetCookies(res, user);
    res.json({ success: true, ...tokens });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    await User.findByIdAndUpdate(req.user!.userId, { $unset: { refreshTokenHash: 1 } });
    res.clearCookie('dwellora_access');
    res.clearCookie('dwellora_refresh');
    res.json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const user = await User.findById(req.user!.userId).select('-passwordHash -refreshTokenHash -otpCodeHash');
    if (!user) throw new AppError('User not found', 404);

    let profile: unknown = null;
    if (user.role === 'customer' || user.role === 'corporate') {
      profile = await Customer.findOne({ userId: user._id });
    } else if (user.role === 'provider') {
      profile = await Provider.findOne({ userId: user._id }).populate('categories', 'name slug');
    } else if (user.role === 'agency') {
      profile = await Agency.findOne({ userId: user._id });
    } else if (user.role === 'admin') {
      profile = await Admin.findOne({ userId: user._id });
    }

    res.json({ success: true, user, profile });
  } catch (err) {
    next(err);
  }
});

router.patch('/language', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { language } = z.object({ language: z.enum(['en', 'hi']) }).parse(req.body);
    await User.findByIdAndUpdate(req.user!.userId, { language });
    res.json({ success: true, language });
  } catch (err) {
    next(err);
  }
});

export default router;
