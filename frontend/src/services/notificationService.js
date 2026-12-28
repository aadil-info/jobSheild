import { apiClient } from './apiClient.js';

export async function getNotificationsRequest(params = {}) {
  const response = await apiClient.get('/notifications', { params });
  return response.data;
}

export async function createNotificationRequest(payload) {
  const response = await apiClient.post('/notifications', payload);
  return response.data;
}

export async function markNotificationReadRequest(id) {
  const response = await apiClient.patch(`/notifications/${id}/read`);
  return response.data;
}

export async function markAllNotificationsReadRequest() {
  const response = await apiClient.patch('/notifications/read-all');
  return response.data;
}

export async function deleteNotificationRequest(id) {
  const response = await apiClient.delete(`/notifications/${id}`);
  return response.data;
}
