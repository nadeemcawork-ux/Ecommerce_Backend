const ApiError = require('../utils/ApiError');

const notFound = (req, res, next) => {

  next(new ApiError(404, `Route not found: ${req.originalUrl}`));

};

const errorHandler = (err, req, res, next) => {

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details || null;

  if (err.name === 'CastError') {

    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;

  }

  if (err.name === 'ValidationError') {

    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => e.message);

  }

  if (err.code === 11000) {

    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = `Duplicate value for field: ${field}`;

  }

  if (err.name === 'JsonWebTokenError') {

    statusCode = 401;
    message = 'Invalid token';

  }

  if (err.name === 'TokenExpiredError') {

    statusCode = 401;
    message = 'Token expired';

  }

  if (process.env.NODE_ENV !== 'production' && !err.isOperational) {

    console.error(err);

  }

  res.status(statusCode).json({

    success: false,
    message,
    details,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,

  });
  
};

module.exports = { notFound, errorHandler };