import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import path from "path";
import { env } from "./config/env";
import { connectDB, getDbMode } from "./config/db";
import { seedDatabase } from "./seed/seedAll";
import { globalRateLimiter } from "./middleware/rateLimiter";
import { sanitizeInputs } from "./middleware/sanitize";
import { uploadDir } from "./middleware/upload";
import { errorHandler } from "./middleware/errorHandler";

import authRoutes from "./routes/authRoutes";
import customerRoutes from "./routes/customerRoutes";
import sellerRoutes from "./routes/sellerRoutes";
import adminRoutes from "./routes/adminRoutes";
import productRoutes from "./routes/productRoutes";
import categoryRoutes from "./routes/categoryRoutes";
import searchRoutes from "./routes/searchRoutes";
import cartRoutes from "./routes/cartRoutes";
import wishlistRoutes from "./routes/wishlistRoutes";
import orderRoutes from "./routes/orderRoutes";
import paymentRoutes from "./routes/paymentRoutes";
import currencyRoutes from "./routes/currencyRoutes";
import countryRoutes from "./routes/countryRoutes";
import shippingRoutes from "./routes/shippingRoutes";
import reviewRoutes from "./routes/reviewRoutes";
import couponRoutes from "./routes/couponRoutes";
import notificationRoutes from "./routes/notificationRoutes";
import artisanRoutes from "./routes/artisanRoutes";
import analyticsRoutes from "./routes/analyticsRoutes";
import supportRoutes from "./routes/supportRoutes";

let dbInitPromise: Promise<void> | null = null;
let autoSeedDone = false;
let seedInitPromise: Promise<void> | null = null;

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (
          !origin ||
          env.corsOrigins.includes(origin) ||
          origin === env.clientUrl ||
          origin.endsWith(".vercel.app") ||
          env.nodeEnv !== "production"
        ) {
          callback(null, true);
        } else {
          callback(new Error("CORS origin not allowed"));
        }
      },
      credentials: true,
    })
  );

  // Stripe webhook requires raw body for signature verification
  app.use("/api/payments/webhook/stripe", express.raw({ type: "application/json" }));

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));
  app.use(cookieParser());
  if (env.nodeEnv !== "test") {
    app.use(morgan("dev"));
  }
  app.use(globalRateLimiter);
  app.use(sanitizeInputs);

  // Ensure MongoDB connection + idempotent first-run seed on serverless cold starts
  app.use("/api", async (_req, _res, next) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        if (!dbInitPromise) {
          dbInitPromise = connectDB().catch((err) => {
            dbInitPromise = null;
            throw err;
          });
        }
        await dbInitPromise;
      }
      if (!autoSeedDone && env.nodeEnv !== "test") {
        if (!seedInitPromise) {
          seedInitPromise = seedDatabase()
            .then(() => {
              autoSeedDone = true;
            })
            .catch((err) => {
              seedInitPromise = null;
              throw err;
            });
        }
        await seedInitPromise;
      }
      next();
    } catch (err) {
      next(err);
    }
  });

  // Serve uploaded local files safely
  app.use("/uploads", express.static(uploadDir));

  app.get("/api/health", (_req, res) => {
    res.json({
      success: true,
      service: "ARTISORA API",
      tagline: "The World of Handmade",
      dbMode: getDbMode(),
      dbConnected: mongoose.connection.readyState === 1,
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/customer", customerRoutes);
  app.use("/api/seller", sellerRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/search", searchRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/wishlist", wishlistRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/payments", paymentRoutes);
  app.use("/api/currency", currencyRoutes);
  app.use("/api/country", countryRoutes);
  app.use("/api/shipping", shippingRoutes);
  app.use("/api/reviews", reviewRoutes);
  app.use("/api/coupons", couponRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/artisans", artisanRoutes);
  app.use("/api/analytics", analyticsRoutes);
  app.use("/api/support", supportRoutes);

  app.use((_req, res) => {
    res.status(404).json({ success: false, message: "API route not found" });
  });

  app.use(errorHandler);
  return app;
}

const app = createApp();
export default app;
