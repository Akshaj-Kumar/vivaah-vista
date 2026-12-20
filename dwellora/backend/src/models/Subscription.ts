import mongoose, { Document, Schema } from 'mongoose';

export interface ISubscription extends Document {
  userId: mongoose.Types.ObjectId;
  planType:
    | 'prime_membership'
    | 'amc_electrical'
    | 'amc_plumbing'
    | 'amc_ac'
    | 'amc_complete_home'
    | 'weekly_cleaning'
    | 'monthly_cleaning'
    | 'regular_gardening'
    | 'scheduled_maintenance';
  title: string;
  frequency: 'weekly' | 'monthly' | 'quarterly' | 'annual';
  priceINR: number;
  city: string;
  addressId?: mongoose.Types.ObjectId;
  nextScheduledDate?: Date;
  status: 'active' | 'paused' | 'cancelled' | 'expired';
  startedAt: Date;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    planType: {
      type: String,
      enum: [
        'prime_membership',
        'amc_electrical',
        'amc_plumbing',
        'amc_ac',
        'amc_complete_home',
        'weekly_cleaning',
        'monthly_cleaning',
        'regular_gardening',
        'scheduled_maintenance',
      ],
      required: true,
    },
    title: { type: String, required: true },
    frequency: { type: String, enum: ['weekly', 'monthly', 'quarterly', 'annual'], required: true },
    priceINR: { type: Number, required: true, min: 0 },
    city: { type: String, default: 'Bengaluru' },
    addressId: { type: Schema.Types.ObjectId, ref: 'Address' },
    nextScheduledDate: Date,
    status: { type: String, enum: ['active', 'paused', 'cancelled', 'expired'], default: 'active', index: true },
    startedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: 'Subscriptions' }
);

export const Subscription = mongoose.model<ISubscription>('Subscription', SubscriptionSchema);
