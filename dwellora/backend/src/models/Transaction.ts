import mongoose, { Document, Schema } from 'mongoose';

export interface ITransaction extends Document {
  userId: mongoose.Types.ObjectId;
  paymentId?: mongoose.Types.ObjectId;
  bookingId?: mongoose.Types.ObjectId;
  type: 'payment' | 'refund_credit' | 'promo_credit' | 'referral_reward' | 'wallet_debit' | 'provider_payout' | 'commission';
  direction: 'credit' | 'debit';
  amountINR: number;
  description: string;
  referenceId: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment' },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
    type: {
      type: String,
      enum: ['payment', 'refund_credit', 'promo_credit', 'referral_reward', 'wallet_debit', 'provider_payout', 'commission'],
      required: true,
    },
    direction: { type: String, enum: ['credit', 'debit'], required: true },
    amountINR: { type: Number, required: true, min: 0 },
    description: { type: String, required: true },
    referenceId: { type: String, required: true, unique: true },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  },
  { timestamps: true, collection: 'Transactions' }
);

export const Transaction = mongoose.model<ITransaction>('Transaction', TransactionSchema);
