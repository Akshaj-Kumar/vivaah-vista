import mongoose, { Schema, Document } from 'mongoose';
import type { InventorySource } from './FlightsAndHotels';

export interface IHolidayPackage extends Document {
  name: string;
  slug: string;
  destination: string;
  country: string;
  isDomestic: boolean;
  categories: string[];
  durationDays: number;
  durationNights: number;
  startingPrice: number;
  hotelCategory: string;
  transportationDetails: string;
  sightseeingLocations: string[];
  activitiesIncluded: string[];
  mealsIncluded: string;
  images: string[];
  dayWiseItinerary: Array<{
    day: number;
    title: string;
    description: string;
    activities: string[];
    meals: string;
    stay: string;
  }>;
  inclusions: string[];
  exclusions: string[];
  cancellationPolicy: string;
  rating: number;
  reviewCount: number;
  customizable: boolean;
  partnerId?: mongoose.Types.ObjectId;
  dataSource: InventorySource;
  isFeatured: boolean;
  isActive: boolean;
}

const holidayPackageSchema = new Schema<IHolidayPackage>(
  {
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    destination: { type: String, required: true, index: true },
    country: { type: String, required: true, index: true },
    isDomestic: { type: Boolean, default: true, index: true },
    categories: [{ type: String, index: true }],
    durationDays: { type: Number, required: true },
    durationNights: { type: Number, required: true },
    startingPrice: { type: Number, required: true, index: true },
    hotelCategory: { type: String, default: '4-Star Deluxe' },
    transportationDetails: { type: String, default: 'Private AC Cab + Airport/Station Transfers' },
    sightseeingLocations: [{ type: String }],
    activitiesIncluded: [{ type: String }],
    mealsIncluded: { type: String, default: 'Daily Breakfast & Dinner' },
    images: [{ type: String }],
    dayWiseItinerary: [
      {
        day: Number,
        title: String,
        description: String,
        activities: [String],
        meals: String,
        stay: String,
      },
    ],
    inclusions: [{ type: String }],
    exclusions: [{ type: String }],
    cancellationPolicy: { type: String, default: 'Free cancellation up to 14 days prior to travel.' },
    rating: { type: Number, default: 4.7 },
    reviewCount: { type: Number, default: 84 },
    customizable: { type: Boolean, default: true },
    partnerId: { type: Schema.Types.ObjectId, ref: 'Partner' },
    dataSource: { type: String, enum: ['LIVE_API', 'PARTNER_VERIFIED', 'DEMO_SAMPLE'], default: 'DEMO_SAMPLE' },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const HolidayPackage = mongoose.model<IHolidayPackage>('HolidayPackage', holidayPackageSchema);

export interface IItinerary extends Document {
  userId?: mongoose.Types.ObjectId;
  title: string;
  startingCity: string;
  destination: string;
  startDate: string;
  durationDays: number;
  travellersCount: number;
  budget: number;
  preferredTransport: string;
  hotelCategory: string;
  foodPreferences: string;
  activities: string[];
  sightseeingPreferences: string[];
  travelStyle: string;
  tierPreference: 'Budget' | 'Balanced' | 'Luxury';
  days: Array<{
    day: number;
    heading: string;
    summary: string;
    morning: string;
    afternoon: string;
    evening: string;
    estimatedCost: number;
  }>;
  expenseBreakdown: {
    accommodation: number;
    transportation: number;
    food: number;
    activities: number;
    sightseeing: number;
    additionalServices: number;
    totalEstimated: number;
  };
  quotationRequested: boolean;
  quotationStatus: 'draft' | 'requested' | 'quoted' | 'accepted';
}

const itinerarySchema = new Schema<IItinerary>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    title: { type: String, required: true },
    startingCity: { type: String, required: true },
    destination: { type: String, required: true, index: true },
    startDate: { type: String, required: true },
    durationDays: { type: Number, required: true, min: 1, max: 30 },
    travellersCount: { type: Number, required: true, min: 1 },
    budget: { type: Number, required: true },
    preferredTransport: { type: String, default: 'Private Cab' },
    hotelCategory: { type: String, default: '4-star' },
    foodPreferences: { type: String, default: 'Local & Continental' },
    activities: [{ type: String }],
    sightseeingPreferences: [{ type: String }],
    travelStyle: { type: String, default: 'Leisure & Exploration' },
    tierPreference: { type: String, enum: ['Budget', 'Balanced', 'Luxury'], default: 'Balanced' },
    days: [
      {
        day: Number,
        heading: String,
        summary: String,
        morning: String,
        afternoon: String,
        evening: String,
        estimatedCost: Number,
      },
    ],
    expenseBreakdown: {
      accommodation: Number,
      transportation: Number,
      food: Number,
      activities: Number,
      sightseeing: Number,
      additionalServices: Number,
      totalEstimated: Number,
    },
    quotationRequested: { type: Boolean, default: false },
    quotationStatus: { type: String, enum: ['draft', 'requested', 'quoted', 'accepted'], default: 'draft' },
  },
  { timestamps: true }
);

