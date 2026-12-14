const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const env = require('../config/env');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created } = require('../utils/response');

const signToken = (user) => jwt.sign({ sub: user.id, role: user.role }, env.jwt.secret, { expiresIn: env.jwt.expiresIn });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (await User.findOne({ where: { email } })) throw ApiError.conflict('An account with this email already exists');
  // Role is never read from the request body: public registration always creates customers.
  const user = await User.create({ name, email, phone, passwordHash: await bcrypt.hash(password, 12), role: 'CUSTOMER' });
  created(res, { user, token: signToken(user) }, 'Account created');
});

exports.login = asyncHandler(async (req, res) => {
  const user = await User.scope('withPassword').findOne({ where: { email: req.body.email } });
  const valid = user && (await bcrypt.compare(req.body.password, user.passwordHash));
  if (!valid) throw ApiError.unauthorized('Incorrect email or password');
  if (!user.isActive) throw ApiError.forbidden('This account has been disabled');
  const safe = await User.findByPk(user.id);
  ok(res, { user: safe, token: signToken(user) }, 'Logged in');
});

exports.me = asyncHandler(async (req, res) => ok(res, req.user));
