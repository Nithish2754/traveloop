import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('traveloop_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('traveloop_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (data) => API.post('/auth/login', data);
export const signup = (data) => API.post('/auth/signup', data);
export const getMe = () => API.get('/auth/me');

// Trips
export const getTrips = () => API.get('/trips');
export const getTrip = (id) => API.get(`/trips/${id}`);
export const getTripFull = (id) => API.get(`/trips/${id}/full`);
export const createTrip = (data) => API.post('/trips', data);
export const updateTrip = (id, data) => API.put(`/trips/${id}`, data);
export const deleteTrip = (id) => API.delete(`/trips/${id}`);

// Stops
export const getStops = (tripId) => API.get(`/stops/${tripId}`);
export const addStop = (data) => API.post('/stops', data);
export const updateStop = (id, data) => API.put(`/stops/${id}`, data);
export const deleteStop = (id) => API.delete(`/stops/${id}`);
export const reorderStops = (stops) => API.put('/stops/reorder/batch', { stops });
export const getStopActivities = (stopId) => API.get(`/stops/${stopId}/activities`);
export const addStopActivity = (stopId, data) => API.post(`/stops/${stopId}/activities`, data);
export const removeStopActivity = (saId) => API.delete(`/stops/activities/${saId}`);

// Cities
export const getCities = (params) => API.get('/cities', { params });
export const getPopularCities = () => API.get('/cities/popular');
export const getCity = (id) => API.get(`/cities/${id}`);

// Activities
export const getActivities = (params) => API.get('/activities', { params });

// Budget
export const getBudget = (tripId) => API.get(`/budgets/${tripId}`);
export const updateBudget = (tripId, data) => API.put(`/budgets/${tripId}`, data);

// Packing
export const getPackingItems = (tripId) => API.get(`/packing/${tripId}`);
export const addPackingItem = (tripId, data) => API.post(`/packing/${tripId}`, data);
export const updatePackingItem = (id, data) => API.put(`/packing/${id}`, data);
export const deletePackingItem = (id) => API.delete(`/packing/${id}`);
export const resetPacking = (tripId) => API.put(`/packing/${tripId}/reset`);

// Notes
export const getNotes = (tripId) => API.get(`/notes/${tripId}`);
export const createNote = (tripId, data) => API.post(`/notes/${tripId}`, data);
export const updateNote = (id, data) => API.put(`/notes/${id}`, data);
export const deleteNote = (id) => API.delete(`/notes/${id}`);

// User
export const updateUser = (data) => API.put('/users/me', data);
export const deleteAccount = () => API.delete('/users/me');

// Share
export const getSharedTrip = (token) => API.get(`/share/${token}`);
export const cloneTrip = (token) => API.post(`/share/${token}/clone`);

// Admin
export const getAdminStats = () => API.get('/admin/stats');

export default API;
