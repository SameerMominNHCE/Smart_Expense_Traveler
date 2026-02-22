import { createContext, useContext, useState, useCallback } from 'react';
import { tripsAPI } from '../api/trips.js';
import toast from 'react-hot-toast';

const TripContext = createContext(null);

export const TripProvider = ({ children }) => {
  const [trips, setTrips] = useState([]);
  const [currentTrip, setCurrentTrip] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchTrips = useCallback(async (params) => {
    setLoading(true);
    try {
      const data = await tripsAPI.getTrips(params);
      setTrips(data.trips);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch trips');
    } finally {
      setLoading(false);
    }
  }, []);

  const createTrip = async (tripData) => {
    const data = await tripsAPI.createTrip(tripData);
    setTrips((prev) => [data.trip, ...prev]);
    toast.success('Trip created successfully!');
    return data.trip;
  };

  const updateTrip = async (id, tripData) => {
    const data = await tripsAPI.updateTrip(id, tripData);
    setTrips((prev) => prev.map((t) => (t._id === id ? data.trip : t)));
    if (currentTrip?._id === id) setCurrentTrip(data.trip);
    toast.success('Trip updated successfully!');
    return data.trip;
  };

  const deleteTrip = async (id) => {
    await tripsAPI.deleteTrip(id);
    setTrips((prev) => prev.filter((t) => t._id !== id));
    toast.success('Trip deleted successfully!');
  };

  const fetchTripById = async (id) => {
    setLoading(true);
    try {
      const data = await tripsAPI.getTripById(id);
      setCurrentTrip(data.trip);
      return data.trip;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch trip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TripContext.Provider
      value={{ trips, currentTrip, loading, fetchTrips, createTrip, updateTrip, deleteTrip, fetchTripById, setCurrentTrip }}
    >
      {children}
    </TripContext.Provider>
  );
};

export const useTrips = () => {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrips must be used within TripProvider');
  return ctx;
};
