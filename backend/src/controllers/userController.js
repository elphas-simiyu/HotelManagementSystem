const bcrypt = require('bcrypt');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/response');

exports.getProfile = asyncHandler(async (req, res) => ok(res, req.user));

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, newPassword, currentPassword } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (phone !== undefined) updates.phone = phone || null;
  if (newPassword) {
    const withPw = await User.scope('withPassword').findByPk(req.user.id);
    if (!(await bcrypt.compare(currentPassword, withPw.passwordHash))) throw ApiError.badRequest('Current password is incorrect');
    updates.passwordHash = await bcrypt.hash(newPassword, 12);
  }
  await req.user.update(updates);
  ok(res, await User.findByPk(req.user.id), 'Profile updated');
});
