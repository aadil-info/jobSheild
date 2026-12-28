import {
  deleteUserConversation,
  getUserConversationById,
  listUserConversations,
  sendCareerMessage,
} from '../services/careerService.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function handleChat(req, res) {
  const result = await sendCareerMessage(req.user.id, req.body);
  res.status(200).json(new ApiResponse(200, 'Response generated.', result));
}

export async function handleListConversations(req, res) {
  const query = req.validated?.query || {};
  const result = await listUserConversations(req.user.id, query);
  res.status(200).json(new ApiResponse(200, 'Conversations retrieved.', result));
}

export async function handleGetConversation(req, res) {
  const { id } = req.validated.params;
  const conversation = await getUserConversationById(req.user.id, id);
  res.status(200).json(new ApiResponse(200, 'Conversation retrieved.', { conversation }));
}

export async function handleDeleteConversation(req, res) {
  const { id } = req.validated.params;
  const result = await deleteUserConversation(req.user.id, id);
  res.status(200).json(new ApiResponse(200, 'Conversation deleted.', result));
}
