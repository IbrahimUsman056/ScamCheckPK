const logger = require('../utils/logger');
const { AppError } = require('../utils/AppError');
const env = require('../config/env');

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || [];

  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => e.message);
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate value for a unique field';
    errors = Object.keys(err.keyValue || {}).map((field) => `${field} already exists`);
  }

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier format';
  }

  const isOperational = err instanceof AppError || statusCode < 500;

  if (!isOperational || statusCode >= 500) {
    logger.error(err.stack || err.message);
  } else {
    logger.warn(`${statusCode} - ${message}`);
  }

  res.status(statusCode).json({
    success: false,
    message: env.isProd && !isOperational ? 'Internal server error' : message,
    errors,
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    errors: [],
  });
}

module.exports = { errorHandler, notFoundHandler };