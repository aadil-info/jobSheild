import {
  analyzeAndSaveResume,
  deleteUserResume,
  getUserResumeById,
  getUserResumeHistory,
} from '../services/resumeService.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function analyzeResume(req, res) {
  const targetJobRole = req.body?.targetJobRole || '';
  const analysis = await analyzeAndSaveResume(req.user.id, req.file, targetJobRole);

  res
    .status(201)
    .json(new ApiResponse(201, 'Resume analysis completed.', { analysis }));
}

export async function getResumeHistory(req, res) {
  const query = req.validated?.query || {};
  const result = await getUserResumeHistory(req.user.id, query);

  res.status(200).json(new ApiResponse(200, 'Resume analysis history retrieved.', result));
}

export async function getResumeById(req, res) {
  const { id } = req.validated.params;
  const analysis = await getUserResumeById(req.user.id, id);

  res.status(200).json(new ApiResponse(200, 'Resume analysis retrieved.', { analysis }));
}

export async function deleteResume(req, res) {
  const { id } = req.validated.params;
  const result = await deleteUserResume(req.user.id, id);

  res.status(200).json(new ApiResponse(200, 'Resume analysis deleted.', result));
}
