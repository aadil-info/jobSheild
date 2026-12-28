import { apiClient } from './apiClient.js';

export async function getApplicationsRequest(params = {}) {
  const response = await apiClient.get('/applications', { params });
  return response.data;
}

export async function createApplicationRequest(payload) {
  const response = await apiClient.post('/applications', payload);
  return response.data;
}

export async function updateApplicationRequest(id, payload) {
  const response = await apiClient.put(`/applications/${id}`, payload);
  return response.data;
}

export async function deleteApplicationRequest(id) {
  const response = await apiClient.delete(`/applications/${id}`);
  return response.data;
}
