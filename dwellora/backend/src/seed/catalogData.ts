import { PricingModelType } from '../models/Service';

export interface SeedCategory {
  code: string;
  name: string;
  nameHi: string;
  slug: string;
  description: string;
  iconName: string;
  imageUrl: string;
  displayOrder: number;
  isPopular: boolean;
  complianceNote?: string;
}

export interface SeedServiceItem {
  categoryCode: string;
  name: string;
  nameHi?: string;
  slug: string;
  shortDescription: string;
  pricingModel: PricingModelType;
  basePriceINR: number | null;
  inspectionFeeINR?: number;
  unitLabel?: string;
  estimatedDurationMinutes: number;
  requiresInspection?: boolean;
  requiresCustomQuotation?: boolean;
  supportsEmergency?: boolean;
  supportsSubscription?: boolean;
  psaraComplianceRequired?: boolean;
  isMostBooked?: boolean;
  isFeatured?: boolean;
  checklist: string[];
}

export const LAUNCH_CITIES = [
  {
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCodes: ['560001', '560034', '560038', '560066', '560100', '560102'],
    centerLat: 12.9716,
    centerLng: 77.5946,
    defaultRadiusKm: 30,
  },
  {
    city: 'Mumbai',
    state: 'Maharashtra',
    pinCodes: ['400001', '400050', '400053', '400076', '400101'],
    centerLat: 19.076,
    centerLng: 72.8777,
    defaultRadiusKm: 30,
  },
  {
    city: 'Delhi NCR',
    state: 'Delhi',
    pinCodes: ['110001', '110016', '110048', '122001', '201301'],
    centerLat: 28.6139,
    centerLng: 77.209,
    defaultRadiusKm: 35,
  },
  {
    city: 'Hyderabad',
    state: 'Telangana',
    pinCodes: ['500001', '500033', '500034', '500081', '500084'],
    centerLat: 17.385,
    centerLng: 78.4867,
    defaultRadiusKm: 28,
  },
  {
    city: 'Pune',
    state: 'Maharashtra',
    pinCodes: ['411001', '411004', '411014', '411038', '411057'],
    centerLat: 18.5204,
    centerLng: 73.8567,
    defaultRadiusKm: 25,
  },
  {
    city: 'Chennai',
    state: 'Tamil Nadu',
    pinCodes: ['600001', '600017', '600020', '600042', '600096'],
    centerLat: 13.0827,
    centerLng: 80.2707,
    defaultRadiusKm: 25,
  },
  {
    city: 'Ahmedabad',
    state: 'Gujarat',
    pinCodes: ['380001', '380009', '380015', '380054'],
    centerLat: 23.0225,
    centerLng: 72.5714,
    defaultRadiusKm: 25,
  },
  {
    city: 'Kolkata',
    state: 'West Bengal',
    pinCodes: ['700001', '700019', '700029', '700091'],
    centerLat: 22.5726,
    centerLng: 88.3639,
    defaultRadiusKm: 25,
  },
];

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    code: 'A',
    name: 'Electrical Services',
    nameHi: 'इलेक्ट्रिकल सेवाएं',
    slug: 'electrical-services',
    description: 'Licensed electricians for wiring, MCB & fuse repair, inverters, lighting, and 24/7 emergency fault response.',
    iconName: 'Zap',
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80',
    displayOrder: 1,
    isPopular: true,
  },
  {
    code: 'B',
    name: 'Plumbing Services',
    nameHi: 'प्लंबिंग सेवाएं',
    slug: 'plumbing-services',
    description: 'Expert plumbers for leak repairs, bathroom & kitchen fittings, water tank cleaning, motor repairs, and drain clearance.',
    iconName: 'Droplets',
    imageUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=900&q=80',
    displayOrder: 2,
    isPopular: true,
  },
  {
    code: 'C',
    name: 'AC & HVAC Services',
    nameHi: 'एसी और एचवीएसी सेवाएं',
    slug: 'ac-hvac-services',
    description: 'Split, window, central AC & commercial HVAC installation, foam-jet servicing, gas charging, and air purifier care.',
    iconName: 'Wind',
    imageUrl: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=900&q=80',
    displayOrder: 3,
    isPopular: true,
  },
  {
    code: 'D',
    name: 'Home Cleaning Services',
    nameHi: 'होम क्लीनिंग सेवाएं',
    slug: 'home-cleaning-services',
    description: 'Deep sanitization, bathroom & kitchen degreasing, sofa/carpet/mattress shampooing, and commercial cleaning crews.',
    iconName: 'Sparkles',
    imageUrl: 'https://images.unsplash.com/photo-1581578731548-c6464c695295?auto=format&fit=crop&w=900&q=80',
    displayOrder: 4,
    isPopular: true,
  },
  {
    code: 'E',
    name: 'Painting & Interior Services',
    nameHi: 'पेंटिंग और इंटीरियर सेवाएं',
    slug: 'painting-interior-services',
    description: 'On-site laser measurement & custom quotation for home painting, textures, waterproofing, wood polishing, and wallpaper.',
    iconName: 'Paintbrush',
    imageUrl: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80',
    displayOrder: 5,
    isPopular: true,
  },
  {
    code: 'F',
    name: 'Carpentry & Furniture',
    nameHi: 'कारपेंटरी और फर्नीचर',
    slug: 'carpentry-furniture',
    description: 'Skilled carpenters for modular kitchen repairs, wardrobe installation, smart locks, wooden flooring, and custom woodwork.',
    iconName: 'Hammer',
    imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80',
    displayOrder: 6,
    isPopular: true,
  },
  {
    code: 'G',
    name: 'Appliance Repair',
    nameHi: 'उपकरण मरम्मत',
    slug: 'appliance-repair',
    description: 'Multi-brand doorstep diagnostics and repair for refrigerators, washing machines, RO purifiers, geysers, and TVs.',
    iconName: 'Wrench',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80',
    displayOrder: 7,
    isPopular: true,
  },
  {
    code: 'H',
    name: 'Home Renovation & Construction',
    nameHi: 'रिनोवेशन और निर्माण',
    slug: 'home-renovation-construction',
    description: 'Turnkey civil work, bathroom & kitchen remodeling, false ceilings, tiling, and architectural consultations via inspection.',
    iconName: 'Building2',
    imageUrl: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80',
    displayOrder: 8,
    isPopular: false,
  },
  {
    code: 'I',
    name: 'Pest Control & Hygiene',
    nameHi: 'पेस्ट कंट्रोल और स्वच्छता',
    slug: 'pest-control-hygiene',
    description: 'Odorless gel & barrier treatments for termites, cockroaches, mosquitoes, bed bugs, rodents, and commercial sanitization.',
    iconName: 'Bug',
    imageUrl: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&w=900&q=80',
    displayOrder: 9,
    isPopular: false,
  },
  {
    code: 'J',
    name: 'Gardening & Outdoor Services',
    nameHi: 'बागवानी और आउटडोर',
    slug: 'gardening-outdoor-services',
    description: 'Trained horticulturists for lawn care, terrace gardens, landscaping, tree trimming, and automated drip irrigation.',
    iconName: 'Trees',
    imageUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80',
    displayOrder: 10,
    isPopular: false,
  },
  {
    code: 'K',
    name: 'Security & Personal Protection',
    nameHi: 'सुरक्षा और व्यक्तिगत संरक्षण',
    slug: 'security-personal-protection',
    description: 'PSARA-compliant residential & commercial guards, event bouncers, VIP bodyguards, female guards, and 24/7 security teams.',
    iconName: 'ShieldCheck',
    imageUrl: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=900&q=80',
    displayOrder: 11,
    isPopular: true,
    complianceNote: 'All security services comply with applicable Indian laws including PSARA licensing, police verification, and arms licensing where applicable.',
  },
  {
    code: 'L',
    name: 'Home Staff & Domestic Assistance',
    nameHi: 'घरेलू सहायता और स्टाफ',
    slug: 'home-staff-domestic-assistance',
    description: 'Identity & reference-checked housemaids, cooks, nannies, elderly care attendants, drivers, and caretakers.',
    iconName: 'Users',
    imageUrl: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=900&q=80',
    displayOrder: 12,
    isPopular: false,
    complianceNote: 'Includes identity checks, reference verification, availability matching, and transparent employment terms.',
  },
  {
    code: 'M',
    name: 'Moving & Relocation',
    nameHi: 'पैकर और मूवर्स',
    slug: 'moving-relocation',
    description: 'Insured local & intercity packers and movers, office relocation, vehicle transport, and climate-safe warehousing.',
    iconName: 'Truck',
    imageUrl: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=900&q=80',
    displayOrder: 13,
    isPopular: false,
  },
  {
    code: 'N',
    name: 'Water, Solar & Energy Services',
    nameHi: 'सोलर, पानी और ऊर्जा',
    slug: 'water-solar-energy-services',
    description: 'Rooftop solar installation & cleaning, rainwater harvesting, water pump maintenance, and home energy audits.',
    iconName: 'Sun',
    imageUrl: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80',
    displayOrder: 14,
    isPopular: false,
  },
  {
    code: 'O',
    name: 'Smart Home & Technology',
    nameHi: 'स्मार्ट होम और टेक्नोलॉजी',
    slug: 'smart-home-technology',
    description: 'CCTV surveillance, biometric locks, video doorbells, smart lighting, home automation, and mesh Wi-Fi networking.',
    iconName: 'Cpu',
    imageUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80',
    displayOrder: 15,
    isPopular: true,
  },
  {
    code: 'P',
    name: 'Property Management',
    nameHi: 'प्रॉपर्टी मैनेजमेंट',
    slug: 'property-management',
    description: 'End-to-end rental property care, tenant move-in/out inspections, vacant home supervision, and society facility management.',
    iconName: 'KeyRound',
    imageUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80',
    displayOrder: 16,
    isPopular: false,
  },
  {
    code: 'Q',
    name: 'Special & Event Services',
    nameHi: 'इवेंट और विशेष सेवाएं',
    slug: 'special-event-services',
    description: 'Event bouncers, venue cleaning teams, event electricians & plumbers, party housekeeping, and temporary manpower.',
    iconName: 'CalendarCheck',
    imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
    displayOrder: 17,
    isPopular: false,
  },
];

