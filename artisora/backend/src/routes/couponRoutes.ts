import { Router, Request, Response, NextFunction } from "express";
import { Coupon } from "../models";
import { AppError } from "../middleware/errorHandler";

const router = Router();

router.get("/active", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const coupons = await Coupon.find({
      isActive: true,
      validUntil: { $gt: new Date() },
    })
      .select("code title discountType discountValue minOrderUSD")
      .lean();
    res.json({ success: true, data: coupons });
  } catch (err) {
    next(err);
  }
});

router.post("/validate", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const code = String(req.body.code || "").toUpperCase().trim();
    const subtotalUSD = Number(req.body.subtotalUSD || 0);
    const coupon = await Coupon.findOne({ code, isActive: true }).lean();
    if (!coupon || new Date(coupon.validUntil) < new Date()) {
      throw new AppError("Promotional code is invalid or expired.", 404);
    }
    if (subtotalUSD < coupon.minOrderUSD) {
      throw new AppError(`Minimum order of $${coupon.minOrderUSD} USD required for ${coupon.code}.`, 400);
    }
    res.json({ success: true, data: coupon });
  } catch (err) {
    next(err);
  }
});

export default router;
