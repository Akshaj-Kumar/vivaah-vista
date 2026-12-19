const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    quotation: { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation' },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    issuedAt: { type: Date, default: Date.now },
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, required: true },
    balanceAmount: { type: Number, required: true },
    status: { type: String, enum: ['issued', 'partially_paid', 'paid', 'void'], default: 'partially_paid' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Invoice', invoiceSchema);
