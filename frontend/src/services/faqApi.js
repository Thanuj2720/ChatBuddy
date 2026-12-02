import apiClient from './apiClient';

export const faqApi = {
  getFaqs: async (category = null, search = null) => {
    const params = {};
    if (category) params.category = category;
    if (search) params.search = search;
    const response = await apiClient.get('/api/faqs', { params });
    return response.data;
  },

  getFaq: async (id) => {
    const response = await apiClient.get(`/api/faqs/${id}`);
    return response.data;
  },

  createFaq: async (faqData) => {
    const response = await apiClient.post('/api/faqs', faqData);
    return response.data;
  },

  updateFaq: async (id, faqData) => {
    const response = await apiClient.put(`/api/faqs/${id}`, faqData);
    return response.data;
  },

  deleteFaq: async (id) => {
    await apiClient.delete(`/api/faqs/${id}`);
  },
};

