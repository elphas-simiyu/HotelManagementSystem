const env = require('../config/env');

exports.notFound = (req, res) =>
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';
  let errors = err.errors;

  if (err.name === 'SequelizeUniqueConstraintError') {
    status = 409;
    errors = err.errors?.map((e) => ({ field: e.path, message: `${e.path} already exists` }));
    message = errors?.[0]?.message || 'Duplicate value';
  } else if (err.name === 'SequelizeValidationError') {
    status = 400;
    errors = err.errors.map((e) => ({ field: e.path, message: e.message }));
    message = errors[0].message;
  } else if (err.name === 'SequelizeExclusionConstraintError' || err.original?.code === '23P01') {
    status = 409;
    message = 'That room was just booked for the selected dates. Please choose different dates.';
  } else if (err.name === 'SequelizeForeignKeyConstraintError') {
    status = 409;
    message = 'This record is referenced by other data and cannot be changed this way.';
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5MB or smaller' : err.message;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  }

  if (status >= 500) console.error(err);
  res.status(status).json({
    success: false,
    message: status >= 500 && env.nodeEnv === 'production' ? 'Internal server error' : message,
    ...(errors && { errors }),
  });
};
