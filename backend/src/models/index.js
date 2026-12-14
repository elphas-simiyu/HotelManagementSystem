const sequelize = require('../config/database');

const User = require('./User')(sequelize);
const RoomType = require('./RoomType')(sequelize);
const Room = require('./Room')(sequelize);
const Booking = require('./Booking')(sequelize);
const FoodCategory = require('./FoodCategory')(sequelize);
const FoodItem = require('./FoodItem')(sequelize);
const FoodOrder = require('./FoodOrder')(sequelize);
const FoodOrderItem = require('./FoodOrderItem')(sequelize);
const Payment = require('./Payment')(sequelize);

// RESTRICT keeps financial history intact: you cannot delete a user/room that has bookings.
const fk = (name, as) => ({ foreignKey: { name, allowNull: false }, as, onDelete: 'RESTRICT' });

User.hasMany(Booking, fk('userId', 'bookings'));
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(FoodOrder, fk('userId', 'foodOrders'));
FoodOrder.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Payment, fk('userId', 'payments'));
Payment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

RoomType.hasMany(Room, fk('typeId', 'rooms'));
Room.belongsTo(RoomType, { foreignKey: 'typeId', as: 'type' });
Room.hasMany(Booking, fk('roomId', 'bookings'));
Booking.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });

FoodCategory.hasMany(FoodItem, fk('categoryId', 'items'));
FoodItem.belongsTo(FoodCategory, { foreignKey: 'categoryId', as: 'category' });

FoodOrder.hasMany(FoodOrderItem, { foreignKey: { name: 'foodOrderId', allowNull: false }, as: 'items', onDelete: 'CASCADE' });
FoodOrderItem.belongsTo(FoodOrder, { foreignKey: 'foodOrderId', as: 'order' });
FoodItem.hasMany(FoodOrderItem, fk('foodItemId', 'orderItems'));
FoodOrderItem.belongsTo(FoodItem, { foreignKey: 'foodItemId', as: 'foodItem' });

Booking.hasMany(Payment, { foreignKey: 'bookingId', as: 'payments', onDelete: 'RESTRICT' });
Payment.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });
FoodOrder.hasMany(Payment, { foreignKey: 'foodOrderId', as: 'payments', onDelete: 'RESTRICT' });
Payment.belongsTo(FoodOrder, { foreignKey: 'foodOrderId', as: 'foodOrder' });

module.exports = { sequelize, User, RoomType, Room, Booking, FoodCategory, FoodItem, FoodOrder, FoodOrderItem, Payment };
