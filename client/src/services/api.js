import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 10000,
});

API.interceptors.response.use(
  (res) => res.data,
  (err) => {
    console.error('API Error:', err.response?.data || err.message);
    return Promise.reject(err.response?.data || err);
  }
);

export const profileAPI = {
  get: () => API.get('/profile'),
  save: (data) => API.post('/profile', data),
  update: (data) => API.put('/profile', data),
};

export const periodsAPI = {
  getAll: () => API.get('/periods'),
  create: (data) => API.post('/periods', data),
  update: (id, data) => API.put(`/periods/${id}`, data),
  delete: (id) => API.delete(`/periods/${id}`),
};

export const moodsAPI = {
  getAll: () => API.get('/moods'),
  create: (data) => API.post('/moods', data),
  update: (id, data) => API.put(`/moods/${id}`, data),
  delete: (id) => API.delete(`/moods/${id}`),
};

export const symptomsAPI = {
  getAll: () => API.get('/symptoms'),
  create: (data) => API.post('/symptoms', data),
  update: (id, data) => API.put(`/symptoms/${id}`, data),
  delete: (id) => API.delete(`/symptoms/${id}`),
};

export const flowAPI = {
  getAll: () => API.get('/flow'),
  create: (data) => API.post('/flow', data),
  update: (id, data) => API.put(`/flow/${id}`, data),
  delete: (id) => API.delete(`/flow/${id}`),
};

export const journalAPI = {
  getAll: (search) => API.get('/journals', { params: search ? { search } : {} }),
  create: (data) => API.post('/journals', data),
  update: (id, data) => API.put(`/journals/${id}`, data),
  delete: (id) => API.delete(`/journals/${id}`),
};

export const analyticsAPI = {
  getSummary: () => API.get('/analytics'),
};
