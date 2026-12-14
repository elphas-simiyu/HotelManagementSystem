const { Sequelize } = require('sequelize');
const env = require('./env');

const useSsl = process.env.DB_SSL === 'true';

const sequelize = new Sequelize(env.databaseUrl || 'postgresql://localhost/hotel_db', {
  dialect: 'postgres',
  logging: process.env.DB_LOGGING === 'true' ? console.log : false,
  dialectOptions: useSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
  define: { underscored: true },
});

module.exports = sequelize;
