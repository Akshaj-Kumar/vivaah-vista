const assert = require('node:assert');
const http = require('node:http');

const BASE = 'http://127.0.0.1:5000';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json()
    : await res.text();
  return { status: res.status, data, headers: res.headers };
}

async function runE2E() {
  console.log('1. Testing Healthcheck...');
  const health = await request('/api/health');
  assert.strictEqual(health.status, 200);
  assert.strictEqual(health.data.success, true);

  console.log('2. Testing All 28 States + 8 Union Territories...');
  const statesRes = await request('/api/geo/states');
  assert.strictEqual(statesRes.status, 200);
  assert.strictEqual(statesRes.data.count, 36, `Expected 36 states+UTs, got ${statesRes.data.count}`);

  console.log('3. Testing City Search & SEO Destination Detail...');
  const citiesRes = await request('/api/geo/cities?q=Udaipur');
  assert.strictEqual(citiesRes.status, 200);
  assert.ok(citiesRes.data.count >= 1);
  const udaipurCity = citiesRes.data.data[0];

  const destRes = await request('/api/geo/destinations/rajasthan/udaipur');
  assert.strictEqual(destRes.status, 200);
  assert.strictEqual(destRes.data.data.destination.cityName, 'Udaipur');

  console.log('4. Testing Venues & Comparison...');
  const venuesRes = await request('/api/marketplace/venues?city=Jaipur');
  assert.strictEqual(venuesRes.status, 200);
  assert.ok(venuesRes.data.count >= 1);
  const jaipurVenue = venuesRes.data.data[0];

  const cmpRes = await request(`/api/marketplace/venues/compare?ids=${jaipurVenue._id}`);
  assert.strictEqual(cmpRes.status, 200);
  assert.strictEqual(cmpRes.data.data.length, 1);

  console.log('5. Testing Customer & Admin Auth...');
  const custLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'customer@vivaahvista.in', password: 'Password123!' },
  });
  assert.strictEqual(custLogin.status, 200);
  const custToken = custLogin.data.token;

  const adminLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@vivaahvista.in', password: 'Password123!' },
  });
  assert.strictEqual(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  console.log('6. Testing Live Budget Calculation...');
  const quoteRes = await request('/api/bookings/calculate-quote', {
    method: 'POST',
    body: {
      venueId: jaipurVenue._id,
      packageCode: 'F',
      guestCount: 250,
      numberOfDays: 2,
      weddingStartDate: '2026-12-20',
      events: [
        { eventName: 'Sangeet', decorationTier: 'Premium', cateringPricePerGuest: 1850, mealsCount: 1 },
        { eventName: 'Wedding Ceremony', decorationTier: 'Luxury', cateringPricePerGuest: 2250, mealsCount: 1 },
      ],
      accommodation: { roomsCount: 30, nightsCount: 2 },
      transportation: { tripsCount: 5 },
    },
  });
  assert.strictEqual(quoteRes.status, 200);
  assert.ok(quoteRes.data.data.totalEstimatedCost > 0);

  console.log('7. Testing Booking Submission, Approval, Razorpay Test Mode Verification & Double-Booking Lock...');
  const bookRes = await request('/api/bookings', {
    method: 'POST',
    token: custToken,
    body: {
      cityId: jaipurVenue.city,
      venueId: jaipurVenue._id,
      packageCode: 'F',
      weddingStartDate: '2026-12-20',
      numberOfDays: 2,
      guestCount: 250,
      events: [{ eventName: 'Wedding Ceremony', decorationTier: 'Luxury', cateringPricePerGuest: 2000, mealsCount: 1 }],
      customerInfo: { fullName: 'Ananya & Rohan', email: 'customer@vivaahvista.in', phone: '+91 98100 00002' },
    },
  });
  assert.strictEqual(bookRes.status, 201);
  const bookingId = bookRes.data.data.booking._id;

  const approveRes = await request(`/api/bookings/${bookingId}/quotation/approve`, {
    method: 'POST',
    token: custToken,
  });
  assert.strictEqual(approveRes.status, 200);
  assert.strictEqual(approveRes.data.data.booking.status, 'Awaiting Advance');

  const orderRes = await request('/api/payments/create-order', {
    method: 'POST',
    token: custToken,
    body: { bookingId, paymentType: 'advance' },
  });
  assert.strictEqual(orderRes.status, 200);

  const verifyPay = await request('/api/payments/simulate-test-success', {
    method: 'POST',
    token: custToken,
    body: { orderId: orderRes.data.data.orderId },
  });
  assert.strictEqual(verifyPay.status, 200);
  assert.strictEqual(verifyPay.data.data.booking.status, 'Confirmed');

  // Verify double-booking conflict protection!
  const conflictCheck = await request('/api/availability/check-conflicts', {
    method: 'POST',
    body: { venueId: jaipurVenue._id, startDate: '2026-12-20', numberOfDays: 2 },
  });
  assert.strictEqual(conflictCheck.status, 200);
  assert.strictEqual(conflictCheck.data.available, false, 'Confirmed venue dates must block double bookings');

  console.log('8. Testing PDF Quotation Generation...');
  const pdfRes = await fetch(`${BASE}/api/bookings/${bookingId}/quotation/pdf?token=${custToken}`);
  assert.strictEqual(pdfRes.status, 200);
  const pdfBuf = await pdfRes.arrayBuffer();
  const pdfHeader = Buffer.from(pdfBuf.slice(0, 5)).toString('utf8');
  assert.strictEqual(pdfHeader, '%PDF-', 'Expected valid PDF binary header');

  console.log('9. Testing Admin Analytics & SEO Sitemap...');
  const adminStats = await request('/api/admin/analytics', { token: adminToken });
  assert.strictEqual(adminStats.status, 200);
  assert.ok(adminStats.data.data.kpis.verifiedRevenue > 0);

  const sitemap = await request('/sitemap.xml');
  assert.strictEqual(sitemap.status, 200);
  assert.ok(sitemap.data.includes('/destinations/rajasthan/udaipur'));

  console.log('ALL E2E API & WORKFLOW ASSERTIONS PASSED!');
}

runE2E().catch((err) => {
  console.error('E2E Test Failed:', err);
  process.exit(1);
});
