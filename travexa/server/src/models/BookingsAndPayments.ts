import mongoose, { Schema, Document } from 'mongoose';

export type BookingStatus =
  | 'Pending'
  | 'Payment Processing'
  | 'Confirmed'
  | 'Failed'
  | 'Cancelled'
  | 'Refund Processing'
  | 'Refunded';

export type ServiceModule =
  | 'flight'
  | 'hotel'
  | 'train'
  | 'bus'
  | 'cab'
  | 'package'
  | 'activity'
  | 'cruise'
  | 'insurance'
  | 'visa';

export interface IBookingItem extends Document {
  bookingId: mongoose.Types.ObjectId;
  serviceType: ServiceModule;
  serviceRefId: mongoose.Types.ObjectId;
  title: string;
  subtitle?: string;
  supplierName: string;
  supplierConfirmationRef: string;
  pnr?: string;
  travelDate: string;
  returnDate?: string;
  quantity: number;
  unitPrice: number;
  taxes: number;
  totalPrice: number;
  status: BookingStatus;
  meta: Record<string, unknown>;
}

const bookingItemSchema = new Schema<IBookingItem>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    serviceType: {
      type: String,
      enum: ['flight', 'hotel', 'train', 'bus', 'cab', 'package', 'activity', 'cruise', 'insurance', 'visa'],
      required: true,
      index: true,
    },
    serviceRefId: { type: Schema.Types.ObjectId, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    supplierName: { type: String, default: 'TRAVEXA Partner Network' },
    supplierConfirmationRef: { type: String, required: true, index: true },
    pnr: { type: String },
    travelDate: { type: String, required: true },
    returnDate: { type: String },
    quantity: { type: Number, default: 1, min: 1 },
    unitPrice: { type: Number, required: true },
    taxes: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Payment Processing', 'Confirmed', 'Failed', 'Cancelled', 'Refund Processing', 'Refunded'],
      default: 'Pending',
    },
    meta: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const BookingItem = mongoose.model<IBookingItem>('BookingItem', bookingItemSchema);

export interface IBooking extends Document {
  bookingReference: string;
  idempotencyKey?: string;
  userId: mongoose.Types.ObjectId;
  primaryServiceType: ServiceModule | 'multi_component';
  items: mongoose.Types.ObjectId[];
  travellers: Array<{
    firstName: string;
    lastName: string;
    age?: number;
    gender?: string;
    passportNumber?: string;
    seatAssigned?: string;
    mealSelected?: string;
  }>;
  contactEmail: string;
  contactPhone: string;
  currency: string;
  subtotal: number;
  taxes: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: 'unpaid' | 'processing' | 'paid' | 'failed' | 'refunded';
  isDemoBooking: boolean;
  invoiceNumber: string;
  gstDetails?: {
    companyName?: string;
    gstin?: string;
    cgst: number;
    sgst: number;
    igst: number;
  };
  cancellationReason?: string;
  cancelledAt?: Date;
  rescheduledDate?: string;
  notes?: string;
}

const bookingSchema = new Schema<IBooking>(
  {
    bookingReference: { type: String, required: true, unique: true, index: true },
    idempotencyKey: { type: String, unique: true, sparse: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    primaryServiceType: {
      type: String,
      enum: [
        'flight',
        'hotel',
        'train',
        'bus',
        'cab',
        'package',
        'activity',
        'cruise',
        'insurance',
        'visa',
        'multi_component',
      ],
      required: true,
      index: true,
    },
    items: [{ type: Schema.Types.ObjectId, ref: 'BookingItem' }],
    travellers: [
      {
        firstName: String,
        lastName: String,
        age: Number,
        gender: String,
        passportNumber: String,
        seatAssigned: String,
        mealSelected: String,
      },
    ],
    contactEmail: { type: String, required: true },
    contactPhone: { type: String, required: true },
    currency: { type: String, default: 'INR' },
    subtotal: { type: Number, required: true },
    taxes: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    couponCode: { type: String },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Payment Processing', 'Confirmed', 'Failed', 'Cancelled', 'Refund Processing', 'Refunded'],
      default: 'Pending',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'processing', 'paid', 'failed', 'refunded'],
      default: 'unpaid',
      index: true,
    },
    isDemoBooking: { type: Boolean, default: true },
    invoiceNumber: { type: String, required: true, unique: true },
    gstDetails: {
      companyName: String,
      gstin: String,
      cgst: { type: Number, default: 0 },
      sgst: { type: Number, default: 0 },
      igst: { type: Number, default: 0 },
    },
    cancellationReason: { type: String },
    cancelledAt: { type: Date },
    rescheduledDate: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);

