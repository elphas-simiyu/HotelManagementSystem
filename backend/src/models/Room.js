const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Room',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      roomNumber: { type: DataTypes.STRING(20), allowNull: false, unique: true },
      typeId: { type: DataTypes.UUID, allowNull: false },
      description: { type: DataTypes.TEXT },
      pricePerNight: { type: DataTypes.DECIMAL(12, 2), allowNull: false, validate: { min: 0 } },
      maxOccupancy: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 2, validate: { min: 1 } },
      bedConfiguration: { type: DataTypes.STRING(120) },
      amenities: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: false, defaultValue: [] },
      // [{ url, publicId }] — files live in Cloudinary
      images: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      // Admin-controlled. Date-based availability is derived from bookings.
      status: { type: DataTypes.ENUM('AVAILABLE', 'MAINTENANCE', 'UNAVAILABLE'), allowNull: false, defaultValue: 'AVAILABLE' },
      featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { tableName: 'rooms', indexes: [{ fields: ['status'] }, { fields: ['type_id'] }] }
  );
