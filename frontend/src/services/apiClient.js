import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.code === 'ERR_NETWORK') {
    return 'Unable to reach the server. Make sure the backend API is running.';
  }

  return fallback;
}

export function getApiFieldErrors(error) {
  const details = error?.response?.data?.details;
  if (details && typeof details === 'object' && !Array.isArray(details)) {
    return details;
  }
  return null;
}
