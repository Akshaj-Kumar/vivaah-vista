import mongoose, { Document, Schema } from 'mongoose';

export interface IQuotation extends Document {
  quotationNumber: string;
  customerId: mongoose.Types.ObjectId;
  serviceId: mongoose.Types.ObjectId;
  city: string;
  propertyType: string;
  projectTitle: string;
  requirements: string;
  areaSqft?: number;
  attachmentUrls: string[];
  inspectionPreferredDate?: Date;
  status: 'open' | 'inspection_scheduled' | 'quotes_received' | 'accepted' | 'rejected' | 'expired';
  offers: Array<{
    _id?: mongoose.Types.ObjectId;
    providerId?: mongoose.Types.ObjectId;
    agencyId?: mongoose.Types.ObjectId;
    providerName: string;
    quotedAmountINR: number;
    labourEstimateINR: number;
    materialEstimateINR: number;
    estimatedDays: number;
    scopeNotes: string;
    validUntil: Date;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: Date;
  }>;
  acceptedOfferId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const QuotationSchema = new Schema<IQuotation>(
  {
    quotationNumber: { type: String, required: true, unique: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    city: { type: String, required: true },
    propertyType: { type: String, default: 'Home' },
    projectTitle: { type: String, required: true },
    requirements: { type: String, required: true },
    areaSqft: Number,
    attachmentUrls: [{ type: String }],
    inspectionPreferredDate: Date,
    status: {
      type: String,
      enum: ['open', 'inspection_scheduled', 'quotes_received', 'accepted', 'rejected', 'expired'],
      default: 'open',
      index: true,
    },
    offers: [
      {
        providerId: { type: Schema.Types.ObjectId, ref: 'Provider' },
        agencyId: { type: Schema.Types.ObjectId, ref: 'Agency' },
        providerName: { type: String, required: true },
        quotedAmountINR: { type: Number, required: true },
        labourEstimateINR: { type: Number, default: 0 },
        materialEstimateINR: { type: Number, default: 0 },
        estimatedDays: { type: Number, default: 1 },
        scopeNotes: { type: String, required: true },
        validUntil: { type: Date, required: true },
        status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    acceptedOfferId: Schema.Types.ObjectId,
  },
  { timestamps: true, collection: 'Quotations' }
);

export const Quotation = mongoose.model<IQuotation>('Quotation', QuotationSchema);
