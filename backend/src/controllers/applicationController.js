import {
  createApplication,
  deleteApplication,
  getApplicationById,
  listApplications,
  updateApplication,
} from '../services/applicationService.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function handleCreateApplication(req, res) {
  const application = await createApplication(req.user.id, req.body);
  res
    .status(201)
    .json(new ApiResponse(201, 'Application added successfully.', { application }));
}

export async function handleListApplications(req, res) {
  const query = req.validated?.query || {};
  const result = await listApplications(req.user.id, query);
  res.status(200).json(new ApiResponse(200, 'Applications retrieved.', result));
}

export async function handleGetApplication(req, res) {
  const { id } = req.validated.params;
  const application = await getApplicationById(req.user.id, id);
  res.status(200).json(new ApiResponse(200, 'Application retrieved.', { application }));
}

export async function handleUpdateApplication(req, res) {
  const { id } = req.validated.params;
  const application = await updateApplication(req.user.id, id, req.body);
  res
    .status(200)
    .json(new ApiResponse(200, 'Application updated successfully.', { application }));
}

export async function handleDeleteApplication(req, res) {
  const { id } = req.validated.params;
  const result = await deleteApplication(req.user.id, id);
  res.status(200).json(new ApiResponse(200, 'Application deleted successfully.', result));
}
