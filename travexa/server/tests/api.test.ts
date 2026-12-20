import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import app from '../src/app';
import { seedDatabase } from '../src/seed/seedData';

let mongod: MongoMemoryServer;
let server: http.Server;
let baseUrl = '';
let customerToken = '';
let adminToken = '';

test.before(async () => {
  mongod = await MongoMemoryServer.create({ instance: { dbName: 'travexa_test' } });
  await mongoose.connect(mongod.getUri());
  await seedDatabase(true);

  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address() as { port: number };
      baseUrl = `http://127.0.0.1:${addr.port}/api`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongod) {
    await mongod.stop();
  }
});

test('Healthcheck and homepage catalog APIs return TRAVEXA data', async () => {
  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.brand, 'TRAVEXA');

  const homeRes = await fetch(`${baseUrl}/catalog/home`);
  assert.equal(homeRes.status, 200);
  const home = await homeRes.json();
  assert.ok(home.data.flights.length >= 4);
  assert.ok(home.data.hotels.length >= 4);
  assert.ok(home.data.packages.length >= 4);
});

test('Customer & Admin login + Trip Planner generation', async () => {
  const custLogin = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'customer@travexa.travel', password: 'Password123!' }),
  });
  assert.equal(custLogin.status, 200);
  const custData = await custLogin.json();
  customerToken = custData.data.accessToken;
  assert.ok(customerToken);

  const adminLogin = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'admin@travexa.travel', password: 'Password123!' }),
  });
  assert.equal(adminLogin.status, 200);
  const adminData = await adminLogin.json();
  adminToken = adminData.data.accessToken;

  const tripRes = await fetch(`${baseUrl}/catalog/trip-planner/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      startingCity: 'Delhi',
      destination: 'Manali',
      startDate: '2027-02-15',
      durationDays: 5,
      travellersCount: 4,
      budget: 50000,
      preferredTransport: 'Private Cab',
      hotelCategory: '4-star',
      foodPreferences: 'Local',
      activities: ['Paragliding'],
      sightseeingPreferences: ['Mountains'],
      travelStyle: 'Adventure',
      tierPreference: 'Balanced',
    }),
  });
  assert.equal(tripRes.status, 201);
  const trip = await tripRes.json();
  assert.equal(trip.data.days.length, 5);
  assert.ok(trip.data.expenseBreakdown.totalEstimated > 0);
});

test('Multi-component booking, coupon, payment verification, and PDF e-ticket', async () => {
  const flightsRes = await fetch(`${baseUrl}/catalog/flights`);
  const flights = (await flightsRes.json()).data;

  const bookingRes = await fetch(`${baseUrl}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    },
    body: JSON.stringify({
      idempotencyKey: 'test-idem-key-001',
      items: [
        {
          serviceType: 'flight',
          serviceRefId: flights[0]._id,
          title: `${flights[0].airline} ${flights[0].flightNumber}`,
          travelDate: '2027-03-01',
          quantity: 1,
          unitPrice: 4850,
          taxes: 840,
        },
      ],
      travellers: [{ firstName: 'Aarav', lastName: 'Sharma' }],
      contactEmail: 'customer@travexa.travel',
      contactPhone: '+919876543210',
      couponCode: 'TRAVEXA10',
    }),
  });
  assert.equal(bookingRes.status, 201);
  const booking = (await bookingRes.json()).data;
  assert.ok(booking.bookingReference.startsWith('TVX-'));
  assert.ok(booking.discountAmount > 0);

  // Create Payment Order & Verify
  const orderRes = await fetch(`${baseUrl}/payments/create-order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    },
    body: JSON.stringify({ bookingId: booking._id, gateway: 'razorpay' }),
  });
  assert.equal(orderRes.status, 201);
  const { orderId } = (await orderRes.json()).data;

  const verifyRes = await fetch(`${baseUrl}/payments/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    },
    body: JSON.stringify({ orderId }),
  });
  assert.equal(verifyRes.status, 200);
  const verified = (await verifyRes.json()).data;
  assert.equal(verified.booking.status, 'Confirmed');

  // PDF Download
  const pdfRes = await fetch(`${baseUrl}/bookings/${booking._id}/pdf?type=ticket`, {
    headers: { Authorization: `Bearer ${customerToken}` },
  });
  assert.equal(pdfRes.status, 200);
  assert.equal(pdfRes.headers.get('content-type'), 'application/pdf');
});

test('Admin RBAC enforces access control and returns KPIs', async () => {
  const forbidden = await fetch(`${baseUrl}/admin/dashboard`, {
    headers: { Authorization: `Bearer ${customerToken}` },
  });
  assert.equal(forbidden.status, 403);

  const ok = await fetch(`${baseUrl}/admin/dashboard`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(ok.status, 200);
  const dash = await ok.json();
  assert.ok(dash.data.kpis.totalBookings >= 2);
});

test('Train search, station aliases, route stops, booking PNR generation & PNR lookup', async () => {
  const trainRes = await fetch(`${baseUrl}/catalog/trains?from=DEL&to=BOM&trainClass=3A`);
  assert.equal(trainRes.status, 200);
  const trains = (await trainRes.json()).data;
  assert.ok(trains.length >= 2);
  assert.ok(trains[0].routeStops.length >= 2);

  const singleRes = await fetch(`${baseUrl}/catalog/trains/${trains[0]._id}`);
  assert.equal(singleRes.status, 200);

  const bookingRes = await fetch(`${baseUrl}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    },
    body: JSON.stringify({
      idempotencyKey: 'test-train-booking-01',
      items: [
        {
          serviceType: 'train',
          serviceRefId: trains[0]._id,
          title: `${trains[0].trainNumber} ${trains[0].trainName} (3A)`,
          subtitle: 'NDLS → MMCT • General Quota',
          travelDate: '2027-02-01',
          quantity: 1,
          unitPrice: 2420,
          taxes: 121,
        },
      ],
      travellers: [{ firstName: 'Aarav', lastName: 'Sharma', seatAssigned: '3A-B1/21 (Lower Berth)' }],
      contactEmail: 'customer@travexa.travel',
      contactPhone: '+919876543210',
    }),
  });
  assert.equal(bookingRes.status, 201);
  const booking = (await bookingRes.json()).data;
  const generatedPnr = booking.items[0].pnr;
  assert.ok(/^\d{10}$/.test(generatedPnr), 'Train PNR should be 10 digits');

  const pnrLookup = await fetch(`${baseUrl}/catalog/trains/pnr/${generatedPnr}`);
  assert.equal(pnrLookup.status, 200);
  const pnrData = (await pnrLookup.json()).data;
  assert.equal(pnrData.found, true);
  assert.equal(pnrData.pnr, generatedPnr);
});
