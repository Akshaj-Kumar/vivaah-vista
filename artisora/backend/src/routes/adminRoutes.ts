import { Router, Response, NextFunction } from "express";
import {
  User,
  Seller,
  Product,
  Category,
  Subcategory,
  Order,
  Payment,
  Refund,
  Coupon,
  Country,
  Currency,
  ExchangeRate,
  Review,
  SupportTicket,
  CMSPage,
  HomepageBanner,
  AdminLog,
  Commission,
  Transaction,
  Payout,
} from "../models";
import { authenticate, authorizeRoles, AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { recordAuditLog } from "../services/auditService";
import { getLiveExchangeRates } from "../services/currencyService";
import { createInAppNotification } from "../services/emailService";

const router = Router();

router.use(authenticate, authorizeRoles("super_admin", "admin", "support_staff"));

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

router.get("/overview", async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [
      totalCustomers,
      totalSellers,
      pendingSellers,
      totalProducts,
      pendingProducts,
      totalOrders,
      totalTransactions,
      paidOrders,
      commissionsAgg,
      recentOrders,
      sellers,
      products,
      users,
      categories,
      countries,
      currencies,
      coupons,
      refunds,
      reviews,
      tickets,
      banners,
      cmsPages,
      payouts,
      auditLogs,
      ratesMeta,
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      Seller.countDocuments(),
      Seller.countDocuments({ approvalStatus: "pending" }),
      Product.countDocuments(),
      Product.countDocuments({ approvalStatus: "pending" }),
      Order.countDocuments(),
      Transaction.countDocuments(),
      Order.find({ paymentStatus: "paid" }).select("totalUSD createdAt").lean(),
      Commission.aggregate([{ $group: { _id: null, total: { $sum: "$commissionAmountUSD" } } }]),
      Order.find({}).sort({ createdAt: -1 }).limit(30).lean(),
      Seller.find({}).sort({ createdAt: -1 }).limit(50).lean(),
      Product.find({}).sort({ createdAt: -1 }).limit(60).lean(),
      User.find({}).select("-passwordHash -refreshTokens").sort({ createdAt: -1 }).limit(60).lean(),
      Category.find({}).sort({ displayOrder: 1 }).lean(),
      Country.find({}).sort({ name: 1 }).lean(),
      Currency.find({}).sort({ code: 1 }).lean(),
      Coupon.find({}).sort({ createdAt: -1 }).lean(),
      Refund.find({}).populate("orderId", "orderNumber").sort({ createdAt: -1 }).lean(),
      Review.find({}).populate("productId", "title").sort({ createdAt: -1 }).limit(40).lean(),
      SupportTicket.find({}).sort({ createdAt: -1 }).limit(30).lean(),
      HomepageBanner.find({}).sort({ displayOrder: 1 }).lean(),
      CMSPage.find({}).sort({ slug: 1 }).lean(),
      Payout.find({}).populate("sellerId", "shopName").sort({ createdAt: -1 }).lean(),
      AdminLog.find({}).sort({ createdAt: -1 }).limit(40).lean(),
      getLiveExchangeRates(),
    ]);

    const totalRevenueUSD = Math.round(paidOrders.reduce((s, o) => s + (o.totalUSD || 0), 0) * 100) / 100;
    const marketplaceCommissionUSD = Math.round((commissionsAgg[0]?.total || 0) * 100) / 100;

    res.json({
      success: true,
      data: {
        kpis: {
          totalCustomers,
          totalSellers,
          pendingSellers,
          totalProducts,
          pendingProducts,
          totalOrders,
          totalRevenueUSD,
          totalTransactions,
          marketplaceCommissionUSD,
        },
        recentOrders,
        sellers,
        products,
        users,
        categories,
        countries,
        currencies,
        coupons,
        refunds,
        reviews,
        tickets,
        banners,
        cmsPages,
        payouts,
        auditLogs,
        exchangeRates: ratesMeta,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Seller Approval / Rejection / Commission
router.patch("/sellers/:id", authorizeRoles("super_admin", "admin"), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const seller = await Seller.findById(req.params.id);
    if (!seller) throw new AppError("Seller not found", 404);

    if (req.body.approvalStatus) {
      seller.approvalStatus = req.body.approvalStatus;
      seller.isVerifiedSeller = req.body.approvalStatus === "approved";
    }
    if (req.body.commissionRate !== undefined) seller.commissionRate = Number(req.body.commissionRate);
    await seller.save();

    await createInAppNotification({
      userId: seller.userId.toString(),
      title: `Seller Shop Status: ${seller.approvalStatus.toUpperCase()}`,
      message:
        seller.approvalStatus === "approved"
          ? `Congratulations! ${seller.shopName} is now verified and live worldwide.`
          : `Your shop status was updated to ${seller.approvalStatus}.`,
      type: "seller",
      link: "/seller",
    });

    await recordAuditLog({
      actorId: req.user!._id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: `SELLER_${seller.approvalStatus.toUpperCase()}`,
      targetType: "Seller",
      targetId: seller._id.toString(),
      details: { shopName: seller.shopName, commissionRate: seller.commissionRate },
    });

    res.json({ success: true, data: seller });
  } catch (err) {
    next(err);
  }
});

// User Status / Role Management
router.patch("/users/:id", authorizeRoles("super_admin", "admin"), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const updates: Record<string, unknown> = {};
    if (req.body.status) updates.status = req.body.status;
    if (req.body.role && req.user!.role === "super_admin") updates.role = req.body.role;

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select("-passwordHash -refreshTokens");
    if (!user) throw new AppError("User not found", 404);

    await recordAuditLog({
      actorId: req.user!._id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: "USER_UPDATED",
      targetType: "User",
      targetId: user._id.toString(),
      details: updates,
    });

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

// Product Approval
router.patch("/products/:id", authorizeRoles("super_admin", "admin"), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) throw new AppError("Product not found", 404);

    await recordAuditLog({
      actorId: req.user!._id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: "PRODUCT_MODERATED",
      targetType: "Product",
      targetId: product._id.toString(),
      details: req.body,
    });

    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// Category & Subcategory Creation
router.post("/categories", authorizeRoles("super_admin", "admin"), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, description, imageUrl, subcategories = [] } = req.body;
    if (!name) throw new AppError("Category name required", 400);
    const cat = await Category.create({
      name,
      slug: slugify(name),
      description: description || `${name} handcrafted collections.`,
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80",
      displayOrder: (await Category.countDocuments()) + 1,
    });
    for (const sub of subcategories) {
      await Subcategory.create({
        categoryId: cat._id,
        name: sub,
        slug: `${cat.slug}-${slugify(sub)}`,
      });
    }
    res.status(201).json({ success: true, data: cat });
  } catch (err) {
    next(err);
  }
});

