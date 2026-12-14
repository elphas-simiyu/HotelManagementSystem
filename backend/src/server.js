const env = require('./config/env');
env.assertConfigured();
const app = require('./app');
const { sequelize } = require('./models');
const { expireStale } = require('./services/bookingService');

async function start() {
  await sequelize.authenticate();
  console.log('PostgreSQL connected');

  // Release unpaid reservations whose payment window has passed
  setInterval(() => expireStale().catch((e) => console.error('Expiry sweep failed:', e.message)), 60 * 1000);

  app.listen(env.port, () => console.log(`API listening on http://localhost:${env.port} (${env.nodeEnv})`));
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
