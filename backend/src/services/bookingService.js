const { Op } = require('sequelize');
const env = require('../config/env');
const { sequelize, Room, RoomType, Booking, FoodOrder } = require('../models');
const ApiError = require('../utils/ApiError');
const { isValidDate, todayStr, countNights } = require('../utils/dates');
const { multiply } = require('../utils/money');
const { code } = require('../utils/codes');

// Statuses that hold a room for the given dates (mirrors the DB exclusion constraint).
const ACTIVE = ['PENDING_PAYMENT', 'CONFIRMED', 'CHECKED_IN'];

const TRANSITIONS = {
  PENDING_PAYMENT: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['CHECKED_IN', 'CANCELLED'],
  CHECKED_IN: ['CHECKED_OUT'],
  CHECKED_OUT: [],
  CANCELLED: [],
};

function validateStay(checkIn, checkOut) {
  if (!isValidDate(checkIn) || !isValidDate(checkOut)) throw ApiError.badRequest('Dates must be in YYYY-MM-DD format');
  if (checkIn < todayStr()) throw ApiError.badRequest('Check-in date cannot be in the past');
  if (checkOut <= checkIn) throw ApiError.badRequest('Check-out must be after check-in');
  const nights = countNights(checkIn, checkOut);
  if (nights > 60) throw ApiError.badRequest('Stays are limited to 60 nights');
  return nights;
}

// Releases rooms/orders whose payment window has passed.
async function expireStale() {
  const where = { status: 'PENDING_PAYMENT', expiresAt: { [Op.lt]: new Date() } };
  const [bookings] = await Booking.update({ status: 'CANCELLED' }, { where });
  const [orders] = await FoodOrder.update({ status: 'CANCELLED' }, { where });
  return { bookings, orders };
}

async function findConflicts(roomId, checkIn, checkOut, { transaction, excludeId } = {}) {
  return Booking.findAll({
    where: {
      roomId,
      status: { [Op.in]: ACTIVE },
      checkIn: { [Op.lt]: checkOut },
      checkOut: { [Op.gt]: checkIn },
      ...(excludeId && { id: { [Op.ne]: excludeId } }),
    },
    transaction,
  });
}

async function getAvailableRooms({ checkIn, checkOut, guests = 1, typeId }) {
  validateStay(checkIn, checkOut);
  await expireStale();
  const rooms = await Room.findAll({
    where: { status: 'AVAILABLE', maxOccupancy: { [Op.gte]: guests }, ...(typeId && { typeId }) },
    include: [{ model: RoomType, as: 'type' }],
    order: [['pricePerNight', 'ASC']],
  });
  const taken = await Booking.findAll({
    attributes: ['roomId'],
    where: { status: { [Op.in]: ACTIVE }, checkIn: { [Op.lt]: checkOut }, checkOut: { [Op.gt]: checkIn } },
    raw: true,
  });
  const busy = new Set(taken.map((b) => b.roomId));
  return rooms.filter((r) => !busy.has(r.id));
}

async function quote(roomId, checkIn, checkOut, guests) {
  const nights = validateStay(checkIn, checkOut);
  await expireStale();
  const room = await Room.findByPk(roomId);
  if (!room) throw ApiError.notFound('Room not found');
  const conflicts = await findConflicts(roomId, checkIn, checkOut);
  return {
    available: room.status === 'AVAILABLE' && conflicts.length === 0 && (!guests || guests <= room.maxOccupancy),
    nights,
    pricePerNight: room.pricePerNight,
    totalAmount: multiply(room.pricePerNight, nights),
    maxOccupancy: room.maxOccupancy,
  };
}

async function createBooking(user, { roomId, checkIn, checkOut, guests, specialRequests }) {
  const nights = validateStay(checkIn, checkOut);
  await expireStale();
  try {
    return await sequelize.transaction(async (t) => {
      // Row lock serialises concurrent attempts on the same room; the DB exclusion constraint is the final guard.
      const room = await Room.findByPk(roomId, { transaction: t, lock: t.LOCK.UPDATE });
      if (!room) throw ApiError.notFound('Room not found');
      if (room.status !== 'AVAILABLE') throw ApiError.conflict('This room is not available for booking');
      if (guests > room.maxOccupancy) throw ApiError.badRequest(`This room sleeps at most ${room.maxOccupancy} guests`);
      const conflicts = await findConflicts(roomId, checkIn, checkOut, { transaction: t });
      if (conflicts.length) throw ApiError.conflict('This room is already booked for the selected dates');

      return Booking.create(
        {
          code: code('BK'),
          userId: user.id,
          roomId,
          checkIn,
          checkOut,
          guests,
          nights,
          pricePerNight: room.pricePerNight,
          totalAmount: multiply(room.pricePerNight, nights),
          status: 'PENDING_PAYMENT',
          expiresAt: new Date(Date.now() + env.expiryMinutes * 60000),
          specialRequests,
        },
        { transaction: t }
      );
    });
  } catch (err) {
    if (err.original?.code === '23P01' || err.name === 'SequelizeExclusionConstraintError') {
      throw ApiError.conflict('This room was just booked for those dates. Please choose different dates.');
    }
    throw err;
  }
}

async function changeStatus(booking, to) {
  if (!TRANSITIONS[booking.status]?.includes(to)) {
    throw ApiError.badRequest(`A ${booking.status} booking cannot be changed to ${to}`);
  }
  await booking.update({ status: to, ...(to !== 'PENDING_PAYMENT' && { expiresAt: null }) });
  return booking;
}

module.exports = { ACTIVE, TRANSITIONS, validateStay, expireStale, findConflicts, getAvailableRooms, quote, createBooking, changeStatus };
