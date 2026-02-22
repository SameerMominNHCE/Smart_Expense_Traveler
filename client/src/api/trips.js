import axiosInstance from './axios.js';

export const tripsAPI = {
  getTrips: async (params) => {
    const res = await axiosInstance.get('/trips', { params });
    return res.data;
  },
  getTripById: async (id) => {
    const res = await axiosInstance.get(`/trips/${id}`);
    return res.data;
  },
  createTrip: async (data) => {
    const res = await axiosInstance.post('/trips', data);
    return res.data;
  },
  updateTrip: async (id, data) => {
    const res = await axiosInstance.put(`/trips/${id}`, data);
    return res.data;
  },
  deleteTrip: async (id) => {
    const res = await axiosInstance.delete(`/trips/${id}`);
    return res.data;
  },
  getTripStats: async () => {
    const res = await axiosInstance.get('/trips/stats');
    return res.data;
  },
  generateItinerary: async (data) => {
    const res = await axiosInstance.post('/ai/itinerary', data);
    return res.data;
  },
};
