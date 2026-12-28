import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { DEFAULT_COOKIE_MAX_AGE_MS } from '../constants/auth.js';
import { ApiError } from './ApiError.js';

function parseDurationToMs(duration) {
  if (typeof duration !== 'string') {
    return DEFAULT_COOKIE_MAX_AGE_MS;
  }

  const match = /^(\d+)([smhd])$/i.exec(duration.trim());
  if (!match) {
    return DEFAULT_COOKIE_MAX_AGE_MS;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
}

function getJwtSecret() {
  if (!env.JWT_SECRET) {
    throw new ApiError(500, 'Authentication service is not configured.');
  }
  if (env.NODE_ENV === 'production' && /replace_with/i.test(env.JWT_SECRET)) {
    throw new ApiError(500, 'Authentication service is misconfigured.');
  }
  return env.JWT_SECRET;
}

export function signAuthToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
  });
}

function getBaseCookieOptions() {
  const isProduction = env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    path: '/',
  };
}

export function getAuthCookieOptions() {
  return {
    ...getBaseCookieOptions(),
    maxAge: parseDurationToMs(env.JWT_EXPIRES_IN),
  };
}

export function getClearCookieOptions() {
  return getBaseCookieOptions();
}
