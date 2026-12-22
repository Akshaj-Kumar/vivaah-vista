import { Router, Response, NextFunction } from "express";
import crypto from "crypto";
import {
  Cart,
  CartItem,
  Order,
  OrderItem,
  Product,
  ProductInventory,
  Coupon,
  Shipment,
  Refund,
  Seller,
} from "../models";
import { authenticate, optionalAuthenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { getLiveExchangeRates, convertAmount, roundCurrencyAmount } from "../services/currencyService";
import { calculateShippingAndTaxes, generateTrackingNumber } from "../services/shippingService";
import { resolvePaymentCurrency } from "../services/paymentService";
import { generateOrderInvoicePdf } from "../services/invoiceService";

const router = Router();

router.post("/", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const guestId = String(req.headers["x-guest-session"] || req.body.guestSessionId || "");
    const {
      customerInfo,
      shippingAddress,
      carrierCode = "DHL_INTL",
      paymentGateway = "sandbox",
      displayCurrency = "USD",
      giftOptions,
      notes,
    } = req.body;

    if (!customerInfo?.email || !customerInfo?.fullName || !shippingAddress?.street || !shippingAddress?.countryCode) {
      throw new AppError("Customer information and complete shipping address are required.", 400);
    }

    const cart = req.user
      ? await Cart.findOne({ userId: req.user._id })
      : await Cart.findOne({ guestSessionId: guestId });

    if (!cart) throw new AppError("Shopping cart is empty.", 400);

    const cartItems = await CartItem.find({ cartId: cart._id, savedForLater: false }).populate("productId");
    if (cartItems.length === 0) throw new AppError("No active items in cart to checkout.", 400);

    const ratesRes = await getLiveExchangeRates();
    const targetCurrency = String(displayCurrency).toUpperCase();

    let subtotalUSD = 0;
    let totalWeightKg = 0;
    const preparedItems: any[] = [];

    for (const cItem of cartItems) {
      const product = cItem.productId as any;
      if (!product || !product.isActive) throw new AppError("One of the items in your cart is no longer available.", 400);
      if (product.stockQuantity < cItem.quantity) {
        throw new AppError(`Insufficient stock for ${product.title}. Available: ${product.stockQuantity}`, 400);
      }

      const effectiveBase =
        product.discountPrice && product.discountPrice < product.basePrice ? product.discountPrice : product.basePrice;
      const conv = convertAmount(effectiveBase, product.baseCurrency, targetCurrency, ratesRes.rates);
      const lineTotalUSD = Math.round(conv.unitPriceUSD * cItem.quantity * 100) / 100;

      subtotalUSD += lineTotalUSD;
      totalWeightKg += (product.weightKg || 1) * cItem.quantity;

      preparedItems.push({
        product,
        cItem,
        conv,
        lineTotalUSD,
      });
    }

    subtotalUSD = Math.round(subtotalUSD * 100) / 100;

    let discountUSD = 0;
    if (cart.couponCode) {
      const coupon = await Coupon.findOne({ code: cart.couponCode, isActive: true });
      if (coupon && new Date(coupon.validUntil) > new Date() && subtotalUSD >= coupon.minOrderUSD) {
        discountUSD =
          coupon.discountType === "percentage"
            ? (subtotalUSD * coupon.discountValue) / 100
            : coupon.discountValue;
        if (coupon.discountType === "percentage" && coupon.maxDiscountUSD) {
          discountUSD = Math.min(discountUSD, coupon.maxDiscountUSD);
        }
        discountUSD = Math.min(subtotalUSD, Math.round(discountUSD * 100) / 100);
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const shippingCalc = await calculateShippingAndTaxes({
      destinationCountryCode: shippingAddress.countryCode,
      subtotalUSD: Math.max(0, subtotalUSD - discountUSD),
      totalWeightKg,
      carrierCode,
    });

    const isGift = Boolean(giftOptions?.isGift ?? cart.giftWrap);
    const giftWrapFeeUSD = isGift ? 8 : 0;
    const totalUSD = Math.round(
      (Math.max(0, subtotalUSD - discountUSD) + shippingCalc.shippingUSD + shippingCalc.taxUSD + giftWrapFeeUSD) * 100
    ) / 100;

    const totalConversion = convertAmount(totalUSD, "USD", targetCurrency, ratesRes.rates);
    const paymentRoute = resolvePaymentCurrency(paymentGateway, targetCurrency);

    const orderNumber = `ART-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`;
    const invoiceNumber = `INV-${orderNumber}`;

    // Atomic inventory reservation/decrement
    for (const entry of preparedItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: entry.product._id, stockQuantity: { $gte: entry.cItem.quantity } },
        { $inc: { stockQuantity: -entry.cItem.quantity, salesCount: entry.cItem.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new AppError(`Inventory race detected for ${entry.product.title}. Please retry.`, 409);
      }
      await ProductInventory.findOneAndUpdate(
        { productId: entry.product._id },
        { $inc: { quantityAvailable: -entry.cItem.quantity } }
      );
    }

    const order = await Order.create({
      orderNumber,
      userId: req.user?._id,
      guestEmail: req.user ? undefined : String(customerInfo.email).toLowerCase(),
      customerInfo,
      shippingAddress: {
        ...shippingAddress,
        countryCode: String(shippingAddress.countryCode).toUpperCase(),
        countryName: shippingAddress.countryName || shippingCalc.countryName,
      },
      deliveryMethod: {
        carrierCode: shippingCalc.carrierCode,
        carrierName: shippingCalc.carrierName,
        estimatedDays: shippingCalc.estimatedDays,
        shippingCostUSD: shippingCalc.shippingUSD,
      },
      giftOptions: {
        isGift,
        giftMessage: giftOptions?.giftMessage || cart.giftMessage,
        giftWrapFeeUSD,
      },
      couponCode: cart.couponCode,
      subtotalUSD,
      discountUSD,
      shippingUSD: shippingCalc.shippingUSD,
      taxUSD: shippingCalc.taxUSD,
      dutiesEstimateUSD: shippingCalc.dutiesEstimateUSD,
      totalUSD,
      displayCurrency: targetCurrency,
      displayTotal: totalConversion.convertedAmount,
      paymentCurrency: paymentRoute.paymentCurrency,
      paymentGateway,
      paymentStatus: "pending",
      orderStatus: "placed",
      currencyConversion: {
        originalAmount: totalUSD,
        originalCurrency: "USD",
        exchangeRate: totalConversion.exchangeRate,
        displayCurrency: targetCurrency,
        convertedAmount: totalConversion.convertedAmount,
        conversionTimestamp: new Date(),
      },
      invoiceNumber,
      notes,
    });

    for (const entry of preparedItems) {
      await OrderItem.create({
        orderId: order._id,
        productId: entry.product._id,
        sellerId: entry.product.sellerId,
        title: entry.product.title,
        imageUrl: entry.product.images?.[0] || "",
        artisanName: entry.product.artisanName,
        selectedSize: entry.cItem.selectedSize,
        selectedColor: entry.cItem.selectedColor,
        customizationNote: entry.cItem.customizationNote,
        quantity: entry.cItem.quantity,
        originalAmount: entry.conv.originalAmount,
        originalCurrency: entry.conv.originalCurrency,
        exchangeRateToDisplay: entry.conv.exchangeRate,
        displayCurrency: targetCurrency,
        convertedUnitAmount: entry.conv.convertedAmount,
        unitPriceUSD: entry.conv.unitPriceUSD,
        lineTotalUSD: entry.lineTotalUSD,
      });
    }

    const trackingNumber = generateTrackingNumber(shippingCalc.carrierCode);
    await Shipment.create({
      orderId: order._id,
      orderNumber: order.orderNumber,
      carrierCode: shippingCalc.carrierCode,
      carrierName: shippingCalc.carrierName,
      trackingNumber,
      status: "label_created",
      estimatedDeliveryDate: new Date(Date.now() + shippingCalc.estimatedDaysMax * 24 * 60 * 60 * 1000),
      events: [
        {
          status: "label_created",
          location: "ARTISORA Global Dispatch Hub",
          note: "Order registered and awaiting payment confirmation & workshop crating.",
          timestamp: new Date(),
        },
      ],
    });

    // Clear active cart items
    await CartItem.deleteMany({ cartId: cart._id, savedForLater: false });
    cart.couponCode = undefined;
    await cart.save();

    res.status(201).json({
      success: true,
      data: {
        order,
        trackingNumber,
        paymentRoute,
        paymentAmount: roundCurrencyAmount(
          convertAmount(totalUSD, "USD", paymentRoute.paymentCurrency, ratesRes.rates).convertedAmount,
          paymentRoute.paymentCurrency
        ),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/my-orders", authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const orders = await Order.find({ userId: req.user!._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
});

router.get("/:orderNumber", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber }).lean();
    if (!order) throw new AppError("Order not found.", 404);

    if (
      order.userId &&
      req.user &&
      req.user.role === "customer" &&
      order.userId.toString() !== req.user._id
    ) {
      throw new AppError("Not authorized to view this order.", 403);
    }

    const [items, shipment] = await Promise.all([
      OrderItem.find({ orderId: order._id }).lean(),
      Shipment.findOne({ orderId: order._id }).lean(),
    ]);

    res.json({ success: true, data: { order, items, shipment } });
  } catch (err) {
    next(err);
  }
});

router.get("/:orderNumber/invoice", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order) throw new AppError("Order not found.", 404);
    const items = await OrderItem.find({ orderId: order._id });
    const pdfBuffer = await generateOrderInvoicePdf(order, items);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${order.invoiceNumber}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
});

router.post("/:orderNumber/return", authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber, userId: req.user!._id });
    if (!order) throw new AppError("Order not found.", 404);

    const firstItem = await OrderItem.findOne({ orderId: order._id });
    const seller = firstItem ? await Seller.findById(firstItem.sellerId) : null;

    const refund = await Refund.create({
      orderId: order._id,
      userId: req.user!._id,
      sellerId: seller?._id,
      reason: String(req.body.reason || "Customer return request"),
      amountUSD: order.totalUSD,
      refundCurrency: order.displayCurrency,
      refundAmount: order.displayTotal,
      status: "requested",
    });

    res.status(201).json({ success: true, data: refund });
  } catch (err) {
    next(err);
  }
});

export default router;
