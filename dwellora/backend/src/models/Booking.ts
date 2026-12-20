import mongoose, { Document, Schema } from 'mongoose';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Professional Assigned'
  | 'Accepted'
  | 'On The Way'
  | 'Arrived'
  | 'Service Started'
  | 'Completed'
  | 'Cancelled'
  | 'Refund Initiated'
  | 'Refunded';

export interface IAdditionalCharge {
  _id?: mongoose.Types.ObjectId;
  description: string;
  category: 'labour' | 'material' | 'additional_work';
  amountINR: number;
  customerApproved: boolean;
  approvedAt?: Date;
  requestedAt: Date;
}

export interface IBooking extends Document {
  bookingNumber: string;
  customerId: mongoose.Types.ObjectId;
  serviceId: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  providerId?: mongoose.Types.ObjectId;
  agencyId?: mongoose.Types.ObjectId;
  assignmentMode: 'manual' | 'automatic';
  propertyType: 'Home' | 'Apartment' | 'Villa' | 'Office' | 'Shop' | 'Commercial property' | 'Society' | 'Event venue';
  addressSnapshot: {
    label: string;
    line1: string;
    line2?: string;
    landmark?: string;
    city: string;
    state: string;
    pinCode: string;
    lat?: number;
    lng?: number;
  };
  problemDescription: string;
  mediaAttachments: Array<{
    url: string;
    type: 'image' | 'video';
  }>;
  scheduledDate: Date;
  timeSlot: string;
  isEmergency: boolean;
  pricingBreakdown: {
    pricingModel: string;
    basePrice: number;
    labourCharges: number;
    materialCharges: number;
    additionalWorkCharges: number;
    emergencyFee: number;
    applicableTaxes: number;
    platformCharges: number;
    discountAmount: number;
    finalAmount: number;
    couponCode?: string;
  };
  additionalCharges: IAdditionalCharge[];
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod' | 'razorpay';
  paymentStatus: 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded';
  status: BookingStatus;
  statusHistory: Array<{
    status: BookingStatus;
    changedBy: mongoose.Types.ObjectId;
    note?: string;
    timestamp: Date;
  }>;
  cancellationReason?: string;
  cancelledAt?: Date;
  completedAt?: Date;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    bookingNumber: { type: String, required: true, unique: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    providerId: { type: Schema.Types.ObjectId, ref: 'Provider', index: true },
    agencyId: { type: Schema.Types.ObjectId, ref: 'Agency', index: true },
    assignmentMode: { type: String, enum: ['manual', 'automatic'], default: 'automatic' },
    propertyType: {
      type: String,
      enum: ['Home', 'Apartment', 'Villa', 'Office', 'Shop', 'Commercial property', 'Society', 'Event venue'],
      default: 'Home',
    },
    addressSnapshot: {
      label: { type: String, required: true },
      line1: { type: String, required: true },
      line2: String,
      landmark: String,
      city: { type: String, required: true, index: true },
      state: { type: String, required: true },
      pinCode: { type: String, required: true },
      lat: Number,
      lng: Number,
    },
    problemDescription: { type: String, required: true },
    mediaAttachments: [
      {
        url: { type: String, required: true },
        type: { type: String, enum: ['image', 'video'], default: 'image' },
      },
    ],
    scheduledDate: { type: Date, required: true, index: true },
    timeSlot: { type: String, required: true },
    isEmergency: { type: Boolean, default: false, index: true },
    pricingBreakdown: {
      pricingModel: { type: String, required: true },
      basePrice: { type: Number, default: 0 },
      labourCharges: { type: Number, default: 0 },
      materialCharges: { type: Number, default: 0 },
      additionalWorkCharges: { type: Number, default: 0 },
      emergencyFee: { type: Number, default: 0 },
      applicableTaxes: { type: Number, default: 0 },
      platformCharges: { type: Number, default: 0 },
      discountAmount: { type: Number, default: 0 },
      finalAmount: { type: Number, required: true },
      couponCode: String,
    },
    additionalCharges: [
      {
        description: { type: String, required: true },
        category: { type: String, enum: ['labour', 'material', 'additional_work'], default: 'additional_work' },
        amountINR: { type: Number, required: true, min: 0 },
        customerApproved: { type: Boolean, default: false },
        approvedAt: Date,
        requestedAt: { type: Date, default: Date.now },
      },
    ],
    paymentMethod: {
      type: String,
      enum: ['upi', 'card', 'netbanking', 'wallet', 'cod', 'razorpay'],
      default: 'razorpay',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'pending', 'paid', 'failed', 'refunded'],
      default: 'unpaid',
      index: true,
    },
    status: {
      type: String,
      enum: [
        'Pending',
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
      ],
      default: 'Pending',
      index: true,
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        changedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        note: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
    cancellationReason: String,
    cancelledAt: Date,
    completedAt: Date,
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Bookings' }
);

export const Booking = mongoose.model<IBooking>('Booking', BookingSchema);
