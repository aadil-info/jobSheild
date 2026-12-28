import { apiClient } from './apiClient.js';

export async function analyzeOfferLetterRequest(file, { companyWebsite = '', recruiterEmail = '' } = {}) {
  const formData = new FormData();
  formData.append('offerLetter', file);
  if (companyWebsite.trim()) {
    formData.append('companyWebsite', companyWebsite.trim());
  }
  if (recruiterEmail.trim()) {
    formData.append('recruiterEmail', recruiterEmail.trim());
  }

  const response = await apiClient.post('/offer-letters/analyze', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000,
  });
  return response.data;
}

export async function getOfferLetterHistoryRequest(params = {}) {
  const response = await apiClient.get('/offer-letters/history', { params });
  return response.data;
}

export async function deleteOfferLetterRequest(id) {
  const response = await apiClient.delete(`/offer-letters/${id}`);
  return response.data;
}
