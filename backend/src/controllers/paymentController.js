const { Payment, Booking, FoodOrder } = require('../models');
const paymentService = require('../services/paymentService');
const paystackService = require('../services/paystackService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/response');

const include = [
  { model: Booking, as: 'booking', attributes: ['id', 'code', 'status', 'checkIn', 'checkOut'] },
  { model: FoodOrder, as: 'foodOrder', attributes: ['id', 'code', 'status'] },
];

exports.initialize = asyncHandler(async (req, res) => {
  const type = req.body.type === 'booking' ? 'booking' : 'food_order';
  ok(res, await paymentService.initializePayment(req.user, { type, id: req.body.id }), 'Payment initialised');
});

// Called by the frontend after Paystack redirects back. The backend asks Paystack directly.
exports.verify = asyncHandler(async (req, res) => {
  const existing = await Payment.findOne({ where: { reference: req.params.reference } });
  if (!existing || (req.user.role !== 'ADMIN' && existing.userId !== req.user.id)) throw ApiError.notFound('Payment not found');
  await paymentService.verifyAndApply(existing.reference);
  ok(res, await Payment.findByPk(existing.id, { include }));
});

exports.myPayments = asyncHandler(async (req, res) =>
  ok(res, await Payment.findAll({ where: { userId: req.user.id }, include, order: [['createdAt', 'DESC']] }))
);

// Mounted with express.raw() so the signature can be checked against the exact bytes Paystack sent.
exports.webhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-paystack-signature'];
  if (!paystackService.isValidWebhookSignature(req.body, signature)) return res.sendStatus(401);

  let event;
  try {
    event = JSON.parse(req.body.toString('utf8'));
  } catch {
    return res.sendStatus(400);
  }

  if (event.event === 'charge.success' && event.data?.reference) {
    try {
      await paymentService.verifyAndApply(event.data.reference); // re-verified with Paystack, idempotent
    } catch (err) {
      if (err.status !== 404) {
        console.error('Webhook processing failed:', err.message);
        return res.sendStatus(500); // lets Paystack retry
      }
    }
  }
  res.sendStatus(200);
});
