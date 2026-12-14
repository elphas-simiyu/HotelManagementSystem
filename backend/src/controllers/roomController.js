const { Op } = require('sequelize');
const cloudinary = require('../config/cloudinary');
const { Room, RoomType, Booking } = require('../models');
const bookingService = require('../services/bookingService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, getPaging, paged } = require('../utils/response');

const include = [{ model: RoomType, as: 'type' }];
const FIELDS = ['name', 'roomNumber', 'typeId', 'description', 'pricePerNight', 'maxOccupancy', 'bedConfiguration', 'amenities', 'images', 'status', 'featured'];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

// Best-effort cleanup of removed Cloudinary assets
const destroyImages = (images = []) =>
  Promise.allSettled(images.filter((i) => i.publicId).map((i) => cloudinary.uploader.destroy(i.publicId)));

exports.list = asyncHandler(async (req, res) => {
  const paging = getPaging(req.query, 12);
  const { typeId, minPrice, maxPrice, guests, featured, search } = req.query;
  const isAdmin = req.user?.role === 'ADMIN';
  const where = {};
  if (!isAdmin || req.query.includeAll !== 'true') where.status = 'AVAILABLE';
  if (typeId) where.typeId = typeId;
  if (guests) where.maxOccupancy = { [Op.gte]: Number(guests) };
  if (featured === 'true') where.featured = true;
  if (minPrice || maxPrice) {
    where.pricePerNight = { ...(minPrice && { [Op.gte]: minPrice }), ...(maxPrice && { [Op.lte]: maxPrice }) };
  }
  if (search) where[Op.or] = [{ name: { [Op.iLike]: `%${search}%` } }, { roomNumber: { [Op.iLike]: `%${search}%` } }];
  const result = await Room.findAndCountAll({ where, include, order: [['pricePerNight', 'ASC']], limit: paging.limit, offset: paging.offset, distinct: true });
  paged(res, result, paging);
});

exports.getById = asyncHandler(async (req, res) => {
  const room = await Room.findByPk(req.params.id, { include });
  if (!room) throw ApiError.notFound('Room not found');
  ok(res, room);
});

exports.available = asyncHandler(async (req, res) => {
  const { checkIn, checkOut, guests, typeId } = req.query;
  ok(res, await bookingService.getAvailableRooms({ checkIn, checkOut, guests: Number(guests) || 1, typeId }));
});

// Price + availability for one room (used by the booking form)
exports.quote = asyncHandler(async (req, res) => {
  const { checkIn, checkOut, guests } = req.query;
  ok(res, await bookingService.quote(req.params.id, checkIn, checkOut, Number(guests) || undefined));
});

exports.create = asyncHandler(async (req, res) => {
  const room = await Room.create(pick(req.body));
  created(res, await Room.findByPk(room.id, { include }), 'Room created');
});

exports.update = asyncHandler(async (req, res) => {
  const room = await Room.findByPk(req.params.id);
  if (!room) throw ApiError.notFound('Room not found');
  const before = room.images || [];
  await room.update(pick(req.body));
  if (req.body.images) {
    const keep = new Set(req.body.images.map((i) => i.publicId));
    destroyImages(before.filter((i) => !keep.has(i.publicId)));
  }
  ok(res, await Room.findByPk(room.id, { include }), 'Room updated');
});

exports.remove = asyncHandler(async (req, res) => {
  const room = await Room.findByPk(req.params.id);
  if (!room) throw ApiError.notFound('Room not found');
  if (await Booking.count({ where: { roomId: room.id } })) {
    throw ApiError.conflict('This room has booking history. Set its status to Unavailable instead of deleting it.');
  }
  await room.destroy();
  destroyImages(room.images);
  ok(res, null, 'Room deleted');
});

// ----- Room types -----
exports.listTypes = asyncHandler(async (req, res) => ok(res, await RoomType.findAll({ order: [['name', 'ASC']] })));

exports.createType = asyncHandler(async (req, res) => {
  created(res, await RoomType.create({ name: req.body.name, description: req.body.description }), 'Room type created');
});

exports.updateType = asyncHandler(async (req, res) => {
  const type = await RoomType.findByPk(req.params.id);
  if (!type) throw ApiError.notFound('Room type not found');
  await type.update({ name: req.body.name ?? type.name, description: req.body.description ?? type.description });
  ok(res, type, 'Room type updated');
});

exports.removeType = asyncHandler(async (req, res) => {
  const type = await RoomType.findByPk(req.params.id);
  if (!type) throw ApiError.notFound('Room type not found');
  if (await Room.count({ where: { typeId: type.id } })) throw ApiError.conflict('Move or delete the rooms of this type first');
  await type.destroy();
  ok(res, null, 'Room type deleted');
});
