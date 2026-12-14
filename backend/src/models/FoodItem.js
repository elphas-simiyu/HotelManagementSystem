const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'FoodItem',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      categoryId: { type: DataTypes.UUID, allowNull: false },
      name: { type: DataTypes.STRING(120), allowNull: false },
      description: { type: DataTypes.TEXT },
      price: { type: DataTypes.DECIMAL(12, 2), allowNull: false, validate: { min: 0 } },
      imageUrl: { type: DataTypes.STRING(500) },
      imagePublicId: { type: DataTypes.STRING(250) },
      isAvailable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'food_items', indexes: [{ fields: ['category_id'] }] }
  );
