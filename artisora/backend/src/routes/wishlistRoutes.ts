import { Router, Response, NextFunction } from "express";
import { Wishlist, Product } from "../models";
import { optionalAuthenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { getLiveExchangeRates, convertAmount } from "../services/currencyService";

const router = Router();

async function resolveWishlist(req: AuthRequest) {
  const guestId = String(req.headers["x-guest-session"] || req.query.guestSessionId || req.body?.guestSessionId || "");
  if (req.user) {
    let wl = await Wishlist.findOne({ userId: req.user._id });
    if (!wl) wl = await Wishlist.create({ userId: req.user._id, productIds: [] });
    return wl;
  }
  if (!guestId) throw new AppError("Guest session or authentication required", 400);
  let wl = await Wishlist.findOne({ guestSessionId: guestId });
  if (!wl) wl = await Wishlist.create({ guestSessionId: guestId, productIds: [] });
  return wl;
}

router.get("/", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const currency = String(req.query.currency || "USD");
    const wl = await resolveWishlist(req);
    const [products, ratesRes] = await Promise.all([
      Product.find({ _id: { $in: wl.productIds }, isActive: true }).lean(),
      getLiveExchangeRates(),
    ]);

    const enriched = products.map((p) => ({
      ...p,
      pricing: convertAmount(p.discountPrice || p.basePrice, p.baseCurrency, currency, ratesRes.rates),
    }));

    res.json({
      success: true,
      data: {
        productIds: wl.productIds.map((id) => id.toString()),
        products: enriched,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/toggle", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const wl = await resolveWishlist(req);
    const productId = String(req.body.productId || "");
    if (!productId) throw new AppError("productId is required", 400);

    const exists = wl.productIds.some((id) => id.toString() === productId);
    if (exists) {
      wl.productIds = wl.productIds.filter((id) => id.toString() !== productId);
    } else {
      wl.productIds.push(productId as any);
    }
    await wl.save();

    res.json({
      success: true,
      data: {
        added: !exists,
        productIds: wl.productIds.map((id) => id.toString()),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
