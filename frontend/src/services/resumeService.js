import { apiClient } from './apiClient.js';

export async function analyzeResumeRequest(file, targetJobRole = '') {
  const formData = new FormData();
  formData.append('resume', file);
  if (targetJobRole && targetJobRole.trim()) {
    formData.append('targetJobRole', targetJobRole.trim());
  }

  const response = await apiClient.post('/resume/analyze', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000,
  });
  return response.data;
}

export async function getResumeHistoryRequest(params = {}) {
  const response = await apiClient.get('/resume/history', { params });
  return response.data;
}

export async function deleteResumeAnalysisRequest(id) {
  const response = await apiClient.delete(`/resume/${id}`);
  return response.data;
}
