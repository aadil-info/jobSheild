import { AUTH_COOKIE_NAME } from '../constants/auth.js';
import {
  changeUserPassword,
  deleteUserAccount,
  getUserAvatarFile,
  getUserProfile,
  logoutAllUserDevices,
  removeUserAvatar,
  updateUserPreferences,
  updateUserProfile,
  uploadUserAvatar,
} from '../services/userService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { getClearCookieOptions } from '../utils/jwt.js';

export async function getProfile(req, res) {
  const user = await getUserProfile(req.user.id);
  res.status(200).json(new ApiResponse(200, 'Profile retrieved successfully.', { user }));
}

export async function updateProfile(req, res) {
  const user = await updateUserProfile(req.user.id, req.body);
  res.status(200).json(new ApiResponse(200, 'Profile updated successfully.', { user }));
}

export async function uploadAvatar(req, res) {
  const user = await uploadUserAvatar(req.user.id, req.file);
  res.status(200).json(new ApiResponse(200, 'Profile photo updated successfully.', { user }));
}

export async function getAvatar(req, res) {
  const { filePath, mimeType } = await getUserAvatarFile(req.user.id, req.params.filename);
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.set('Cache-Control', 'private, no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  res.type(mimeType);
  res.sendFile(filePath);
}

export async function deleteAvatar(req, res) {
  const user = await removeUserAvatar(req.user.id);
  res.status(200).json(new ApiResponse(200, 'Profile photo removed successfully.', { user }));
}

export async function changePassword(req, res) {
  await changeUserPassword(req.user.id, req.body);
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        'Password updated successfully. Please log in again with your new password.',
        null,
      ),
    );
}

export async function logoutAllDevices(req, res) {
  await logoutAllUserDevices(req.user.id);
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  res
    .status(200)
    .json(
      new ApiResponse(200, 'Signed out from all devices successfully. Please log in again.', null),
    );
}

export async function updatePreferences(req, res) {
  const user = await updateUserPreferences(req.user.id, req.body);
  res.status(200).json(new ApiResponse(200, 'Preferences saved successfully.', { user }));
}

export async function deleteAccount(req, res) {
  await deleteUserAccount(req.user.id, req.body);
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  res.status(200).json(new ApiResponse(200, 'Your account has been permanently deleted.', null));
}
