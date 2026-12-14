require('dotenv').config();

const num = (v, d) => (v === undefined || v === '' ? d : Number(v));

const env = {
  port: num(process.env.PORT, 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL,
  jwt: { secret: process.env.JWT_SECRET, expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  currency: (process.env.CURRENCY || 'NGN').toUpperCase(),
  expiryMinutes: num(process.env.PENDING_EXPIRY_MINUTES, 30),
  paystack: {
    secretKey: process.env.PAYSTACK_SECRET_KEY,
    publicKey: process.env.PAYSTACK_PUBLIC_KEY,
    callbackUrl: process.env.PAYSTACK_CALLBACK_URL || 'http://localhost:5173/payment/callback',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: num(process.env.SMTP_PORT, 587),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM || 'Palmgrove Hotel <no-reply@palmgrove.example>',
  },
};

env.assertConfigured = () => {
  const missing = ['DATABASE_URL', 'JWT_SECRET', 'PAYSTACK_SECRET_KEY'].filter((k) => !process.env[k]);
  if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
};

module.exports = env;
