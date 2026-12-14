const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Booking',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      code: { type: DataTypes.STRING(20), allowNull: false, unique: true },
      userId: { type: DataTypes.UUID, allowNull: false },
      roomId: { type: DataTypes.UUID, allowNull: false },
      checkIn: { type: DataTypes.DATEONLY, allowNull: false },
      checkOut: { type: DataTypes.DATEONLY, allowNull: false },
      guests: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
      nights: { type: DataTypes.INTEGER, allowNull: false },
      pricePerNight: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      totalAmount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      status: {
        type: DataTypes.ENUM('PENDING_PAYMENT', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'PENDING_PAYMENT',
      },
      expiresAt: { type: DataTypes.DATE },
      specialRequests: { type: DataTypes.TEXT },
    },
    {
      tableName: 'bookings',
      indexes: [
        { fields: ['user_id'] },
        { fields: ['room_id', 'check_in', 'check_out'] },
        { fields: ['status'] },
      ],
    }
  );
