import mongoose, { Document, Schema } from 'mongoose';

export interface IRefund extends Document {
  bookingId: mongoose.Types.ObjectId;
  paymentId?: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  amountINR: number;
  reason: string;
  refundMethod: 'original_payment' | 'dwellora_wallet';
  status: 'requested' | 'approved' | 'processed' | 'rejected';
  gatewayRefundId?: string;
  processedBy?: mongoose.Types.ObjectId;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RefundSchema = new Schema<IRefund>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment' },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amountINR: { type: Number, required: true, min: 0 },
    reason: { type: String, required: true },
    refundMethod: { type: String, enum: ['original_payment', 'dwellora_wallet'], default: 'dwellora_wallet' },
    status: { type: String, enum: ['requested', 'approved', 'processed', 'rejected'], default: 'requested', index: true },
    gatewayRefundId: String,
    processedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    processedAt: Date,
  },
  { timestamps: true, collection: 'Refunds' }
);

export const Refund = mongoose.model<IRefund>('Refund', RefundSchema);
