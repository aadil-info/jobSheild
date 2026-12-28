import { apiClient } from './apiClient.js';

export function resolveAvatarUrl(avatarUrl) {
  if (!avatarUrl || typeof avatarUrl !== 'string') {
    return null;
  }

  if (avatarUrl.startsWith('http://') || avatarUrl.startsWith('https://')) {
    return avatarUrl;
  }

  const baseURL = import.meta.env.VITE_API_BASE_URL || '';
  if (baseURL.startsWith('http://') || baseURL.startsWith('https://')) {
    try {
      const origin = new URL(baseURL).origin;
      return `${origin}${avatarUrl}`;
    } catch {
      return avatarUrl;
    }
  }

  return avatarUrl;
}

export async function getProfileRequest() {
  const response = await apiClient.get('/users/profile');
  return response.data;
}

export async function updateProfileRequest(payload) {
  const response = await apiClient.put('/users/profile', payload);
  return response.data;
}

export async function uploadAvatarRequest(file) {
  const formData = new FormData();
  formData.append('avatar', file);
  const response = await apiClient.post('/users/profile/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function deleteAvatarRequest() {
  const response = await apiClient.delete('/users/profile/avatar');
  return response.data;
}

export async function changePasswordRequest(payload) {
  const response = await apiClient.put('/users/password', payload);
  return response.data;
}

export async function logoutAllDevicesRequest() {
  const response = await apiClient.post('/users/logout-all');
  return response.data;
}

export async function updatePreferencesRequest(payload) {
  const response = await apiClient.put('/users/preferences', payload);
  return response.data;
}

export async function deleteAccountRequest(password) {
  const response = await apiClient.delete('/users/account', {
    data: { password },
  });
  return response.data;
}
