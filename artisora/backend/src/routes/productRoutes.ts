import { Router, Request, Response, NextFunction } from "express";
import { Product, Category, Seller, ArtisanProfile, Review, ProductQuestion, ProductVariant } from "../models";
import { optionalAuthenticate, authenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { getLiveExchangeRates, convertAmount } from "../services/currencyService";

const router = Router();

function attachConvertedPrices(products: any[], displayCurrency: string, rates: Record<string, number>) {
  const now = new Date();
  return products.map((p) => {
    const effectiveBase = p.discountPrice && p.discountPrice < p.basePrice ? p.discountPrice : p.basePrice;
    const converted = convertAmount(effectiveBase, p.baseCurrency, displayCurrency, rates, now);
    const convertedOriginal = convertAmount(p.basePrice, p.baseCurrency, displayCurrency, rates, now);
    return {
      ...p,
      pricing: {
        originalAmount: p.basePrice,
        originalDiscountAmount: p.discountPrice || null,
        originalCurrency: p.baseCurrency,
        displayCurrency: converted.displayCurrency,
        convertedAmount: converted.convertedAmount,
        convertedOriginalAmount: convertedOriginal.convertedAmount,
        exchangeRate: converted.exchangeRate,
        unitPriceUSD: converted.unitPriceUSD,
        conversionTimestamp: converted.conversionTimestamp,
      },
    };
  });
}

router.get("/", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      category,
      country,
      material,
      artisan,
      minRating,
      inStock,
      minPriceUSD,
      maxPriceUSD,
      search,
      collection,
      flag,
      sort = "popular",
      currency = "USD",
      page = "1",
      limit = "24",
    } = req.query as Record<string, string>;

    const filter: Record<string, unknown> = {
      isActive: true,
      approvalStatus: "approved",
    };

    if (category) filter.categorySlug = category;
    if (country) filter.countryOfOrigin = country.toUpperCase();
    if (material) filter.material = { $regex: material, $options: "i" };
    if (artisan) filter.artisanName = { $regex: artisan, $options: "i" };
    if (minRating) filter.ratingAverage = { $gte: Number(minRating) };
    if (inStock === "true") filter.stockQuantity = { $gt: 0 };
    if (collection) filter.collectionTags = collection;
    if (flag === "trending") filter.isTrending = true;
    if (flag === "bestseller") filter.isBestSeller = true;
    if (flag === "new") filter.isNewArrival = true;
    if (flag === "featured") filter.isFeatured = true;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { material: { $regex: search, $options: "i" } },
        { craftingTechnique: { $regex: search, $options: "i" } },
        { artisanName: { $regex: search, $options: "i" } },
        { countryName: { $regex: search, $options: "i" } },
        { categoryName: { $regex: search, $options: "i" } },
      ];
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      popular: { salesCount: -1, ratingAverage: -1 },
      newest: { createdAt: -1 },
      rating: { ratingAverage: -1, ratingCount: -1 },
      price_asc: { basePrice: 1 },
      price_desc: { basePrice: -1 },
    };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(120, Math.max(1, parseInt(limit, 10) || 24));

    const [{ rates, source, fetchedAt }, allMatching] = await Promise.all([
      getLiveExchangeRates(),
      Product.find(filter).sort(sortMap[sort] || sortMap.popular).lean(),
    ]);

    let enriched = attachConvertedPrices(allMatching, currency, rates);

    // Accurate USD-normalized price filtering and sorting across multi-currency listings
    if (minPriceUSD || maxPriceUSD) {
      const minV = minPriceUSD ? Number(minPriceUSD) : 0;
      const maxV = maxPriceUSD ? Number(maxPriceUSD) : Number.MAX_SAFE_INTEGER;
      enriched = enriched.filter((p) => p.pricing.unitPriceUSD >= minV && p.pricing.unitPriceUSD <= maxV);
    }
    if (sort === "price_asc") {
      enriched.sort((a, b) => a.pricing.unitPriceUSD - b.pricing.unitPriceUSD);
    } else if (sort === "price_desc") {
      enriched.sort((a, b) => b.pricing.unitPriceUSD - a.pricing.unitPriceUSD);
    }

    const total = enriched.length;
    const paginated = enriched.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
      success: true,
      data: {
        products: paginated,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
        exchangeRateMeta: {
          displayCurrency: currency.toUpperCase(),
          source,
          fetchedAt,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/filters/meta", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [categories, countries, materials, artisans] = await Promise.all([
      Category.find({ isActive: true }).sort({ displayOrder: 1 }).select("name slug productCount").lean(),
      Product.distinct("countryName", { isActive: true, approvalStatus: "approved" }),
      Product.distinct("material", { isActive: true, approvalStatus: "approved" }),
      ArtisanProfile.find({}).select("name slug countryCode countryName").lean(),
    ]);
    res.json({
      success: true,
      data: {
        categories,
        countries,
        materials: materials.slice(0, 40),
        artisans,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:slug", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const currency = String(req.query.currency || "USD");
    const product = await Product.findOne({ slug: req.params.slug, isActive: true }).lean();
    if (!product) throw new AppError("Handcrafted product not found.", 404);

    // Increment view counter asynchronously
    Product.updateOne({ _id: product._id }, { $inc: { viewCount: 1 } }).catch(() => {});

    const [{ rates, source, fetchedAt }, seller, artisan, variants, reviews, questions, relatedRaw] = await Promise.all([
      getLiveExchangeRates(),
      Seller.findById(product.sellerId).select("shopName slug countryName isVerifiedSeller isSeedDemo ratingAverage").lean(),
      product.artisanId ? ArtisanProfile.findById(product.artisanId).lean() : null,
      ProductVariant.find({ productId: product._id, isActive: true }).lean(),
      Review.find({ productId: product._id, moderationStatus: "approved" }).sort({ createdAt: -1 }).lean(),
      ProductQuestion.find({ productId: product._id }).sort({ createdAt: -1 }).lean(),
      Product.find({
        _id: { $ne: product._id },
        isActive: true,
        approvalStatus: "approved",
        $or: [{ categorySlug: product.categorySlug }, { countryOfOrigin: product.countryOfOrigin }],
      })
        .limit(8)
        .lean(),
    ]);

    const [enrichedProduct] = attachConvertedPrices([product], currency, rates);
    const relatedProducts = attachConvertedPrices(relatedRaw, currency, rates);

    res.json({
      success: true,
      data: {
        product: enrichedProduct,
        seller,
        artisan,
        variants,
        reviews,
        questions,
        relatedProducts,
        exchangeRateMeta: { displayCurrency: currency.toUpperCase(), source, fetchedAt },
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/:slug/questions", authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product) throw new AppError("Product not found", 404);
    if (!req.body.question) throw new AppError("Question text is required", 400);

    const q = await ProductQuestion.create({
      productId: product._id,
      userId: req.user!._id,
      askerName: req.user!.fullName,
      question: String(req.body.question).trim(),
    });
    res.status(201).json({ success: true, data: q });
  } catch (err) {
    next(err);
  }
});

export default router;
