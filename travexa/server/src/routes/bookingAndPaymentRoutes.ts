import { Router, Response } from 'express';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { Booking, BookingItem, Payment, Refund, Transaction, Coupon, Notification } from '../models';
import { AuthRequest, protect } from '../middleware/auth';
import { generateSandboxSignature, verifyRazorpaySignature } from '../adapters/travelProviders';
import { generateBookingPdfBuffer } from '../services/pdfService';
import { logAudit } from '../middleware/security';

const router = Router();

const makeRef = (prefix: string) =>
  `${prefix}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

// Create unified or multi-component booking
router.post('/bookings', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      idempotencyKey,
      items,
      travellers,
      contactEmail,
      contactPhone,
      couponCode,
      currency = 'INR',
      gstDetails,
      notes,
    } = req.body as {
      idempotencyKey?: string;
      items: Array<{
        serviceType: 'flight' | 'hotel' | 'train' | 'bus' | 'cab' | 'package' | 'activity' | 'cruise' | 'insurance' | 'visa';
        serviceRefId: string;
        title: string;
        subtitle?: string;
        supplierName?: string;
        travelDate: string;
        returnDate?: string;
        quantity: number;
        unitPrice: number;
        taxes?: number;
        meta?: Record<string, unknown>;
      }>;
      travellers: Array<{
        firstName: string;
        lastName: string;
        age?: number;
        gender?: string;
        passportNumber?: string;
        seatAssigned?: string;
        mealSelected?: string;
      }>;
      contactEmail: string;
      contactPhone: string;
      couponCode?: string;
      currency?: string;
      gstDetails?: { companyName?: string; gstin?: string };
      notes?: string;
    };

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ success: false, message: 'At least one travel service item is required.' });
      return;
    }

    if (idempotencyKey) {
      const existing = await Booking.findOne({ idempotencyKey, userId: req.user!._id }).populate('items');
      if (existing) {
        res.json({ success: true, message: 'Duplicate booking prevented via idempotency key.', data: existing });
        return;
      }
    }

    let subtotal = 0;
    let taxes = 0;
    items.forEach((it) => {
      const qty = Math.max(1, Number(it.quantity || 1));
      const lineSub = Number(it.unitPrice) * qty;
      const lineTax = it.taxes !== undefined ? Number(it.taxes) * qty : Math.round(lineSub * 0.12);
      subtotal += lineSub;
      taxes += lineTax;
    });

    let discountAmount = 0;
    let appliedCoupon: string | undefined;
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase().trim(),
        isActive: true,
        validUntil: { $gt: new Date() },
      });
      if (coupon && subtotal >= coupon.minOrderAmount) {
        discountAmount =
          coupon.discountType === 'percentage'
            ? Math.min(coupon.maxDiscount, Math.round((subtotal * coupon.discountValue) / 100))
            : Math.min(coupon.discountValue, subtotal);
        appliedCoupon = coupon.code;
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const totalAmount = Math.max(100, subtotal + taxes - discountAmount);
    const primaryServiceType = items.length > 1 ? 'multi_component' : items[0].serviceType;

    const booking = await Booking.create({
      bookingReference: makeRef('TVX'),
      idempotencyKey: idempotencyKey || crypto.randomUUID(),
      userId: req.user!._id,
      primaryServiceType,
      travellers: travellers || [],
      contactEmail: contactEmail || req.user!.email,
      contactPhone: contactPhone || req.user!.phone || '+91-9999999999',
      currency,
      subtotal,
      taxes,
      discountAmount,
      couponCode: appliedCoupon,
      totalAmount,
      status: 'Pending',
      paymentStatus: 'unpaid',
      isDemoBooking: true,
      invoiceNumber: makeRef('INV-TVX'),
      gstDetails: {
        companyName: gstDetails?.companyName,
        gstin: gstDetails?.gstin,
        cgst: Math.round(taxes / 2),
        sgst: Math.round(taxes / 2),
        igst: 0,
      },
      notes,
    });

    const createdItems = await Promise.all(
      items.map((it) => {
        const qty = Math.max(1, Number(it.quantity || 1));
        const lineSub = Number(it.unitPrice) * qty;
        const lineTax = it.taxes !== undefined ? Number(it.taxes) * qty : Math.round(lineSub * 0.12);
        const refId = mongoose.Types.ObjectId.isValid(it.serviceRefId)
          ? new mongoose.Types.ObjectId(it.serviceRefId)
          : new mongoose.Types.ObjectId();

        return BookingItem.create({
          bookingId: booking._id,
          serviceType: it.serviceType,
          serviceRefId: refId,
          title: it.title,
          subtitle: it.subtitle || '',
          supplierName: it.supplierName || 'TRAVEXA Authorized Demo Partner',
          supplierConfirmationRef: makeRef(it.serviceType.slice(0, 3).toUpperCase()),
          pnr:
            it.serviceType === 'train'
              ? `4${Math.floor(100000000 + Math.random() * 899999999)}`
              : it.serviceType === 'flight'
                ? crypto.randomBytes(3).toString('hex').toUpperCase()
                : undefined,
          travelDate: it.travelDate || new Date().toISOString().slice(0, 10),
          returnDate: it.returnDate,
          quantity: qty,
          unitPrice: Number(it.unitPrice),
          taxes: lineTax,
          totalPrice: lineSub + lineTax,
          status: 'Pending',
          meta: it.meta || {},
        });
      })
    );

    booking.items = createdItems.map((i) => i._id as mongoose.Types.ObjectId);
    await booking.save();

    const populated = await Booking.findById(booking._id).populate('items');
    await logAudit(req, 'BOOKING_CREATED', 'Booking', String(booking._id), { ref: booking.bookingReference });

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/bookings', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const { status } = req.query as Record<string, string>;
  const filter: Record<string, unknown> = { userId: req.user!._id };
  if (status && status !== 'All') filter.status = status;
  const bookings = await Booking.find(filter).populate('items').sort({ createdAt: -1 });
  res.json({ success: true, data: bookings });
});

router.get('/bookings/:idOrRef', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const param = String(req.params.idOrRef);
  const query = mongoose.Types.ObjectId.isValid(param)
    ? { _id: param }
    : { bookingReference: param.toUpperCase() };
  const booking = await Booking.findOne(query).populate('items');
  if (!booking) {
    res.status(404).json({ success: false, message: 'Booking not found.' });
    return;
  }
  if (String(booking.userId) !== String(req.user!._id) && !['admin', 'super_admin', 'booking_manager', 'customer_support'].includes(req.user!.role)) {
    res.status(403).json({ success: false, message: 'Not authorized to view this booking.' });
    return;
  }
  const payment = await Payment.findOne({ bookingId: booking._id }).sort({ createdAt: -1 });
  const refund = await Refund.findOne({ bookingId: booking._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: { booking, payment, refund } });
});

router.post('/bookings/:id/cancel', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { reason } = req.body as { reason?: string };
    const booking = await Booking.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }
    if (['Cancelled', 'Refunded'].includes(booking.status)) {
      res.status(400).json({ success: false, message: 'Booking is already cancelled or refunded.' });
      return;
    }

    const payment = await Payment.findOne({ bookingId: booking._id, status: 'captured' });
    const cancellationFee = Math.round(booking.totalAmount * 0.1);
    const refundAmount = Math.max(0, booking.totalAmount - cancellationFee);

    booking.status = payment ? 'Refund Processing' : 'Cancelled';
    booking.cancellationReason = reason || 'Cancelled by customer';
    booking.cancelledAt = new Date();
    await booking.save();

    await BookingItem.updateMany({ bookingId: booking._id }, { status: booking.status });

    let refund = null;
    if (payment) {
      refund = await Refund.create({
        bookingId: booking._id,
        paymentId: payment._id,
        userId: req.user!._id,
        refundReference: makeRef('RFD'),
        reason: reason || 'Customer requested cancellation',
        originalAmount: booking.totalAmount,
        cancellationFee,
        refundAmount,
        status: 'requested',
      });
    }

    await Notification.create({
      userId: req.user!._id,
      title: `Booking ${booking.bookingReference} Cancelled`,
      message: payment
        ? `Cancellation recorded. Refund of ${booking.currency} ${refundAmount.toLocaleString('en-IN')} is queued for review.`
        : 'Unpaid booking cancelled.',
      category: 'refund',
      link: `/dashboard/bookings/${booking._id}`,
    });

    res.json({ success: true, message: 'Booking cancellation processed.', data: { booking, refund } });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/bookings/:id/reschedule', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const { newDate } = req.body as { newDate?: string };
  if (!newDate) {
    res.status(400).json({ success: false, message: 'New travel date is required.' });
    return;
  }
  const booking = await Booking.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!._id },
    { rescheduledDate: newDate },
    { new: true }
  ).populate('items');
  if (!booking) {
    res.status(404).json({ success: false, message: 'Booking not found.' });
    return;
  }
  await BookingItem.updateMany({ bookingId: booking._id }, { travelDate: newDate });
  res.json({ success: true, message: `Booking rescheduled to ${newDate}.`, data: booking });
});

router.get('/bookings/:id/pdf', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const docType = req.query.type === 'invoice' ? 'invoice' : 'ticket';
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }
    if (String(booking.userId) !== String(req.user!._id) && !['admin', 'super_admin'].includes(req.user!.role)) {
      res.status(403).json({ success: false, message: 'Forbidden.' });
      return;
    }
    const items = await BookingItem.find({ bookingId: booking._id });
    const pdf = await generateBookingPdfBuffer(booking, items, docType);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="TRAVEXA-${docType}-${booking.bookingReference}.pdf"`
    );
    res.send(pdf);
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// PAYMENTS
router.post('/payments/create-order', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { bookingId, gateway = 'sandbox_demo', paymentMethod = 'UPI / Card' } = req.body as {
      bookingId: string;
      gateway?: 'razorpay' | 'stripe' | 'upi' | 'netbanking' | 'wallet' | 'card' | 'sandbox_demo';
      paymentMethod?: string;
    };

    const booking = await Booking.findOne({ _id: bookingId, userId: req.user!._id });
    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    booking.status = 'Payment Processing';
    booking.paymentStatus = 'processing';
    await booking.save();

    const orderId = `order_tvx_${crypto.randomBytes(6).toString('hex')}`;
    const payment = await Payment.create({
      bookingId: booking._id,
      userId: req.user!._id,
      gateway,
      paymentMethod,
      orderId,
      amount: booking.totalAmount,
      currency: booking.currency,
      status: 'created',
      isSandbox: !process.env.RAZORPAY_KEY_SECRET && !process.env.STRIPE_SECRET_KEY,
    });

    res.status(201).json({
      success: true,
      data: {
        orderId,
        amount: booking.totalAmount,
        currency: booking.currency,
        paymentRecordId: payment._id,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_travexa_sandbox',
        isSandbox: payment.isSandbox,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/payments/verify', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { orderId, paymentId, signature } = req.body as {
      orderId: string;
      paymentId?: string;
      signature?: string;
    };
    const payment = await Payment.findOne({ orderId, userId: req.user!._id });
    if (!payment) {
      res.status(404).json({ success: false, message: 'Payment order not found.' });
      return;
    }

    const finalPaymentId = paymentId || `pay_tvx_${crypto.randomBytes(6).toString('hex')}`;
    const finalSig = signature || (payment.isSandbox ? generateSandboxSignature(orderId, finalPaymentId) : '');
    const isVerified = verifyRazorpaySignature(orderId, finalPaymentId, finalSig);

    if (!isVerified) {
      payment.status = 'failed';
      payment.failureReason = 'Server-side HMAC signature verification failed.';
      await payment.save();
      await Booking.findByIdAndUpdate(payment.bookingId, { status: 'Failed', paymentStatus: 'failed' });
      res.status(400).json({ success: false, message: 'Payment signature verification failed.' });
      return;
    }

    payment.paymentId = finalPaymentId;
    payment.signatureVerified = true;
    payment.status = 'captured';
    await payment.save();

    const booking = await Booking.findByIdAndUpdate(
      payment.bookingId,
      { status: 'Confirmed', paymentStatus: 'paid' },
      { new: true }
    ).populate('items');

    await BookingItem.updateMany({ bookingId: payment.bookingId }, { status: 'Confirmed' });

    await Transaction.create({
      transactionRef: makeRef('TXN'),
      userId: req.user!._id,
      bookingId: payment.bookingId,
      paymentId: payment._id,
      type: 'debit',
      amount: payment.amount,
      currency: payment.currency,
      description: `Verified payment for Booking ${booking?.bookingReference}`,
      status: 'completed',
    });

    await Notification.create({
      userId: req.user!._id,
      title: `Booking Confirmed: ${booking?.bookingReference}`,
      message: `Payment of ${payment.currency} ${payment.amount.toLocaleString('en-IN')} verified. E-ticket & GST invoice are ready.`,
      category: 'booking',
      link: `/dashboard/bookings/${booking?._id}`,
    });

    await logAudit(req, 'PAYMENT_VERIFIED', 'Payment', String(payment._id), { orderId, bookingId: payment.bookingId });

    res.json({ success: true, message: 'Payment verified and booking confirmed.', data: { payment, booking } });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/payments/fail', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const { orderId, reason } = req.body as { orderId: string; reason?: string };
  const payment = await Payment.findOneAndUpdate(
    { orderId, userId: req.user!._id },
    { status: 'failed', failureReason: reason || 'Payment cancelled or declined by user.' },
    { new: true }
  );
  if (payment) {
    await Booking.findByIdAndUpdate(payment.bookingId, { status: 'Failed', paymentStatus: 'failed' });
    await BookingItem.updateMany({ bookingId: payment.bookingId }, { status: 'Failed' });
  }
  res.json({ success: true, data: payment });
});

router.post('/payments/webhook', async (req, res: Response): Promise<void> => {
  const webhookSig = req.headers['x-razorpay-signature'] as string | undefined;
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'travexa_webhook_secret';
  if (webhookSig) {
    const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(req.body)).digest('hex');
    if (expected !== webhookSig) {
      res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
      return;
    }
  }
  res.json({ success: true, received: true });
});

router.get('/payments/history', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const [payments, transactions, refunds] = await Promise.all([
    Payment.find({ userId: req.user!._id }).populate('bookingId', 'bookingReference primaryServiceType status').sort({ createdAt: -1 }),
    Transaction.find({ userId: req.user!._id }).sort({ createdAt: -1 }),
    Refund.find({ userId: req.user!._id }).populate('bookingId', 'bookingReference').sort({ createdAt: -1 }),
  ]);
  res.json({ success: true, data: { payments, transactions, refunds } });
});

export default router;
