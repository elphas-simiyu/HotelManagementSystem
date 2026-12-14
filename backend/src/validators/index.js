const { body, param, query } = require('express-validator');

const id = (name = 'id') => param(name).isUUID().withMessage('Invalid id');
const money = (f) => body(f).isDecimal({ decimal_digits: '0,2' }).withMessage(`${f} must be a valid amount`).bail().toFloat().isFloat({ min: 0 }).withMessage(`${f} cannot be negative`);
const optionalMoney = (f) => body(f).optional().isDecimal({ decimal_digits: '0,2' }).withMessage(`${f} must be a valid amount`);

exports.id = [id()];

exports.register = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be at least 2 characters'),
  body('email').trim().isEmail().withMessage('Enter a valid email address').normalizeEmail(),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ min: 7, max: 30 }).withMessage('Enter a valid phone number'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];

exports.login = [
  body('email').trim().isEmail().withMessage('Enter a valid email address').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

exports.profile = [
  body('name').optional().trim().isLength({ min: 2, max: 120 }),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ min: 7, max: 30 }),
  body('newPassword').optional().isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  body('currentPassword').if(body('newPassword').exists()).notEmpty().withMessage('Current password is required'),
];

const imageList = body('images').optional().isArray({ max: 10 }).withMessage('images must be an array of up to 10 items');
const roomFields = (required) => {
  const opt = (c) => (required ? c : c.optional());
  return [
    opt(body('name').trim().notEmpty().withMessage('Name is required')),
    opt(body('roomNumber').trim().notEmpty().withMessage('Room number is required')),
    opt(body('typeId').isUUID().withMessage('Choose a room type')),
    opt(money('pricePerNight')),
    opt(body('maxOccupancy').isInt({ min: 1, max: 20 }).withMessage('Max occupancy must be 1-20')),
    body('amenities').optional().isArray().withMessage('amenities must be an array'),
    body('status').optional().isIn(['AVAILABLE', 'MAINTENANCE', 'UNAVAILABLE']),
    imageList,
  ];
};
exports.roomCreate = roomFields(true);
exports.roomUpdate = [id(), ...roomFields(false)];
exports.roomType = [body('name').trim().notEmpty().withMessage('Name is required')];

exports.availability = [
  query('checkIn').notEmpty().withMessage('checkIn is required'),
  query('checkOut').notEmpty().withMessage('checkOut is required'),
  query('guests').optional().isInt({ min: 1 }),
];

exports.booking = [
  body('roomId').isUUID().withMessage('Select a room'),
  body('checkIn').notEmpty().withMessage('Check-in date is required'),
  body('checkOut').notEmpty().withMessage('Check-out date is required'),
  body('guests').isInt({ min: 1, max: 20 }).withMessage('Guests must be at least 1').toInt(),
  body('specialRequests').optional({ values: 'falsy' }).isLength({ max: 1000 }),
];

exports.bookingStatus = [
  id(),
  body('status').isIn(['PENDING_PAYMENT', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED']).withMessage('Invalid status'),
];

exports.foodCategory = [body('name').trim().notEmpty().withMessage('Name is required')];

const foodFields = (required) => {
  const opt = (c) => (required ? c : c.optional());
  return [
    opt(body('categoryId').isUUID().withMessage('Choose a category')),
    opt(body('name').trim().notEmpty().withMessage('Name is required')),
    opt(money('price')),
    body('isAvailable').optional().isBoolean(),
  ];
};
exports.foodCreate = foodFields(true);
exports.foodUpdate = [id(), ...foodFields(false)];

exports.foodOrder = [
  body('items').isArray({ min: 1, max: 50 }).withMessage('Your cart is empty'),
  body('items.*.foodItemId').isUUID().withMessage('Invalid menu item'),
  body('items.*.quantity').isInt({ min: 1, max: 50 }).withMessage('Quantity must be 1-50').toInt(),
  body('orderType').isIn(['DINE_IN', 'ROOM_SERVICE']).withMessage('Choose dine-in or room service'),
  body('roomNumber').if(body('orderType').equals('ROOM_SERVICE')).trim().notEmpty().withMessage('Room number is required for room service'),
  body('notes').optional({ values: 'falsy' }).isLength({ max: 500 }),
];

exports.foodOrderStatus = [
  id(),
  body('status').isIn(['PENDING_PAYMENT', 'PAID', 'PREPARING', 'READY', 'SERVED', 'CANCELLED']).withMessage('Invalid status'),
];

exports.paymentInit = [
  body('type').isIn(['booking', 'food_order']).withMessage('type must be booking or food_order'),
  body('id').isUUID().withMessage('Invalid id'),
];
exports.optionalMoney = optionalMoney;
