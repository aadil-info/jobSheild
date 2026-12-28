
import { env } from './env.js';

const normalizeOrigin = (origin) => origin.trim().replace(/\/+$/, '');

const allowedOrigins = env.CLIENT_URL
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

export const corsOptions = {
  origin(origin, callback) {
    // Allow requests without an Origin header.
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
      return callback(null, true);
    }

    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600,
};
