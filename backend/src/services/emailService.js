const nodemailer = require('nodemailer');
const env = require('../config/env');

const transporter = env.smtp.host
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    })
  : null;

// Email must never break a payment flow, so failures are logged and swallowed.
async function send(to, subject, text) {
  try {
    if (!transporter) return console.log(`[email:not-configured] to=${to} subject="${subject}"`);
    await transporter.sendMail({ from: env.smtp.from, to, subject, text });
  } catch (err) {
    console.error('Email failed:', err.message);
  }
}

exports.sendBookingConfirmation = (user, booking, room) =>
  send(
    user.email,
    `Booking confirmed — ${booking.code}`,
    `Hi ${user.name},\n\nYour stay is confirmed.\n\nBooking: ${booking.code}\nRoom: ${room?.name || ''}\nCheck-in: ${booking.checkIn}\nCheck-out: ${booking.checkOut}\nGuests: ${booking.guests}\nTotal paid: ${env.currency} ${booking.totalAmount}\n\nWe look forward to welcoming you.`
  );

exports.sendOrderConfirmation = (user, order) =>
  send(
    user.email,
    `Order received — ${order.code}`,
    `Hi ${user.name},\n\nWe have received your payment for order ${order.code} (${env.currency} ${order.totalAmount}). The kitchen will start preparing it shortly.`
  );
