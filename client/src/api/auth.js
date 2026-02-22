import axiosInstance from './axios.js';

export const authAPI = {
  register: async (data) => {
    const res = await axiosInstance.post('/auth/register', data);
    return res.data;
  },
  login: async (data) => {
    const res = await axiosInstance.post('/auth/login', data);
    return res.data;
  },
  getProfile: async () => {
    const res = await axiosInstance.get('/auth/me');
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await axiosInstance.put('/auth/profile', data);
    return res.data;
  },
  forgotPassword: async (email) => {
    const res = await axiosInstance.post('/auth/forgot-password', { email });
    return res.data;
  },
  resetPassword: async (token, password) => {
    const res = await axiosInstance.post(`/auth/reset-password/${token}`, { password });
    return res.data;
  },
};
