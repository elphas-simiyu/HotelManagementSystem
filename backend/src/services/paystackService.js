const crypto = require('crypto');
const client = require('../config/paystack');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const wrap = (err) =>
  new ApiError(502, err.response?.data?.message || 'Could not reach the payment provider. Please try again.');

// amountMinor is the amount in the currency's smallest unit (kobo, pesewas, cents)
async function initialize({ email, amountMinor, reference, currency, metadata }) {
  try {
    const { data } = await client.post('/transaction/initialize', {
      email,
      amount: amountMinor,
      reference,
      currency,
      callback_url: env.paystack.callbackUrl,
      metadata,
    });
    return data.data; // { authorization_url, access_code, reference }
  } catch (err) {
    throw wrap(err);
  }
}

async function verify(reference) {
  try {
    const { data } = await client.get(`/transaction/verify/${encodeURIComponent(reference)}`);
    return data.data;
  } catch (err) {
    throw wrap(err);
  }
}

// Paystack signs the raw request body with HMAC-SHA512 using the secret key.
function isValidWebhookSignature(rawBody, signature, secret = env.paystack.secretKey) {
  if (!signature || !rawBody || !secret) return false;
  const expected = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { initialize, verify, isValidWebhookSignature };
