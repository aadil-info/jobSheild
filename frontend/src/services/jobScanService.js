import { apiClient } from './apiClient.js';

export async function analyzeJobRequest(payload) {
  const response = await apiClient.post('/jobs/analyze', payload, {
    timeout: 45000,
  });
  return response.data;
}

export async function getMyJobScansRequest(params = {}) {
  const response = await apiClient.get('/jobs/history', { params });
  return response.data;
}

export async function getJobScanByIdRequest(id) {
  const response = await apiClient.get(`/jobs/scans/${id}`);
  return response.data;
}

export async function deleteJobScanRequest(id) {
  const response = await apiClient.delete(`/jobs/scans/${id}`);
  return response.data;
}
