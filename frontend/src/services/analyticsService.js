import { apiClient } from './apiClient.js';

export function getBrowserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export async function getOverviewAnalyticsRequest() {
  const response = await apiClient.get('/analytics/overview');
  return response.data;
}

export async function getActivityAnalyticsRequest({ days = 30, tz = getBrowserTimeZone() } = {}) {
  const response = await apiClient.get('/analytics/activity', {
    params: { days, tz },
  });
  return response.data;
}

export async function getJobRiskAnalyticsRequest() {
  const response = await apiClient.get('/analytics/job-risk');
  return response.data;
}

export async function getApplicationAnalyticsRequest() {
  const response = await apiClient.get('/analytics/applications');
  return response.data;
}
