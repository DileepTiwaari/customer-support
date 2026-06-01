import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('voicebot_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      logout();
      window.dispatchEvent(new Event('voicebot:unauthorized'));
    }
    return Promise.reject(error);
  },
);

export async function login(email, password) {
  const { data } = await api.post('/api/auth/login', { email, password });
  localStorage.setItem('voicebot_token', data.access_token);
  localStorage.setItem('voicebot_user', JSON.stringify(data.user));
  return data;
}

export async function signup(name, email, password) {
  const { data } = await api.post('/api/auth/signup', { name, email, password });
  localStorage.setItem('voicebot_token', data.access_token);
  localStorage.setItem('voicebot_user', JSON.stringify(data.user));
  return data;
}

export function logout() {
  localStorage.removeItem('voicebot_token');
  localStorage.removeItem('voicebot_user');
}

export async function sendMessage(payload) {
  const { data } = await api.post('/api/conversation/message', payload);
  return data;
}

export async function getAnalytics() {
  const { data } = await api.get('/api/analytics/dashboard');
  return data;
}

export async function getTickets() {
  const { data } = await api.get('/api/tickets');
  return data.tickets;
}

export async function getDocuments() {
  const { data } = await api.get('/api/knowledge');
  return data.documents;
}

export async function uploadDocument(file) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/api/knowledge/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.document;
}
