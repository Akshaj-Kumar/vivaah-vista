require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Destination = require('./models/Destination');
const State = require('./models/State');
const { seedDatabase } = require('./seed/seedAll');

const app = express();

// Security & Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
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
app.use(morgan('dev'));

// Ensure MongoDB connection + auto-seed empty cloud DB on first serverless request
let dbPromise = null;
let autoSeedDone = false;
let seedPromise = null;

app.use(async (req, res, next) => {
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
        seedPromise = (async () => {
          const count = await State.countDocuments();
          if (count === 0) {
            await seedDatabase({ reset: false });
          }
          autoSeedDone = true;
        })().catch((err) => {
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
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'VIVAAH VISTA API',
    tagline: 'Every City. Every Dream. Every Celebration.',
    dbConnected: mongoose.connection.readyState === 1,
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/geo', require('./routes/geoRoutes'));
app.use('/api/marketplace', require('./routes/marketplaceRoutes'));
app.use('/api/availability', require('./routes/availabilityRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/customer', require('./routes/customerRoutes'));
app.use('/api/vendor', require('./routes/vendorRoutes'));
app.use('/api/planner', require('./routes/plannerRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/uploads', require('./routes/uploadRoutes'));

// SEO Sitemap & Robots.txt
app.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`;
    const destinations = await Destination.find({}).select('stateSlug citySlug updatedAt').lean();
    const staticRoutes = ['', '/destinations', '/packages', '/venues', '/vendors', '/builder', '/inspiration'];

    const urls = [
      ...staticRoutes.map(
        (r) => `<url><loc>${baseUrl}${r}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`
      ),
      ...destinations.map(
        (d) =>
          `<url><loc>${baseUrl}/destinations/${d.stateSlug}/${d.citySlug}</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>`
      ),
    ].join('');

    res.header('Content-Type', 'application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  } catch (err) {
    res.status(500).send('Error generating sitemap');
  }
});

app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain');
  res.send(`User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

module.exports = app;
