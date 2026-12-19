const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    quotation: { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation' },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    paymentType: {
      type: String,
      enum: ['advance', 'milestone', 'final', 'refund'],
      default: 'advance',
    },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'INR' },
    gateway: { type: String, default: 'razorpay' },
    isTestMode: { type: Boolean, default: true },
    razorpayOrderId: { type: String, required: true, index: true },
    razorpayPaymentId: { type: String, index: true },
    razorpaySignature: { type: String },
    serverVerified: { type: Boolean, default: false, index: true },
    webhookVerified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['created', 'verified_paid', 'failed', 'refunded'],
      default: 'created',
      index: true,
    },
    paidAt: { type: Date },
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
