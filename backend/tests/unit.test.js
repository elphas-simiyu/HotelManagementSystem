const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const { countNights, isValidDate } = require('../src/utils/dates');
const { multiply, sum, toMinor } = require('../src/utils/money');
const { isValidWebhookSignature } = require('../src/services/paystackService');
const { TRANSITIONS } = require('../src/services/bookingService');

test('counts nights', () => {
  assert.strictEqual(countNights('2030-01-10', '2030-01-13'), 3);
  assert.strictEqual(countNights('2030-02-27', '2030-03-01'), 2);
});
test('validates dates', () => {
  assert.ok(isValidDate('2030-05-01'));
  assert.ok(!isValidDate('2030-13-01'));
  assert.ok(!isValidDate('tomorrow'));
});
test('money math has no float drift', () => {
  assert.strictEqual(multiply('19.99', 3), '59.97');
  assert.strictEqual(sum(['0.10', '0.20']), '0.30');
  assert.strictEqual(toMinor('85.00'), 8500);
});
test('webhook signature', () => {
  const body = Buffer.from('{"event":"charge.success"}');
  const sig = crypto.createHmac('sha512', 'sk_test').update(body).digest('hex');
  assert.ok(isValidWebhookSignature(body, sig, 'sk_test'));
  assert.ok(!isValidWebhookSignature(body, sig.replace(/.$/, '0') + 'x', 'sk_test'));
  assert.ok(!isValidWebhookSignature(body, 'bad', 'sk_test'));
  assert.ok(!isValidWebhookSignature(body, undefined, 'sk_test'));
});
test('booking transitions are one-way', () => {
  assert.ok(!TRANSITIONS.CHECKED_OUT.length && !TRANSITIONS.CANCELLED.length);
  assert.ok(TRANSITIONS.CONFIRMED.includes('CHECKED_IN'));
});
