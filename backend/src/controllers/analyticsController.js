import {
  getActivityAnalytics,
  getApplicationAnalytics,
  getJobRiskAnalytics,
  getOverviewAnalytics,
} from '../services/analyticsService.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function handleOverview(_req, res) {
  const data = await getOverviewAnalytics(_req.user.id);
  res.status(200).json(new ApiResponse(200, 'Overview analytics retrieved.', data));
}

export async function handleActivity(req, res) {
  const query = req.validated?.query || {};
  const data = await getActivityAnalytics(req.user.id, query);
  res.status(200).json(new ApiResponse(200, 'Activity analytics retrieved.', data));
}

export async function handleJobRisk(req, res) {
  const data = await getJobRiskAnalytics(req.user.id);
  res.status(200).json(new ApiResponse(200, 'Job risk analytics retrieved.', data));
}

export async function handleApplications(req, res) {
  const data = await getApplicationAnalytics(req.user.id);
  res.status(200).json(new ApiResponse(200, 'Application analytics retrieved.', data));
}
