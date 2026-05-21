import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  ?? (import.meta.env.DEV ? '' : 'http://localhost:5000');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export async function getSyncAll() {
  const response = await api.get('/api/sync/all');
  return response.data;
}

/** Image-only: photo → auto crop + disease + all diseases for that crop */
export async function predictFromImage({ imageFile, language }) {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('language', language || 'en');

  const response = await api.post('/api/predict', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function createPrediction(payload) {
  const response = await api.post('/api/predictions', payload);
  return response.data;
}

export default api;
