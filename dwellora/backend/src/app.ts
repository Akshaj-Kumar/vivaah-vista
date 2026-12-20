import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import morgan from 'morgan';
import path from 'path';
import { connectDB, getDbMode } from './config/db';
import { env, integrationStatus } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import adminRoutes from './routes/adminRoutes';
import agencyRoutes from './routes/agencyRoutes';
import authRoutes from './routes/authRoutes';
import bookingRoutes from './routes/bookingRoutes';
import catalogRoutes from './routes/catalogRoutes';
import corporateRoutes from './routes/corporateRoutes';
import customerRoutes from './routes/customerRoutes';
import paymentRoutes from './routes/paymentRoutes';
import providerRoutes from './routes/providerRoutes';
import { seedDatabase } from './seed/seedAll';

let dbInitPromise: Promise<void> | null = null;
let autoSeedDone = false;
let seedInitPromise: Promise<void> | null = null;

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: env.nodeEnv === 'production' ? true : [env.clientUrl, 'http://localhost:5173', 'http://localhost:4173'],
      credentials: true,
    })
  );

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api', apiLimiter);

  // Preserve raw body for Razorpay webhook verification before json middleware
  app.use('/api/v1/payments/razorpay/webhook', express.raw({ type: 'application/json' }));

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  // Ensure MongoDB connection + first-run auto-seed on serverless requests
  app.use('/api', async (_req, _res, next) => {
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
      if (!autoSeedDone && env.nodeEnv !== 'test') {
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

  app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

  app.get('/api/v1/health', (_req, res) => {
    res.json({
      success: true,
      brand: 'DWELLORA',
      tagline: 'Your Space. Our Responsibility.',
      dbMode: getDbMode(),
      dbConnected: mongoose.connection.readyState === 1,
      integrations: integrationStatus,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/catalog', catalogRoutes);
  app.use('/api/v1/bookings', bookingRoutes);
  app.use('/api/v1/payments', paymentRoutes);
  app.use('/api/v1/customer', customerRoutes);
  app.use('/api/v1/provider', providerRoutes);
  app.use('/api/v1/agency', agencyRoutes);
  app.use('/api/v1/corporate', corporateRoutes);
  app.use('/api/v1/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
