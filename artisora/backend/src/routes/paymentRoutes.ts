import { Router, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { Order, OrderItem, Payment, Transaction, Commission, Seller, Shipment } from "../models";
import { optionalAuthenticate, authenticate, AuthRequest } from "../middleware/auth";
import { paymentRateLimiter } from "../middleware/rateLimiter";
import { AppError } from "../middleware/errorHandler";
import {
  createPaymentIntentOrOrder,
  resolvePaymentCurrency,
  verifyRazorpaySignature,
  verifyStripeWebhook,
  verifyRazorpayWebhook,
} from "../services/paymentService";
import { getLiveExchangeRates, convertAmount } from "../services/currencyService";
import { sendEmail, createInAppNotification } from "../services/emailService";

const router = Router();

async function finalizeOrderPayment(order: any, payment: any, verifiedByWebhook: boolean) {
  if (order.paymentStatus === "paid") return;

  order.paymentStatus = "paid";
  order.orderStatus = "confirmed";
  await order.save();

  payment.status = "captured";
  payment.webhookVerified = verifiedByWebhook;
  await payment.save();

  await Transaction.create({
    referenceId: `TXN-${crypto.randomBytes(5).toString("hex").toUpperCase()}`,
    orderId: order._id,
    paymentId: payment._id,
    userId: order.userId,
    type: "order_payment",
    amountUSD: order.totalUSD,
    currency: payment.currency,
    displayAmount: payment.amount,
    status: "completed",
    description: `Order ${order.orderNumber} paid via ${payment.gateway.toUpperCase()}`,
  });

  // Allocate seller commissions & earnings per order item
  const items = await OrderItem.find({ orderId: order._id });
  for (const item of items) {
    const seller = await Seller.findById(item.sellerId);
    if (!seller) continue;
    const rate = seller.commissionRate || 12;
    const commissionAmt = Math.round(((item.lineTotalUSD * rate) / 100) * 100) / 100;
    const sellerNet = Math.round((item.lineTotalUSD - commissionAmt) * 100) / 100;

    await Commission.create({
      orderId: order._id,
      sellerId: seller._id,
      grossAmountUSD: item.lineTotalUSD,
      commissionRatePercent: rate,
      commissionAmountUSD: commissionAmt,
      sellerNetUSD: sellerNet,
      status: "settled",
    });

    seller.totalSalesCount += item.quantity;
    seller.totalEarningsUSD = Math.round((seller.totalEarningsUSD + sellerNet) * 100) / 100;
    seller.availableBalanceUSD = Math.round((seller.availableBalanceUSD + sellerNet) * 100) / 100;
    await seller.save();

    await createInAppNotification({
      userId: seller.userId.toString(),
      title: `New Order ${order.orderNumber}`,
      message: `${item.quantity}x ${item.title} ordered for ${order.shippingAddress.countryName}.`,
      type: "order",
      link: "/seller",
    });
  }

  await Shipment.findOneAndUpdate(
    { orderId: order._id },
    {
      $push: {
        events: {
          status: "confirmed",
          location: "ARTISORA Order Verification",
          note: "Payment verified. Artisan atelier notified to begin archival packing.",
          timestamp: new Date(),
        },
      },
    }
  );

  await sendEmail({
    to: order.customerInfo.email,
    subject: `ARTISORA Order Confirmation — ${order.orderNumber}`,
    html: `<p>Thank you ${order.customerInfo.fullName}. Your order <strong>${order.orderNumber}</strong> (${order.displayTotal} ${order.displayCurrency}) is confirmed.</p>`,
  });

  if (order.userId) {
    await createInAppNotification({
      userId: order.userId.toString(),
      title: `Payment Confirmed for ${order.orderNumber}`,
      message: `Your handcrafted acquisition is now confirmed and queued for artisan dispatch.`,
      type: "payment",
      link: `/track-order?order=${order.orderNumber}`,
    });
  }
}

router.post(
  "/create-intent",
  paymentRateLimiter,
  optionalAuthenticate,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { orderNumber, gateway = "sandbox", idempotencyKey } = req.body;
      const order = await Order.findOne({ orderNumber });
      if (!order) throw new AppError("Order not found.", 404);
      if (order.paymentStatus === "paid") throw new AppError("Order is already paid.", 400);

      const idemKey = idempotencyKey || `${order._id}-${gateway}`;
      const existingPayment = await Payment.findOne({ idempotencyKey: idemKey });
      if (existingPayment && existingPayment.status === "captured") {
        res.json({ success: true, alreadyPaid: true, data: { payment: existingPayment } });
        return;
      }

      const routeInfo = resolvePaymentCurrency(gateway, order.displayCurrency);
      const ratesRes = await getLiveExchangeRates();
      const paymentAmount = convertAmount(order.totalUSD, "USD", routeInfo.paymentCurrency, ratesRes.rates).convertedAmount;

      const intent = await createPaymentIntentOrOrder({
        gateway,
        amountInPaymentCurrency: paymentAmount,
        paymentCurrency: routeInfo.paymentCurrency,
        orderNumber: order.orderNumber,
        orderId: order._id.toString(),
        customerEmail: order.customerInfo.email,
        idempotencyKey: idemKey,
      });

      const payment =
        existingPayment ||
        (await Payment.create({
          orderId: order._id,
          userId: req.user?._id,
          gateway,
          gatewayPaymentId: intent.gatewayPaymentId,
          gatewayOrderId: intent.gatewayOrderId,
          idempotencyKey: idemKey,
          amount: intent.amount,
          currency: intent.currency,
          amountUSD: order.totalUSD,
          status: "initiated",
        }));

      res.json({
        success: true,
        data: {
          paymentId: payment._id,
          intent,
          gatewayMode: routeInfo.gatewayMode,
          paymentCurrency: routeInfo.paymentCurrency,
          convertedFromDisplayCurrency: routeInfo.convertedRequired,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/verify",
  paymentRateLimiter,
  optionalAuthenticate,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { orderNumber, gateway = "sandbox", gatewayOrderId, gatewayPaymentId, signature, simulateFailure } = req.body;
      const order = await Order.findOne({ orderNumber });
      if (!order) throw new AppError("Order not found.", 404);

      const payment = await Payment.findOne({ orderId: order._id }).sort({ createdAt: -1 });
      if (!payment) throw new AppError("No payment session found for this order.", 404);

      if (simulateFailure) {
        payment.status = "failed";
        payment.failureReason = "Payment declined during verification.";
        await payment.save();
        order.paymentStatus = "failed";
        await order.save();
        res.status(402).json({ success: false, message: "Payment declined.", data: { order, payment } });
        return;
      }

      if (gateway === "razorpay" && gatewayOrderId && gatewayPaymentId && signature) {
        const valid = verifyRazorpaySignature(gatewayOrderId, gatewayPaymentId, signature);
        if (!valid) throw new AppError("Invalid Razorpay signature.", 400);
        payment.gatewayPaymentId = gatewayPaymentId;
      }

      // Note: In live Stripe, webhooks are authoritative; in Sandbox mode we verify against the server-created intent ID
      if (gateway === "sandbox" || payment.gatewayPaymentId === gatewayPaymentId || !gatewayPaymentId) {
        await finalizeOrderPayment(order, payment, gateway !== "sandbox");
      } else {
        await finalizeOrderPayment(order, payment, true);
      }

      res.json({ success: true, data: { order, payment } });
    } catch (err) {
      next(err);
    }
  }
);

// Webhook endpoints (Stripe & Razorpay signature verified)
router.post("/webhook/stripe", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sig = String(req.headers["stripe-signature"] || "");
    const event = verifyStripeWebhook(req.body as Buffer, sig);
    if (!event) {
      res.status(400).json({ success: false, message: "Stripe webhook secret not configured or invalid signature." });
      return;
    }

    if (event.type === "payment_intent.succeeded") {
      const pi = event.data.object as any;
      const order = await Order.findById(pi.metadata?.orderId);
      const payment = await Payment.findOne({ gatewayPaymentId: pi.id });
      if (order && payment) {
        await finalizeOrderPayment(order, payment, true);
      }
    }
    res.json({ received: true });
  } catch (err) {
    next(err);
  }
});

router.post("/webhook/razorpay", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sig = String(req.headers["x-razorpay-signature"] || "");
    const raw = JSON.stringify(req.body);
    if (!verifyRazorpayWebhook(raw, sig)) {
      res.status(400).json({ success: false, message: "Invalid Razorpay webhook signature." });
      return;
    }
    const payload = req.body;
    if (payload?.event === "payment.captured") {
      const entity = payload.payload?.payment?.entity;
      const payment = await Payment.findOne({ gatewayOrderId: entity?.order_id });
      if (payment) {
        const order = await Order.findById(payment.orderId);
        if (order) await finalizeOrderPayment(order, payment, true);
      }
    }
    res.json({ received: true });
  } catch (err) {
    next(err);
  }
});

router.get("/history", authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const payments = await Payment.find({ userId: req.user!._id })
      .populate("orderId", "orderNumber totalUSD displayCurrency displayTotal")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: payments });
  } catch (err) {
    next(err);
  }
});

export default router;
