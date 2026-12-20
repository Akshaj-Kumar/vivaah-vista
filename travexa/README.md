# TRAVEXA — Complete All-in-One Travel Booking Platform

> **"Your World. Your Journey. One Platform."**  
> **"Everything You Need to Travel, All in One Place."**

TRAVEXA is a full-stack TypeScript MERN travel booking and trip management ecosystem uniting **Flights, Hotels, Trains, Buses, Cabs, Airport Transfers, Holiday Packages, Customized Trip Planner, Activities, Cruises, Travel Insurance, Visa Assistance, and Destination Guides** with unified multi-component checkout, Razorpay/Stripe sandbox HMAC verification, PDF e-tickets & GST invoices, Customer Dashboard, Partner Portal, and Enterprise Admin Control Panel.

---

## Architecture & Tech Stack

- **Frontend (`/client`)**: React 19, TypeScript, Vite, Tailwind CSS v4 (Light & Dark Themes), React Router v7, Zustand, Framer Motion, React Hook Form + Zod, Axios, Lucide React, Recharts, Socket.IO Client.
- **Backend (`/server`)**: Node.js, Express.js, TypeScript (`tsx` / `tsc`), Mongoose ODM (32 structured collections), JWT Access + Refresh Tokens, bcryptjs, RBAC, Socket.IO, Helmet, Express Rate Limit, Multer, PDFKit, Razorpay & Stripe Adapter.
- **Database**: MongoDB Atlas (or local MongoDB; in development, automatically falls back to `mongodb-memory-server` if `ENABLE_MEMORY_DB=true` and no local `mongod` is running).

---

## Setup & Installation

### 1. Environment Configuration
Copy `.env.example` to `server/.env` and configure your MongoDB Atlas URI and optional third-party credentials:
```bash
cp .env.example server/.env
```

### 2. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Seed Sample Travel Catalog & Demo Accounts
```bash
cd server
npm run seed
```

### 4. Run Development Servers
In two terminals:
```bash
# Terminal 1: Backend API + Socket.IO (http://localhost:5001)
cd server && npm run dev

# Terminal 2: Frontend Vite App (http://localhost:5174)
cd client && npm run dev
```

### 5. Build & Test
```bash
# Type-check & build backend
cd server && npm run build

# Run automated API & booking/payment integration tests
cd server && npm test

# Type-check & build frontend
cd client && npm run build
```

---

## Demo Evaluation Accounts (Password: `Password123!`)
- **Customer**: `customer@travexa.travel`
- **Super Admin**: `admin@travexa.travel`
- **Travel Partner**: `partner@travexa.travel`

## Demo Coupon Codes
- `TRAVEXA10` — 10% off up to ₹3,000
- `FLYSAVE1500` — ₹1,500 off flights
- `HOLIDAY5000` — ₹5,000 off holiday packages & cruises
- `HOTEL20` — 20% off verified hotels

---

## Third-Party API & Compliance Guarantees
1. **Honest Demo Mode**: Flights, Hotels, Trains, Buses, and Cabs display clearly labelled `Demo / Sample Inventory` notices whenever live supplier keys (`AMADEUS_CLIENT_ID`, `DUFFEL_ACCESS_TOKEN`, `HOTELBEDS_API_KEY`, `IRCTC_PARTNER_API_KEY`) are not configured.
2. **Multi-Component Bookings**: Combine flights + hotels + cabs into one booking reference (`TVX-...`) with separate supplier confirmation references per component and downloadable PDF E-Tickets & GST Tax Invoices.
3. **PCI-Safe Payments**: Raw card details and CVV are never stored in MongoDB; payments use server-verified order IDs and HMAC SHA-256 verification.
4. **Admin Partner Gate**: Travel partners must be verified and approved by Admin before their services become publicly bookable.
