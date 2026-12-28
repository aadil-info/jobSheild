import { AUTH_COOKIE_NAME } from '../constants/auth.js';
import { loginUser, registerUser } from '../services/authService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { getAuthCookieOptions, getClearCookieOptions } from '../utils/jwt.js';

function disableCache(res) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
}

export async function register(req, res) {
  disableCache(res);
  const { user } = await registerUser(req.body);

  res
    .status(201)
    .json(new ApiResponse(201, 'Account created successfully. Please log in.', { user }));
}

export async function login(req, res) {
  disableCache(res);
  const { user, token } = await loginUser(req.body);

  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  res.status(200).json(new ApiResponse(200, 'Logged in successfully.', { user }));
}

export function logout(_req, res) {
  disableCache(res);
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  res.status(200).json(new ApiResponse(200, 'Logged out successfully.', null));
}

export function getMe(req, res) {
  disableCache(res);
  res.status(200).json(new ApiResponse(200, 'Authenticated user retrieved.', { user: req.user }));
}
