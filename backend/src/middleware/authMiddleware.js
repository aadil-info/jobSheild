import mongoose from 'mongoose';
import { AUTH_COOKIE_NAME } from '../constants/auth.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAuthToken } from '../utils/jwt.js';

export async function requireAuth(req, res, next) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');

  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    return next(new ApiError(401, 'Authentication required. Please log in.'));
  }

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    return next(new ApiError(401, 'Invalid or expired session. Please log in again.'));
  }

  if (!payload?.sub || !mongoose.Types.ObjectId.isValid(String(payload.sub))) {
    return next(new ApiError(401, 'Invalid session token. Please log in again.'));
  }

  if (mongoose.connection.readyState !== 1) {
    return next(new ApiError(503, 'Database is not connected. Please configure MongoDB.'));
  }

  const user = await User.findById(payload.sub).select('+tokenVersion +avatar.key');

  if (!user) {
    return next(new ApiError(401, 'Account no longer exists. Please log in again.'));
  }

  if ((payload.tv ?? 0) !== (user.tokenVersion ?? 0)) {
    return next(new ApiError(401, 'Your session has been invalidated. Please log in again.'));
  }

  req.user = user.toPublicJSON();
  return next();
}
