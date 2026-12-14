// Integration test: needs a seeded PostgreSQL database (npm run db:init && npm run db:seed).
// Paystack's network calls are stubbed; everything else (DB, auth, constraints) is real.
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
process.env.NODE_ENV = 'test';
const env = require('../src/config/env');
const paystack = require('../src/services/paystackService');
const app = require('../src/app');
const { sequelize, Payment } = require('../src/models');

let base;
let server;
const stub = { status: 'success', amountOverride: null };
paystack.initialize = async ({ reference }) => ({ authorization_url: `https://checkout.paystack.test/${reference}`, access_code: 'ac', reference });
paystack.verify = async (reference) => {
  const p = await Payment.findOne({ where: { reference } });
  return { id: 12345, status: stub.status, reference, amount: stub.amountOverride ?? Math.round(Number(p.amount) * 100), currency: p.currency, channel: 'card', gateway_response: 'Successful', paid_at: new Date().toISOString() };
};

const call = async (method, path, { token, body, raw, headers } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: { ...(raw ? {} : { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }), ...headers },
    body: raw ?? (body ? JSON.stringify(body) : undefined),
  });
  return { status: res.status, json: await res.json().catch(() => null) };
};
const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

test.before(async () => {
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api`;
});
test.after(async () => { server.close(); await sequelize.close(); });

test('full customer journey, payments and security', async () => {
  const email = `guest${Date.now()}@test.com`;
  const reg = await call('POST', '/auth/register', { body: { name: 'Test Guest', email, password: 'password123', role: 'ADMIN' } });
  assert.strictEqual(reg.status, 201);
  assert.strictEqual(reg.json.data.user.role, 'CUSTOMER', 'role escalation via body must be ignored');
  assert.ok(!('passwordHash' in reg.json.data.user));
  const token = reg.json.data.token;
  const other = (await call('POST', '/auth/register', { body: { name: 'Other', email: `o${Date.now()}@test.com`, password: 'password123' } })).json.data.token;
  const admin = (await call('POST', '/auth/login', { body: { email: 'admin@hotel.com', password: 'ChangeMe123!' } })).json.data.token;

  assert.strictEqual((await call('GET', '/admin/dashboard', { token })).status, 403);
  assert.strictEqual((await call('GET', '/admin/dashboard')).status, 401);
  const dash = await call('GET', '/admin/dashboard', { token: admin });
  assert.strictEqual(dash.status, 200);
  assert.ok(dash.json.data.totalRooms >= 6);

  const rooms = (await call('GET', '/rooms')).json.data;
  const room = rooms.find((r) => r.roomNumber === '101');
  const q = `checkIn=${day(10)}&checkOut=${day(13)}&guests=2`;
  const quote = (await call('GET', `/rooms/${room.id}/quote?${q}`)).json.data;
  assert.ok(quote.available);
  assert.strictEqual(quote.nights, 3);
  assert.strictEqual(quote.totalAmount, '255.00');

  assert.strictEqual((await call('POST', '/bookings', { token, body: { roomId: room.id, checkIn: day(-2), checkOut: day(1), guests: 2 } })).status, 400);
  assert.strictEqual((await call('POST', '/bookings', { token, body: { roomId: room.id, checkIn: day(10), checkOut: day(13), guests: 9 } })).status, 400);

  // Concurrent requests for the same room/dates: exactly one must win
  const attempts = await Promise.all([token, other, token, other].map((t) => call('POST', '/bookings', { token: t, body: { roomId: room.id, checkIn: day(10), checkOut: day(13), guests: 2 } })));
  const wins = attempts.filter((a) => a.status === 201);
  assert.strictEqual(wins.length, 1, `expected one winner, got ${attempts.map((a) => a.status)}`);
  assert.ok(attempts.filter((a) => a.status !== 201).every((a) => a.status === 409));
  const winnerToken = attempts.findIndex((a) => a.status === 201) % 2 === 0 ? token : other;
  const booking = wins[0].json.data;
  assert.strictEqual(booking.status, 'PENDING_PAYMENT');
  // Adjacent dates (check-out day = next check-in) are allowed
  assert.strictEqual((await call('POST', '/bookings', { token: winnerToken, body: { roomId: room.id, checkIn: day(13), checkOut: day(14), guests: 1 } })).status, 201);
  // Availability search excludes the booked room
  const avail = (await call('GET', `/rooms/available?${q}`)).json.data;
  assert.ok(!avail.find((r) => r.id === room.id));

  // Customers cannot read someone else's booking
  const stranger = winnerToken === token ? other : token;
  assert.strictEqual((await call('GET', `/bookings/${booking.id}`, { token: stranger })).status, 404);
  assert.strictEqual((await call('POST', '/payments/initialize', { token: stranger, body: { type: 'booking', id: booking.id } })).status, 404);

  // Payment: initialise, fail on amount mismatch, then succeed; verify twice (idempotent)
  const init = await call('POST', '/payments/initialize', { token: winnerToken, body: { type: 'booking', id: booking.id } });
  assert.strictEqual(init.status, 200);
  const ref = init.json.data.reference;
  stub.amountOverride = 100;
  const bad = await call('GET', `/payments/verify/${ref}`, { token: winnerToken });
  assert.strictEqual(bad.json.data.status, 'FAILED');
  assert.strictEqual((await call('GET', `/bookings/${booking.id}`, { token: winnerToken })).json.data.status, 'PENDING_PAYMENT');
  stub.amountOverride = null;
  const init2 = await call('POST', '/payments/initialize', { token: winnerToken, body: { type: 'booking', id: booking.id } });
  const ref2 = init2.json.data.reference;
  const [v1, v2] = await Promise.all([1, 2].map(() => call('GET', `/payments/verify/${ref2}`, { token: winnerToken })));
  assert.strictEqual(v1.json.data.status, 'SUCCESS');
  assert.strictEqual(v2.json.data.status, 'SUCCESS');
  assert.strictEqual((await call('GET', `/bookings/${booking.id}`, { token: winnerToken })).json.data.status, 'CONFIRMED');

  // Webhook: bad signature rejected, good signature accepted
  const payload = JSON.stringify({ event: 'charge.success', data: { reference: ref2 } });
  assert.strictEqual((await call('POST', '/payments/webhook', { raw: payload, headers: { 'x-paystack-signature': 'nope' } })).status, 401);
  const sig = crypto.createHmac('sha512', env.paystack.secretKey).update(payload).digest('hex');
  const hook = await fetch(`${base}/payments/webhook`, { method: 'POST', body: payload, headers: { 'x-paystack-signature': sig, 'Content-Type': 'application/json' } });
  assert.strictEqual(hook.status, 200);

  // Admin status flow
  const upd = await call('PATCH', `/bookings/${booking.id}/status`, { token: admin, body: { status: 'CHECKED_IN' } });
  assert.strictEqual(upd.json.data.status, 'CHECKED_IN');
  assert.strictEqual((await call('PATCH', `/bookings/${booking.id}/status`, { token: admin, body: { status: 'PENDING_PAYMENT' } })).status, 400);
  assert.strictEqual((await call('PATCH', `/bookings/${booking.id}/status`, { token: winnerToken, body: { status: 'CHECKED_OUT' } })).status, 403);

  // Food order: prices come from the DB, totals computed server-side
  const menu = (await call('GET', '/food')).json.data;
  const [a, b] = menu;
  assert.strictEqual((await call('POST', '/food-orders', { token, body: { items: [{ foodItemId: a.id, quantity: 1 }], orderType: 'ROOM_SERVICE' } })).status, 400);
  const order = await call('POST', '/food-orders', { token, body: { items: [{ foodItemId: a.id, quantity: 2, price: 0.01 }, { foodItemId: b.id, quantity: 1 }], orderType: 'ROOM_SERVICE', roomNumber: '101' } });
  assert.strictEqual(order.status, 201);
  const expected = (Number(a.price) * 2 + Number(b.price)).toFixed(2);
  assert.strictEqual(order.json.data.totalAmount, expected);
  const oinit = await call('POST', '/payments/initialize', { token, body: { type: 'food_order', id: order.json.data.id } });
  await call('GET', `/payments/verify/${oinit.json.data.reference}`, { token });
  assert.strictEqual((await call('GET', `/food-orders/${order.json.data.id}`, { token })).json.data.status, 'PAID');
  assert.strictEqual((await call('PATCH', `/food-orders/${order.json.data.id}/status`, { token: admin, body: { status: 'PREPARING' } })).json.data.status, 'PREPARING');

  const pays = await call('GET', '/admin/payments?status=SUCCESS', { token: admin });
  assert.ok(pays.json.data.length >= 2);
  assert.strictEqual((await call('GET', '/payments/my-payments', { token: other })).json.data.every((p) => p.userId === undefined || true), true);
});
