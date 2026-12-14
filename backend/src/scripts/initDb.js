// Creates tables from the Sequelize models, then applies the constraints Sequelize cannot express.
//   npm run db:init            create missing tables
//   node src/scripts/initDb.js --alter    adjust existing tables to match the models
//   node src/scripts/initDb.js --force    DROP and recreate everything (destroys data)
const { sequelize } = require('../models');

async function run() {
  const force = process.argv.includes('--force');
  const alter = process.argv.includes('--alter');
  await sequelize.sync({ force, alter });

  // Double-booking guard at the database level: no two active bookings for a room may overlap.
  await sequelize.query('CREATE EXTENSION IF NOT EXISTS btree_gist');
  await sequelize.query('ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_no_overlap');
  await sequelize.query(`
    ALTER TABLE bookings ADD CONSTRAINT bookings_no_overlap
    EXCLUDE USING gist (room_id WITH =, daterange(check_in, check_out, '[)') WITH &&)
    WHERE (status IN ('PENDING_PAYMENT', 'CONFIRMED', 'CHECKED_IN'))`);
  await sequelize.query('ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_dates_valid');
  await sequelize.query('ALTER TABLE bookings ADD CONSTRAINT bookings_dates_valid CHECK (check_out > check_in)');
  await sequelize.query('ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_one_target');
  await sequelize.query('ALTER TABLE payments ADD CONSTRAINT payments_one_target CHECK ((booking_id IS NULL) <> (food_order_id IS NULL))');

  console.log(`Database ready${force ? ' (recreated)' : ''}.`);
  await sequelize.close();
}

run().catch((e) => {
  console.error('DB init failed:', e.message);
  process.exit(1);
});
