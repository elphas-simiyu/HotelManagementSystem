const { Op } = require('sequelize');
const { FoodOrder, FoodOrderItem, User, Payment } = require('../models');
const foodOrderService = require('../services/foodOrderService');
const bookingService = require('../services/bookingService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, getPaging, paged } = require('../utils/response');

const include = [
  { model: FoodOrderItem, as: 'items' },
  { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] },
];

const loadAuthorized = async (req) => {
  const order = await FoodOrder.findByPk(req.params.id, {
    include: [...include, { model: Payment, as: 'payments', attributes: ['id', 'reference', 'status', 'amount', 'paidAt'] }],
  });
  if (!order || (req.user.role !== 'ADMIN' && order.userId !== req.user.id)) throw ApiError.notFound('Order not found');
  return order;
};

exports.create = asyncHandler(async (req, res) => {
  const order = await foodOrderService.createOrder(req.user, req.body);
  created(res, await FoodOrder.findByPk(order.id, { include }), 'Order placed. Complete payment to send it to the kitchen.');
});

exports.myOrders = asyncHandler(async (req, res) => {
  await bookingService.expireStale();
  ok(res, await FoodOrder.findAll({ where: { userId: req.user.id }, include, order: [['createdAt', 'DESC']] }));
});

exports.getById = asyncHandler(async (req, res) => ok(res, await loadAuthorized(req)));

exports.list = asyncHandler(async (req, res) => {
  await bookingService.expireStale();
  const paging = getPaging(req.query);
  const { status, search } = req.query;
  const where = {};
  if (status) where.status = status;
  if (search) where[Op.or] = [{ code: { [Op.iLike]: `%${search}%` } }, { roomNumber: { [Op.iLike]: `%${search}%` } }];
  const result = await FoodOrder.findAndCountAll({ where, include, order: [['createdAt', 'DESC']], limit: paging.limit, offset: paging.offset, distinct: true });
  paged(res, result, paging);
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const order = await FoodOrder.findByPk(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');
  await foodOrderService.changeStatus(order, req.body.status);
  ok(res, await FoodOrder.findByPk(order.id, { include }), 'Order updated');
});

exports.cancel = asyncHandler(async (req, res) => {
  const order = await loadAuthorized(req);
  if (order.status !== 'PENDING_PAYMENT') throw ApiError.badRequest('Paid orders can only be cancelled by the restaurant.');
  await foodOrderService.changeStatus(order, 'CANCELLED');
  ok(res, order, 'Order cancelled');
});
