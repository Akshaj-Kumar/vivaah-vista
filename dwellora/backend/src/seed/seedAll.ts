import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db';
import {
  Address,
  Agency,
  AvailabilitySlot,
  Booking,
  Category,
  Contract,
  Coupon,
  Customer,
  Notification,
  PlatformSetting,
  PricingRule,
  Provider,
  Review,
  SecurityPersonnel,
  Service,
  ServiceArea,
  Subscription,
  User,
} from '../models';
import { LAUNCH_CITIES, SEED_CATEGORIES, SEED_SERVICES } from './catalogData';
import { initializeSuperAdmin } from './initAdmin';

export async function seedDatabase(): Promise<void> {
  await initializeSuperAdmin();

  const existingCategories = await Category.countDocuments();
  if (existingCategories > 0) {
    console.log('[Seed] Catalog already present. Skipping duplicate seed.');
    return;
  }

  console.log('[Seed] Seeding DWELLORA service areas, 17 categories, and 180+ services...');

  await ServiceArea.insertMany(
    LAUNCH_CITIES.map((c) => ({
      ...c,
      country: 'India',
      isActive: true,
      isLaunchCity: true,
    }))
  );

  const insertedCategories = await Category.insertMany(
    SEED_CATEGORIES.map((cat) => ({ ...cat, isActive: true }))
  );

  const categoryMap = new Map(insertedCategories.map((c) => [c.code, c]));
  const allCityNames = LAUNCH_CITIES.map((c) => c.city);

  const insertedServices = await Service.insertMany(
    SEED_SERVICES.map((svc) => {
      const cat = categoryMap.get(svc.categoryCode)!;
      return {
        categoryId: cat._id,
        categorySlug: cat.slug,
        name: svc.name,
        nameHi: svc.nameHi,
        slug: svc.slug,
        shortDescription: svc.shortDescription,
        description: `${svc.shortDescription} Scheduled via DWELLORA with transparent billing (Base + Labour + Material + Taxes - Discounts), digital GST invoice, and verified professionals.`,
        pricingModel: svc.pricingModel,
        basePriceINR: svc.basePriceINR,
        inspectionFeeINR: svc.inspectionFeeINR || 0,
        unitLabel: svc.unitLabel || 'service',
        estimatedDurationMinutes: svc.estimatedDurationMinutes,
        requiresInspection: Boolean(svc.requiresInspection),
        requiresCustomQuotation: Boolean(svc.requiresCustomQuotation),
        supportsEmergency: Boolean(svc.supportsEmergency),
        emergencySurchargeINR: 299,
        supportsSubscription: Boolean(svc.supportsSubscription),
        psaraComplianceRequired: Boolean(svc.psaraComplianceRequired),
        supportedPropertyTypes: [
          'Home',
          'Apartment',
          'Villa',
          'Office',
          'Shop',
          'Commercial property',
          'Society',
          'Event venue',
        ],
        availableCities: allCityNames,
        imageUrl: cat.imageUrl,
        checklist: svc.checklist,
        isMostBooked: Boolean(svc.isMostBooked),
        isFeatured: Boolean(svc.isFeatured),
        isActive: true,
        taxRatePercent: 18,
        platformChargePercent: 5,
        ratingAverage: 4.8,
        ratingCount: 12,
        isSampleData: true,
      };
    })
  );

  await PricingRule.insertMany(
    insertedServices.slice(0, 20).map((svc) => ({
      serviceId: svc._id,
      pricingModel: svc.pricingModel,
      basePriceINR: svc.basePriceINR,
      taxPercent: 18,
      platformChargePercent: 5,
      commissionPercent: 15,
      isActive: true,
    }))
  );

  const samplePasswordHash = await bcrypt.hash('DwelloraDemo@2026', 10);

  // Sample Customer
  const customerUser = await User.create({
    fullName: 'Aarav Mehta (Sample Customer)',
    email: 'customer.demo@dwellora.in',
    mobile: '+919800011001',
    passwordHash: samplePasswordHash,
    role: 'customer',
    isEmailVerified: true,
    isMobileVerified: true,
    referralCode: 'AARAV100',
    isSampleData: true,
  });

  await Customer.create({
    userId: customerUser._id,
    city: 'Bengaluru',
    pinCode: '560034',
    defaultPropertyType: 'Apartment',
    primeMembership: {
      active: true,
      planName: 'DWELLORA Prime Annual',
      startedAt: new Date(),
      expiresAt: new Date(Date.now() + 365 * 86400000),
      discountPercent: 10,
    },
    walletBalance: 500,
    isSampleData: true,
  });

  await Address.create({
    userId: customerUser._id,
    label: 'Home - Koramangala',
    propertyType: 'Apartment',
    line1: 'Flat 402, Prestige Palms, 4th Block Koramangala',
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCode: '560034',
    lat: 12.9352,
    lng: 77.6245,
    isDefault: true,
  });

  // Sample Corporate Client
  const corpUser = await User.create({
    fullName: 'Ananya Deshmukh (Corporate Admin)',
    email: 'corporate.demo@dwellora.in',
    mobile: '+919800011002',
    passwordHash: samplePasswordHash,
    role: 'corporate',
    isEmailVerified: true,
    isMobileVerified: true,
    referralCode: 'CORPDWEL',
    isSampleData: true,
  });

  await Customer.create({
    userId: corpUser._id,
    city: 'Bengaluru',
    pinCode: '560066',
    defaultPropertyType: 'Office',
    corporateProfile: {
      companyName: 'Orion Tech Park & Residences Pvt Ltd',
      companyType: 'IT companies',
      gstNumber: '29AABCO1234F1Z5',
      dedicatedAccountManager: 'Vikram Nair (Enterprise Lead)',
      slaTier: 'Gold 4-Hour SLA',
    },
    isSampleData: true,
  });

  // Sample Providers (explicitly marked isSampleData: true)
  const providerSamples = [
    {
      name: 'Rajesh Sharma (Sample Provider)',
      email: 'provider.electrical@dwellora.in',
      mobile: '+919800022001',
      businessName: 'Sharma Precision Electricals & HVAC',
      catCodes: ['A', 'C', 'O'],
      cities: ['Bengaluru', 'Pune'],
      pins: ['560001', '560034', '560038', '560066', '411001'],
      skills: ['MCB & Wiring', 'Inverter Setup', 'Split AC Servicing', 'CCTV'],
      exp: 9,
      emergency: true,
    },
    {
      name: 'Suresh Verma (Sample Provider)',
      email: 'provider.plumbing@dwellora.in',
      mobile: '+919800022002',
      businessName: 'Verma Hydro & Home Care',
      catCodes: ['B', 'D', 'F', 'G'],
      cities: ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Hyderabad'],
      pins: ['560034', '400050', '110016', '500033'],
      skills: ['Leak Detection', 'Water Tank Cleaning', 'Deep Cleaning', 'RO Service'],
      exp: 7,
      emergency: true,
    },
    {
      name: 'Kiran Kulkarni (Sample Provider)',
      email: 'provider.interiors@dwellora.in',
      mobile: '+919800022003',
      businessName: 'Kulkarni Paintcraft & Renovations',
      catCodes: ['E', 'H', 'I', 'J', 'N', 'P'],
      cities: ['Bengaluru', 'Pune', 'Mumbai', 'Chennai', 'Ahmedabad', 'Kolkata'],
      pins: ['560034', '411004', '400001', '600017', '380015', '700019'],
      skills: ['Laser Paint Estimation', 'Waterproofing', 'Tile & Civil', 'Property Care'],
      exp: 12,
      emergency: false,
    },
  ];

  const createdProviders = [];
  for (const p of providerSamples) {
    const pUser = await User.create({
      fullName: p.name,
      email: p.email,
      mobile: p.mobile,
      passwordHash: samplePasswordHash,
      role: 'provider',
      isEmailVerified: true,
      isMobileVerified: true,
      referralCode: `PROV${Math.floor(1000 + Math.random() * 9000)}`,
      isSampleData: true,
    });

    const prov = await Provider.create({
      userId: pUser._id,
      businessName: p.businessName,
      categories: p.catCodes.map((c) => categoryMap.get(c)!._id),
      skills: p.skills,
      experienceYears: p.exp,
      serviceCities: p.cities,
      servicePinCodes: p.pins,
      serviceRadiusKm: 25,
      baseLocation: { lat: 12.9716, lng: 77.5946, address: `${p.cities[0]} Service Hub` },
      identityDocuments: [
        { docType: 'Aadhaar (Sample)', docNumberMasked: 'XXXX-XXXX-4821', fileUrl: '/sample-doc-aadhaar', verified: false },
      ],
      certificatesAndLicenses: [
        { title: 'Trade Certification (Sample)', issuer: 'Skill India', fileUrl: '/sample-cert', verified: false },
      ],
      verificationStatus: 'pending', // Never fake verified status for unverified sample data!
      backgroundChecked: false,
      isAvailable: true,
      emergencyAvailable: p.emergency,
      ratingAverage: 4.8,
      ratingCount: 18,
      completedBookingsCount: 24,
      performanceScore: 96,
      totalEarnings: 68400,
      pendingPayout: 12000,
      isSampleData: true,
    });
    createdProviders.push(prov);

    await AvailabilitySlot.create({
      providerId: prov._id,
      dayOfWeek: new Date().getDay(),
      startTime: '08:00',
      endTime: '21:00',
      slotLabels: ['09:00 AM - 11:00 AM', '11:30 AM - 01:30 PM', '02:30 PM - 04:30 PM', '05:00 PM - 07:00 PM'],
      isBlocked: false,
    });
  }

  // Sample Security Agency + Personnel
  const agencyUser = await User.create({
    fullName: 'Col. R. Rathore (Sample Agency)',
    email: 'agency.demo@dwellora.in',
    mobile: '+919800033001',
    passwordHash: samplePasswordHash,
    role: 'agency',
    isEmailVerified: true,
    isMobileVerified: true,
    referralCode: 'AGNCY01',
    isSampleData: true,
  });

  const agency = await Agency.create({
    userId: agencyUser._id,
    companyName: 'Vanguard Sentinel Security & Facility Services (Sample)',
    agencyType: 'security',
    registrationNumber: 'KA-SEC-SAMPLE-2026',
    gstNumber: '29AABCV9876M1Z2',
    psaraLicense: {
      applicable: true,
      licenseNumber: 'PSARA/KA/SAMPLE/2026/001',
      issuingState: 'Karnataka',
      validUntil: new Date(Date.now() + 730 * 86400000),
      verified: false, // Marked unverified until Admin reviews real documents
    },
    serviceCities: allCityNames,
    serviceAreas: ['Koramangala', 'Whitefield', 'Indiranagar', 'Bandra', 'Cyber City'],
    staffCount: 4,
    description: 'Sample development agency profile for residential guards, event bouncers, and corporate security teams.',
    verificationStatus: 'under_review',
    ratingAverage: 4.9,
    ratingCount: 9,
    isSampleData: true,
  });

  const staffList = await SecurityPersonnel.insertMany([
    {
      agencyId: agency._id,
      fullName: 'Mahesh Singh (Sample Guard)',
      mobile: '+919800044001',
      gender: 'Male',
      roleType: 'Residential Guard',
      shiftPreference: '12_hour',
      city: 'Bengaluru',
      identityVerified: false,
      policeVerificationStatus: 'submitted',
      armsLicenseRequired: false,
      psaraTrained: true,
      availabilityStatus: 'available',
      monthlySalaryINR: 19500,
      isSampleData: true,
    },
    {
      agencyId: agency._id,
      fullName: 'Sunita Devi (Sample Female Guard)',
      mobile: '+919800044002',
      gender: 'Female',
      roleType: 'Commercial Guard',
      shiftPreference: 'day',
      city: 'Bengaluru',
      identityVerified: false,
      policeVerificationStatus: 'submitted',
      armsLicenseRequired: false,
      psaraTrained: true,
      availabilityStatus: 'available',
      monthlySalaryINR: 20500,
      isSampleData: true,
    },
    {
      agencyId: agency._id,
      fullName: 'Vikram Rana (Sample Bouncer)',
      mobile: '+919800044003',
      gender: 'Male',
      roleType: 'Bouncer',
      shiftPreference: 'night',
      city: 'Mumbai',
      identityVerified: false,
      policeVerificationStatus: 'pending',
      armsLicenseRequired: false,
      psaraTrained: true,
      availabilityStatus: 'available',
      monthlySalaryINR: 26000,
      isSampleData: true,
    },
  ]);

  // Sample Contract
  await Contract.create({
    contractNumber: 'DW-CON-SAMPLE-001',
    clientId: corpUser._id,
    agencyId: agency._id,
    contractType: 'security_multiple_guards',
    title: 'Orion Tech Park Gate Security (Sample Contract)',
    propertyAddress: 'Whitefield Main Rd, Bengaluru 560066',
    city: 'Bengaluru',
    guardCount: 4,
    shiftType: '12_hour',
    armedRequired: false,
    psaraAgreementAccepted: true,
    startDate: new Date(),
    endDate: new Date(Date.now() + 365 * 86400000),
    monthlyBillingINR: 78000,
    assignedPersonnelIds: [staffList[0]._id, staffList[1]._id],
    status: 'active',
    isSampleData: true,
  });

  // Sample Coupons
  await Coupon.insertMany([
    {
      code: 'DWELLORA15',
      title: 'Welcome Home 15% Off',
      description: 'Save 15% up to ₹500 on your first home maintenance booking.',
      discountType: 'percentage',
      discountValue: 15,
      maxDiscountINR: 500,
      minOrderAmountINR: 499,
      validFrom: new Date(Date.now() - 86400000),
      validUntil: new Date(Date.now() + 180 * 86400000),
      isActive: true,
    },
    {
      code: 'CLEAN250',
      title: 'Deep Clean Flat ₹250 Off',
      description: 'Flat ₹250 discount on deep home, kitchen, and bathroom cleaning packages.',
      discountType: 'flat',
      discountValue: 250,
      minOrderAmountINR: 999,
      applicableCategories: ['home-cleaning-services'],
      validFrom: new Date(Date.now() - 86400000),
      validUntil: new Date(Date.now() + 180 * 86400000),
      isActive: true,
    },
    {
      code: 'PRIME20',
      title: 'DWELLORA Prime Exclusive 20% Off',
      description: 'Exclusive 20% member rate on AC servicing, electrical & plumbing.',
      discountType: 'percentage',
      discountValue: 20,
      maxDiscountINR: 750,
      minOrderAmountINR: 399,
      primeOnly: true,
      validFrom: new Date(Date.now() - 86400000),
      validUntil: new Date(Date.now() + 365 * 86400000),
      isActive: true,
    },
  ]);

  // Sample Booking & Review (flagged isSampleData: true)
  const sampleService = insertedServices.find((s) => s.slug === 'c-ac-servicing') || insertedServices[0];
  const sampleBooking = await Booking.create({
    bookingNumber: 'DW-BK-SAMPLE-1001',
    customerId: customerUser._id,
    serviceId: sampleService._id,
    categoryId: sampleService.categoryId,
    providerId: createdProviders[0]._id,
    assignmentMode: 'automatic',
    propertyType: 'Apartment',
    addressSnapshot: {
      label: 'Home - Koramangala',
      line1: 'Flat 402, Prestige Palms, 4th Block Koramangala',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560034',
    },
    problemDescription: 'Split AC cooling efficiency dropped and indoor unit needs foam-jet cleaning.',
    scheduledDate: new Date(Date.now() - 3 * 86400000),
    timeSlot: '11:30 AM - 01:30 PM',
    isEmergency: false,
    pricingBreakdown: {
      pricingModel: sampleService.pricingModel,
      basePrice: 599,
      labourCharges: 0,
      materialCharges: 0,
      additionalWorkCharges: 0,
      emergencyFee: 0,
      applicableTaxes: 108,
      platformCharges: 30,
      discountAmount: 0,
      finalAmount: 737,
    },
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    status: 'Completed',
    statusHistory: [
      { status: 'Pending', changedBy: customerUser._id, note: 'Sample booking created', timestamp: new Date() },
      { status: 'Completed', changedBy: createdProviders[0].userId, note: 'Sample service completed', timestamp: new Date() },
    ],
    completedAt: new Date(Date.now() - 2 * 86400000),
    isSampleData: true,
  });

  await Review.create({
    bookingId: sampleBooking._id,
    customerId: customerUser._id,
    providerId: createdProviders[0]._id,
    serviceId: sampleService._id,
    rating: 5,
    comment: 'Sample review: Technician arrived on time with protective shoe covers, cleaned both coils thoroughly, and explained the invoice clearly.',
    isVerifiedBooking: true,
    isPublished: true,
    isSampleData: true,
  });

  await Subscription.create({
    userId: customerUser._id,
    planType: 'amc_complete_home',
    title: 'Complete Home Annual Maintenance Plan (Sample)',
    frequency: 'annual',
    priceINR: 4999,
    city: 'Bengaluru',
    nextScheduledDate: new Date(Date.now() + 30 * 86400000),
    status: 'active',
    expiresAt: new Date(Date.now() + 365 * 86400000),
  });

  await Notification.create({
    userId: customerUser._id,
    channel: 'in_app',
    category: 'system',
    title: 'Welcome to DWELLORA',
    message: 'Your Space. Our Responsibility. Sample development data is clearly marked while you explore the marketplace.',
  });

  await PlatformSetting.create({
    key: 'global',
    defaultCommissionPercent: 15,
    defaultTaxPercent: 18,
    platformChargePercent: 5,
    emergencySurchargeINR: 299,
    banners: [
      {
        title: 'Monsoon Readiness & Waterproofing',
        subtitle: 'Book certified inspection before scheduling waterproofing or electrical checks.',
        badgeText: 'SEASONAL CARE',
        ctaLabel: 'Book Inspection',
        ctaLink: '/services/painting-interior-services',
        isActive: true,
      },
      {
        title: 'PSARA-Compliant Security Guards',
        subtitle: 'Verified residential, society, corporate, and event security staffing.',
        badgeText: 'ENTERPRISE & HOME SECURITY',
        ctaLabel: 'Explore Security',
        ctaLink: '/security-services',
        isActive: true,
      },
    ],
    promotionalCampaigns: [
      {
        name: 'First Booking Welcome',
        couponCode: 'DWELLORA15',
        discountLabel: '15% OFF up to ₹500',
        isActive: true,
      },
      {
        name: 'Deep Cleaning Drive',
        couponCode: 'CLEAN250',
        discountLabel: 'Flat ₹250 OFF',
        isActive: true,
      },
    ],
  });

  console.log(`[Seed] Completed! Categories: ${insertedCategories.length}, Services: ${insertedServices.length}`);
}

if (require.main === module) {
  connectDB()
    .then(() => seedDatabase())
    .then(() => disconnectDB())
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
