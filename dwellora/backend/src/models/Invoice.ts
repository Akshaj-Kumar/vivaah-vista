import mongoose, { Document, Schema } from 'mongoose';

export interface IInvoice extends Document {
  invoiceNumber: string;
  bookingId?: mongoose.Types.ObjectId;
  contractId?: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  customerName: string;
  customerGstNumber?: string;
  billingAddress: string;
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPriceINR: number;
    totalINR: number;
  }>;
  subtotalINR: number;
  cgstINR: number;
  sgstINR: number;
  platformChargeINR: number;
  discountINR: number;
  totalAmountINR: number;
  issuedAt: Date;
  status: 'issued' | 'paid' | 'void';
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema = new Schema<IInvoice>(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', index: true },
    contractId: { type: Schema.Types.ObjectId, ref: 'Contract', index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerName: { type: String, required: true },
    customerGstNumber: String,
    billingAddress: { type: String, required: true },
    lineItems: [
      {
        description: { type: String, required: true },
        quantity: { type: Number, default: 1 },
        unitPriceINR: { type: Number, required: true },
        totalINR: { type: Number, required: true },
      },
    ],
    subtotalINR: { type: Number, required: true },
    cgstINR: { type: Number, default: 0 },
    sgstINR: { type: Number, default: 0 },
    platformChargeINR: { type: Number, default: 0 },
    discountINR: { type: Number, default: 0 },
    totalAmountINR: { type: Number, required: true },
    issuedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['issued', 'paid', 'void'], default: 'issued' },
  },
  { timestamps: true, collection: 'Invoices' }
);

export const Invoice = mongoose.model<IInvoice>('Invoice', InvoiceSchema);
