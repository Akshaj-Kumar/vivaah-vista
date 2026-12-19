# VIVAAH VISTA — API Reference & Deployment Guide

## Core REST API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register Customer, Vendor, or Planner
- `POST /api/auth/login` — JWT authentication
- `GET /api/auth/me` — Authenticated user profile
- `PUT /api/auth/profile` — Update user & wedding profile
- `GET /api/auth/demo-accounts` — List labeled demo accounts

### All-India Geography & SEO (`/api/geo`)
- `GET /api/geo/states` — All 28 States & 8 Union Territories
- `GET /api/geo/districts?stateSlug=...` — Districts for selected state
- `GET /api/geo/cities?stateSlug=...&q=...` — City/town search
- `GET /api/geo/destinations` — Filtered destinations across India
- `GET /api/geo/destinations/:stateSlug/:citySlug` — SEO destination detail (e.g., `/destinations/rajasthan/udaipur`)
- `POST /api/geo/import` — Admin bulk JSON/CSV city & district import

### Marketplace (`/api/marketplace`)
- `GET /api/marketplace/venues` — 13-filter venue search
- `GET /api/marketplace/venues/compare?ids=...` — Side-by-side comparison
- `GET /api/marketplace/venues/:id` — Venue details, policies, availability, reviews
- `GET /api/marketplace/packages` — Packages A–F
- `GET /api/marketplace/events` — All 16 Wedding Events
- `GET /api/marketplace/decorations` — 14 Decor Categories × 5 Tiers
- `GET /api/marketplace/entertainment` — Music, Grand Entry, Additional Experiences
- `GET /api/marketplace/special-effects` — SFX + Safety & Compliance metadata
- `GET /api/marketplace/catering` — 17 Cuisine Types + Veg/Non-Veg/Jain
- `GET /api/marketplace/vendors` — 22 Service Categories
- `POST /api/marketplace/coupons/validate` — Validate privilege codes

### Availability, Bookings & Payments
- `POST /api/availability/check-conflicts` — Venue & vendor date conflict detection
- `POST /api/bookings/calculate-quote` — Live decimal-safe budget calculation
- `POST /api/bookings` — Submit booking request & generate Quotation + Checklist + Timeline
- `PUT /api/bookings/:id` — Customer edits allowed before confirmation
- `POST /api/bookings/:id/quotation/approve` — Approve quotation (`Awaiting Advance`)
- `GET /api/bookings/:id/quotation/pdf` — Download server-generated PDF quotation
- `POST /api/payments/create-order` — Razorpay Test Mode order creation
- `POST /api/payments/verify` — Server-side HMAC signature verification & date locking
- `POST /api/payments/webhook` — Razorpay webhook signature verification

### Role Dashboards
- `/api/customer/*` — Wishlist, Checklist, Timeline, Quotations, Notifications, Verified Reviews
- `/api/vendor/*` — Vendor profile, services, pricing, availability calendar
- `/api/planner/*` — Assigned weddings, timelines, tasks, customer updates
- `/api/admin/*` — Analytics, bookings, planner assignment, venue CRUD, vendor verification, pricing config, audit logs

### SEO Routes
- `GET /sitemap.xml` — Dynamic XML sitemap covering all Indian destination routes
- `GET /robots.txt` — Search engine crawl directives

---

## Production Deployment Guide

1. **Database**: Provision a MongoDB Atlas cluster and set `MONGODB_URI` in production secrets.
2. **Backend (Render / Railway / Fly.io / AWS)**:
   - Root directory: `/server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Set `JWT_SECRET`, `CLIENT_URL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `CLOUDINARY_*`, and `SMTP_*`.
   - Run `npm run seed` once after deployment to populate the 36 States/UTs and marketplace catalogs.
3. **Frontend (Vercel / Netlify)**:
   - Root directory: `/client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Configure API rewrite/proxy `/api/*` -> your deployed backend URL (or set `VITE_API_BASE_URL`).
