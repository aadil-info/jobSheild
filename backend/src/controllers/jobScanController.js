import {
  analyzeAndSaveJobScan,
  deleteUserJobScan,
  getUserJobScanById,
  getUserJobScans,
} from '../services/jobScanService.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function analyzeJob(req, res) {
  const scan = await analyzeAndSaveJobScan(req.user.id, req.body);

  res
    .status(201)
    .json(new ApiResponse(201, 'Preliminary job risk analysis completed.', { scan }));
}

export async function getMyScans(req, res) {
  const query = req.validated?.query || {};
  const result = await getUserJobScans(req.user.id, query);

  res.status(200).json(new ApiResponse(200, 'Job scan history retrieved.', result));
}

export async function getScanById(req, res) {
  const { id } = req.validated.params;
  const scan = await getUserJobScanById(req.user.id, id);

  res.status(200).json(new ApiResponse(200, 'Job scan retrieved.', { scan }));
}

export async function deleteScan(req, res) {
  const { id } = req.validated.params;
  const result = await deleteUserJobScan(req.user.id, id);

  res.status(200).json(new ApiResponse(200, 'Job scan deleted.', result));
}
