import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export function errorMiddleware(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';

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
    ...(err.details ? { details: err.details } : {}),
    ...(env.NODE_ENV === 'development' && !err.isOperational ? { stack: err.stack } : {}),
  });
}
