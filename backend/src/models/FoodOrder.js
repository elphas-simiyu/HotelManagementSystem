const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'FoodOrder',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      code: { type: DataTypes.STRING(20), allowNull: false, unique: true },
      userId: { type: DataTypes.UUID, allowNull: false },
      orderType: { type: DataTypes.ENUM('DINE_IN', 'ROOM_SERVICE'), allowNull: false },
      roomNumber: { type: DataTypes.STRING(20) },
      notes: { type: DataTypes.TEXT },
      totalAmount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      status: {
        type: DataTypes.ENUM('PENDING_PAYMENT', 'PAID', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'PENDING_PAYMENT',
      },
      expiresAt: { type: DataTypes.DATE },
    },
    { tableName: 'food_orders', indexes: [{ fields: ['user_id'] }, { fields: ['status'] }] }
  );
