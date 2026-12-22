# ARTISORA REST API Documentation

Base URL: `http://localhost:5002/api`

## Authentication (`/api/auth`)
- `POST /register` — Register customer account & merge guest cart.
- `POST /login` — Email/password login returning HTTP-only cookies & JWT accessToken.
- `POST /logout` — Clear session cookies & revoke refresh token.
- `GET /me` — Authenticated user profile.
- `POST /verify-email` — Verify account via token.
- `POST /forgot-password` & `POST /reset-password` — Secure password reset flow.
- `GET /google` — Google OAuth initialization (requires `GOOGLE_CLIENT_ID`).

## Products & Categories (`/api/products`, `/api/categories`, `/api/search`)
- `GET /categories` — All 35 handicraft categories + subcategories + live product counts.
- `GET /categories/:slug?currency=INR` — Category details + converted products.
- `GET /products?category=&country=&material=&minRating=&inStock=&sort=&currency=&page=&limit=` — Filterable, paginated global catalog with live currency conversion preserving original `basePrice` & `baseCurrency`.
- `GET /products/:slug?currency=USD` — Product details, variants, reviews, Q&A, artisan & seller info, related items.
- `GET /search/suggestions?q=&currency=` — Live autocomplete + popular searches + search history.
- `POST /search/assistant` — AI Craft Concierge natural-language product discovery.

## Multi-Currency & Geolocation (`/api/currency`, `/api/country`)
- `GET /country/detect?country=` — IP geolocation auto-detection returning country, currency, suggested language, shipping options, and regional tax/duty rates.
- `GET /country` & `GET /country/:code` — Country directory & regional craft collections.
- `GET /currency` & `GET /currency/rates` — Cached exchange rates (`open.er-api.com` / `exchangerate-api` with fallback).
- `GET /currency/convert?amount=&from=&to=` — Conversion preview.

## Shopping Cart, Wishlist, Orders & Payments (`/api/cart`, `/api/wishlist`, `/api/orders`, `/api/payments`)
- `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:itemId`, `DELETE /cart/items/:itemId`, `POST /cart/coupon`, `PATCH /cart/options`
- `GET /wishlist`, `POST /wishlist/toggle`
- `POST /orders` — Creates order, atomically decrements product inventory, generates tracking & invoice number.
- `GET /orders/:orderNumber/invoice` — Streams official PDF invoice (`pdfkit`).
- `POST /payments/create-intent`, `POST /payments/verify`, `POST /payments/webhook/stripe`, `POST /payments/webhook/razorpay`.

## Multi-Vendor Seller (`/api/seller`) & Admin (`/api/admin`)
- `POST /seller/register` — Artisan & shop onboarding.
- `GET /seller/dashboard`, `POST /seller/products`, `POST /seller/upload-media`, `PATCH /seller/orders/:id/ship`, `POST /seller/payouts/request`.
- `GET /admin/overview`, `PATCH /admin/sellers/:id`, `PATCH /admin/products/:id`, `POST /admin/categories`, `POST /admin/countries`, `POST /admin/coupons`, `GET /admin/reports/orders-csv`.
