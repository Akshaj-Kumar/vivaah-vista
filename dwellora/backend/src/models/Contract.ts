import mongoose, { Document, Schema } from 'mongoose';

export interface IContract extends Document {
  contractNumber: string;
  clientId: mongoose.Types.ObjectId;
  agencyId?: mongoose.Types.ObjectId;
  providerId?: mongoose.Types.ObjectId;
  contractType:
    | 'security_single_guard'
    | 'security_multiple_guards'
    | 'security_full_team'
    | 'security_event'
    | 'security_monthly'
    | 'security_long_term'
    | 'corporate_amc'
    | 'facility_management'
    | 'property_management';
  title: string;
  propertyAddress: string;
  city: string;
  guardCount: number;
  shiftType: '8_hour' | '12_hour' | '24_hour' | 'event';
  armedRequired: boolean;
  psaraAgreementAccepted: boolean;
  startDate: Date;
  endDate: Date;
  monthlyBillingINR: number;
  slaTerms: string;
  assignedPersonnelIds: mongoose.Types.ObjectId[];
  replacementRequests: Array<{
    _id?: mongoose.Types.ObjectId;
    personnelId: mongoose.Types.ObjectId;
    reason: string;
    urgency: 'normal' | 'emergency';
    status: 'pending' | 'assigned' | 'resolved';
    replacementPersonnelId?: mongoose.Types.ObjectId;
    requestedAt: Date;
  }>;
  renewalNotified: boolean;
  status: 'draft' | 'pending_approval' | 'active' | 'renewal_due' | 'completed' | 'terminated';
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ContractSchema = new Schema<IContract>(
  {
    contractNumber: { type: String, required: true, unique: true, index: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    agencyId: { type: Schema.Types.ObjectId, ref: 'Agency', index: true },
    providerId: { type: Schema.Types.ObjectId, ref: 'Provider', index: true },
    contractType: {
      type: String,
      enum: [
        'security_single_guard',
        'security_multiple_guards',
        'security_full_team',
        'security_event',
        'security_monthly',
        'security_long_term',
        'corporate_amc',
        'facility_management',
        'property_management',
      ],
      required: true,
    },
    title: { type: String, required: true },
    propertyAddress: { type: String, required: true },
    city: { type: String, required: true, index: true },
    guardCount: { type: Number, default: 1, min: 0 },
    shiftType: { type: String, enum: ['8_hour', '12_hour', '24_hour', 'event'], default: '12_hour' },
    armedRequired: { type: Boolean, default: false },
    psaraAgreementAccepted: { type: Boolean, default: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    monthlyBillingINR: { type: Number, required: true, min: 0 },
    slaTerms: { type: String, default: 'Standard DWELLORA SLA & replacement within 4 hours.' },
    assignedPersonnelIds: [{ type: Schema.Types.ObjectId, ref: 'SecurityPersonnel' }],
    replacementRequests: [
      {
        personnelId: { type: Schema.Types.ObjectId, ref: 'SecurityPersonnel', required: true },
        reason: { type: String, required: true },
        urgency: { type: String, enum: ['normal', 'emergency'], default: 'normal' },
        status: { type: String, enum: ['pending', 'assigned', 'resolved'], default: 'pending' },
        replacementPersonnelId: { type: Schema.Types.ObjectId, ref: 'SecurityPersonnel' },
        requestedAt: { type: Date, default: Date.now },
      },
    ],
    renewalNotified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['draft', 'pending_approval', 'active', 'renewal_due', 'completed', 'terminated'],
      default: 'pending_approval',
      index: true,
    },
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'Contracts' }
);

export const Contract = mongoose.model<IContract>('Contract', ContractSchema);