const slugify = (str: string) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const buildItem = (
  categoryCode: string,
  name: string,
  pricingModel: PricingModelType,
  basePriceINR: number | null,
  opts: Partial<SeedServiceItem> = {}
): SeedServiceItem => ({
  categoryCode,
  name,
  slug: opts.slug || `${categoryCode.toLowerCase()}-${slugify(name)}`,
  shortDescription:
    opts.shortDescription || `Professional ${name.toLowerCase()} delivered by verified DWELLORA specialists with quality warranty.`,
  pricingModel,
  basePriceINR,
  unitLabel: opts.unitLabel || (pricingModel === 'hourly' ? 'hour' : pricingModel === 'per_sqft' ? 'sq.ft' : 'service'),
  estimatedDurationMinutes: opts.estimatedDurationMinutes || 60,
  requiresInspection: opts.requiresInspection ?? (pricingModel === 'inspection_based' || pricingModel === 'custom_quotation'),
  requiresCustomQuotation: opts.requiresCustomQuotation ?? pricingModel === 'custom_quotation',
  supportsEmergency: opts.supportsEmergency ?? false,
  supportsSubscription: opts.supportsSubscription ?? false,
  psaraComplianceRequired: opts.psaraComplianceRequired ?? categoryCode === 'K',
  isMostBooked: opts.isMostBooked ?? false,
  isFeatured: opts.isFeatured ?? false,
  inspectionFeeINR: opts.inspectionFeeINR ?? 0,
  checklist: opts.checklist || [
    'Verified technician arrival with proper tools & ID',
    'Upfront scope confirmation before work begins',
    'Post-service safety & cleanliness check',
    '30-day DWELLORA service workmanship assurance',
  ],
});