export const Itinerary = mongoose.model<IItinerary>('Itinerary', itinerarySchema);

export interface IActivity extends Document {
  title: string;
  slug: string;
  category:
    | 'Adventure Sports'
    | 'Paragliding'
    | 'River Rafting'
    | 'Scuba Diving'
    | 'Skiing'
    | 'Trekking'
    | 'Camping'
    | 'Theme Parks'
    | 'Water Parks'
    | 'Museum Tickets'
    | 'City Sightseeing'
    | 'Boat Rides'
    | 'Desert Safari'
    | 'Wildlife Safari'
    | 'Cultural Experiences'
    | 'Local Guided Tours'
    | 'Food Experiences'
    | 'Entertainment';
  city: string;
  country: string;
  duration: string;
  pricePerPerson: number;
  images: string[];
  description: string;
  highlights: string[];
  inclusions: string[];
  meetingPoint: string;
  rating: number;
  reviewCount: number;
  instantConfirmation: boolean;
  partnerId?: mongoose.Types.ObjectId;
  dataSource: InventorySource;
  isActive: boolean;
}

const activitySchema = new Schema<IActivity>(
  {
    title: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true },
    category: {
      type: String,
      enum: [
        'Adventure Sports',
        'Paragliding',
        'River Rafting',
        'Scuba Diving',
        'Skiing',
        'Trekking',
        'Camping',
        'Theme Parks',
        'Water Parks',
        'Museum Tickets',
        'City Sightseeing',
        'Boat Rides',
        'Desert Safari',
        'Wildlife Safari',
        'Cultural Experiences',
        'Local Guided Tours',
        'Food Experiences',
        'Entertainment',
      ],
      required: true,
      index: true,
    },
    city: { type: String, required: true, index: true },
    country: { type: String, required: true },
    duration: { type: String, required: true },
    pricePerPerson: { type: Number, required: true, index: true },
    images: [{ type: String }],
    description: { type: String, required: true },
    highlights: [{ type: String }],
    inclusions: [{ type: String }],
    meetingPoint: { type: String, default: 'Central Meeting Hub' },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 65 },
    instantConfirmation: { type: Boolean, default: true },
    partnerId: { type: Schema.Types.ObjectId, ref: 'Partner' },
    dataSource: { type: String, enum: ['LIVE_API', 'PARTNER_VERIFIED', 'DEMO_SAMPLE'], default: 'DEMO_SAMPLE' },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Activity = mongoose.model<IActivity>('Activity', activitySchema);

export interface ICruise extends Document {
  name: string;
  cruiseLine: string;
  type: 'Domestic' | 'International';
  theme: 'Luxury' | 'Family' | 'Honeymoon' | 'Explorer';
  departurePort: string;
  portsOfCall: string[];
  durationNights: number;
  departureDates: string[];
  facilities: string[];
  cabins: Array<{
    type: 'Interior' | 'Ocean View' | 'Balcony' | 'Royal Suite';
    pricePerGuest: number;
    availableCabins: number;
    sizeSqFt: number;
    perks: string[];
  }>;
  itinerary: Array<{ day: number; port: string; arrival: string; departure: string; highlight: string }>;
  cancellationPolicy: string;
  images: string[];
  rating: number;
  dataSource: InventorySource;
  isActive: boolean;
}

