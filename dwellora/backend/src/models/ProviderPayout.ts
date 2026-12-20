import mongoose, { Document, Schema } from 'mongoose';

export interface IProviderPayout extends Document {
  providerId?: mongoose.Types.ObjectId;
  agencyId?: mongoose.Types.ObjectId;
  amountINR: number;
  commissionDeductedINR: number;
  netPayoutINR: number;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  payoutReference?: string;
  requestedAt: Date;
  processedBy?: mongoose.Types.ObjectId;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProviderPayoutSchema = new Schema<IProviderPayout>(
  {
    providerId: { type: Schema.Types.ObjectId, ref: 'Provider', index: true },
    agencyId: { type: Schema.Types.ObjectId, ref: 'Agency', index: true },
    amountINR: { type: Number, required: true, min: 1 },
    commissionDeductedINR: { type: Number, default: 0 },
    netPayoutINR: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['pending', 'approved', 'paid', 'rejected'], default: 'pending', index: true },
    payoutReference: String,
    requestedAt: { type: Date, default: Date.now },
    processedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    processedAt: Date,
  },
  { timestamps: true, collection: 'ProviderPayouts' }
);

export const ProviderPayout = mongoose.model<IProviderPayout>('ProviderPayout', ProviderPayoutSchema);
