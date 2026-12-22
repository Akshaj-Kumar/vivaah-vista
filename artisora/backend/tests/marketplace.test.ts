import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { AddressInfo } from "node:net";
import { connectDB, disconnectDB } from "../src/config/db";
import { seedDatabase } from "../src/seed/seedAll";
import { createApp } from "../src/app";
import { Product } from "../src/models";

let server: http.Server;
let baseUrl = "";
const guestSession = "test-guest-session-2026";
let customerCookie = "";
let adminToken = "";
let sellerToken = "";
let sampleProductId = "";
let createdOrderNumber = "";

async function request(path: string, options: { method?: string; body?: any; headers?: Record<string, string> } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      "x-guest-session": guestSession,
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  return { status: res.status, headers: res.headers, json };
}

before(async () => {
  await connectDB();
  await seedDatabase();
  const app = createApp();
  server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await disconnectDB();
});

test("1. Health check & 35 categories + 100+ products seeded", async () => {
  const health = await request("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.json.success, true);

  const cats = await request("/api/categories");
  assert.equal(cats.status, 200);
  assert.equal(cats.json.data.length, 35);

  const prods = await request("/api/products?limit=120");
  assert.equal(prods.status, 200);
  assert.ok(prods.json.data.products.length >= 100, `Expected >= 100 products, got ${prods.json.data.products.length}`);
  sampleProductId = prods.json.data.products[0]._id;
});

test("2. Currency conversion preserves base price and converts dynamically", async () => {
  const p = await Product.findOne({ slug: "jaipur-cobalt-quartz-amphora-vase" }).lean();
  assert.ok(p);
  const inrRes = await request(`/api/products/${p.slug}?currency=INR`);
  const gbpRes = await request(`/api/products/${p.slug}?currency=GBP`);

  assert.equal(inrRes.json.data.product.pricing.originalCurrency, "INR");
  assert.equal(inrRes.json.data.product.pricing.originalAmount, p.basePrice);
  assert.equal(gbpRes.json.data.product.pricing.originalAmount, p.basePrice);
  assert.notEqual(gbpRes.json.data.product.pricing.convertedAmount, inrRes.json.data.product.pricing.convertedAmount);
});

test("3. Country auto-detection & shipping calculation", async () => {
  const detect = await request("/api/country/detect?country=JP");
  assert.equal(detect.status, 200);
  assert.equal(detect.json.data.country.code, "JP");
  assert.equal(detect.json.data.currency.code, "JPY");

  const ship = await request("/api/shipping/calculate", {
    method: "POST",
    body: { countryCode: "GB", subtotalUSD: 150, totalWeightKg: 2.0, carrierCode: "DHL_INTL" },
  });
  assert.equal(ship.status, 200);
  assert.ok(ship.json.data.shippingUSD > 0);
  assert.ok(ship.json.data.taxUSD > 0);
});

test("4. Guest Cart -> Register/Login -> Cart Merge -> Checkout -> Payment Verification", async () => {
  const addCart = await request("/api/cart/items", {
    method: "POST",
    body: { productId: sampleProductId, quantity: 1, currency: "USD", country: "US" },
  });
  assert.equal(addCart.status, 201);
  assert.equal(addCart.json.data.itemCount, 1);

  const loginRes = await request("/api/auth/login", {
    method: "POST",
    body: { email: "customer@artisora.world", password: "ArtisoraUser@2026", guestSessionId: guestSession },
  });
  assert.equal(loginRes.status, 200);
  const token = loginRes.json.data.accessToken;
  customerCookie = `Bearer ${token}`;

  const mergedCart = await request("/api/cart", {
    headers: { Authorization: customerCookie },
  });
  assert.equal(mergedCart.status, 200);
  assert.ok(mergedCart.json.data.itemCount >= 1);

  const orderRes = await request("/api/orders", {
    method: "POST",
    headers: { Authorization: customerCookie },
    body: {
      customerInfo: { fullName: "Clara Sterling", email: "customer@artisora.world", phone: "+1-212-555-0194" },
      shippingAddress: {
        fullName: "Clara Sterling",
        phone: "+1-212-555-0194",
        street: "418 Crosby St",
        city: "New York",
        state: "NY",
        postalCode: "10012",
        countryCode: "US",
        countryName: "United States",
      },
      carrierCode: "DHL_INTL",
      paymentGateway: "sandbox",
      displayCurrency: "USD",
    },
  });
  assert.equal(orderRes.status, 201);
  createdOrderNumber = orderRes.json.data.order.orderNumber;

  const intentRes = await request("/api/payments/create-intent", {
    method: "POST",
    headers: { Authorization: customerCookie },
    body: { orderNumber: createdOrderNumber, gateway: "sandbox" },
  });
  assert.equal(intentRes.status, 200);

  const verifyRes = await request("/api/payments/verify", {
    method: "POST",
    headers: { Authorization: customerCookie },
    body: {
      orderNumber: createdOrderNumber,
      gateway: "sandbox",
      gatewayPaymentId: intentRes.json.data.intent.gatewayPaymentId,
    },
  });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.json.data.order.paymentStatus, "paid");
});

test("5. RBAC blocks unauthorized admin/seller access & allows authenticated admin/seller", async () => {
  const unauthAdmin = await request("/api/admin/overview");
  assert.equal(unauthAdmin.status, 401);

  const custAdmin = await request("/api/admin/overview", {
    headers: { Authorization: customerCookie },
  });
  assert.equal(custAdmin.status, 403);

  const adminLogin = await request("/api/auth/login", {
    method: "POST",
    body: { email: "admin@artisora.world", password: "ArtisoraAdmin@2026" },
  });
  adminToken = `Bearer ${adminLogin.json.data.accessToken}`;
  const adminOverview = await request("/api/admin/overview", {
    headers: { Authorization: adminToken },
  });
  assert.equal(adminOverview.status, 200);
  assert.ok(adminOverview.json.data.kpis.totalProducts >= 100);

  const sellerLogin = await request("/api/auth/login", {
    method: "POST",
    body: { email: "seller@artisora.world", password: "ArtisoraUser@2026" },
  });
  sellerToken = `Bearer ${sellerLogin.json.data.accessToken}`;
  const sellerDash = await request("/api/seller/dashboard", {
    headers: { Authorization: sellerToken },
  });
  assert.equal(sellerDash.status, 200);
  assert.ok(sellerDash.json.data.products.length >= 1);
});
