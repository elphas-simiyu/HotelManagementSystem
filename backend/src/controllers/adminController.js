const { Op, fn, col } = require('sequelize');
const { Room, Booking, User, FoodOrder, Payment, FoodOrderItem } = require('../models');
const bookingService = require('../services/bookingService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok, getPaging, paged } = require('../utils/response');

exports.dashboard = asyncHandler(async (req, res) => {
  await bookingService.expireStale();
  const [totalRooms, bookableRooms, occupiedRows, totalBookings, pendingBookings, totalCustomers, totalFoodOrders, revenue, bookingRevenue, recentBookings] =
    await Promise.all([
      Room.count(),
      Room.count({ where: { status: 'AVAILABLE' } }),
      Booking.findAll({ attributes: ['roomId'], where: { status: 'CHECKED_IN' }, group: ['room_id'], raw: true }),
      Booking.count(),
      Booking.count({ where: { status: 'PENDING_PAYMENT' } }),
      User.count({ where: { role: 'CUSTOMER' } }),
      FoodOrder.count(),
      Payment.sum('amount', { where: { status: 'SUCCESS' } }),
      Payment.sum('amount', { where: { status: 'SUCCESS', bookingId: { [Op.ne]: null } } }),
      Booking.findAll({
        limit: 5,
        order: [['createdAt', 'DESC']],
        include: [{ model: User, as: 'user', attributes: ['name'] }, { model: Room, as: 'room', attributes: ['name'] }],
      }),
    ]);
  const occupied = occupiedRows.length;
  const total = Number(revenue || 0);
  ok(res, {
    totalRooms,
    availableRooms: Math.max(bookableRooms - occupied, 0),
    occupiedRooms: occupied,
    totalBookings,
    pendingBookings,
    totalCustomers,
    totalFoodOrders,
    totalRevenue: total.toFixed(2),
    bookingRevenue: Number(bookingRevenue || 0).toFixed(2),
    foodRevenue: (total - Number(bookingRevenue || 0)).toFixed(2),
    recentBookings,
  });
});

exports.customers = asyncHandler(async (req, res) => {
  const paging = getPaging(req.query);
  const where = { role: 'CUSTOMER' };
  if (req.query.search) {
    where[Op.or] = [{ name: { [Op.iLike]: `%${req.query.search}%` } }, { email: { [Op.iLike]: `%${req.query.search}%` } }];
  }
  const result = await User.findAndCountAll({ where, order: [['createdAt', 'DESC']], limit: paging.limit, offset: paging.offset });
  // Attach simple counts in two grouped queries rather than N+1
  const ids = result.rows.map((u) => u.id);
  const count = async (Model) => {
    const rows = await Model.findAll({ attributes: ['userId', [fn('COUNT', col('id')), 'n']], where: { userId: { [Op.in]: ids } }, group: ['user_id'], raw: true });
    return Object.fromEntries(rows.map((r) => [r.userId, Number(r.n)]));
  };
  const [b, o] = ids.length ? await Promise.all([count(Booking), count(FoodOrder)]) : [{}, {}];
  paged(res, { count: result.count, rows: result.rows.map((u) => ({ ...u.toJSON(), bookingCount: b[u.id] || 0, orderCount: o[u.id] || 0 })) }, paging);
});

exports.customerDetail = asyncHandler(async (req, res) => {
  const user = await User.findOne({ where: { id: req.params.id, role: 'CUSTOMER' } });
  if (!user) throw ApiError.notFound('Customer not found');
  const [bookings, orders] = await Promise.all([
    Booking.findAll({ where: { userId: user.id }, include: [{ model: Room, as: 'room', attributes: ['name'] }], order: [['createdAt', 'DESC']] }),
    FoodOrder.findAll({ where: { userId: user.id }, include: [{ model: FoodOrderItem, as: 'items' }], order: [['createdAt', 'DESC']] }),
  ]);
  ok(res, { user, bookings, orders });
});

exports.payments = asyncHandler(async (req, res) => {
  const paging = getPaging(req.query);
  const where = {};
  if (req.query.status) where.status = req.query.status;
  if (req.query.search) where.reference = { [Op.iLike]: `%${req.query.search}%` };
  const result = await Payment.findAndCountAll({
    where,
    include: [
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
      { model: Booking, as: 'booking', attributes: ['id', 'code'] },
      { model: FoodOrder, as: 'foodOrder', attributes: ['id', 'code'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: paging.limit,
    offset: paging.offset,
    distinct: true,
  });
  paged(res, result, paging);
});
