const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isValidDate = (s) => DATE_RE.test(s || '') && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
const todayStr = () => new Date().toISOString().slice(0, 10);
const countNights = (checkIn, checkOut) =>
  Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86400000);
module.exports = { isValidDate, todayStr, countNights };
