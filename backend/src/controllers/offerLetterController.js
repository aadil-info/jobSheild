import {
  analyzeAndSaveOfferLetter,
  deleteUserOffer,
  getUserOfferById,
  getUserOfferHistory,
} from '../services/offerLetterService.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function analyzeOfferLetter(req, res) {
  const analysis = await analyzeAndSaveOfferLetter(req.user.id, req.file, req.body);

  res
    .status(201)
    .json(new ApiResponse(201, 'Preliminary offer letter assessment completed.', { analysis }));
}

export async function getOfferHistory(req, res) {
  const query = req.validated?.query || {};
  const result = await getUserOfferHistory(req.user.id, query);

  res.status(200).json(new ApiResponse(200, 'Offer letter history retrieved.', result));
}

export async function getOfferById(req, res) {
  const { id } = req.validated.params;
  const analysis = await getUserOfferById(req.user.id, id);

  res.status(200).json(new ApiResponse(200, 'Offer letter analysis retrieved.', { analysis }));
}

export async function deleteOffer(req, res) {
  const { id } = req.validated.params;
  const result = await deleteUserOffer(req.user.id, id);

  res.status(200).json(new ApiResponse(200, 'Offer letter analysis deleted.', result));
}
