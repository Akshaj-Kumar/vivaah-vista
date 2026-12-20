# DWELLORA REST API Documentation

Base URL: `/api/v1`

## 1. Health & Integration Status
- `GET /health` — Server status, active DB mode (`atlas` | `in-memory`), and third-party integration flags.
- `GET /catalog/health/integrations` — Detailed configuration readiness for Razorpay, Google Maps, Cloudinary, SMTP, SMS, and WhatsApp.

## 2. Authentication (`/auth`)
- `POST /auth/register` — Register Customer or Corporate user (returns JWT access/refresh tokens + OTP delivery status).
- `POST /auth/register/provider` — Register Service Provider (pending Admin verification).
- `POST /auth/register/agency` — Register Security / Staffing Agency with PSARA license metadata.
- `POST /auth/login` — Authenticate via email or mobile (`expectedRole` enforced for `/admin/login`).
- `POST /auth/otp/send` & `POST /auth/otp/verify` — Mobile OTP verification.
- `POST /auth/refresh` — Rotate JWT access token using refresh token.
- `POST /auth/logout` — Revoke refresh token and clear cookies.
- `GET /auth/me` — Fetch authenticated user + role profile.

## 3. Marketplace Catalog & Location (`/catalog`)
- `GET /catalog/categories` — List all 17 categories (A–Q) with service counts.
- `GET /catalog/services?category=&city=&search=&emergency=&page=&limit=` — City-aware service search & pagination.
- `GET /catalog/services/:slug?city=` — Service details, available city providers, and published reviews.
- `GET /catalog/cities` & `GET /catalog/location/check?city=&pinCode=` — Verify service & provider availability.
- `GET /catalog/homepage?city=` — Aggregated homepage payload.
- `POST /catalog/newsletter` — Subscribe to seasonal maintenance alerts.

## 4. 12-Step Booking Engine & Quotations (`/bookings`)
- `POST /bookings/estimate` — Calculate itemized price (`base + labour + material + additional + emergency + taxes + platform - discount`).
- `POST /bookings/upload-media` — Upload problem images/videos (Cloudinary or local `/uploads`).
- `POST /bookings` — Create booking with location availability guard & GST invoice creation.
- `GET /bookings` & `GET /bookings/:id` — List/inspect bookings + in-platform messages.
- `PATCH /bookings/:id/status` — Update booking lifecycle (`Pending` → `Confirmed` → `Professional Assigned` → `Accepted` → `On The Way` → `Arrived` → `Service Started` → `Completed` / `Cancelled`).
- `PATCH /bookings/:id/reschedule` — Reschedule appointment.
- `POST /bookings/:id/additional-charges` — Provider requests extra work/material charge.
- `PATCH /bookings/:id/additional-charges/:chargeId/approve` — Customer explicitly approves extra charge before billing.
- `POST /bookings/:id/messages` — Send in-platform message between customer & provider.
- `POST /bookings/:id/review` — Submit verified booking review.
- `POST /bookings/quotations`, `GET /bookings/quotations/list`, `POST /bookings/quotations/:id/offers`, `PATCH /bookings/quotations/:id/offers/:offerId/decision` — Custom quotation workflow.

## 5. Payments, GST Invoices & Refunds (`/payments`)
- `POST /payments/razorpay/order` — Create Razorpay order (returns 503 if keys unconfigured).
- `POST /payments/razorpay/verify` — Verify HMAC SHA-256 signature before marking paid.
- `POST /payments/razorpay/webhook` — Raw-body webhook verification.
- `GET /payments/history` — Payments, wallet transactions, invoices, and refunds.
- `GET /payments/invoices/:invoiceId/pdf` — Download generated GST PDF invoice.
- `POST /payments/refunds` — Initiate refund request.

## 6. Role-Specific Portals
- **Customer (`/customer`)**: `GET /dashboard`, `PATCH /profile`, `GET/POST/DELETE /addresses`, `POST /subscriptions`, `GET/POST /support`, `PATCH /notifications/read-all`.
- **Provider (`/provider`)**: `GET /dashboard`, `PATCH /bookings/:bookingId/respond`, `PATCH /availability`, `GET /services-catalog`, `POST /pricing-rule`, `POST /payouts`, `PATCH /profile`.
- **Agency (`/agency`)**: `GET /public/list`, `POST /contracts/request`, `POST /contracts/:contractId/replacement`, `GET /dashboard`, `POST /staff`, `PATCH /contracts/:contractId/deploy`, `POST /attendance`.
- **Corporate (`/corporate`)**: `GET /dashboard`, `POST /bulk-request`.
- **Super Admin (`/admin`)**: `GET /overview`, `GET /customers`, `GET /providers`, `PATCH /providers/:id/status`, `GET /agencies`, `PATCH /agencies/:id/status`, `PATCH /security-personnel/:id/verify`, `GET /bookings`, `GET/POST /services`, `POST /cities`, `GET /payments-and-refunds`, `PATCH /refunds/:id`, `PATCH /payouts/:id`, `POST /coupons`, `GET /reports-and-moderation`, `PATCH /settings`.
