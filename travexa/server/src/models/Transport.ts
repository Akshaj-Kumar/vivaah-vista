import mongoose, { Schema, Document } from 'mongoose';
import type { InventorySource } from './FlightsAndHotels';

export interface ITrain extends Document {
  trainNumber: string;
  trainName: string;
  trainType: 'Vande Bharat' | 'Rajdhani' | 'Shatabdi' | 'Duronto' | 'Superfast' | 'Express';
  fromStationCode: string;
  fromStationName: string;
  fromCity: string;
  toStationCode: string;
  toStationName: string;
  toCity: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  durationMinutes: number;
  distanceKm: number;
  hasPantry: boolean;
  runsOn: string[];
  quotas: string[];
  routeStops: Array<{
    stationCode: string;
    stationName: string;
    arrival: string;
    departure: string;
    day: number;
    distanceKm: number;
  }>;
  classes: Array<{
    code: '1A' | '2A' | '3A' | '3E' | 'CC' | 'EC' | 'SL';
    name: string;
    fare: number;
    tatkalCharges: number;
    availabilityStatus: string;
    seatsAvailable: number;
  }>;
  dataSource: InventorySource;
  providerName: string;
  authorizedIntegrationNotice: string;
  isActive: boolean;
}

const trainSchema = new Schema<ITrain>(
  {
    trainNumber: { type: String, required: true, unique: true, index: true },
    trainName: { type: String, required: true, index: true },
    trainType: {
      type: String,
      enum: ['Vande Bharat', 'Rajdhani', 'Shatabdi', 'Duronto', 'Superfast', 'Express'],
      default: 'Superfast',
    },
    fromStationCode: { type: String, required: true, uppercase: true, index: true },
    fromStationName: { type: String, required: true },
    fromCity: { type: String, required: true, index: true },
    toStationCode: { type: String, required: true, uppercase: true, index: true },
    toStationName: { type: String, required: true },
    toCity: { type: String, required: true, index: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    duration: { type: String, required: true },
    durationMinutes: { type: Number, default: 480 },
    distanceKm: { type: Number, default: 500 },
    hasPantry: { type: Boolean, default: true },
    runsOn: [{ type: String }],
    quotas: { type: [String], default: ['General', 'Tatkal', 'Ladies', 'Senior Citizen'] },
    routeStops: [
      {
        stationCode: String,
        stationName: String,
        arrival: String,
        departure: String,
        day: Number,
        distanceKm: Number,
      },
    ],
    classes: [
      {
        code: { type: String, enum: ['1A', '2A', '3A', '3E', 'CC', 'EC', 'SL'], required: true },
        name: String,
        fare: Number,
        tatkalCharges: { type: Number, default: 300 },
        availabilityStatus: String,
        seatsAvailable: Number,
      },
    ],
    dataSource: { type: String, enum: ['LIVE_API', 'PARTNER_VERIFIED', 'DEMO_SAMPLE'], default: 'DEMO_SAMPLE' },
    providerName: { type: String, default: 'IRCTC Authorized Partner Adapter (Demo Preview Mode)' },
    authorizedIntegrationNotice: {
      type: String,
      default:
        'Railway schedules shown in Demo Mode. Confirmed Indian Railways reservations require live IRCTC authorized partner credentials.',
    },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Train = mongoose.model<ITrain>('Train', trainSchema);

export interface IBus extends Document {
  operatorName: string;
  operatorType: 'Government' | 'Private';
  busType: 'AC Sleeper' | 'Non-AC Sleeper' | 'AC Semi-Sleeper' | 'Volvo Multi-Axle' | 'Electric AC';
  isAC: boolean;
  isElectric: boolean;
  fromCity: string;
  toCity: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  fare: number;
  rating: number;
  totalSeats: number;
  availableSeats: number;
  boardingPoints: Array<{ name: string; time: string; address: string }>;
  droppingPoints: Array<{ name: string; time: string; address: string }>;
  amenities: string[];
  cancellationPolicy: string;
  seatLayout: Array<{
    seatNo: string;
    deck: 'lower' | 'upper';
    row: number;
    col: number;
    type: 'seater' | 'sleeper';
    isBooked: boolean;
    genderRestriction: 'any' | 'female_only' | 'male_only';
    price: number;
  }>;
  partnerId?: mongoose.Types.ObjectId;
  dataSource: InventorySource;
  isActive: boolean;
}

const busSchema = new Schema<IBus>(
  {
    operatorName: { type: String, required: true, index: true },
    operatorType: { type: String, enum: ['Government', 'Private'], default: 'Private', index: true },
    busType: {
      type: String,
      enum: ['AC Sleeper', 'Non-AC Sleeper', 'AC Semi-Sleeper', 'Volvo Multi-Axle', 'Electric AC'],
      required: true,
      index: true,
    },
    isAC: { type: Boolean, default: true, index: true },
    isElectric: { type: Boolean, default: false, index: true },
    fromCity: { type: String, required: true, index: true },
    toCity: { type: String, required: true, index: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    duration: { type: String, required: true },
    fare: { type: Number, required: true, index: true },
    rating: { type: Number, default: 4.4 },
    totalSeats: { type: Number, default: 36 },
    availableSeats: { type: Number, default: 22 },
    boardingPoints: [{ name: String, time: String, address: String }],
    droppingPoints: [{ name: String, time: String, address: String }],
    amenities: [{ type: String }],
    cancellationPolicy: { type: String, default: '50% refund up to 12 hours prior to departure.' },
    seatLayout: [
      {
        seatNo: String,
        deck: { type: String, enum: ['lower', 'upper'] },
        row: Number,
        col: Number,
        type: { type: String, enum: ['seater', 'sleeper'] },
        isBooked: Boolean,
        genderRestriction: { type: String, enum: ['any', 'female_only', 'male_only'], default: 'any' },
        price: Number,
      },
    ],
    partnerId: { type: Schema.Types.ObjectId, ref: 'Partner', index: true },
    dataSource: { type: String, enum: ['LIVE_API', 'PARTNER_VERIFIED', 'DEMO_SAMPLE'], default: 'DEMO_SAMPLE' },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Bus = mongoose.model<IBus>('Bus', busSchema);

export interface IVehicle extends Document {
  registrationNumber: string;
  modelName: string;
  category: 'Hatchback' | 'Sedan' | 'SUV' | 'Premium Sedan' | 'Luxury Car' | 'Tempo Traveller' | 'Mini Bus';
  seatCapacity: number;
  luggageCapacity: number;
  fuelType: 'Petrol' | 'Diesel' | 'CNG' | 'Electric' | 'Hybrid';
  acAvailable: boolean;
  driverName: string;
  driverPhone: string;
  driverRating: number;
  imageUrl: string;
  partnerId?: mongoose.Types.ObjectId;
  isAvailable: boolean;
}

const vehicleSchema = new Schema<IVehicle>(
  {
    registrationNumber: { type: String, required: true, unique: true },
    modelName: { type: String, required: true },
    category: {
      type: String,
      enum: ['Hatchback', 'Sedan', 'SUV', 'Premium Sedan', 'Luxury Car', 'Tempo Traveller', 'Mini Bus'],
      required: true,
      index: true,
    },
    seatCapacity: { type: Number, required: true },
    luggageCapacity: { type: Number, default: 2 },
    fuelType: { type: String, enum: ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'], default: 'Diesel' },
    acAvailable: { type: Boolean, default: true },
    driverName: { type: String, required: true },
    driverPhone: { type: String, required: true },
    driverRating: { type: Number, default: 4.7 },
    imageUrl: { type: String, default: '' },
    partnerId: { type: Schema.Types.ObjectId, ref: 'Partner' },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Vehicle = mongoose.model<IVehicle>('Vehicle', vehicleSchema);

export interface ICab extends Document {
  title: string;
  serviceType:
    | 'Outstation Cabs'
    | 'Airport Transfers'
    | 'Railway Station Transfers'
    | 'Local City Rides'
    | 'One-way Cabs'
    | 'Round-trip Cabs'
    | 'Hourly Rental'
    | 'Premium Transfers';
  category: 'Hatchback' | 'Sedan' | 'SUV' | 'Premium Sedan' | 'Luxury Car' | 'Tempo Traveller' | 'Mini Bus';
  city: string;
  baseFare: number;
  perKmRate: number;
  perHourRate: number;
  includedKm: number;
  features: string[];
  vehicleId?: mongoose.Types.ObjectId;
  vehicleSummary: {
    modelName: string;
    seats: number;
    bags: number;
    ac: boolean;
    driverName: string;
    driverPhone: string;
    driverRating: number;
  };
  imageUrl: string;
  luggageAssistance: boolean;
  chauffeurService: boolean;
  partnerId?: mongoose.Types.ObjectId;
  dataSource: InventorySource;
  isActive: boolean;
}

const cabSchema = new Schema<ICab>(
  {
    title: { type: String, required: true },
    serviceType: {
      type: String,
      enum: [
        'Outstation Cabs',
        'Airport Transfers',
        'Railway Station Transfers',
        'Local City Rides',
        'One-way Cabs',
        'Round-trip Cabs',
        'Hourly Rental',
        'Premium Transfers',
      ],
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['Hatchback', 'Sedan', 'SUV', 'Premium Sedan', 'Luxury Car', 'Tempo Traveller', 'Mini Bus'],
      required: true,
      index: true,
    },
    city: { type: String, required: true, index: true },
    baseFare: { type: Number, required: true },
    perKmRate: { type: Number, required: true },
    perHourRate: { type: Number, default: 350 },
    includedKm: { type: Number, default: 40 },
    features: [{ type: String }],
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    vehicleSummary: {
      modelName: String,
      seats: Number,
      bags: Number,
      ac: Boolean,
      driverName: String,
      driverPhone: String,
      driverRating: Number,
    },
    imageUrl: { type: String, default: '' },
    luggageAssistance: { type: Boolean, default: true },
    chauffeurService: { type: Boolean, default: false },
    partnerId: { type: Schema.Types.ObjectId, ref: 'Partner', index: true },
    dataSource: { type: String, enum: ['LIVE_API', 'PARTNER_VERIFIED', 'DEMO_SAMPLE'], default: 'DEMO_SAMPLE' },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Cab = mongoose.model<ICab>('Cab', cabSchema);
