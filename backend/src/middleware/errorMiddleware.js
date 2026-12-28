import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

function normalizeError(err) {
  if (err.isOperational) {
    return err;
  }

  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return {
      statusCode: 400,
      message: 'Invalid JSON request payload.',
      isOperational: true,
    };
  }

  if (err.type === 'entity.too.large') {
    return {
      statusCode: 413,
      message: 'Request payload is too large.',
      isOperational: true,
    };
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'value';
    return {
      statusCode: 409,
      message: `A record with this ${field} already exists.`,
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
      statusCode,
      method: req.method,
      url: req.originalUrl,
      name: err?.name || 'Error',
      message: String(err?.message || '').replace(/AIza[0-9A-Za-z_-]+/g, '[REDACTED]'),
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
