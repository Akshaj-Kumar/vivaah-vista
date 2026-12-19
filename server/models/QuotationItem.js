const mongoose = require('mongoose');

const quotationItemSchema = new mongoose.Schema(
  {
    quotation: { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation', required: true, index: true },
    category: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    pricingUnit: { type: String, default: 'fixed' },
    quantity: { type: Number, default: 1 },
    unitPrice: { type: Number, default: 0 },
    isRequestQuote: { type: Boolean, default: false },
    lineTotal: { type: Number, default: 0 },
    eventName: { type: String },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuotationItem', quotationItemSchema);
