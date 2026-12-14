const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'RoomType',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      name: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      description: { type: DataTypes.TEXT },
    },
    { tableName: 'room_types' }
  );
