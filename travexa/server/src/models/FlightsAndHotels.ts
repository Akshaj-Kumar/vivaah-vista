import mongoose, { Schema, Document } from 'mongoose';

export type InventorySource = 'LIVE_API' | 'PARTNER_VERIFIED' | 'DEMO_SAMPLE';

export interface IFlight extends Document {
  flightNumber: string;
  airline: string;
  airlineCode: string;
  airlineLogo?: string;
  fromCode: string;
  fromCity: string;
  fromAirport: string;
  toCode: string;
  toCity: string;
  toAirport: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  stops: number;
  layoverCities: string[];
  isInternational: boolean;
  aircraft: string;
  baggage: { cabin: string; checkIn: string };
  mealsIncluded: boolean;
  availableMeals: string[];
  classes: Array<{
    cabin: 'economy' | 'premium_economy' | 'business' | 'first';
    baseFare: number;
    taxes: number;
    seatsAvailable: number;
    refundable: boolean;
    cancellationFee: number;
    rescheduleFee: number;
  }>;
  seatMap: Array<{
    seatNo: string;
    cabin: string;
    isWindow: boolean;
    isAisle: boolean;
    extraCharge: number;
    isOccupied: boolean;
  }>;
  dataSource: InventorySource;
  providerName: string;
  isActive: boolean;
}

