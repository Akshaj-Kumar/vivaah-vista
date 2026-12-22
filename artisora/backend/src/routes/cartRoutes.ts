import { Router, Response, NextFunction } from "express";
import { Cart, CartItem, Product, Coupon } from "../models";
import { optionalAuthenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { getLiveExchangeRates, convertAmount, roundCurrencyAmount } from "../services/currencyService";
import { calculateShippingAndTaxes } from "../services/shippingService";

const router = Router();

async function resolveCart(req: AuthRequest) {
  const guestId = String(req.headers["x-guest-session"] || req.query.guestSessionId || req.body?.guestSessionId || "");
  if (req.user) {
    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = await Cart.create({
        userId: req.user._id,
        displayCurrency: req.user.preferredCurrency || "USD",
        destinationCountry: req.user.countryCode || "US",
      });
    }
    return cart;
  }
  if (!guestId) {
    throw new AppError("Guest session header x-guest-session or login required.", 400);
  }
  let cart = await Cart.findOne({ guestSessionId: guestId });
  if (!cart) {
    cart = await Cart.create({
      guestSessionId: guestId,
      displayCurrency: String(req.query.currency || "USD").toUpperCase(),
      destinationCountry: String(req.query.country || "US").toUpperCase(),
    });
  }
  return cart;
}

async function buildCartSummary(cart: any, requestedCurrency?: string, requestedCountry?: string, carrierCode?: string) {
  const displayCurrency = (requestedCurrency || cart.displayCurrency || "USD").toUpperCase();
  const destinationCountry = (requestedCountry || cart.destinationCountry || "US").toUpperCase();

  const [items, ratesRes] = await Promise.all([
    CartItem.find({ cartId: cart._id }).populate("productId").lean(),
    getLiveExchangeRates(),
  ]);

  const activeItems: any[] = [];
  const savedItems: any[] = [];
  let subtotalUSD = 0;
  let totalWeightKg = 0;

  for (const item of items) {
    const product = item.productId as any;
    if (!product || !product.isActive) continue;

    const effectiveBase = product.discountPrice && product.discountPrice < product.basePrice ? product.discountPrice : product.basePrice;
    const conv = convertAmount(effectiveBase, product.baseCurrency, displayCurrency, ratesRes.rates);
    const lineUSD = Math.round(conv.unitPriceUSD * item.quantity * 100) / 100;
    const lineDisplay = roundCurrencyAmount(conv.convertedAmount * item.quantity, displayCurrency);

    const formatted = {
      _id: item._id,
      productId: product._id,
      slug: product.slug,
      title: product.title,
      imageUrl: product.images?.[0] || "",
      artisanName: product.artisanName,
      countryName: product.countryName,
      stockQuantity: product.stockQuantity,
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
      customizationNote: item.customizationNote,
      quantity: item.quantity,
      savedForLater: item.savedForLater,
      pricing: {
        originalAmount: effectiveBase,
        originalCurrency: product.baseCurrency,
        displayCurrency,
        convertedUnitAmount: conv.convertedAmount,
        convertedLineAmount: lineDisplay,
        unitPriceUSD: conv.unitPriceUSD,
        lineTotalUSD: lineUSD,
        exchangeRate: conv.exchangeRate,
      },
    };

    if (item.savedForLater) {
      savedItems.push(formatted);
    } else {
      activeItems.push(formatted);
      subtotalUSD += lineUSD;
      totalWeightKg += (product.weightKg || 1) * item.quantity;
    }
  }

  subtotalUSD = Math.round(subtotalUSD * 100) / 100;

  let discountUSD = 0;
  let appliedCoupon: any = null;
  if (cart.couponCode && subtotalUSD > 0) {
    const coupon = await Coupon.findOne({ code: cart.couponCode, isActive: true }).lean();
    if (coupon && new Date(coupon.validUntil) > new Date() && subtotalUSD >= coupon.minOrderUSD) {
      appliedCoupon = { code: coupon.code, title: coupon.title };
      if (coupon.discountType === "percentage") {
        discountUSD = (subtotalUSD * coupon.discountValue) / 100;
        if (coupon.maxDiscountUSD) discountUSD = Math.min(discountUSD, coupon.maxDiscountUSD);
      } else {
        discountUSD = coupon.discountValue;
      }
      discountUSD = Math.min(subtotalUSD, Math.round(discountUSD * 100) / 100);
    }
  }

  const shippingCalc =
    activeItems.length > 0
      ? await calculateShippingAndTaxes({
          destinationCountryCode: destinationCountry,
          subtotalUSD: Math.max(0, subtotalUSD - discountUSD),
          totalWeightKg,
          carrierCode,
        })
      : {
          carrierCode: "DHL_INTL",
          carrierName: "DHL Express Worldwide",
          estimatedDays: "3-6 business days",
          shippingUSD: 0,
          taxUSD: 0,
          dutiesEstimateUSD: 0,
          availableMethods: [],
        };

  const giftWrapFeeUSD = cart.giftWrap ? 8 : 0;
  const totalUSD = Math.round(
    (Math.max(0, subtotalUSD - discountUSD) + shippingCalc.shippingUSD + shippingCalc.taxUSD + giftWrapFeeUSD) * 100
  ) / 100;

  const toDisp = (usd: number) => convertAmount(usd, "USD", displayCurrency, ratesRes.rates).convertedAmount;

  return {
    cartId: cart._id,
    displayCurrency,
    destinationCountry,
    giftWrap: cart.giftWrap,
    giftMessage: cart.giftMessage || "",
    appliedCoupon,
    items: activeItems,
    savedForLater: savedItems,
    itemCount: activeItems.reduce((sum, i) => sum + i.quantity, 0),
    totalsUSD: {
      subtotalUSD,
      discountUSD,
      shippingUSD: shippingCalc.shippingUSD,
      taxUSD: shippingCalc.taxUSD,
      dutiesEstimateUSD: shippingCalc.dutiesEstimateUSD,
      giftWrapFeeUSD,
      totalUSD,
    },
    totalsDisplay: {
      currency: displayCurrency,
      subtotal: toDisp(subtotalUSD),
      discount: toDisp(discountUSD),
      shipping: toDisp(shippingCalc.shippingUSD),
      tax: toDisp(shippingCalc.taxUSD),
      dutiesEstimate: toDisp(shippingCalc.dutiesEstimateUSD),
      giftWrapFee: toDisp(giftWrapFeeUSD),
      total: toDisp(totalUSD),
    },
    shipping: shippingCalc,
    exchangeRateSource: ratesRes.source,
    exchangeRateUpdatedAt: ratesRes.fetchedAt,
  };
}

