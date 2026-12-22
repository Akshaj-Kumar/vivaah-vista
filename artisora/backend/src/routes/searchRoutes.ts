import { Router, Request, Response, NextFunction } from "express";
import axios from "axios";
import { Product, Category, ArtisanProfile, User } from "../models";
import { env } from "../config/env";
import { optionalAuthenticate, AuthRequest } from "../middleware/auth";
import { getLiveExchangeRates, convertAmount } from "../services/currencyService";

const router = Router();

const POPULAR_SEARCHES = [
  "Jaipur Blue Pottery",
  "Moroccan Brass Lantern",
  "Kyoto Stoneware",
  "Carrara Marble",
  "Handwoven Kilim Rug",
  "Golden Grass Clutch",
  "Beeswax Candle",
  "Silk Embroidery",
];

router.get("/suggestions", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.q || "").trim();
    const currency = String(req.query.currency || "USD");

    if (!q) {
      let userHistory: string[] = [];
      if (req.user) {
        const u = await User.findById(req.user._id).select("searchHistory").lean();
        userHistory = u?.searchHistory || [];
      }
      res.json({
        success: true,
        data: {
          popularSearches: POPULAR_SEARCHES,
          searchHistory: userHistory,
          products: [],
          categories: [],
          artisans: [],
        },
      });
      return;
    }

    const regex = { $regex: q, $options: "i" };
    const [products, categories, artisans, ratesRes] = await Promise.all([
      Product.find({
        isActive: true,
        approvalStatus: "approved",
        $or: [{ title: regex }, { material: regex }, { categoryName: regex }, { countryName: regex }],
      })
        .limit(6)
        .select("title slug images basePrice baseCurrency countryName categoryName artisanName")
        .lean(),
      Category.find({ name: regex, isActive: true }).limit(4).select("name slug productCount").lean(),
      ArtisanProfile.find({ $or: [{ name: regex }, { craftSpecialization: regex }] })
        .limit(4)
        .select("name slug countryName portraitUrl")
        .lean(),
      getLiveExchangeRates(),
    ]);

    if (req.user && q.length >= 3) {
      User.findByIdAndUpdate(req.user._id, {
        $pull: { searchHistory: q },
      })
        .then(() =>
          User.findByIdAndUpdate(req.user!._id, {
            $push: { searchHistory: { $each: [q], $position: 0, $slice: 10 } },
          })
        )
        .catch(() => {});
    }

    const formattedProducts = products.map((p) => ({
      ...p,
      pricing: convertAmount(p.basePrice, p.baseCurrency, currency, ratesRes.rates),
    }));

    res.json({
      success: true,
      data: {
        popularSearches: POPULAR_SEARCHES,
        products: formattedProducts,
        categories,
        artisans,
        relatedSearches: [
          `${q} handmade`,
          `artisan ${q}`,
          `luxury ${q}`,
        ],
      },
    });
  } catch (err) {
    next(err);
  }
});

// Real AI Shopping Assistant & Natural Language Discovery (OpenAI when configured, smart catalog matcher fallback)
router.post("/assistant", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = String(req.body?.query || "").trim();
    const currency = String(req.body?.currency || "USD");
    if (!query) {
      res.status(400).json({ success: false, message: "Query is required" });
      return;
    }

    const keywords = query
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !["for", "the", "with", "and", "from", "gift", "find", "show", "under"].includes(w));

    const orClauses = keywords.flatMap((kw) => [
      { title: { $regex: kw, $options: "i" } },
      { description: { $regex: kw, $options: "i" } },
      { material: { $regex: kw, $options: "i" } },
      { categoryName: { $regex: kw, $options: "i" } },
      { countryName: { $regex: kw, $options: "i" } },
    ]);

    const matches = await Product.find({
      isActive: true,
      approvalStatus: "approved",
      ...(orClauses.length > 0 ? { $or: orClauses } : { isFeatured: true }),
    })
      .sort({ ratingAverage: -1, salesCount: -1 })
      .limit(4)
      .lean();

    const fallbackMatches =
      matches.length > 0
        ? matches
        : await Product.find({ isActive: true, approvalStatus: "approved", isFeatured: true }).limit(4).lean();

    const ratesRes = await getLiveExchangeRates();
    const recommendations = fallbackMatches.map((p) => ({
      _id: p._id,
      title: p.title,
      slug: p.slug,
      image: p.images[0],
      countryName: p.countryName,
      artisanName: p.artisanName,
      material: p.material,
      pricing: convertAmount(p.discountPrice || p.basePrice, p.baseCurrency, currency, ratesRes.rates),
    }));

    let assistantReply = `I curated ${recommendations.length} handcrafted pieces matching "${query}" from verified ateliers across ${[...new Set(recommendations.map((r) => r.countryName))].join(", ")}.`;
    let mode = "catalog_semantic_engine";

    if (env.openaiApiKey) {
      try {
        const aiRes = await axios.post(
          "https://api.openai.com/v1/chat/completions",
          {
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content:
                  "You are ARTISORA's luxury handicraft curator. Reply in 2 concise, warm sentences introducing the recommended handmade pieces.",
              },
              {
                role: "user",
                content: `Customer request: "${query}". Matching pieces: ${recommendations
                  .map((r) => `${r.title} (${r.countryName}, ${r.material})`)
                  .join("; ")}`,
              },
            ],
            max_tokens: 140,
          },
          { headers: { Authorization: `Bearer ${env.openaiApiKey}` }, timeout: 5000 }
        );
        const content = aiRes.data?.choices?.[0]?.message?.content;
        if (content) {
          assistantReply = content;
          mode = "openai_gpt4o_mini";
        }
      } catch {
        // Retain deterministic catalog response
      }
    }

    res.json({
      success: true,
      data: {
        reply: assistantReply,
        mode,
        recommendations,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
