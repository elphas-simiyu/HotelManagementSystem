const axios = require('axios');
const env = require('./env');

// Server-side only. The secret key never leaves the backend.
module.exports = axios.create({
  baseURL: 'https://api.paystack.co',
  timeout: 15000,
  headers: { Authorization: `Bearer ${env.paystack.secretKey}`, 'Content-Type': 'application/json' },
});
