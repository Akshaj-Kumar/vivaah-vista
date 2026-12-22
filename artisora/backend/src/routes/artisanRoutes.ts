import { Router, Request, Response, NextFunction } from "express";
import { ArtisanProfile, Product, Review, User } from "../models";
import { authenticate, optionalAuthenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { getLiveExchangeRates, convertAmount } from "../services/currencyService";

const router = Router();

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const country = req.query.country ? String(req.query.country).toUpperCase() : undefined;
    const featured = req.query.featured === "true";
    const filter: Record<string, unknown> = {};
    if (country) filter.countryCode = country;
    if (featured) filter.featured = true;

    const artisans = await ArtisanProfile.find(filter).sort({ featured: -1, followersCount: -1 }).lean();
    res.json({ success: true, data: artisans });
  } catch (err) {
    next(err);
  }
});

router.get("/:slug", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const currency = String(req.query.currency || "USD");
    const artisan = await ArtisanProfile.findOne({ slug: req.params.slug }).lean();
    if (!artisan) throw new AppError("Artisan profile not found.", 404);

    const [products, reviews, ratesRes] = await Promise.all([
      Product.find({ artisanId: artisan._id, isActive: true, approvalStatus: "approved" }).lean(),
      artisan.sellerId
        ? Review.find({ sellerId: artisan.sellerId, moderationStatus: "approved" }).sort({ createdAt: -1 }).limit(12).lean()
        : [],
      getLiveExchangeRates(),
    ]);

    let isFollowing = false;
    if (req.user) {
      const u = await User.findById(req.user._id).select("followedArtisans").lean();
      isFollowing = Boolean(u?.followedArtisans?.some((id) => id.toString() === artisan._id.toString()));
    }

    const enrichedProducts = products.map((p) => ({
      ...p,
      pricing: convertAmount(p.discountPrice || p.basePrice, p.baseCurrency, currency, ratesRes.rates),
    }));

    res.json({
      success: true,
      data: {
        artisan,
        products: enrichedProducts,
        reviews,
        isFollowing,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/:slug/follow", authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const artisan = await ArtisanProfile.findOne({ slug: req.params.slug });
    if (!artisan) throw new AppError("Artisan not found.", 404);

    const user = await User.findById(req.user!._id);
    if (!user) throw new AppError("User not found.", 404);

    const already = user.followedArtisans.some((id) => id.toString() === artisan._id.toString());
    if (already) {
      user.followedArtisans = user.followedArtisans.filter((id) => id.toString() !== artisan._id.toString());
      artisan.followersCount = Math.max(0, artisan.followersCount - 1);
    } else {
      user.followedArtisans.push(artisan._id as any);
      artisan.followersCount += 1;
    }

    await Promise.all([user.save(), artisan.save()]);
    res.json({
      success: true,
      data: { following: !already, followersCount: artisan.followersCount },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
