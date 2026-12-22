import { Router, Request, Response, NextFunction } from "express";
import { Currency } from "../models";
import { getLiveExchangeRates, convertAmount } from "../services/currencyService";

const router = Router();

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [currencies, ratesMeta] = await Promise.all([
      Currency.find({ isActive: true }).sort({ code: 1 }).lean(),
      getLiveExchangeRates(),
    ]);
    res.json({
      success: true,
      data: {
        currencies,
        rates: ratesMeta.rates,
        source: ratesMeta.source,
        fetchedAt: ratesMeta.fetchedAt,
        expiresAt: ratesMeta.expiresAt,
        isFallback: ratesMeta.isFallback,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/rates", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refresh = req.query.refresh === "true";
    const ratesMeta = await getLiveExchangeRates(refresh);
    res.json({ success: true, data: ratesMeta });
  } catch (err) {
    next(err);
  }
});

router.get("/convert", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const amount = Number(req.query.amount || 0);
    const from = String(req.query.from || "USD");
    const to = String(req.query.to || "USD");
    const ratesMeta = await getLiveExchangeRates();
    const conversion = convertAmount(amount, from, to, ratesMeta.rates);
    res.json({
      success: true,
      data: {
        ...conversion,
        source: ratesMeta.source,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
