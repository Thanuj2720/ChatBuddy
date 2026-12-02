import apiClient from './apiClient';

export const chatApi = {
  sendMessage: async (message, conversationId = null) => {
    const payload = {
      message,
      ...(conversationId ? { conversation_id: conversationId } : {}),
    };
    const response = await apiClient.post('/api/chat/message', payload);
    return response.data;
  },

  getConversations: async () => {
    const response = await apiClient.get('/api/chat/conversations');
    return response.data;
  },

  getConversation: async (conversationId) => {
    const response = await apiClient.get(`/api/chat/conversations/${conversationId}`);
    return response.data;
  },

  deleteConversation: async (conversationId) => {
    await apiClient.delete(`/api/chat/conversations/${conversationId}`);
  },

  escalate: async (conversationId, reason, notes = null) => {
    const response = await apiClient.post('/api/chat/escalate', {
      conversation_id: conversationId,
      reason,
      notes,
    });
    return response.data;
  },
};

