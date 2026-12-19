const mongoose = require('mongoose');

const quotationSchema = new mongoose.Schema(
  {
    quotationNumber: { type: String, required: true, unique: true, index: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    version: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ['draft', 'sent', 'negotiation', 'approved', 'rejected', 'expired'],
      default: 'draft',
      index: true,
    },
    currency: { type: String, default: 'INR' },
    subtotal: { type: Number, required: true, default: 0 },
    seasonalAdjustment: { type: Number, default: 0 },
    weekendAdjustment: { type: Number, default: 0 },
    serviceCharges: { type: Number, default: 0 },
    contingency: { type: Number, default: 0 },
    platformCommission: { type: Number, default: 0 },
    taxes: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    couponCode: { type: String },
    totalEstimatedCost: { type: Number, required: true, default: 0 },
    perPersonCost: { type: Number, default: 0 },
    advancePaymentAmount: { type: Number, default: 0 },
    remainingPaymentAmount: { type: Number, default: 0 },
    hasUnpricedCustomQuotes: { type: Boolean, default: false },
    validUntil: { type: Date },
    adminNotes: { type: String },
    customerFeedback: { type: String },
    approvedByAdmin: { type: Boolean, default: false },
    approvedByCustomerAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quotation', quotationSchema);
