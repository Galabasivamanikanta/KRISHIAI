import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const api = axios.create({ baseURL: API_BASE_URL });

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export async function getCrops() {
  const response = await api.get('/api/crops');
  return response.data;
}

export async function getCropById(id) {
  const response = await api.get(`/api/crops/${id}`);
  return response.data;
}

export async function getDiseases() {
  const response = await api.get('/api/diseases');
  return response.data;
}

export async function getDiseaseById(id) {
  const response = await api.get(`/api/diseases/${id}`);
  return response.data;
}

export async function getPesticides() {
  const response = await api.get('/api/pesticides');
  return response.data;
}

export async function getSyncAll() {
  const response = await api.get('/api/sync/all');
  return response.data;
}

export async function getMyPredictions() {
  const response = await api.get('/api/users/me/predictions');
  return response.data;
}

export async function createPrediction(payload) {
  const response = await api.post('/api/predictions', payload);
  return response.data;
}

export async function login(phone, password) {
  const response = await api.post('/api/auth/login', { phone, password });
  setAuthToken(response.data.token);
  return response.data;
}


export async function register(userData) {
  const response = await api.post('/api/auth/register', userData);
  setAuthToken(response.data.token);
  return response.data;
}

export async function getMe() {
  const response = await api.get('/api/auth/me');
  return response.data;
}

export async function predictDiseaseFastAPI(imageFile) {
  const formData = new FormData();
  formData.append('file', imageFile);
  // Pointing to the FastAPI backend running on port 8000
  const response = await axios.post('http://localhost:8000/predict', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    }
  });
  return response.data;
}
