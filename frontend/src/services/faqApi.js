import apiClient from './apiClient';

export const faqApi = {
  getFaqs: async (category = null, search = null) => {
    const params = {};
    if (category) params.category = category;
    if (search) params.search = search;
    const response = await apiClient.get('/faqs', { params });
    return response.data;
  },

  getFaq: async (id) => {
    const response = await apiClient.get(`/faqs/${id}`);
    return response.data;
  },

  createFaq: async (faqData) => {
    const response = await apiClient.post('/faqs', faqData);
    return response.data;
  },

  updateFaq: async (id, faqData) => {
    const response = await apiClient.put(`/faqs/${id}`, faqData);
    return response.data;
  },

  deleteFaq: async (id) => {
    await apiClient.delete(`/faqs/${id}`);
  },
};

