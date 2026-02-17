import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Programs API
export const programsAPI = {
  getAll: () => api.get('/programs'),
  getById: (id) => api.get(`/programs/${id}`),
};

// Memberships API
export const membershipsAPI = {
  enroll: (data) => api.post('/memberships', data),
  getMy: () => api.get('/memberships'),
};

// Contact API
export const contactAPI = {
  submit: (data) => api.post('/contact', data),
};

// Stats API
export const statsAPI = {
  get: () => api.get('/stats'),
};

export default api;
