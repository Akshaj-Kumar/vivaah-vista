# ARTISORA — The World of Handmade

Complete Global Multi-Vendor Handicraft E-Commerce Marketplace combining luxury editorial design, real interactive Three.js / React Three Fiber 3D & 360° product viewing, automatic IP country detection, live multi-currency conversion (preserving native artisan base pricing), 9-language internationalization with Arabic RTL support, multi-vendor seller studios, and centralized RBAC administration.

## Architecture & Tech Stack
- **Frontend (`frontend/`)**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, GSAP (`ScrollTrigger`), Three.js & React Three Fiber (`@react-three/fiber` + `@react-three/drei`), Zustand, TanStack Query, `next-intl`.
- **Backend (`backend/`)**: Node.js, Express.js, TypeScript, Mongoose, MongoDB Atlas (with automatic `MongoMemoryServer` local fallback when `MONGODB_URI` is unset), Zod validation, Helmet, Rate Limiting, Multer, PDFKit, Stripe & Razorpay SDKs.

## Quick Start (Local Development)

1. **Install dependencies**:
   ```bash
   npm run install:all
   ```
2. **Environment Configuration**:
   Copy `.env.example` to `.env` and fill any desired keys. When `MONGODB_URI` is left blank and `ENABLE_MEMORY_DB=true`, ARTISORA boots an in-memory MongoDB server and seeds **35 categories**, **105 handcrafted products**, **21 countries**, **19 currencies**, and **16 master artisans** automatically.
3. **Seed database manually (when using MongoDB Atlas / local mongod)**:
   ```bash
   npm run seed
   ```
4. **Run Backend & Frontend**:
   ```bash
   npm run dev:backend   # Starts Express API on http://localhost:5002
   npm run dev:frontend  # Starts Next.js frontend on http://localhost:3000
   ```

## Demo Credentials (Seeded Showcase Accounts)
- **Customer**: `customer@artisora.world` / `ArtisoraUser@2026`
- **Seller**: `seller@artisora.world` / `ArtisoraUser@2026`
- **Admin**: `admin@artisora.world` / `ArtisoraAdmin@2026`
- **Super Admin**: `superadmin@artisora.world` / `ArtisoraAdmin@2026`
- **Sample Order / Tracking**: `ART-2026-10042` / `ART-DHL-982410`
- **Promo Codes**: `WELCOME10`, `ARTISAN15`, `CRAFT25`

## Testing
```bash
npm test
```
Runs integration tests covering health checks, 35 categories, 105+ products, native-base-price currency conversion, IP country detection & shipping calculation, guest-to-user cart merge, checkout, payment verification, and RBAC enforcement.

## Production Deployment
- **Frontend**: Deploy `frontend/` to **Vercel** (`vercel.json` included). Set `NEXT_PUBLIC_API_URL` to your deployed backend URL.
- **Backend**: Deploy `backend/` to **Render** (`render.yaml` included) or Railway. Configure `MONGODB_URI` (MongoDB Atlas), `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`, and payment keys (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`).
