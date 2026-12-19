# VIVAAH VISTA — India's Complete Destination Wedding Marketplace

> **"Every City. Every Dream. Every Celebration."**

VIVAAH VISTA is a full-stack MERN destination wedding planning, pan-India discovery, vendor marketplace, custom package building, dynamic pricing, and booking platform covering **all 28 Indian States & all 8 Union Territories**.

---

## Architecture & Tech Stack

- **Frontend (`/client`)**: React 19, Vite, Tailwind CSS v4, React Router, Framer Motion, Lucide React, Recharts, Axios
- **Backend (`/server`)**: Node.js, Express.js, Mongoose (MongoDB), JWT Auth + bcryptjs, Multer, PDFKit, Razorpay (Test Mode HMAC verification), Nodemailer, Helmet, Express Rate Limit
- **Database**: 32 Mongoose schemas covering All-India geography (`State -> District -> City -> Destination`), `Venue`, `VenueAvailability`, `WeddingPackage` (A–F), `WeddingEvent` (16 ceremonies), `Decoration` (14 categories × 5 tiers), `Entertainment`, `SpecialEffect` (safety & compliance), `Catering` (17 cuisines), `Vendor` (22 categories), `Booking` (11 statuses), `Quotation`, `QuotationItem`, `Payment`, `Invoice`, `WeddingChecklist`, `WeddingTimeline`, `Coupon`, `WeddingPlanner`, `AuditLog`, `ContentItem`, and `PricingConfig`.

---

## Setup & Installation

### 1. Prerequisites
- Node.js v20+ (`v24.x` verified)
- MongoDB Server (`mongod`) or MongoDB Atlas connection string

### 2. Environment Configuration
Copy `.env.example` to `server/.env` and update values as needed:
```bash
cp .env.example server/.env
```

### 3. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 4. Seed All-India Geographical & Marketplace Data
```bash
cd server
npm run seed
```
This populates all 28 States + 8 Union Territories, districts, 120+ cities/destinations, 16 property types, 16 wedding events, 14 decor themes, 17 cuisines, 22 vendor categories, Packages A–F, safety-checked SFX catalog, coupons (`ROYAL10`, `VISTA50K`, `MONSOON15`), and clearly labeled demo accounts.

### 5. Run Development Servers
In separate terminals:
```bash
# Terminal 1: Backend API (http://localhost:5000)
cd server && npm run dev

# Terminal 2: Frontend App (http://localhost:5173)
cd client && npm run dev
```

---

## Demo Evaluation Accounts
All demo accounts are transparently flagged (`isDemoAccount: true`):
- **Customer (Couple)**: `customer@vivaahvista.in` / `Password123!`
- **Admin Control**: `admin@vivaahvista.in` / `Password123!`
- **Vendor Partner**: `vendor@vivaahvista.in` / `Password123!`
- **Lead Wedding Planner**: `planner@vivaahvista.in` / `Password123!`

---

## Key Features & Compliance Guarantees
1. **Honest Listings**: Every venue and vendor displays `Verified Partner`, `Independently Listed`, `Sample / Demo Listing`, or `Coming Soon`. Cities without partner venues never show invented venues.
2. **Request Quote Fallback**: Unpriced celebrity/custom items display `Request Quote` instead of fabricated numbers.
3. **Safety & Compliance**: Fireworks, cold pyrotechnics, and drone shows enforce PESO/DGCA operator, local NOC, venue permission, weather, noise, and insurance checks, and recommend legal alternatives (Laser Shows, LED Walls, DMX Sparkulars, Flower Cannons) where prohibited.
4. **Decimal-Safe Budget Engine**: Operates in integer paise internally (`server/services/pricingEngine.js`) with seasonal/weekend multipliers, GST, service charges, commission, and coupons.
5. **Razorpay Test Mode & PDF Quotations**: Server-side HMAC SHA-256 verification locks venue dates against double bookings and generates branded PDF quotations via `pdfkit`.
