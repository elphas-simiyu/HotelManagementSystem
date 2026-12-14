// Consistent API envelope: { success, message?, data, pagination? }
const ok = (res, data = null, message, status = 200, extra = {}) =>
  res.status(status).json({ success: true, ...(message && { message }), data, ...extra });

const created = (res, data, message) => ok(res, data, message, 201);

// Parses ?page & ?limit and returns helpers for findAndCountAll.
const getPaging = (query, defaultLimit = 20) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), 100);
  return { page, limit, offset: (page - 1) * limit };
};

const paged = (res, { rows, count }, { page, limit }) =>
  ok(res, rows, undefined, 200, {
    pagination: { page, limit, total: count, pages: Math.max(Math.ceil(count / limit), 1) },
  });

module.exports = { ok, created, getPaging, paged };