const flightSchema = new Schema<IFlight>(
  {
    flightNumber: { type: String, required: true, index: true },
    airline: { type: String, required: true, index: true },
    airlineCode: { type: String, required: true },
    airlineLogo: { type: String, default: '' },
    fromCode: { type: String, required: true, uppercase: true, index: true },
    fromCity: { type: String, required: true, index: true },
    fromAirport: { type: String, required: true },
    toCode: { type: String, required: true, uppercase: true, index: true },
    toCity: { type: String, required: true, index: true },
    toAirport: { type: String, required: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    durationMinutes: { type: Number, required: true },
    stops: { type: Number, default: 0, index: true },
    layoverCities: [{ type: String }],
    isInternational: { type: Boolean, default: false, index: true },
    aircraft: { type: String, default: 'Airbus A320neo' },
    baggage: {
      cabin: { type: String, default: '7 kg' },
      checkIn: { type: String, default: '15 kg' },
    },
    mealsIncluded: { type: Boolean, default: false },
    availableMeals: [{ type: String }],
    classes: [
      {
        cabin: { type: String, enum: ['economy', 'premium_economy', 'business', 'first'], required: true },
        baseFare: { type: Number, required: true },
        taxes: { type: Number, required: true },
        seatsAvailable: { type: Number, default: 24 },
        refundable: { type: Boolean, default: false },
        cancellationFee: { type: Number, default: 3000 },
        rescheduleFee: { type: Number, default: 2500 },
      },
    ],
    seatMap: [
      {
        seatNo: String,
        cabin: String,
        isWindow: Boolean,
        isAisle: Boolean,
        extraCharge: Number,
        isOccupied: Boolean,
      },
    ],
    dataSource: { type: String, enum: ['LIVE_API', 'PARTNER_VERIFIED', 'DEMO_SAMPLE'], default: 'DEMO_SAMPLE' },
    providerName: { type: String, default: 'TRAVEXA Demo Aviation Feed' },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

flightSchema.index({ fromCode: 1, toCode: 1, isActive: 1 });
export const Flight = mongoose.model<IFlight>('Flight', flightSchema);

export interface IFlightSearch extends Document {
  userId?: mongoose.Types.ObjectId;
  tripType: 'one-way' | 'round-trip' | 'multi-city';
  fromCode: string;
  toCode: string;
  departureDate: string;
  returnDate?: string;
  cabinClass: string;
  passengers: { adults: number; children: number; infants: number };
  resultsCount: number;
}

const flightSearchSchema = new Schema<IFlightSearch>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    tripType: { type: String, enum: ['one-way', 'round-trip', 'multi-city'], default: 'one-way' },
    fromCode: { type: String, required: true },
    toCode: { type: String, required: true },
    departureDate: { type: String, required: true },
    returnDate: { type: String },
    cabinClass: { type: String, default: 'economy' },
    passengers: {
      adults: { type: Number, default: 1 },
      children: { type: Number, default: 0 },
      infants: { type: Number, default: 0 },
    },
    resultsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const FlightSearch = mongoose.model<IFlightSearch>('FlightSearch', flightSearchSchema);

export interface IHotel extends Document {
  name: string;
  slug: string;
  city: string;
  state: string;
  country: string;
  address: string;
  starRating: number;
  category:
    | 'Luxury'
    | 'Budget'
    | 'Resort'
    | 'Villa'
    | 'Beach Resort'
    | 'Mountain Resort'
    | 'Business Hotel'
    | 'Family-Friendly'
    | 'Couple-Friendly'
    | 'Homestay'
    | 'Hostel'
    | 'Apartment'
    | 'Premium Suite';
  images: string[];
  description: string;
  startingPricePerNight: number;
  taxesPercent: number;
  amenities: string[];
  breakfastIncluded: boolean;
  coordinates: { lat: number; lng: number };
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  rating: number;
  reviewCount: number;
  partnerId?: mongoose.Types.ObjectId;
  dataSource: InventorySource;
  providerName: string;
  isFeatured: boolean;
  isActive: boolean;
}

const hotelSchema = new Schema<IHotel>(
  {
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    city: { type: String, required: true, index: true },
    state: { type: String, default: '' },
    country: { type: String, required: true, index: true },
    address: { type: String, required: true },
    starRating: { type: Number, min: 1, max: 5, default: 4, index: true },
    category: {
      type: String,
      enum: [
        'Luxury',
        'Budget',
        'Resort',
        'Villa',
        'Beach Resort',
        'Mountain Resort',
        'Business Hotel',
        'Family-Friendly',
        'Couple-Friendly',
        'Homestay',
        'Hostel',
        'Apartment',
        'Premium Suite',
      ],
      default: 'Luxury',
      index: true,
    },
    images: [{ type: String }],
    description: { type: String, required: true },
    startingPricePerNight: { type: Number, required: true, index: true },
    taxesPercent: { type: Number, default: 12 },
    amenities: [{ type: String }],
    breakfastIncluded: { type: Boolean, default: true },
    coordinates: {
      lat: { type: Number, default: 28.6139 },
      lng: { type: Number, default: 77.209 },
    },
    checkInTime: { type: String, default: '14:00' },
    checkOutTime: { type: String, default: '11:00' },
    cancellationPolicy: { type: String, default: 'Free cancellation up to 48 hours before check-in.' },
    rating: { type: Number, default: 4.5, index: true },
    reviewCount: { type: Number, default: 120 },
    partnerId: { type: Schema.Types.ObjectId, ref: 'Partner', index: true },
    dataSource: { type: String, enum: ['LIVE_API', 'PARTNER_VERIFIED', 'DEMO_SAMPLE'], default: 'DEMO_SAMPLE' },
    providerName: { type: String, default: 'TRAVEXA Sample Hospitality Catalog' },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

hotelSchema.index({ city: 'text', name: 'text', country: 'text', category: 'text' });
export const Hotel = mongoose.model<IHotel>('Hotel', hotelSchema);

export interface IHotelRoom extends Document {
  hotelId: mongoose.Types.ObjectId;
  roomType: string;
  bedType: string;
  maxAdults: number;
  maxChildren: number;
  sizeSqFt: number;
  pricePerNight: number;
  breakfastIncluded: boolean;
  refundable: boolean;
  amenities: string[];
  totalRooms: number;
  availableRooms: number;
  images: string[];
}

const hotelRoomSchema = new Schema<IHotelRoom>(
  {
    hotelId: { type: Schema.Types.ObjectId, ref: 'Hotel', required: true, index: true },
    roomType: { type: String, required: true },
    bedType: { type: String, default: 'King Bed' },
    maxAdults: { type: Number, default: 2 },
    maxChildren: { type: Number, default: 1 },
    sizeSqFt: { type: Number, default: 360 },
    pricePerNight: { type: Number, required: true },
    breakfastIncluded: { type: Boolean, default: true },
    refundable: { type: Boolean, default: true },
    amenities: [{ type: String }],
    totalRooms: { type: Number, default: 10 },
    availableRooms: { type: Number, default: 6 },
    images: [{ type: String }],
  },
  { timestamps: true }
);

export const HotelRoom = mongoose.model<IHotelRoom>('HotelRoom', hotelRoomSchema);
