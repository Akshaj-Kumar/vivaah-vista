const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Quotation = require('../models/Quotation');
const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const VenueAvailability = require('../models/VenueAvailability');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const {
  createRazorpayTestOrder,
  verifyRazorpaySignature,
  generateTestSignature,
  verifyRazorpayWebhookSignature,
} = require('../services/paymentService');
const { expandDateRange } = require('./availabilityRoutes');
const { logAudit } = require('../middleware/audit');

// POST /api/payments/create-order - Razorpay TEST MODE order creation
router.post('/create-order', protect, async (req, res, next) => {
  try {
    const { bookingId, paymentType = 'advance' } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (String(booking.customer) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Strict rule: final booking requires quotation approval
    if (!booking.quotationApproved) {
      return res.status(400).json({
        success: false,
        message: 'Please approve your quotation before initiating payment.',
      });
    }

    const total = booking.pricingSummary?.totalEstimatedCost || 0;
    const alreadyPaid = booking.totalPaid || 0;
    const remaining = Math.max(0, total - alreadyPaid);
    const amount =
      paymentType === 'final'
        ? remaining
        : Math.min(remaining || booking.pricingSummary?.advancePayment || 50000, booking.pricingSummary?.advancePayment || 50000);

    if (amount <= 0) {
      return res.status(400).json({ success: false, message: 'No remaining balance due on this booking' });
    }

    const order = await createRazorpayTestOrder({
      amountInINR: amount,
      receipt: `rcpt_${booking.bookingCode}`,
      notes: { bookingCode: booking.bookingCode, paymentType },
    });

    const quotation = await Quotation.findOne({ booking: booking._id }).sort({ version: -1 });

    const payment = await Payment.create({
      booking: booking._id,
      quotation: quotation ? quotation._id : undefined,
      customer: req.user._id,
      paymentType,
      amount,
      currency: 'INR',
      isTestMode: true,
      razorpayOrderId: order.orderId,
      status: 'created',
      notes: 'Razorpay TEST MODE order created; awaiting server-side verification.',
    });

    res.json({
      success: true,
      data: {
        paymentId: payment._id,
        orderId: order.orderId,
        amount: order.amount,
        amountINR: amount,
        currency: 'INR',
        keyId: order.keyId,
        isSimulatedTestMode: order.isSimulatedTestMode,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Shared server-side verification & booking confirmation handler
async function finalizeVerifiedPayment(payment, razorpayPaymentId, razorpaySignature, req) {
  payment.razorpayPaymentId = razorpayPaymentId;
  payment.razorpaySignature = razorpaySignature;
  payment.serverVerified = true;
  payment.status = 'verified_paid';
  payment.paidAt = new Date();
  await payment.save();

  const booking = await Booking.findById(payment.booking);
  if (booking) {
    booking.totalPaid = (booking.totalPaid || 0) + payment.amount;
    booking.availabilityVerified = true;
    booking.status = 'Confirmed';
    await booking.save();

    // Lock venue dates to prevent double bookings
    if (booking.venue) {
      const dates = expandDateRange(booking.weddingStartDate, booking.numberOfDays);
      for (const date of dates) {
        await VenueAvailability.findOneAndUpdate(
          { venue: booking.venue, date },
          {
            venue: booking.venue,
            date,
            status: 'booked',
            booking: booking._id,
            verifiedByAdmin: true,
            notes: `Confirmed booking ${booking.bookingCode}`,
          },
          { upsert: true }
        );
      }
    }

    const total = booking.pricingSummary?.totalEstimatedCost || payment.amount;
    const balance = Math.max(0, total - booking.totalPaid);

    await Invoice.create({
      invoiceNumber: `INV-${booking.bookingCode}-${Date.now().toString().slice(-4)}`,
      booking: booking._id,
      quotation: payment.quotation,
      payment: payment._id,
      customer: booking.customer,
      subtotal: booking.pricingSummary?.baseCost || payment.amount,
      taxAmount: booking.pricingSummary?.taxes || 0,
      discountAmount: booking.pricingSummary?.discounts || 0,
      totalAmount: total,
      paidAmount: booking.totalPaid,
      balanceAmount: balance,
      status: balance === 0 ? 'paid' : 'partially_paid',
    });

    await Notification.create({
      user: booking.customer,
      title: `Booking Confirmed (${booking.bookingCode})`,
      message: `Razorpay TEST MODE payment of ₹${payment.amount.toLocaleString('en-IN')} verified. Your venue dates are now locked.`,
      type: 'payment',
      relatedBooking: booking._id,
    });
  }

  await logAudit(req, 'PAYMENT_VERIFIED', 'Payment', payment._id, {
    amount: payment.amount,
    razorpayOrderId: payment.razorpayOrderId,
  });

  return booking;
}

// POST /api/payments/verify - Server-side HMAC signature verification
router.post('/verify', protect, async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment order not found' });

    const isValid = verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isValid) {
      payment.status = 'failed';
      await payment.save();
      return res.status(400).json({ success: false, message: 'Invalid payment signature verification' });
    }

    const booking = await finalizeVerifiedPayment(payment, razorpay_payment_id, razorpay_signature, req);
    res.json({ success: true, message: 'Payment verified & booking confirmed', data: { payment, booking } });
  } catch (err) {
    next(err);
  }
});

// POST /api/payments/simulate-test-success - Explicit TEST MODE sandbox completion using real HMAC verification
router.post('/simulate-test-success', protect, async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const payment = await Payment.findOne({ razorpayOrderId: orderId });
    if (!payment) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!payment.isTestMode) {
      return res.status(403).json({ success: false, message: 'Simulation only allowed in TEST MODE' });
    }

    const fakePaymentId = `pay_test_${crypto.randomBytes(6).toString('hex')}`;
    const signature = generateTestSignature({ orderId, paymentId: fakePaymentId });

    // Run through the exact same HMAC check
    const isValid = verifyRazorpaySignature({ orderId, paymentId: fakePaymentId, signature });
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Test signature mismatch' });
    }

    const booking = await finalizeVerifiedPayment(payment, fakePaymentId, signature, req);
    res.json({
      success: true,
      message: 'TEST MODE payment verified via HMAC signature and booking confirmed.',
      data: { payment, booking },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/payments/webhook - Razorpay webhook verification
router.post('/webhook', async (req, res, next) => {
  try {
    const sig = req.headers['x-razorpay-signature'] || '';
    const raw = JSON.stringify(req.body);
    if (!verifyRazorpayWebhookSignature(raw, sig)) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const orderId = req.body?.payload?.payment?.entity?.order_id;
    if (orderId) {
      await Payment.findOneAndUpdate({ razorpayOrderId: orderId }, { webhookVerified: true });
    }
    res.json({ status: 'ok' });
  } catch (err) {
    next(err);
  }
});

// GET /api/payments/my - Only verified/created user payments
router.get('/my', protect, async (req, res, next) => {
  try {
    const payments = await Payment.find({ customer: req.user._id, serverVerified: true })
      .populate('booking', 'bookingCode locationSnapshot weddingStartDate')
      .sort({ createdAt: -1 })
      .lean();
    const invoices = await Invoice.find({ customer: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: { payments, invoices } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
