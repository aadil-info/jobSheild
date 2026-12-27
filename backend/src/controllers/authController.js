import { AUTH_COOKIE_NAME } from '../constants/auth.js';
import { loginUser, registerUser } from '../services/authService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { getAuthCookieOptions, getClearCookieOptions } from '../utils/jwt.js';

export async function register(req, res) {
  const { user, token } = await registerUser(req.body);

  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  res.status(201).json(new ApiResponse(201, 'Account created successfully.', { user }));
}

export async function login(req, res) {
  const { user, token } = await loginUser(req.body);

  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  res.status(200).json(new ApiResponse(200, 'Logged in successfully.', { user }));
}

export function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  res.status(200).json(new ApiResponse(200, 'Logged out successfully.', null));
}

export function getMe(req, res) {
  res.status(200).json(new ApiResponse(200, 'Authenticated user retrieved.', { user: req.user }));
}
