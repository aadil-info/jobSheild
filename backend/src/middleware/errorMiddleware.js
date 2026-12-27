import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

function normalizeError(err) {
  if (err.isOperational) {
    return err;
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return {
      statusCode: 409,
      message: `An account with this ${field} already exists.`,
      isOperational: true,
    };
  }

  if (err.name === 'ValidationError') {
    const details = {};
    for (const [key, value] of Object.entries(err.errors || {})) {
      details[key] = value.message;
    }
    return {
      statusCode: 400,
      message: 'Validation failed.',
      details,
      isOperational: true,
    };
  }

  if (err.name === 'CastError') {
    return {
      statusCode: 400,
      message: 'Invalid identifier format.',
      isOperational: true,
    };
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return {
      statusCode: 401,
      message: 'Invalid or expired session. Please log in again.',
      isOperational: true,
    };
  }

  return err;
}

export function errorMiddleware(err, req, res, _next) {
  const normalized = normalizeError(err);
  const statusCode = normalized.statusCode || 500;
  const message = normalized.isOperational ? normalized.message : 'Internal server error';

  logger.error(
    {
      err,
      method: req.method,
      url: req.originalUrl,
      statusCode,
    },
    'Request error',
  );

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(normalized.details ? { details: normalized.details } : {}),
    ...(env.NODE_ENV === 'development' && !normalized.isOperational ? { stack: err.stack } : {}),
  });
}
