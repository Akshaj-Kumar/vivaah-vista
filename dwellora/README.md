# DWELLORA — Your Space. Our Responsibility.

**Premium All-in-One Home Services, Property Management & Security Marketplace**

DWELLORA is a full-stack marketplace built with React, Vite, TypeScript, Tailwind CSS, Framer Motion, TanStack Query, Node.js, Express, TypeScript, and MongoDB (28+ Mongoose collections).

---

## Folder Structure

```text
dwellora/
├── backend/                 # Express + TypeScript REST API & Mongoose Models
│   ├── src/
│   │   ├── config/          # Env loader & MongoDB Atlas / Dev memory connection
│   │   ├── middleware/      # JWT Auth, RBAC, Multer Uploads, Error Handler
│   │   ├── models/          # All 28 MongoDB collections + PlatformSettings
│   │   ├── routes/          # Auth, Catalog, Bookings, Payments, Portals, Admin
│   │   ├── seed/            # Catalog A–Q (180+ services), Admin Init, Sample Dev Data
│   │   └── services/        # Pricing Engine, Razorpay/Maps/Email/SMS/WhatsApp, PDF Invoices
│   └── tests/               # End-to-end API & RBAC integration tests
├── frontend/                # React 19 + Vite + TypeScript + Tailwind v4
│   └── src/
│       ├── components/      # Navbar, Footer, MobileBottomNav, DashboardShell, Logo
│       ├── i18n/            # English & Hindi multi-language translations
│       ├── lib/             # Axios API client with token refresh interceptor
│       ├── pages/           # Homepage (27 sections), Catalog, 12-Step Booking, Portals
│       └── store/           # Zustand store (Auth, City/PIN, Theme, Language)
├── docs/
│   └── API_DOCUMENTATION.md
├── .env.example
├── package.json
├── render.yaml
└── vercel.json
```

---

## Installation & Setup

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` (and/or `backend/.env`) and configure:
   - `MONGODB_URI`: Your MongoDB Atlas connection string (or leave `USE_IN_MEMORY_DB=true` for local dev testing).
   - `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - `GOOGLE_MAPS_API_KEY`, `CLOUDINARY_*`, `SMTP_*`, `SMS_*`, `WHATSAPP_*`

---

## Database Setup & Admin Initialization

- **Initialize Super Admin account** (uses `ADMIN_INIT_*` env vars):
  ```bash
  npm run init:admin
  ```
- **Seed 17 Service Categories (A–Q), 180+ Services, 8 Launch Cities, Coupons & Clearly Flagged Sample Data:**
  ```bash
  npm run seed
  ```
  *Note: Sample dev providers, agencies, and bookings carry `isSampleData: true` and are never falsely marked as verified.*

### Sample Development Accounts (Seeded for Testing)
- **Super Admin:** `admin@dwellora.in` / `ChangeMe@Dwellora2026` (via `/admin/login`)
- **Sample Customer:** `customer.demo@dwellora.in` / `DwelloraDemo@2026`
- **Sample Corporate:** `corporate.demo@dwellora.in` / `DwelloraDemo@2026`
- **Sample Provider:** `provider.electrical@dwellora.in` / `DwelloraDemo@2026`
- **Sample Security Agency:** `agency.demo@dwellora.in` / `DwelloraDemo@2026`

---

## Development & Build Commands

```bash
# Start Backend API (http://localhost:5000)
npm run dev:backend

# Start Frontend App (http://localhost:5173)
npm run dev:frontend

# Run Backend Integration Tests
npm test

# Production Build (Backend + Frontend)
npm run build
```

---

## Deployment Instructions

1. **Database:** Provision MongoDB Atlas M0/M10 cluster, whitelist Render IP or VPC, and copy `MONGODB_URI`.
2. **Backend (Render / Railway):** Deploy `backend/` using `render.yaml` (`npm install && npm run build`, start `npm start`). Set all production secrets in Render environment variables and run `npm run init:admin`.
3. **Frontend (Vercel):** Deploy `frontend/` using `vercel.json`. Set `VITE_API_URL` to your deployed backend URL (e.g., `https://dwellora-api.onrender.com/api/v1`).
4. **Media & Payments:** Configure Cloudinary credentials for persistent image/video storage and Razorpay Live keys + webhook URL (`/api/v1/payments/razorpay/webhook`).
