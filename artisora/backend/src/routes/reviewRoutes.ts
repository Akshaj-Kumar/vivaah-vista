import { Router, Request, Response, NextFunction } from "express";
import { Review, Product, Order, OrderItem } from "../models";
import { authenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";

const router = Router();

router.get("/featured", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const reviews = await Review.find({ moderationStatus: "approved", verifiedPurchase: true })
      .populate("productId", "title slug images countryName")
      .sort({ helpfulCount: -1, createdAt: -1 })
      .limit(8)
      .lean();
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
});

router.post("/", authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { productId, rating, title, comment, photos = [] } = req.body;
    const product = await Product.findById(productId);
    if (!product) throw new AppError("Product not found.", 404);

    // Check if user actually purchased this item
    const userOrders = await Order.find({ userId: req.user!._id, paymentStatus: "paid" }).select("_id");
    const orderIds = userOrders.map((o) => o._id);
    const hasBought = await OrderItem.exists({ orderId: { $in: orderIds }, productId: product._id });

    const review = await Review.create({
      productId: product._id,
      sellerId: product.sellerId,
      userId: req.user!._id,
      reviewerName: req.user!.fullName,
      reviewerCountry: req.user!.countryCode,
      rating: Math.min(5, Math.max(1, Number(rating))),
      title,
      comment,
      photos,
      verifiedPurchase: Boolean(hasBought),
      moderationStatus: "approved",
    });

    const stats = await Review.aggregate([
      { $match: { productId: product._id, moderationStatus: "approved" } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    if (stats[0]) {
      product.ratingAverage = Number(stats[0].avg.toFixed(2));
      product.ratingCount = stats[0].count;
      await product.save();
    }

    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
});

router.post("/:id/helpful", authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) throw new AppError("Review not found", 404);
    const uid = req.user!._id;
    if (!review.helpfulVoters.includes(uid)) {
      review.helpfulVoters.push(uid);
      review.helpfulCount += 1;
      await review.save();
    }
    res.json({ success: true, data: { helpfulCount: review.helpfulCount } });
  } catch (err) {
    next(err);
  }
});

export default router;
