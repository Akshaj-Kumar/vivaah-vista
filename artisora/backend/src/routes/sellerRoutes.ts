import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  User,
  Seller,
  SellerProfile,
  ArtisanProfile,
  Product,
  ProductInventory,
  Category,
  OrderItem,
  Order,
  Shipment,
  Commission,
  Payout,
  Refund,
  Review,
  Notification,
  Country,
} from "../models";
import { env } from "../config/env";
import { authenticate, authorizeRoles, AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { uploadMiddleware } from "../middleware/upload";
import { createInAppNotification, sendEmail } from "../services/emailService";
import { generateTrackingNumber } from "../services/shippingService";

const router = Router();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Public Seller Registration (creates User + Seller + SellerProfile + ArtisanProfile)
router.post("/register", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      countryCode,
      shopName,
      businessDescription,
      address,
      profileImageUrl,
      shopBannerUrl,
      craftSpecialization,
      yearsOfExperience,
      verificationDocUrl,
    } = req.body;

    if (!fullName || !email || !password || !shopName || !countryCode) {
      throw new AppError("Full name, email, password, country, and shop name are required.", 400);
    }

    const existing = await User.findOne({ email: String(email).toLowerCase() });
    if (existing) {
      throw new AppError("An account with this email already exists.", 409);
    }

    const countryDoc = await Country.findOne({ code: String(countryCode).toUpperCase() }).lean();
    const passwordHash = await bcrypt.hash(String(password), 12);

    const user = await User.create({
      fullName,
      email: String(email).toLowerCase(),
      passwordHash,
      phone,
      role: "seller",
      isVerified: true,
      status: "active",
      countryCode: String(countryCode).toUpperCase(),
      preferredCurrency: countryDoc?.defaultCurrency || "USD",
      preferredLanguage: countryDoc?.defaultLanguage || "en",
    });

    const slug = `${slugify(shopName)}-${Date.now().toString().slice(-4)}`;
    const seller = await Seller.create({
      userId: user._id,
      shopName,
      slug,
      email: user.email,
      phone: phone || "+1-000-000-0000",
      countryCode: user.countryCode,
      countryName: countryDoc?.name || user.countryCode,
      baseCurrency: countryDoc?.defaultCurrency || "USD",
      approvalStatus: "pending",
      isVerifiedSeller: false,
      isSeedDemo: false,
      commissionRate: 12,
      verificationDocs: verificationDocUrl
        ? [{ type: "business_identity", url: verificationDocUrl, status: "pending" }]
        : [],
    });

    await SellerProfile.create({
      sellerId: seller._id,
      businessDescription: businessDescription || `${shopName} — Authentic handmade creations.`,
      address: address || {
        street: "Workshop Studio",
        city: "",
        state: "",
        postalCode: "",
        countryCode: user.countryCode,
      },
      profileImageUrl:
        profileImageUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
      shopBannerUrl:
        shopBannerUrl || "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80",
      shippingDestinations: ["Worldwide"],
    });

    await ArtisanProfile.create({
      sellerId: seller._id,
      name: fullName,
      slug,
      title: `Master Artisan & Founder of ${shopName}`,
      story: businessDescription || `Independent artisan crafting heritage works from ${countryDoc?.name || user.countryCode}.`,
      countryCode: user.countryCode,
      countryName: countryDoc?.name || user.countryCode,
      cityRegion: address?.city || countryDoc?.name || user.countryCode,
      craftSpecialization: craftSpecialization || "Traditional Handicrafts",
      yearsOfExperience: Number(yearsOfExperience || 5),
      techniques: ["Handmade Artisan Craft"],
      portraitUrl:
        profileImageUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
      workshopPhotos: shopBannerUrl ? [shopBannerUrl] : [],
      verifiedArtisan: false,
      isSeedDemo: false,
    });

    const accessToken = jwt.sign(
      { userId: user._id.toString(), role: user.role, email: user.email },
      env.jwtSecret,
      { expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions["expiresIn"] }
    );

    await sendEmail({
      to: user.email,
      subject: "ARTISORA Seller Application Received",
      html: `<p>Dear ${fullName}, your shop <strong>${shopName}</strong> is queued for heritage verification.</p>`,
    });

    res.status(201).json({
      success: true,
      message: "Seller shop registered and submitted for verification.",
      data: {
        accessToken,
        user: { _id: user._id, fullName: user.fullName, email: user.email, role: user.role },
        seller,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Protected Seller Dashboard Routes
router.use(authenticate, authorizeRoles("seller", "admin", "super_admin"));

async function getSellerForUser(userId: string) {
  const seller = await Seller.findOne({ userId });
  if (!seller) throw new AppError("Seller shop profile not found for this account.", 404);
  return seller;
}

router.get("/dashboard", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const seller = await getSellerForUser(req.user!._id);
    const [profile, products, orderItems, commissions, payouts, reviews, notifications, refunds] = await Promise.all([
      SellerProfile.findOne({ sellerId: seller._id }).lean(),
      Product.find({ sellerId: seller._id }).sort({ createdAt: -1 }).lean(),
      OrderItem.find({ sellerId: seller._id })
        .populate("orderId", "orderNumber orderStatus paymentStatus shippingAddress createdAt")
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Commission.find({ sellerId: seller._id }).sort({ createdAt: -1 }).limit(30).lean(),
      Payout.find({ sellerId: seller._id }).sort({ createdAt: -1 }).lean(),
      Review.find({ sellerId: seller._id }).populate("productId", "title slug").sort({ createdAt: -1 }).limit(30).lean(),
      Notification.find({ userId: req.user!._id }).sort({ createdAt: -1 }).limit(20).lean(),
      Refund.find({ sellerId: seller._id }).sort({ createdAt: -1 }).lean(),
    ]);

    const lowStockProducts = products.filter((p) => p.stockQuantity <= 3);

    res.json({
      success: true,
      data: {
        seller,
        profile,
        products,
        orderItems,
        commissions,
        payouts,
        reviews,
        notifications,
        refunds,
        lowStockProducts,
        analytics: {
          totalProducts: products.length,
          activeProducts: products.filter((p) => p.isActive && p.approvalStatus === "approved").length,
          totalOrders: orderItems.length,
          totalViews: products.reduce((s, p) => s + (p.viewCount || 0), 0),
          totalSalesUnits: products.reduce((s, p) => s + (p.salesCount || 0), 0),
          grossEarningsUSD: seller.totalEarningsUSD,
          availableBalanceUSD: seller.availableBalanceUSD,
          commissionRate: seller.commissionRate,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/profile", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const seller = await getSellerForUser(req.user!._id);
    const { shopName, phone, baseCurrency, businessDescription, address, profileImageUrl, shopBannerUrl, shippingDestinations, defaultProcessingDays, shippingPolicy, returnPolicy, bankOrPayoutDetails } = req.body;

    if (shopName) seller.shopName = shopName;
    if (phone) seller.phone = phone;
    if (baseCurrency) seller.baseCurrency = String(baseCurrency).toUpperCase();
    await seller.save();

    const profile = await SellerProfile.findOneAndUpdate(
      { sellerId: seller._id },
      {
        ...(businessDescription !== undefined ? { businessDescription } : {}),
        ...(address !== undefined ? { address } : {}),
        ...(profileImageUrl !== undefined ? { profileImageUrl } : {}),
        ...(shopBannerUrl !== undefined ? { shopBannerUrl } : {}),
        ...(shippingDestinations !== undefined ? { shippingDestinations } : {}),
        ...(defaultProcessingDays !== undefined ? { defaultProcessingDays } : {}),
        ...(shippingPolicy !== undefined ? { shippingPolicy } : {}),
        ...(returnPolicy !== undefined ? { returnPolicy } : {}),
        ...(bankOrPayoutDetails !== undefined ? { bankOrPayoutDetails } : {}),
      },
      { new: true }
    );

    res.json({ success: true, data: { seller, profile } });
  } catch (err) {
    next(err);
  }
});

router.post("/upload-media", uploadMiddleware.array("files", 8), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const files = (req.files as Express.Multer.File[]) || [];
    const urls = files.map((f) => `/uploads/${f.filename}`);
    res.json({ success: true, data: { urls } });
  } catch (err) {
    next(err);
  }
});

router.post("/products", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const seller = await getSellerForUser(req.user!._id);
    const category = await Category.findById(req.body.categoryId);
    if (!category) throw new AppError("Valid categoryId is required.", 400);

    const artisan = await ArtisanProfile.findOne({ sellerId: seller._id });
    const slug = `${slugify(req.body.title)}-${Date.now().toString().slice(-5)}`;

    const product = await Product.create({
      ...req.body,
      slug,
      sellerId: seller._id,
      artisanId: artisan?._id,
      artisanName: artisan?.name || req.user!.fullName,
      categoryId: category._id,
      categorySlug: category.slug,
      categoryName: category.name,
      baseCurrency: (req.body.baseCurrency || seller.baseCurrency || "USD").toUpperCase(),
      countryOfOrigin: seller.countryCode,
      countryName: seller.countryName,
      isSeedDemo: false,
      approvalStatus: seller.approvalStatus === "approved" ? "approved" : "pending",
      isActive: true,
    });

    await ProductInventory.create({
      productId: product._id,
      sellerId: seller._id,
      sku: `ART-${Date.now().toString().slice(-6)}`,
      quantityAvailable: product.stockQuantity,
      warehouseCountry: seller.countryCode,
    });

    await Category.findByIdAndUpdate(category._id, { $inc: { productCount: 1 } });

    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

router.patch("/products/:id", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const seller = await getSellerForUser(req.user!._id);
    const product = await Product.findOne({ _id: req.params.id, sellerId: seller._id });
    if (!product) throw new AppError("Product not found in your shop.", 404);

    Object.assign(product, req.body);
    await product.save();

    if (req.body.stockQuantity !== undefined) {
      await ProductInventory.findOneAndUpdate(
        { productId: product._id },
        { quantityAvailable: product.stockQuantity }
      );
    }

    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

router.delete("/products/:id", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const seller = await getSellerForUser(req.user!._id);
    const product = await Product.findOneAndDelete({ _id: req.params.id, sellerId: seller._id });
    if (!product) throw new AppError("Product not found.", 404);
    await Category.findByIdAndUpdate(product.categoryId, { $inc: { productCount: -1 } });
    res.json({ success: true, message: "Product deleted." });
  } catch (err) {
    next(err);
  }
});

router.patch("/orders/:orderItemId/ship", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const seller = await getSellerForUser(req.user!._id);
    const item = await OrderItem.findOne({ _id: req.params.orderItemId, sellerId: seller._id });
    if (!item) throw new AppError("Order item not found.", 404);

    item.itemStatus = req.body.status || "shipped";
    await item.save();

    const order = await Order.findById(item.orderId);
    if (order) {
      order.orderStatus = item.itemStatus === "delivered" ? "delivered" : "shipped";
      await order.save();

      const trackingNumber = req.body.trackingNumber || generateTrackingNumber(order.deliveryMethod.carrierCode);
      await Shipment.findOneAndUpdate(
        { orderId: order._id },
        {
          $set: {
            status: item.itemStatus === "delivered" ? "delivered" : "in_transit",
            trackingNumber,
          },
          $push: {
            events: {
              status: item.itemStatus,
              location: seller.countryName,
              note: req.body.note || `Dispatched by ${seller.shopName} via ${order.deliveryMethod.carrierName}.`,
              timestamp: new Date(),
            },
          },
        },
        { upsert: true }
      );

      if (order.userId) {
        await createInAppNotification({
          userId: order.userId.toString(),
          title: `Order ${order.orderNumber} Updated`,
          message: `Your handcrafted piece is now ${item.itemStatus}. Tracking: ${trackingNumber}`,
          type: "shipping",
          link: `/track-order?order=${order.orderNumber}`,
        });
      }
    }

    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
});

router.post("/payouts/request", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const seller = await getSellerForUser(req.user!._id);
    const amountUSD = Number(req.body.amountUSD || seller.availableBalanceUSD);
    if (amountUSD <= 0 || amountUSD > seller.availableBalanceUSD) {
      throw new AppError("Invalid payout amount or insufficient available balance.", 400);
    }

    const payout = await Payout.create({
      sellerId: seller._id,
      payoutNumber: `PAY-${Date.now().toString().slice(-6)}`,
      amountUSD,
      payoutCurrency: "USD",
      payoutAmount: amountUSD,
      method: req.body.method || "bank_transfer",
      status: "requested",
    });

    seller.availableBalanceUSD = Math.max(0, Number((seller.availableBalanceUSD - amountUSD).toFixed(2)));
    await seller.save();

    res.status(201).json({ success: true, data: payout });
  } catch (err) {
    next(err);
  }
});

export default router;
