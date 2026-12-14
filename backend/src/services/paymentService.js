const env = require('../config/env');
const { sequelize, Payment, Booking, FoodOrder, Room, User } = require('../models');
const paystackService = require('./paystackService');
const emailService = require('./emailService');
const ApiError = require('../utils/ApiError');
const { toMinor } = require('../utils/money');
const { reference: newReference } = require('../utils/codes');

/** Creates a PENDING payment record and initialises a Paystack transaction for a booking or food order. */
async function initializePayment(user, { type, id }) {
  let fields;
  let target;
  if (type === 'booking') {
    target = await Booking.findByPk(id);
    fields = { bookingId: id };
  } else {
    target = await FoodOrder.findByPk(id);
    fields = { foodOrderId: id };
  }
  if (!target || target.userId !== user.id) throw ApiError.notFound(`${type === 'booking' ? 'Booking' : 'Order'} not found`);
  if (target.status !== 'PENDING_PAYMENT') throw ApiError.conflict('This item is not awaiting payment');
  if (target.expiresAt && target.expiresAt < new Date()) {
    throw ApiError.conflict('This reservation has expired. Please start again.');
  }

  const reference = newReference(type === 'booking' ? 'BK' : 'FO');
  const payment = await Payment.create({
    userId: user.id,
    ...fields,
    reference,
    amount: target.totalAmount,
    currency: env.currency,
  });

  try {
    const init = await paystackService.initialize({
      email: user.email,
      amountMinor: toMinor(target.totalAmount),
      reference,
      currency: env.currency,
      metadata: { type, id, paymentId: payment.id },
    });
    return { authorizationUrl: init.authorization_url, accessCode: init.access_code, reference, paymentId: payment.id };
  } catch (err) {
    await payment.update({ status: 'FAILED', gatewayResponse: err.message });
    throw err;
  }
}

async function applyToBooking(payment, t) {
  const booking = await Booking.findByPk(payment.bookingId, { transaction: t, lock: t.LOCK.UPDATE });
  if (booking.status === 'PENDING_PAYMENT') {
    await booking.update({ status: 'CONFIRMED', expiresAt: null }, { transaction: t });
  } else if (booking.status === 'CANCELLED') {
    // Paid after the hold expired: re-confirm if the room is still free, otherwise flag for refund.
    try {
      await sequelize.transaction({ transaction: t }, (st) =>
        booking.update({ status: 'CONFIRMED', expiresAt: null }, { transaction: st })
      );
    } catch (err) {
      if (err.original?.code !== '23P01') throw err;
      await payment.update(
        { notes: 'Paid after the reservation expired and the room was re-booked. Refund required.' },
        { transaction: t }
      );
    }
  }
  return booking;
}

async function applyToOrder(payment, t) {
  const order = await FoodOrder.findByPk(payment.foodOrderId, { transaction: t, lock: t.LOCK.UPDATE });
  if (['PENDING_PAYMENT', 'CANCELLED'].includes(order.status)) {
    await order.update({ status: 'PAID', expiresAt: null }, { transaction: t });
  }
  return order;
}

/**
 * Verifies a transaction directly with Paystack and updates the payment + booking/order.
 * Safe to call repeatedly (redirect + webhook can race): a row lock and the SUCCESS short-circuit make it idempotent.
 */
async function verifyAndApply(reference) {
  const existing = await Payment.findOne({ where: { reference } });
  if (!existing) throw ApiError.notFound('Payment not found');
  if (existing.status === 'SUCCESS') return existing;

  const tx = await paystackService.verify(reference); // network call kept outside the DB transaction

  const { payment, justPaid } = await sequelize.transaction(async (t) => {
    const p = await Payment.findOne({ where: { id: existing.id }, transaction: t, lock: t.LOCK.UPDATE });
    if (p.status === 'SUCCESS') return { payment: p, justPaid: false };

    if (tx.status !== 'success') {
      const map = { failed: 'FAILED', reversed: 'FAILED', abandoned: 'ABANDONED' };
      await p.update({ status: map[tx.status] || 'PENDING', gatewayResponse: tx.gateway_response }, { transaction: t });
      return { payment: p, justPaid: false };
    }

    // Never trust the redirect: confirm reference, amount and currency match what we asked for.
    const valid = tx.reference === p.reference && Number(tx.amount) === toMinor(p.amount) && String(tx.currency).toUpperCase() === p.currency;
    if (!valid) {
      await p.update(
        { status: 'FAILED', gatewayResponse: tx.gateway_response, notes: 'Amount, currency or reference mismatch with Paystack' },
        { transaction: t }
      );
      return { payment: p, justPaid: false };
    }

    await p.update(
      {
        status: 'SUCCESS',
        channel: tx.channel,
        gatewayResponse: tx.gateway_response,
        paystackTransactionId: String(tx.id),
        paidAt: tx.paid_at ? new Date(tx.paid_at) : new Date(),
      },
      { transaction: t }
    );
    if (p.bookingId) await applyToBooking(p, t);
    else await applyToOrder(p, t);
    return { payment: p, justPaid: true };
  });

  if (justPaid) notify(payment).catch((e) => console.error('Notify failed', e.message));
  return payment;
}

async function notify(payment) {
  const user = await User.findByPk(payment.userId);
  if (payment.bookingId) {
    const booking = await Booking.findByPk(payment.bookingId, { include: [{ model: Room, as: 'room' }] });
    if (booking.status === 'CONFIRMED') await emailService.sendBookingConfirmation(user, booking, booking.room);
  } else {
    await emailService.sendOrderConfirmation(user, await FoodOrder.findByPk(payment.foodOrderId));
  }
}

module.exports = { initializePayment, verifyAndApply };
