import apiClient from './apiClient';

export const chatApi = {
  sendMessage: async (message, conversationId = null) => {
    const payload = {
      message,
      ...(conversationId ? { conversation_id: conversationId } : {}),
    };
    const response = await apiClient.post('/chat/message', payload);
    return response.data;
  },

  getConversations: async () => {
    const response = await apiClient.get('/chat/conversations');
    return response.data;
  },

  getConversation: async (conversationId) => {
    const response = await apiClient.get(`/chat/conversations/${conversationId}`);
    return response.data;
  },

  deleteConversation: async (conversationId) => {
    await apiClient.delete(`/chat/conversations/${conversationId}`);
  },

  escalate: async (conversationId, reason, notes = null) => {
    const response = await apiClient.post('/chat/escalate', {
      conversation_id: conversationId,
      reason,
      notes,
    });
    return response.data;
  },
};

