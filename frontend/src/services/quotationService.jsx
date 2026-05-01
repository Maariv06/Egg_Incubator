import axios from 'axios';

const API_URL = 'http://localhost:5000/api/quotations';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'x-auth-token': token,
    'Content-Type': 'application/json'
  };
};

export const quotationService = {
  // Get all quotations
  getAllQuotations: async () => {
    try {
      const response = await axios.get(API_URL, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get single quotation
  getQuotation: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Create quotation
  createQuotation: async (quotationData) => {
    try {
      const response = await axios.post(API_URL, quotationData, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update quotation
  updateQuotation: async (id, quotationData) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, quotationData, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Delete quotation
  deleteQuotation: async (id) => {
    try {
      const response = await axios.delete(`${API_URL}/${id}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Convert to order
  convertToOrder: async (id) => {
    try {
      const response = await axios.post(`${API_URL}/${id}/convert-to-order`, {}, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};