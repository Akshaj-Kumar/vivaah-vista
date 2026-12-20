import express, { Request, Response, Router } from 'express';
import { z } from 'zod';
import { integrationStatus } from '../config/env';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { Booking, Invoice, Payment, Refund, Transaction } from '../models';
import { dispatchNotification, logAudit } from '../services/auditService';
import {
  createRazorpayOrder,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from '../services/integrationService';
import { buildInvoicePdfBuffer } from '../services/invoiceService';

const router = Router();

router.post('/razorpay/order', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { bookingId, method } = z
      .object({
        bookingId: z.string(),
        method: z.enum(['upi', 'card', 'netbanking', 'wallet']).default('upi'),
      })
      .parse(req.body);

    const booking = await Booking.findOne({ _id: bookingId, customerId: req.user!.userId });
    if (!booking) throw new AppError('Booking not found', 404);
    if (booking.paymentStatus === 'paid') throw new AppError('Booking is already paid.', 400);

    const rzpResult = await createRazorpayOrder(booking.pricingBreakdown.finalAmount, booking.bookingNumber, {
      bookingId: String(booking._id),
      customerId: req.user!.userId,
    });

    if (!rzpResult.configured) {
      res.status(503).json({
        success: false,
        configured: false,
        message: rzpResult.message,
      });
      return;
    }

    const payment = await Payment.create({
      bookingId: booking._id,
      userId: req.user!.userId,
      gateway: 'razorpay',
      method,
      amountINR: booking.pricingBreakdown.finalAmount,
      razorpayOrderId: rzpResult.order.id,
      status: 'created',
    });

    res.json({
      success: true,
      configured: true,
      keyId: rzpResult.keyId,
      order: rzpResult.order,
      paymentId: payment._id,
    });
  } catch (err) {
    next(err);
  }
});

// Strict server-side cryptographic signature verification (never trusts frontend success alone!)
router.post('/razorpay/verify', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = z
      .object({
        bookingId: z.string(),
        razorpay_order_id: z.string(),
        razorpay_payment_id: z.string(),
        razorpay_signature: z.string(),
      })
      .parse(req.body);

    if (!integrationStatus.razorpayConfigured) {
      throw new AppError('Razorpay credentials are not configured on the server.', 503);
    }

    const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    if (!isValid) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: 'failed', failureReason: 'Invalid HMAC signature' }
      );
      throw new AppError('Payment signature verification failed.', 400);
    }

    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        signatureVerified: true,
        status: 'captured',
      },
      { new: true }
    );

    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      {
        paymentStatus: 'paid',
        status: 'Confirmed',
        $push: {
          statusHistory: {
            status: 'Confirmed',
            changedBy: req.user!.userId,
            note: 'Payment signature verified via Razorpay',
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );

    if (booking) {
      await Invoice.findOneAndUpdate({ bookingId: booking._id }, { status: 'paid' });
      await Transaction.create({
        userId: req.user!.userId,
        paymentId: payment?._id,
        bookingId: booking._id,
        type: 'payment',
        direction: 'debit',
        amountINR: booking.pricingBreakdown.finalAmount,
        description: `Razorpay payment for ${booking.bookingNumber}`,
        referenceId: razorpay_payment_id,
      });

      await dispatchNotification({
        userId: req.user!.userId,
        category: 'payment',
        title: `Payment Confirmed (${booking.bookingNumber})`,
        message: `₹${booking.pricingBreakdown.finalAmount} received and verified via Razorpay.`,
        sendEmail: true,
      });
    }

    res.json({ success: true, message: 'Payment verified and recorded.', payment, booking });
  } catch (err) {
    next(err);
  }
});

// Secure Razorpay Webhook (raw body verification)
router.post('/razorpay/webhook', express.raw({ type: 'application/json' }), async (req: Request, res: Response) => {
  const signature = String(req.headers['x-razorpay-signature'] || '');
  const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    return;
  }

  const event = JSON.parse(rawBody);
  if (event.event === 'payment.captured') {
    const entity = event.payload?.payment?.entity;
    if (entity?.order_id) {
      const payment = await Payment.findOneAndUpdate(
        { razorpayOrderId: entity.order_id },
        { razorpayPaymentId: entity.id, webhookVerified: true, status: 'captured' },
        { new: true }
      );
      if (payment?.bookingId) {
        await Booking.findByIdAndUpdate(payment.bookingId, { paymentStatus: 'paid', status: 'Confirmed' });
      }
    }
  }
  res.json({ received: true });
});

router.get('/history', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const [payments, transactions, invoices, refunds] = await Promise.all([
      Payment.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).lean(),
      Transaction.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).lean(),
      Invoice.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).lean(),
      Refund.find({ customerId: req.user!.userId }).populate('bookingId', 'bookingNumber').sort({ createdAt: -1 }).lean(),
    ]);
    res.json({ success: true, payments, transactions, invoices, refunds });
  } catch (err) {
    next(err);
  }
});

router.get('/invoices/:invoiceId/pdf', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const invoice = await Invoice.findById(req.params.invoiceId);
    if (!invoice) throw new AppError('Invoice not found', 404);
    if (String(invoice.userId) !== req.user!.userId && req.user!.role !== 'admin') {
      throw new AppError('Access denied to this invoice.', 403);
    }

    const pdf = await buildInvoicePdfBuffer(invoice);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
    res.send(pdf);
  } catch (err) {
    next(err);
  }
});

router.post('/refunds', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { bookingId, reason, refundMethod } = z
      .object({
        bookingId: z.string(),
        reason: z.string().min(5),
        refundMethod: z.enum(['original_payment', 'dwellora_wallet']).default('dwellora_wallet'),
      })
      .parse(req.body);

    const booking = await Booking.findOne({ _id: bookingId, customerId: req.user!.userId });
    if (!booking) throw new AppError('Booking not found', 404);
    if (booking.paymentStatus !== 'paid') throw new AppError('Only paid bookings are eligible for refund.', 400);

    const refund = await Refund.create({
      bookingId: booking._id,
      customerId: req.user!.userId,
      amountINR: booking.pricingBreakdown.finalAmount,
      reason,
      refundMethod,
      status: 'requested',
    });

    booking.status = 'Refund Initiated';
    booking.statusHistory.push({
      status: 'Refund Initiated',
      changedBy: req.user!.userId as unknown as typeof booking.customerId,
      note: reason,
      timestamp: new Date(),
    });
    await booking.save();

    await logAudit({
      actorId: req.user!.userId,
      actorRole: req.user!.role,
      action: 'REFUND_REQUESTED',
      targetCollection: 'Refunds',
      targetId: String(refund._id),
    });

    res.status(201).json({ success: true, refund });
  } catch (err) {
    next(err);
  }
});

export default router;
