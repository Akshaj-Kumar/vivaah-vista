import { Router, Request, Response, NextFunction } from "express";
import { Country, Product, ArtisanProfile } from "../models";
import { detectVisitorCountry } from "../services/geoService";
import { getLiveExchangeRates, convertAmount } from "../services/currencyService";
import { AppError } from "../middleware/errorHandler";

const router = Router();

router.get("/detect", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const override = req.query.country ? String(req.query.country) : undefined;
    const detected = await detectVisitorCountry(req, override);
    res.json({ success: true, data: detected });
  } catch (err) {
    next(err);
  }
});

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const countries = await Country.find({ isActive: true }).sort({ featured: -1, name: 1 }).lean();
    const counts = await Product.aggregate([
      { $match: { isActive: true, approvalStatus: "approved" } },
      { $group: { _id: "$countryOfOrigin", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id, c.count]));
    const enriched = countries.map((c) => ({
      ...c,
      productCount: countMap.get(c.code) || 0,
    }));
    res.json({ success: true, data: enriched });
  } catch (err) {
    next(err);
  }
});

router.get("/:code", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const code = String(req.params.code || "").toUpperCase();
    const currency = String(req.query.currency || "USD");
    const country = await Country.findOne({ code, isActive: true }).lean();
    if (!country) throw new AppError("Country collection not found", 404);

    const [products, artisans, ratesRes] = await Promise.all([
      Product.find({ countryOfOrigin: code, isActive: true, approvalStatus: "approved" }).lean(),
      ArtisanProfile.find({ countryCode: code }).lean(),
      getLiveExchangeRates(),
    ]);

    const convertedProducts = products.map((p) => ({
      ...p,
      pricing: convertAmount(p.discountPrice || p.basePrice, p.baseCurrency, currency, ratesRes.rates),
    }));

    res.json({
      success: true,
      data: {
        country,
        artisans,
        products: convertedProducts,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
