const { Op } = require('sequelize');
const env = require('../config/env');
const { sequelize, FoodItem, FoodOrder, FoodOrderItem } = require('../models');
const ApiError = require('../utils/ApiError');
const { multiply, sum } = require('../utils/money');
const { code } = require('../utils/codes');

const TRANSITIONS = {
  PENDING_PAYMENT: ['CANCELLED'],
  PAID: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'CANCELLED'],
  READY: ['SERVED'],
  SERVED: [],
  CANCELLED: [],
};

async function createOrder(user, { items, orderType, roomNumber, notes }) {
  if (orderType === 'ROOM_SERVICE' && !roomNumber) throw ApiError.badRequest('A room number is required for room service');

  // Merge duplicate lines; prices always come from the database, never the client.
  const wanted = new Map();
  items.forEach((i) => wanted.set(i.foodItemId, (wanted.get(i.foodItemId) || 0) + i.quantity));

  const foods = await FoodItem.findAll({ where: { id: { [Op.in]: [...wanted.keys()] } } });
  if (foods.length !== wanted.size) throw ApiError.badRequest('One or more menu items no longer exist');
  const unavailable = foods.filter((f) => !f.isAvailable);
  if (unavailable.length) throw ApiError.conflict(`Not available right now: ${unavailable.map((f) => f.name).join(', ')}`);

  const lines = foods.map((f) => ({
    foodItemId: f.id,
    name: f.name,
    unitPrice: f.price,
    quantity: wanted.get(f.id),
    lineTotal: multiply(f.price, wanted.get(f.id)),
  }));

  return sequelize.transaction(async (t) => {
    const order = await FoodOrder.create(
      {
        code: code('FO'),
        userId: user.id,
        orderType,
        roomNumber: orderType === 'ROOM_SERVICE' ? roomNumber : null,
        notes,
        totalAmount: sum(lines.map((l) => l.lineTotal)),
        status: 'PENDING_PAYMENT',
        expiresAt: new Date(Date.now() + env.expiryMinutes * 60000),
      },
      { transaction: t }
    );
    await FoodOrderItem.bulkCreate(lines.map((l) => ({ ...l, foodOrderId: order.id })), { transaction: t });
    return order;
  });
}

async function changeStatus(order, to) {
  if (!TRANSITIONS[order.status]?.includes(to)) {
    throw ApiError.badRequest(`A ${order.status} order cannot be changed to ${to}`);
  }
  await order.update({ status: to, ...(to !== 'PENDING_PAYMENT' && { expiresAt: null }) });
  return order;
}

module.exports = { TRANSITIONS, createOrder, changeStatus };