const cruiseSchema = new Schema<ICruise>(
  {
    name: { type: String, required: true, index: true },
    cruiseLine: { type: String, required: true },
    type: { type: String, enum: ['Domestic', 'International'], default: 'Domestic', index: true },
    theme: { type: String, enum: ['Luxury', 'Family', 'Honeymoon', 'Explorer'], default: 'Luxury', index: true },
    departurePort: { type: String, required: true, index: true },
    portsOfCall: [{ type: String }],
    durationNights: { type: Number, required: true },
    departureDates: [{ type: String }],
    facilities: [{ type: String }],
    cabins: [
      {
        type: { type: String, enum: ['Interior', 'Ocean View', 'Balcony', 'Royal Suite'] },
        pricePerGuest: Number,
        availableCabins: Number,
        sizeSqFt: Number,
        perks: [String],
      },
    ],
    itinerary: [{ day: Number, port: String, arrival: String, departure: String, highlight: String }],
    cancellationPolicy: { type: String, default: 'Flexible cancellation up to 30 days before sailing.' },
    images: [{ type: String }],
    rating: { type: Number, default: 4.8 },
    dataSource: { type: String, enum: ['LIVE_API', 'PARTNER_VERIFIED', 'DEMO_SAMPLE'], default: 'DEMO_SAMPLE' },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Cruise = mongoose.model<ICruise>('Cruise', cruiseSchema);

export interface IInsurancePlan extends Document {
  planName: string;
  providerName: string;
  authorizedPartnerNotice: string;
  scope: 'Domestic' | 'International';
  pricePerDay: number;
  basePremium: number;
  medicalEmergencyCover: string;
  tripCancellationCover: string;
  baggageLossCover: string;
  flightDelayCover: string;
  features: string[];
  exclusions: string[];
  isActive: boolean;
}

const insurancePlanSchema = new Schema<IInsurancePlan>(
  {
    planName: { type: String, required: true },
    providerName: { type: String, required: true },
    authorizedPartnerNotice: {
      type: String,
      default: 'Distributed through authorized insurance partner integrations. Policy underwriting belongs to the licensed insurer.',
    },
    scope: { type: String, enum: ['Domestic', 'International'], required: true, index: true },
    pricePerDay: { type: Number, required: true },
    basePremium: { type: Number, required: true },
    medicalEmergencyCover: { type: String, required: true },
    tripCancellationCover: { type: String, required: true },
    baggageLossCover: { type: String, required: true },
    flightDelayCover: { type: String, required: true },
    features: [{ type: String }],
    exclusions: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const InsurancePlan = mongoose.model<IInsurancePlan>('InsurancePlan', insurancePlanSchema);

export interface IVisaService extends Document {
  country: string;
  countryCode: string;
  region: string;
  visaType: string;
  processingTime: string;
  validity: string;
  stayDuration: string;
  entryType: 'Single' | 'Multiple';
  embassyFee: number;
  assistanceFee: number;
  requiredDocuments: string[];
  appointmentRequired: boolean;
  passportGuidance: string[];
  officialDisclaimer: string;
  isActive: boolean;
}

const visaServiceSchema = new Schema<IVisaService>(
  {
    country: { type: String, required: true, unique: true, index: true },
    countryCode: { type: String, required: true },
    region: { type: String, default: 'Asia' },
    visaType: { type: String, required: true },
    processingTime: { type: String, required: true },
    validity: { type: String, required: true },
    stayDuration: { type: String, required: true },
    entryType: { type: String, enum: ['Single', 'Multiple'], default: 'Single' },
    embassyFee: { type: Number, required: true },
    assistanceFee: { type: Number, required: true },
    requiredDocuments: [{ type: String }],
    appointmentRequired: { type: Boolean, default: false },
    passportGuidance: [{ type: String }],
    officialDisclaimer: {
      type: String,
      default:
        'TRAVEXA provides private visa & passport documentation assistance only and is not affiliated with any government embassy or official passport authority.',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const VisaService = mongoose.model<IVisaService>('VisaService', visaServiceSchema);
