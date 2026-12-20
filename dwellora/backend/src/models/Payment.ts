import mongoose, { Document, Schema } from 'mongoose';

export interface IPayment extends Document {
  bookingId?: mongoose.Types.ObjectId;
  contractId?: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  gateway: 'razorpay' | 'wallet' | 'cod';
  method: 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod';
  amountINR: number;
  currency: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  signatureVerified: boolean;
  webhookVerified: boolean;
  status: 'created' | 'authorized' | 'captured' | 'failed' | 'refunded';
  failureReason?: string;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', index: true },
    contractId: { type: Schema.Types.ObjectId, ref: 'Contract', index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    gateway: { type: String, enum: ['razorpay', 'wallet', 'cod'], required: true },
    method: { type: String, enum: ['upi', 'card', 'netbanking', 'wallet', 'cod'], required: true },
    amountINR: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String, index: true },
    razorpaySignature: String,
    signatureVerified: { type: Boolean, default: false },
    webhookVerified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['created', 'authorized', 'captured', 'failed', 'refunded'],
      default: 'created',
      index: true,
    },
    failureReason: String,
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Payments' }
);

export const Payment = mongoose.model<IPayment>('Payment', PaymentSchema);
