import apiClient from './apiClient';

export const knowledgeApi = {
  getStatus: async () => {
    const response = await apiClient.get('/knowledge/status');
    return response.data;
  },

  getDocuments: async () => {
    const response = await apiClient.get('/knowledge/documents');
    return response.data;
  },

  uploadFile: async (file, title = '') => {
    const formData = new FormData();
    formData.append('file', file);
    if (title) {
      formData.append('title', title);
    }
    const response = await apiClient.post('/knowledge/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  ingestUrl: async (url, title = '') => {
    const response = await apiClient.post('/knowledge/url', {
      url,
      title: title || null,
    });
    return response.data;
  },

  ingestText: async (title, content) => {
    const response = await apiClient.post('/knowledge/text', { title, content });
    return response.data;
  },

  deleteDocument: async (docId) => {
    await apiClient.delete(`/knowledge/documents/${docId}`);
  },

  updateLlmConfig: async (payload) => {
    const response = await apiClient.post('/knowledge/llm-config', payload);
    return response.data;
  },

  testLlmConnection: async () => {
    const response = await apiClient.post('/knowledge/llm-test');
    return response.data;
  },
};
