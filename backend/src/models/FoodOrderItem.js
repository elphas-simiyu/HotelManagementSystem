const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'FoodOrderItem',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      foodOrderId: { type: DataTypes.UUID, allowNull: false },
      foodItemId: { type: DataTypes.UUID, allowNull: false },
      // Snapshot of name/price at the time of ordering
      name: { type: DataTypes.STRING(120), allowNull: false },
      unitPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
      lineTotal: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    },
    { tableName: 'food_order_items', indexes: [{ fields: ['food_order_id'] }] }
  );
