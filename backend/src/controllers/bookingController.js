const { Op } = require('sequelize');
const { Booking, Room, User, Payment } = require('../models');
const bookingService = require('../services/bookingService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, getPaging, paged } = require('../utils/response');

const include = [
  { model: Room, as: 'room', attributes: ['id', 'name', 'roomNumber', 'images', 'bedConfiguration'] },
  { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] },
];

const loadAuthorized = async (req) => {
  const booking = await Booking.findByPk(req.params.id, {
    include: [...include, { model: Payment, as: 'payments', attributes: ['id', 'reference', 'status', 'amount', 'paidAt', 'notes'] }],
  });
  if (!booking) throw ApiError.notFound('Booking not found');
  if (req.user.role !== 'ADMIN' && booking.userId !== req.user.id) throw ApiError.notFound('Booking not found'); // do not reveal existence
  return booking;
};

exports.create = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.user, req.body);
  created(res, await Booking.findByPk(booking.id, { include }), 'Booking created. Complete payment to confirm it.');
});

exports.myBookings = asyncHandler(async (req, res) => {
  await bookingService.expireStale();
  ok(res, await Booking.findAll({ where: { userId: req.user.id }, include, order: [['createdAt', 'DESC']] }));
});

exports.getById = asyncHandler(async (req, res) => ok(res, await loadAuthorized(req)));

// Admin list with filters: status, from/to (check-in range), search (code, guest name/email)
exports.list = asyncHandler(async (req, res) => {
  await bookingService.expireStale();
  const paging = getPaging(req.query);
  const { status, from, to, search } = req.query;
  const where = {};
  if (status) where.status = status;
  if (from || to) where.checkIn = { ...(from && { [Op.gte]: from }), ...(to && { [Op.lte]: to }) };
  const userWhere = search
    ? { [Op.or]: [{ name: { [Op.iLike]: `%${search}%` } }, { email: { [Op.iLike]: `%${search}%` } }] }
    : undefined;
  if (search) where[Op.or] = [{ code: { [Op.iLike]: `%${search}%` } }, { '$user.name$': userWhere[Op.or][0].name }, { '$user.email$': userWhere[Op.or][1].email }];
  const result = await Booking.findAndCountAll({ where, include, order: [['createdAt', 'DESC']], limit: paging.limit, offset: paging.offset, distinct: true, subQuery: false });
  paged(res, result, paging);
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const booking = await Booking.findByPk(req.params.id);
  if (!booking) throw ApiError.notFound('Booking not found');
  await bookingService.changeStatus(booking, req.body.status);
  ok(res, await Booking.findByPk(booking.id, { include }), 'Booking updated');
});

// Customers may cancel only reservations that have not been paid for yet.
exports.cancel = asyncHandler(async (req, res) => {
  const booking = await loadAuthorized(req);
  if (booking.status !== 'PENDING_PAYMENT') {
    throw ApiError.badRequest('Paid bookings can only be cancelled by the hotel. Please contact us.');
  }
  await bookingService.changeStatus(booking, 'CANCELLED');
  ok(res, booking, 'Booking cancelled');
});