export interface IPayment extends Document {
  bookingId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  gateway: 'razorpay' | 'stripe' | 'upi' | 'netbanking' | 'wallet' | 'card' | 'sandbox_demo';
  paymentMethod: string;
  orderId: string;
  paymentId?: string;
  signatureVerified: boolean;
  amount: number;
  currency: string;
  status: 'created' | 'processing' | 'captured' | 'failed' | 'refunded';
  isSandbox: boolean;
  failureReason?: string;
  webhookPayloadMeta?: Record<string, unknown>;
}

const paymentSchema = new Schema<IPayment>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    gateway: {
      type: String,
      enum: ['razorpay', 'stripe', 'upi', 'netbanking', 'wallet', 'card', 'sandbox_demo'],
      required: true,
    },
    paymentMethod: { type: String, default: 'UPI / Card (Tokenized)' },
    orderId: { type: String, required: true, unique: true, index: true },
    paymentId: { type: String, sparse: true, index: true },
    signatureVerified: { type: Boolean, default: false },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['created', 'processing', 'captured', 'failed', 'refunded'],
      default: 'created',
      index: true,
    },
    isSandbox: { type: Boolean, default: true },
    failureReason: { type: String },
    webhookPayloadMeta: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema);

export interface IRefund extends Document {
  bookingId: mongoose.Types.ObjectId;
  paymentId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  refundReference: string;
  reason: string;
  originalAmount: number;
  cancellationFee: number;
  refundAmount: number;
  status: 'requested' | 'approved' | 'processing' | 'processed' | 'rejected';
  adminNotes?: string;
  processedBy?: mongoose.Types.ObjectId;
  processedAt?: Date;
}

const refundSchema = new Schema<IRefund>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    refundReference: { type: String, required: true, unique: true },
    reason: { type: String, required: true },
    originalAmount: { type: Number, required: true },
    cancellationFee: { type: Number, default: 0 },
    refundAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['requested', 'approved', 'processing', 'processed', 'rejected'],
      default: 'requested',
      index: true,
    },
    adminNotes: { type: String },
    processedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    processedAt: { type: Date },
  },
  { timestamps: true }
);

export const Refund = mongoose.model<IRefund>('Refund', refundSchema);

export interface ITransaction extends Document {
  transactionRef: string;
  userId: mongoose.Types.ObjectId;
  bookingId?: mongoose.Types.ObjectId;
  paymentId?: mongoose.Types.ObjectId;
  type: 'debit' | 'credit' | 'refund' | 'partner_settlement';
  amount: number;
  currency: string;
  description: string;
  status: 'pending' | 'completed' | 'failed';
}

const transactionSchema = new Schema<ITransaction>(
  {
    transactionRef: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment' },
    type: { type: String, enum: ['debit', 'credit', 'refund', 'partner_settlement'], required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    description: { type: String, required: true },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  },
  { timestamps: true }
);

export const Transaction = mongoose.model<ITransaction>('Transaction', transactionSchema);

export interface ICoupon extends Document {
  code: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  maxDiscount: number;
  minOrderAmount: number;
  applicableModules: string[];
  validFrom: Date;
  validUntil: Date;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

const couponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    discountType: { type: String, enum: ['percentage', 'flat'], required: true },
    discountValue: { type: Number, required: true },
    maxDiscount: { type: Number, default: 5000 },
    minOrderAmount: { type: Number, default: 0 },
    applicableModules: [{ type: String }],
    validFrom: { type: Date, default: Date.now },
    validUntil: { type: Date, required: true },
    usageLimit: { type: Number, default: 1000 },
    usedCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Coupon = mongoose.model<ICoupon>('Coupon', couponSchema);