export const SEED_SERVICES: SeedServiceItem[] = [
  // A. Electrical Services (12)
  buildItem('A', 'Electrician Booking', 'per_visit', 249, { isMostBooked: true, supportsEmergency: true }),
  buildItem('A', 'Electrical Wiring', 'inspection_based', null, { inspectionFeeINR: 199, requiresInspection: true }),
  buildItem('A', 'Switch and Socket Repair', 'per_item', 149, { unitLabel: 'point', isMostBooked: true }),
  buildItem('A', 'Fan Installation and Repair', 'per_item', 299, { unitLabel: 'fan', isMostBooked: true }),
  buildItem('A', 'Light Installation', 'per_item', 199, { unitLabel: 'fixture' }),
  buildItem('A', 'LED Installation', 'per_item', 249, { unitLabel: 'fixture' }),
  buildItem('A', 'MCB and Fuse Repair', 'fixed', 349, { supportsEmergency: true, isMostBooked: true }),
  buildItem('A', 'Inverter Installation', 'fixed', 799),
  buildItem('A', 'Power Backup Solutions', 'custom_quotation', null, { inspectionFeeINR: 249, requiresCustomQuotation: true }),
  buildItem('A', 'Electrical Inspection', 'fixed', 499),
  buildItem('A', 'Home Electrical Maintenance', 'annual_maintenance_contract', 2499, { unitLabel: 'year', supportsSubscription: true }),
  buildItem('A', 'Emergency Electrical Assistance', 'fixed', 599, { supportsEmergency: true, isFeatured: true }),

  // B. Plumbing Services (11)
  buildItem('B', 'Tap Repair', 'per_item', 179, { unitLabel: 'tap', isMostBooked: true }),
  buildItem('B', 'Pipe Leakage Repair', 'inspection_based', null, { inspectionFeeINR: 149, supportsEmergency: true }),
  buildItem('B', 'Bathroom Plumbing', 'per_visit', 299),
  buildItem('B', 'Kitchen Plumbing', 'per_visit', 299),
  buildItem('B', 'Water Tank Cleaning', 'fixed', 999, { isMostBooked: true }),
  buildItem('B', 'Water Motor Repair', 'per_visit', 449, { supportsEmergency: true }),
  buildItem('B', 'Drain Blockage Removal', 'fixed', 499, { supportsEmergency: true, isMostBooked: true }),
  buildItem('B', 'Toilet Installation', 'fixed', 1199),
  buildItem('B', 'Washbasin Installation', 'fixed', 699),
  buildItem('B', 'Shower Installation', 'fixed', 399),
  buildItem('B', 'Complete Plumbing Inspection', 'fixed', 449),

  // C. AC & HVAC Services (11)
  buildItem('C', 'AC Installation', 'fixed', 1499, { isMostBooked: true }),
  buildItem('C', 'AC Servicing', 'fixed', 599, { isMostBooked: true, isFeatured: true }),
  buildItem('C', 'AC Gas Filling', 'fixed', 2499),
  buildItem('C', 'AC Repair', 'per_visit', 399),
  buildItem('C', 'AC Uninstallation', 'fixed', 699),
  buildItem('C', 'Split AC Maintenance', 'annual_maintenance_contract', 1999, { supportsSubscription: true }),
  buildItem('C', 'Window AC Repair', 'per_visit', 349),
  buildItem('C', 'Central AC Maintenance', 'custom_quotation', null, { inspectionFeeINR: 499, requiresCustomQuotation: true }),
  buildItem('C', 'Commercial HVAC Services', 'custom_quotation', null, { inspectionFeeINR: 499, requiresCustomQuotation: true }),
  buildItem('C', 'Air Cooler Repair', 'per_visit', 299),
  buildItem('C', 'Air Purifier Servicing', 'fixed', 449),

  // D. Home Cleaning Services (14)
  buildItem('D', 'Full Home Deep Cleaning', 'per_room', 1499, { unitLabel: 'BHK base', isMostBooked: true, isFeatured: true }),
  buildItem('D', 'Bathroom Cleaning', 'per_room', 449, { unitLabel: 'bathroom', isMostBooked: true }),
  buildItem('D', 'Kitchen Deep Cleaning', 'fixed', 1199, { isMostBooked: true }),
  buildItem('D', 'Sofa Cleaning', 'per_item', 249, { unitLabel: 'seat' }),
  buildItem('D', 'Carpet Cleaning', 'per_sqft', 18, { unitLabel: 'sq.ft' }),
  buildItem('D', 'Mattress Cleaning', 'per_item', 599, { unitLabel: 'mattress' }),
  buildItem('D', 'Floor Polishing', 'per_sqft', 22, { unitLabel: 'sq.ft' }),
  buildItem('D', 'Glass and Window Cleaning', 'hourly', 349, { unitLabel: 'hour' }),
  buildItem('D', 'Balcony Cleaning', 'fixed', 499),
  buildItem('D', 'Move-in Cleaning', 'per_room', 1799, { unitLabel: 'BHK base' }),
  buildItem('D', 'Move-out Cleaning', 'per_room', 1799, { unitLabel: 'BHK base' }),
  buildItem('D', 'Office Cleaning', 'custom_quotation', null, { inspectionFeeINR: 299, requiresCustomQuotation: true }),
  buildItem('D', 'Commercial Cleaning', 'custom_quotation', null, { inspectionFeeINR: 499, requiresCustomQuotation: true }),
  buildItem('D', 'Pest and Termite Treatment', 'inspection_based', null, { inspectionFeeINR: 199 }),

  // E. Painting & Interior Services (11)
  buildItem('E', 'Complete Home Painting', 'custom_quotation', null, { inspectionFeeINR: 199, requiresCustomQuotation: true, isFeatured: true }),
  buildItem('E', 'Interior Painting', 'per_sqft', 24, { unitLabel: 'sq.ft', requiresInspection: true }),
  buildItem('E', 'Exterior Painting', 'per_sqft', 28, { unitLabel: 'sq.ft', requiresInspection: true }),
  buildItem('E', 'Wall Texture Design', 'per_sqft', 65, { unitLabel: 'sq.ft', requiresInspection: true }),
  buildItem('E', 'Wallpaper Installation', 'per_item', 499, { unitLabel: 'roll' }),
  buildItem('E', 'Waterproofing', 'inspection_based', null, { inspectionFeeINR: 249, requiresInspection: true }),
  buildItem('E', 'Wall Crack Repair', 'inspection_based', null, { inspectionFeeINR: 149 }),
  buildItem('E', 'Wood Polishing', 'per_sqft', 55, { unitLabel: 'sq.ft', requiresInspection: true }),
  buildItem('E', 'Furniture Painting', 'custom_quotation', null, { inspectionFeeINR: 149, requiresCustomQuotation: true }),
  buildItem('E', 'Decorative Wall Design', 'custom_quotation', null, { inspectionFeeINR: 199, requiresCustomQuotation: true }),
  buildItem('E', 'Commercial Painting', 'custom_quotation', null, { inspectionFeeINR: 499, requiresCustomQuotation: true }),

  // F. Carpentry & Furniture (10)
  buildItem('F', 'Furniture Repair', 'per_visit', 299),
  buildItem('F', 'Bed Repair', 'fixed', 499),
  buildItem('F', 'Wardrobe Installation', 'custom_quotation', null, { inspectionFeeINR: 199, requiresCustomQuotation: true }),
  buildItem('F', 'Modular Kitchen Repair', 'inspection_based', null, { inspectionFeeINR: 199 }),
  buildItem('F', 'Door Installation', 'fixed', 899),
  buildItem('F', 'Lock Installation', 'fixed', 349, { supportsEmergency: true, isMostBooked: true }),
  buildItem('F', 'Furniture Assembly', 'hourly', 399, { unitLabel: 'hour' }),
  buildItem('F', 'Custom Furniture', 'custom_quotation', null, { inspectionFeeINR: 299, requiresCustomQuotation: true }),
  buildItem('F', 'Wooden Flooring', 'per_sqft', 120, { unitLabel: 'sq.ft', requiresInspection: true }),
  buildItem('F', 'Carpenter on Demand', 'hourly', 299, { unitLabel: 'hour', isMostBooked: true }),

  // G. Appliance Repair (10)
  buildItem('G', 'Refrigerator Repair', 'per_visit', 349, { isMostBooked: true }),
  buildItem('G', 'Washing Machine Repair', 'per_visit', 349, { isMostBooked: true }),
  buildItem('G', 'Microwave Repair', 'per_visit', 299),
  buildItem('G', 'Dishwasher Repair', 'per_visit', 399),
  buildItem('G', 'Geyser Repair', 'per_visit', 299, { supportsEmergency: true }),
  buildItem('G', 'RO Water Purifier Service', 'fixed', 499, { isMostBooked: true }),
  buildItem('G', 'Chimney Repair', 'per_visit', 399),
  buildItem('G', 'Television Installation', 'fixed', 599),
  buildItem('G', 'Television Repair', 'per_visit', 399),
  buildItem('G', 'Small Appliance Repair', 'per_visit', 249, { supportsEmergency: true }),

  // H. Home Renovation & Construction (13)
  buildItem('H', 'Complete Home Renovation', 'custom_quotation', null, { inspectionFeeINR: 499, requiresCustomQuotation: true }),
  buildItem('H', 'Bathroom Renovation', 'custom_quotation', null, { inspectionFeeINR: 299, requiresCustomQuotation: true }),
  buildItem('H', 'Kitchen Renovation', 'custom_quotation', null, { inspectionFeeINR: 299, requiresCustomQuotation: true }),
  buildItem('H', 'Civil Work', 'custom_quotation', null, { inspectionFeeINR: 299, requiresCustomQuotation: true }),
  buildItem('H', 'Tile Installation', 'per_sqft', 45, { unitLabel: 'sq.ft', requiresInspection: true }),
  buildItem('H', 'Marble Installation', 'per_sqft', 85, { unitLabel: 'sq.ft', requiresInspection: true }),
  buildItem('H', 'False Ceiling', 'per_sqft', 75, { unitLabel: 'sq.ft', requiresInspection: true }),
  buildItem('H', 'POP Work', 'per_sqft', 40, { unitLabel: 'sq.ft', requiresInspection: true }),
  buildItem('H', 'Structural Waterproofing', 'custom_quotation', null, { inspectionFeeINR: 299, requiresCustomQuotation: true }),
  buildItem('H', 'Structural Maintenance', 'custom_quotation', null, { inspectionFeeINR: 499, requiresCustomQuotation: true }),
  buildItem('H', 'Home Extension', 'custom_quotation', null, { inspectionFeeINR: 999, requiresCustomQuotation: true }),
  buildItem('H', 'Contractor Booking', 'inspection_based', null, { inspectionFeeINR: 299 }),
  buildItem('H', 'Architecture and Interior Consultation', 'fixed', 1499),

  // I. Pest Control & Hygiene (9)
  buildItem('I', 'Cockroach Control', 'fixed', 899, { isMostBooked: true }),
  buildItem('I', 'Termite Treatment', 'inspection_based', null, { inspectionFeeINR: 199 }),
  buildItem('I', 'Mosquito Control', 'fixed', 799),
  buildItem('I', 'Bed Bug Treatment', 'per_room', 999, { unitLabel: 'room' }),
  buildItem('I', 'Rat Control', 'fixed', 699),
  buildItem('I', 'General Pest Control', 'fixed', 1199),
  buildItem('I', 'Sanitization', 'per_room', 599, { unitLabel: 'zone' }),
  buildItem('I', 'Disinfection', 'per_room', 649, { unitLabel: 'zone' }),
  buildItem('I', 'Commercial Pest Management', 'custom_quotation', null, { inspectionFeeINR: 299, requiresCustomQuotation: true }),

  // J. Gardening & Outdoor Services (9)
  buildItem('J', 'Gardener Booking', 'per_visit', 399, { supportsSubscription: true }),
  buildItem('J', 'Lawn Maintenance', 'monthly_subscription', 1999, { unitLabel: 'month', supportsSubscription: true }),
  buildItem('J', 'Plant Care', 'per_visit', 349),
  buildItem('J', 'Landscaping', 'custom_quotation', null, { inspectionFeeINR: 399, requiresCustomQuotation: true }),
  buildItem('J', 'Tree Trimming', 'per_item', 799, { unitLabel: 'tree' }),
  buildItem('J', 'Garden Cleaning', 'fixed', 699),
  buildItem('J', 'Terrace Gardening', 'custom_quotation', null, { inspectionFeeINR: 299, requiresCustomQuotation: true }),
  buildItem('J', 'Irrigation System Installation', 'custom_quotation', null, { inspectionFeeINR: 299, requiresCustomQuotation: true }),
  buildItem('J', 'Outdoor Maintenance', 'monthly_subscription', 2499, { unitLabel: 'month', supportsSubscription: true }),

  // K. Security & Personal Protection (20)
  buildItem('K', 'Security Guard Booking', 'contract_security', null, { requiresCustomQuotation: true, isFeatured: true }),
  buildItem('K', 'Residential Security Guards', 'monthly_subscription', 19500, { unitLabel: 'guard/month' }),
  buildItem('K', 'Commercial Security Guards', 'contract_security', null, { requiresCustomQuotation: true }),
  buildItem('K', 'Society Security Staff', 'contract_security', null, { requiresCustomQuotation: true }),
  buildItem('K', 'Office Security Personnel', 'contract_security', null, { requiresCustomQuotation: true }),
  buildItem('K', 'Armed Security Personnel', 'contract_security', null, {
    requiresCustomQuotation: true,
    shortDescription: 'Legally licensed and permitted armed personnel deployed strictly under PSARA and Arms Act compliance.',
  }),
  buildItem('K', 'Unarmed Security Personnel', 'monthly_subscription', 18500, { unitLabel: 'guard/month' }),
  buildItem('K', 'Bouncer Booking', 'per_day', 3500, { unitLabel: 'shift' }),
  buildItem('K', 'Event Bouncers', 'per_day', 3800, { unitLabel: 'shift' }),
  buildItem('K', 'VIP Personal Security', 'contract_security', null, { requiresCustomQuotation: true }),
  buildItem('K', 'Bodyguards', 'per_day', 6500, { unitLabel: 'day' }),
  buildItem('K', 'Female Security Guards', 'monthly_subscription', 20500, { unitLabel: 'guard/month' }),
  buildItem('K', 'Night-Shift Guards', 'monthly_subscription', 21000, { unitLabel: 'guard/month' }),
  buildItem('K', '12-Hour Security Shifts', 'monthly_subscription', 22500, { unitLabel: 'guard/month' }),
  buildItem('K', '24-Hour Security Arrangements', 'contract_security', null, { requiresCustomQuotation: true }),
  buildItem('K', 'Security Supervisors', 'monthly_subscription', 28000, { unitLabel: 'supervisor/month' }),
  buildItem('K', 'CCTV Monitoring Personnel', 'monthly_subscription', 21500, { unitLabel: 'operator/month' }),
  buildItem('K', 'Event Security Teams', 'contract_security', null, { requiresCustomQuotation: true }),
  buildItem('K', 'Gate Management Staff', 'monthly_subscription', 19000, { unitLabel: 'staff/month' }),
  buildItem('K', 'Security Consultation', 'fixed', 1999),

  // L. Home Staff & Domestic Assistance (15)
  buildItem('L', 'Housemaid', 'monthly_subscription', 4500, { unitLabel: 'month', supportsSubscription: true }),
  buildItem('L', 'Full-Time Housekeeper', 'monthly_subscription', 14000, { unitLabel: 'month', supportsSubscription: true }),
  buildItem('L', 'Part-Time Housekeeper', 'monthly_subscription', 6000, { unitLabel: 'month', supportsSubscription: true }),
  buildItem('L', 'Cook', 'monthly_subscription', 7500, { unitLabel: 'month', supportsSubscription: true }),
  buildItem('L', 'Professional Chef', 'per_day', 2999, { unitLabel: 'event/day' }),
  buildItem('L', 'Babysitter', 'hourly', 399, { unitLabel: 'hour' }),
  buildItem('L', 'Nanny', 'monthly_subscription', 16000, { unitLabel: 'month', supportsSubscription: true }),
  buildItem('L', 'Elderly Care Attendant', 'monthly_subscription', 18000, { unitLabel: 'month', supportsSubscription: true }),
  buildItem('L', 'Patient Attendant', 'per_day', 1100, { unitLabel: 'day' }),
  buildItem('L', 'Home Caretaker', 'monthly_subscription', 15000, { unitLabel: 'month' }),
  buildItem('L', 'Driver', 'per_day', 999, { unitLabel: 'day' }),
  buildItem('L', 'Personal Assistant', 'monthly_subscription', 22000, { unitLabel: 'month' }),
  buildItem('L', 'Office Helper', 'monthly_subscription', 13500, { unitLabel: 'month' }),
  buildItem('L', 'Domestic Gardener', 'monthly_subscription', 5500, { unitLabel: 'month' }),
  buildItem('L', 'Household Support Staff', 'monthly_subscription', 12000, { unitLabel: 'month' }),

  // M. Moving & Relocation (9)
  buildItem('M', 'Packers and Movers', 'custom_quotation', null, { inspectionFeeINR: 0, requiresCustomQuotation: true }),
  buildItem('M', 'Local Shifting', 'custom_quotation', null, { inspectionFeeINR: 0, requiresCustomQuotation: true }),
  buildItem('M', 'Intercity Relocation', 'custom_quotation', null, { inspectionFeeINR: 0, requiresCustomQuotation: true }),
  buildItem('M', 'Furniture Transportation', 'custom_quotation', null, { requiresCustomQuotation: true }),
  buildItem('M', 'Loading and Unloading', 'hourly', 799, { unitLabel: 'crew/hour' }),
  buildItem('M', 'Packing Assistance', 'per_room', 999, { unitLabel: 'room' }),
  buildItem('M', 'Storage and Warehousing', 'monthly_subscription', 4500, { unitLabel: 'month' }),
  buildItem('M', 'Office Relocation', 'custom_quotation', null, { requiresCustomQuotation: true }),
  buildItem('M', 'Vehicle Transportation', 'custom_quotation', null, { requiresCustomQuotation: true }),

  // N. Water, Solar & Energy Services (8)
  buildItem('N', 'Solar Panel Installation', 'custom_quotation', null, { inspectionFeeINR: 499, requiresCustomQuotation: true }),
  buildItem('N', 'Solar Panel Cleaning', 'per_item', 99, { unitLabel: 'panel' }),
  buildItem('N', 'Solar Maintenance', 'annual_maintenance_contract', 3999, { unitLabel: 'year' }),
  buildItem('N', 'Water Purifier Installation', 'fixed', 599),
  buildItem('N', 'Water Tank Maintenance', 'fixed', 1199),
  buildItem('N', 'Water Pump Repair', 'per_visit', 499),
  buildItem('N', 'Rainwater Harvesting', 'custom_quotation', null, { inspectionFeeINR: 499, requiresCustomQuotation: true }),
  buildItem('N', 'Energy Consultation', 'fixed', 1499),

  // O. Smart Home & Technology (10)
  buildItem('O', 'CCTV Installation', 'per_item', 699, { unitLabel: 'camera', isMostBooked: true }),
  buildItem('O', 'Smart Door Locks', 'fixed', 999),
  buildItem('O', 'Video Doorbells', 'fixed', 699),
  buildItem('O', 'Smart Lighting', 'per_room', 899, { unitLabel: 'room' }),
  buildItem('O', 'Home Automation', 'custom_quotation', null, { inspectionFeeINR: 499, requiresCustomQuotation: true }),
  buildItem('O', 'Wi-Fi Installation', 'fixed', 499),
  buildItem('O', 'Home Networking', 'per_visit', 599),
  buildItem('O', 'Smart Security Systems', 'custom_quotation', null, { inspectionFeeINR: 499, requiresCustomQuotation: true }),
  buildItem('O', 'Biometric Access Systems', 'fixed', 1499),
  buildItem('O', 'Intercom Installation', 'fixed', 1199),

  // P. Property Management (11)
  buildItem('P', 'Rental Property Maintenance', 'monthly_subscription', 2999, { unitLabel: 'month', supportsSubscription: true }),
  buildItem('P', 'Property Inspection', 'fixed', 1499),
  buildItem('P', 'Tenant Move-in Assistance', 'fixed', 1999),
  buildItem('P', 'Tenant Move-out Inspection', 'fixed', 1799),
  buildItem('P', 'Property Deep Cleaning', 'per_room', 1699, { unitLabel: 'BHK base' }),
  buildItem('P', 'Rental Maintenance Coordination', 'monthly_subscription', 2499, { unitLabel: 'month' }),
  buildItem('P', 'Property Caretaker', 'monthly_subscription', 15000, { unitLabel: 'month' }),
  buildItem('P', 'Vacant Property Supervision', 'monthly_subscription', 3499, { unitLabel: 'month' }),
  buildItem('P', 'Society Maintenance', 'custom_quotation', null, { requiresCustomQuotation: true }),
  buildItem('P', 'Commercial Building Maintenance', 'custom_quotation', null, { requiresCustomQuotation: true }),
  buildItem('P', 'Facility Management', 'custom_quotation', null, { requiresCustomQuotation: true }),

  // Q. Special & Event Services (9)
  buildItem('Q', 'Event Security Bouncers', 'per_day', 3800, { unitLabel: 'bouncer/event' }),
  buildItem('Q', 'Event Cleaning Teams', 'custom_quotation', null, { requiresCustomQuotation: true }),
  buildItem('Q', 'Event Setup Assistance', 'hourly', 499, { unitLabel: 'crew/hour' }),
  buildItem('Q', 'Temporary Security Staff', 'per_day', 1800, { unitLabel: 'guard/day' }),
  buildItem('Q', 'Party Housekeeping', 'per_day', 2499, { unitLabel: 'event' }),
  buildItem('Q', 'Event Electricians', 'per_day', 1999, { unitLabel: 'event' }),
  buildItem('Q', 'Event Plumbing Support', 'per_day', 1799, { unitLabel: 'event' }),
  buildItem('Q', 'Temporary Manpower', 'custom_quotation', null, { requiresCustomQuotation: true }),
  buildItem('Q', 'Venue Maintenance', 'custom_quotation', null, { requiresCustomQuotation: true }),
];
