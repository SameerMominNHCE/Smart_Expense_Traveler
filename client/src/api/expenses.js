import axiosInstance from './axios.js';

export const expensesAPI = {
  addExpense: async (data) => {
    const res = await axiosInstance.post('/expenses', data);
    return res.data;
  },
  getExpensesByTrip: async (tripId) => {
    const res = await axiosInstance.get(`/expenses/trip/${tripId}`);
    return res.data;
  },
  getExpenseAnalytics: async (tripId) => {
    const res = await axiosInstance.get(`/expenses/analytics/${tripId}`);
    return res.data;
  },
  updateExpense: async (id, data) => {
    const res = await axiosInstance.put(`/expenses/${id}`, data);
    return res.data;
  },
  deleteExpense: async (id) => {
    const res = await axiosInstance.delete(`/expenses/${id}`);
    return res.data;
  },
};
