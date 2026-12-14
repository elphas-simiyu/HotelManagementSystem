const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Payment',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      userId: { type: DataTypes.UUID, allowNull: false },
      bookingId: { type: DataTypes.UUID },
      foodOrderId: { type: DataTypes.UUID },
      reference: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      currency: { type: DataTypes.STRING(3), allowNull: false },
      status: { type: DataTypes.ENUM('PENDING', 'SUCCESS', 'FAILED', 'ABANDONED'), allowNull: false, defaultValue: 'PENDING' },
      channel: { type: DataTypes.STRING(30) },
      gatewayResponse: { type: DataTypes.STRING(250) },
      paystackTransactionId: { type: DataTypes.STRING(40) },
      paidAt: { type: DataTypes.DATE },
      notes: { type: DataTypes.TEXT },
    },
    {
      tableName: 'payments',
      indexes: [{ fields: ['user_id'] }, { fields: ['status'] }, { fields: ['booking_id'] }, { fields: ['food_order_id'] }],
      validate: {
        exactlyOneTarget() {
          if (!!this.bookingId === !!this.foodOrderId) {
            throw new Error('A payment must belong to exactly one booking or food order');
          }
        },
      },
    }
  );
