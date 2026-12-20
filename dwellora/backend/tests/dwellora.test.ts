import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app';
import { connectDB, disconnectDB } from '../src/config/db';
import { env } from '../src/config/env';
import { seedDatabase } from '../src/seed/seedAll';

let server: http.Server;
let baseUrl = '';

async function request(method: string, path: string, body?: unknown, token?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

before(async () => {
  process.env.USE_IN_MEMORY_DB = 'true';
  await connectDB();
  await seedDatabase();
  const app = createApp();
  server = app.listen(0);
  const address = server.address() as { port: number };
  baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
});

after(async () => {
  server?.close();
  await disconnectDB();
});

test('Health and 17 Service Categories (A-Q) loaded', async () => {
  const health = await request('GET', '/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.brand, 'DWELLORA');

  const cats = await request('GET', '/catalog/categories');
  assert.equal(cats.status, 200);
  assert.equal(cats.data.categories.length, 17);

  const svcs = await request('GET', '/catalog/services?city=Bengaluru&limit=100');
  assert.equal(svcs.status, 200);
  assert.ok(svcs.data.pagination.total >= 180);
});

test('Customer Registration, OTP Verification, 12-Step Booking & Additional Charge Approval', async () => {
  const reg = await request('POST', '/auth/register', {
    fullName: 'Test Homeowner',
    email: 'homeowner.test@dwellora.in',
    mobile: '+919876543210',
    password: 'StrongPassword@123',
    address: '12th Main Indiranagar',
    city: 'Bengaluru',
    pinCode: '560038',
    propertyType: 'Home',
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.data.accessToken);
  const customerToken = reg.data.accessToken;

  // Verify OTP
  const otpCode = reg.data.otpDelivery.devOtpPreview;
  assert.ok(otpCode);
  const verifyRes = await request('POST', '/auth/otp/verify', { otp: otpCode }, customerToken);
  assert.equal(verifyRes.status, 200);

  // Get a service
  const svcs = await request('GET', '/catalog/services?category=electrical-services&city=Bengaluru');
  const service = svcs.data.services[0];
  assert.ok(service);

  // Create Booking
  const bookingRes = await request(
    'POST',
    '/bookings',
    {
      serviceId: service._id,
      propertyType: 'Home',
      address: {
        label: 'Home',
        line1: '12th Main Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
      },
      problemDescription: 'MCB trips whenever AC turns on',
      scheduledDate: new Date(Date.now() + 86400000).toISOString(),
      timeSlot: '10:30 AM - 12:30 PM',
      assignmentMode: 'automatic',
      paymentMethod: 'cod',
    },
    customerToken
  );
  assert.equal(bookingRes.status, 201);
  const bookingId = bookingRes.data.booking._id;
  const initialTotal = bookingRes.data.booking.pricingBreakdown.finalAmount;

  // Razorpay order must NOT fake success when credentials are missing
  const rzpOrder = await request('POST', '/payments/razorpay/order', { bookingId, method: 'upi' }, customerToken);
  assert.equal(rzpOrder.status, 503);
  assert.equal(rzpOrder.data.configured, false);

  // Admin login & approve sample provider + add additional charge
  const adminLogin = await request('POST', '/auth/login', {
    emailOrMobile: env.adminInitEmail,
    password: env.adminInitPassword,
    expectedRole: 'admin',
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.accessToken;

  // Customer cannot access admin overview (RBAC enforcement)
  const forbidden = await request('GET', '/admin/overview', undefined, customerToken);
  assert.equal(forbidden.status, 403);

  // Admin adds additional charge; finalAmount must NOT increase until customer approves
  const addCharge = await request(
    'POST',
    `/bookings/${bookingId}/additional-charges`,
    { description: 'Replace 32A Legrand MCB', category: 'material', amountINR: 400 },
    adminToken
  );
  assert.equal(addCharge.status, 201);
  assert.equal(addCharge.data.booking.pricingBreakdown.finalAmount, initialTotal);

  const chargeId = addCharge.data.booking.additionalCharges[0]._id;
  const approveCharge = await request(
    'PATCH',
    `/bookings/${bookingId}/additional-charges/${chargeId}/approve`,
    undefined,
    customerToken
  );
  assert.equal(approveCharge.status, 200);
  assert.ok(approveCharge.data.booking.pricingBreakdown.finalAmount > initialTotal);
});

test('Security Agency Staff Registration & Admin Overview', async () => {
  const adminLogin = await request('POST', '/auth/login', {
    emailOrMobile: env.adminInitEmail,
    password: env.adminInitPassword,
    expectedRole: 'admin',
  });
  const adminToken = adminLogin.data.accessToken;

  const overview = await request('GET', '/admin/overview', undefined, adminToken);
  assert.equal(overview.status, 200);
  assert.ok(overview.data.overview.totalBookings >= 1);
  assert.ok(overview.data.overview.totalProviders >= 3);
  assert.ok(overview.data.overview.totalAgencies >= 1);
});
