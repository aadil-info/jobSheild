import { apiClient } from './apiClient.js';

export async function sendCareerMessageRequest({ message, conversationId = '', includeContext = true }) {
  const response = await apiClient.post(
    '/career/chat',
    {
      message,
      conversationId,
      includeContext,
    },
    { timeout: 45000 },
  );
  return response.data;
}

export async function getConversationsRequest(params = {}) {
  const response = await apiClient.get('/career/conversations', { params });
  return response.data;
}

export async function getConversationByIdRequest(id) {
  const response = await apiClient.get(`/career/conversations/${id}`);
  return response.data;
}

export async function deleteConversationRequest(id) {
  const response = await apiClient.delete(`/career/conversations/${id}`);
  return response.data;
}