router.get("/", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const cart = await resolveCart(req);
    const summary = await buildCartSummary(
      cart,
      req.query.currency ? String(req.query.currency) : undefined,
      req.query.country ? String(req.query.country) : undefined,
      req.query.carrier ? String(req.query.carrier) : undefined
    );
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
});

router.post("/items", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const cart = await resolveCart(req);
    const { productId, quantity = 1, selectedSize, selectedColor, customizationNote } = req.body;
    const product = await Product.findById(productId);
    if (!product || !product.isActive) throw new AppError("Product not available.", 404);
    if (product.stockQuantity < 1) throw new AppError("This handcrafted item is currently sold out.", 400);

    const existing = await CartItem.findOne({
      cartId: cart._id,
      productId: product._id,
      selectedSize: selectedSize || product.availableSizes?.[0],
      selectedColor: selectedColor || product.color,
      savedForLater: false,
    });

    if (existing) {
      existing.quantity = Math.min(product.stockQuantity, existing.quantity + Number(quantity));
      if (customizationNote) existing.customizationNote = customizationNote;
      await existing.save();
    } else {
      await CartItem.create({
        cartId: cart._id,
        productId: product._id,
        selectedSize: selectedSize || product.availableSizes?.[0],
        selectedColor: selectedColor || product.color,
        customizationNote,
        quantity: Math.min(product.stockQuantity, Math.max(1, Number(quantity))),
      });
    }

    const summary = await buildCartSummary(
      cart,
      req.body.currency ? String(req.body.currency) : undefined,
      req.body.country ? String(req.body.country) : undefined
    );
    res.status(201).json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
});

router.patch("/items/:itemId", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const cart = await resolveCart(req);
    const item = await CartItem.findOne({ _id: req.params.itemId, cartId: cart._id });
    if (!item) throw new AppError("Cart item not found.", 404);

    if (req.body.quantity !== undefined) {
      const qty = Number(req.body.quantity);
      if (qty <= 0) {
        await item.deleteOne();
      } else {
        const product = await Product.findById(item.productId);
        const maxStock = product?.stockQuantity || 99;
        item.quantity = Math.min(maxStock, qty);
        await item.save();
      }
    }
    if (req.body.savedForLater !== undefined) {
      item.savedForLater = Boolean(req.body.savedForLater);
      await item.save();
    }

    const summary = await buildCartSummary(
      cart,
      req.query.currency ? String(req.query.currency) : req.body.currency,
      req.query.country ? String(req.query.country) : req.body.country
    );
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
});

router.delete("/items/:itemId", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const cart = await resolveCart(req);
    await CartItem.deleteOne({ _id: req.params.itemId, cartId: cart._id });
    const summary = await buildCartSummary(
      cart,
      req.query.currency ? String(req.query.currency) : undefined,
      req.query.country ? String(req.query.country) : undefined
    );
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
});

router.post("/coupon", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const cart = await resolveCart(req);
    const code = String(req.body.code || "").toUpperCase().trim();
    if (!code) {
      cart.couponCode = undefined;
      await cart.save();
    } else {
      const coupon = await Coupon.findOne({ code, isActive: true });
      if (!coupon || new Date(coupon.validUntil) < new Date()) {
        throw new AppError("Invalid or expired promotional code.", 400);
      }
      cart.couponCode = coupon.code;
      await cart.save();
    }
    const summary = await buildCartSummary(cart, req.body.currency, req.body.country);
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
});

router.patch("/options", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const cart = await resolveCart(req);
    if (req.body.giftWrap !== undefined) cart.giftWrap = Boolean(req.body.giftWrap);
    if (req.body.giftMessage !== undefined) cart.giftMessage = String(req.body.giftMessage);
    if (req.body.displayCurrency) cart.displayCurrency = String(req.body.displayCurrency).toUpperCase();
    if (req.body.destinationCountry) cart.destinationCountry = String(req.body.destinationCountry).toUpperCase();
    await cart.save();
    const summary = await buildCartSummary(cart, req.body.currency, req.body.country);
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
});

export default router;
