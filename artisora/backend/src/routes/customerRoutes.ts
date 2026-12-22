import { Router, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { User, Address, Order, Payment, Refund, Review, Product, Notification } from "../models";
import { authenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";

const router = Router();
router.use(authenticate);

router.get("/dashboard", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!._id;
    const [user, addresses, orders, refunds, reviews, unreadNotifications] = await Promise.all([
      User.findById(userId)
        .select("-passwordHash -refreshTokens")
        .populate("recentlyViewedProducts", "title slug images basePrice baseCurrency countryName ratingAverage")
        .populate("followedArtisans", "name slug craftSpecialization countryName portraitUrl")
        .lean(),
      Address.find({ userId }).sort({ isDefault: -1, createdAt: -1 }).lean(),
      Order.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
      Refund.find({ userId }).sort({ createdAt: -1 }).lean(),
      Review.find({ userId }).populate("productId", "title slug images").sort({ createdAt: -1 }).lean(),
      Notification.countDocuments({ userId, isRead: false }),
    ]);

    const payments = await Payment.find({ userId }).sort({ createdAt: -1 }).limit(20).lean();

    res.json({
      success: true,
      data: {
        user,
        addresses,
        orders,
        payments,
        refunds,
        reviews,
        unreadNotifications,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/profile", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const allowed = ["fullName", "phone", "avatarUrl", "countryCode", "preferredCurrency", "preferredLanguage", "newsletterOptIn"];
    const updates: Record<string, unknown> = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const updated = await User.findByIdAndUpdate(req.user!._id, updates, { new: true }).select(
      "-passwordHash -refreshTokens"
    );
    res.json({ success: true, data: { user: updated } });
  } catch (err) {
    next(err);
  }
});

router.post("/change-password", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || String(newPassword).length < 8) {
      throw new AppError("New password must be at least 8 characters.", 400);
    }
    const user = await User.findById(req.user!._id);
    if (!user || !user.passwordHash) throw new AppError("Account cannot change password.", 400);

    const ok = await bcrypt.compare(String(currentPassword || ""), user.passwordHash);
    if (!ok) throw new AppError("Current password is incorrect.", 400);

    user.passwordHash = await bcrypt.hash(String(newPassword), 12);
    await user.save();
    res.json({ success: true, message: "Password changed successfully." });
  } catch (err) {
    next(err);
  }
});

router.get("/addresses", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const addresses = await Address.find({ userId: req.user!._id }).sort({ isDefault: -1, createdAt: -1 });
    res.json({ success: true, data: addresses });
  } catch (err) {
    next(err);
  }
});

router.post("/addresses", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (req.body.isDefault) {
      await Address.updateMany({ userId: req.user!._id }, { isDefault: false });
    }
    const created = await Address.create({ ...req.body, userId: req.user!._id });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

router.delete("/addresses/:id", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await Address.deleteOne({ _id: req.params.id, userId: req.user!._id });
    res.json({ success: true, message: "Address removed." });
  } catch (err) {
    next(err);
  }
});

router.post("/recently-viewed/:productId", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) throw new AppError("Product not found", 404);
    await User.findByIdAndUpdate(req.user!._id, {
      $pull: { recentlyViewedProducts: product._id },
    });
    await User.findByIdAndUpdate(req.user!._id, {
      $push: { recentlyViewedProducts: { $each: [product._id], $position: 0, $slice: 16 } },
    });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