// Country Creation / Update
router.post("/countries", authorizeRoles("super_admin", "admin"), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const code = String(req.body.code || "").toUpperCase();
    const country = await Country.findOneAndUpdate({ code }, { ...req.body, code }, { upsert: true, new: true });
    res.status(201).json({ success: true, data: country });
  } catch (err) {
    next(err);
  }
});

// Coupon Management
router.post("/coupons", authorizeRoles("super_admin", "admin"), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const coupon = await Coupon.create({
      ...req.body,
      code: String(req.body.code).toUpperCase(),
      validUntil: req.body.validUntil || new Date("2028-12-31T23:59:59Z"),
    });
    res.status(201).json({ success: true, data: coupon });
  } catch (err) {
    next(err);
  }
});

// Refund Processing
router.patch("/refunds/:id", authorizeRoles("super_admin", "admin"), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const refund = await Refund.findById(req.params.id);
    if (!refund) throw new AppError("Refund request not found", 404);
    refund.status = req.body.status || "processed";
    refund.adminNote = req.body.adminNote;
    if (refund.status === "processed") {
      refund.processedAt = new Date();
      await Order.findByIdAndUpdate(refund.orderId, { paymentStatus: "refunded", orderStatus: "returned" });
    }
    await refund.save();
    res.json({ success: true, data: refund });
  } catch (err) {
    next(err);
  }
});

// Payout Processing
router.patch("/payouts/:id", authorizeRoles("super_admin", "admin"), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const payout = await Payout.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status || "paid", processedAt: new Date() },
      { new: true }
    );
    res.json({ success: true, data: payout });
  } catch (err) {
    next(err);
  }
});

// Refresh Exchange Rates
router.post("/exchange-rates/refresh", async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const refreshed = await getLiveExchangeRates(true);
    res.json({ success: true, data: refreshed });
  } catch (err) {
    next(err);
  }
});

// Review Moderation
router.patch("/reviews/:id", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { moderationStatus: req.body.moderationStatus }, { new: true });
    res.json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
});

// Support Ticket Reply
router.post("/tickets/:id/reply", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) throw new AppError("Ticket not found", 404);
    ticket.messages.push({
      senderRole: "admin",
      senderName: req.user!.fullName,
      body: String(req.body.body || ""),
      sentAt: new Date(),
    });
    if (req.body.status) ticket.status = req.body.status;
    await ticket.save();
    res.json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
});

// Banner & CMS Management
router.post("/banners", authorizeRoles("super_admin", "admin"), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const banner = await HomepageBanner.create(req.body);
    res.status(201).json({ success: true, data: banner });
  } catch (err) {
    next(err);
  }
});

router.patch("/cms/:slug", authorizeRoles("super_admin", "admin"), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = await CMSPage.findOneAndUpdate(
      { slug: req.params.slug },
      { ...req.body, updatedBy: req.user!.email },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: page });
  } catch (err) {
    next(err);
  }
});

// Export CSV Reports
router.get("/reports/orders-csv", async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 }).limit(500).lean();
    const header = "OrderNumber,CustomerEmail,Country,TotalUSD,DisplayCurrency,DisplayTotal,PaymentStatus,OrderStatus,CreatedAt";
    const rows = orders.map(
      (o) =>
        `${o.orderNumber},${o.customerInfo.email},${o.shippingAddress.countryCode},${o.totalUSD},${o.displayCurrency},${o.displayTotal},${o.paymentStatus},${o.orderStatus},${new Date(o.createdAt).toISOString()}`
    );
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="artisora-orders-report.csv"');
    res.send([header, ...rows].join("\n"));
  } catch (err) {
    next(err);
  }
});

export default router;
