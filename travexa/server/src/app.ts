import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import mongoose from 'mongoose';

import { connectDB } from './config/db';
import { seedDatabase } from './seed/seedData';
import authRoutes from './routes/authRoutes';
import catalogRoutes from './routes/catalogRoutes';
import bookingAndPaymentRoutes from './routes/bookingAndPaymentRoutes';
import userSupportRoutes from './routes/userSupportRoutes';
import partnerRoutes from './routes/partnerRoutes';
import adminRoutes from './routes/adminRoutes';
import { sanitizeRequest, errorHandler } from './middleware/security';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_URL
      ? process.env.CLIENT_URL.split(',').map((s) => s.trim())
      : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));
app.use(sanitizeRequest);

// Ensure MongoDB connection + first-run seed on serverless requests
let dbPromise: Promise<typeof mongoose> | null = null;
let autoSeedDone = false;
let seedPromise: Promise<void> | null = null;

app.use(async (_req, _res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      if (!dbPromise) {
        dbPromise = connectDB().catch((err) => {
          dbPromise = null;
          throw err;
        });
      }
      await dbPromise;
    }
    if (!autoSeedDone) {
      if (!seedPromise) {
        seedPromise = seedDatabase(false)
          .then(() => {
            autoSeedDone = true;
          })
          .catch((err) => {
            seedPromise = null;
            throw err;
          });
      }
      await seedPromise;
    }
    next();
  } catch (err) {
    next(err);
  }
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Serve uploaded assets
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Healthcheck
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    brand: 'TRAVEXA',
    tagline: 'Your World. Your Journey. One Platform.',
    dbConnected: mongoose.connection.readyState === 1,
    timestamp: new Date().toISOString(),
  });
});

// Mount Domain APIs
app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api', bookingAndPaymentRoutes);
app.use('/api', userSupportRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

export default app;
