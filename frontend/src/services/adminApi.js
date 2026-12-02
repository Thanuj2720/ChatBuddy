import apiClient from './apiClient';

export const adminApi = {
  getAnalytics: async () => {
    const response = await apiClient.get('/admin/analytics');
    return response.data;
  },

  getEscalations: async (statusFilter = null) => {
    const params = statusFilter ? { status_filter: statusFilter } : {};
    const response = await apiClient.get('/admin/escalations', { params });
    return response.data;
  },

  updateEscalation: async (escalationId, status, notes = null) => {
    const response = await apiClient.put(`/admin/escalations/${escalationId}`, {
      status,
      notes,
    });
    return response.data;
  },

  getUsers: async () => {
    const response = await apiClient.get('/admin/users');
    return response.data;
  },

  getIntents: async () => {
    const response = await apiClient.get('/intents');
    return response.data;
  },

  createIntent: async (data) => {
    const response = await apiClient.post('/intents', data);
    return response.data;
  },

  updateIntent: async (id, data) => {
    const response = await apiClient.put(`/intents/${id}`, data);
    return response.data;
  },

  deleteIntent: async (id) => {
    await apiClient.delete(`/intents/${id}`);
  },

  testIntentQuery: async (query) => {
    const response = await apiClient.post('/intents/test', { query });
    return response.data;
  },
};

