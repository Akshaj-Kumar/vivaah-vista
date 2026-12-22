import { Router, Request, Response, NextFunction } from "express";
import { Category, Subcategory, Product } from "../models";
import { AppError } from "../middleware/errorHandler";
import { getLiveExchangeRates, convertAmount } from "../services/currencyService";

const router = Router();

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean();
    const subcategories = await Subcategory.find({ isActive: true }).lean();

    const subMap = new Map<string, any[]>();
    for (const sub of subcategories) {
      const key = sub.categoryId.toString();
      const arr = subMap.get(key) || [];
      arr.push(sub);
      subMap.set(key, arr);
    }

    const data = categories.map((c) => ({
      ...c,
      subcategories: subMap.get(c._id.toString()) || [],
    }));

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get("/:slug", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const currency = String(req.query.currency || "USD");
    const category = await Category.findOne({ slug: req.params.slug, isActive: true }).lean();
    if (!category) throw new AppError("Category not found", 404);

    const [subcategories, products, ratesMeta] = await Promise.all([
      Subcategory.find({ categoryId: category._id, isActive: true }).lean(),
      Product.find({ categoryId: category._id, isActive: true, approvalStatus: "approved" }).lean(),
      getLiveExchangeRates(),
    ]);

    const convertedProducts = products.map((p) => {
      const effective = p.discountPrice && p.discountPrice < p.basePrice ? p.discountPrice : p.basePrice;
      const c = convertAmount(effective, p.baseCurrency, currency, ratesMeta.rates);
      const cOrig = convertAmount(p.basePrice, p.baseCurrency, currency, ratesMeta.rates);
      return {
        ...p,
        pricing: {
          originalAmount: p.basePrice,
          originalDiscountAmount: p.discountPrice || null,
          originalCurrency: p.baseCurrency,
          displayCurrency: c.displayCurrency,
          convertedAmount: c.convertedAmount,
          convertedOriginalAmount: cOrig.convertedAmount,
          exchangeRate: c.exchangeRate,
          unitPriceUSD: c.unitPriceUSD,
          conversionTimestamp: c.conversionTimestamp,
        },
      };
    });

    res.json({
      success: true,
      data: {
        category,
        subcategories,
        products: convertedProducts,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
