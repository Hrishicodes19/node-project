import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const stored = localStorage.getItem('auth_token');
    if (stored) {
      const token = atob(stored);
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API methods
export const authApi = {
  login: (email: string, password: string) => {
    return api.post('/auth/login', { email, password });
  }
};

export const screensApi = {
  getScreens: (params: { search?: string; page?: number; limit?: number }) => {
    return api.get('/screens', { params });
  },
  toggleScreen: (id: string) => {
    return api.put(`/screens/${id}`);
  }
};

export const playlistsApi = {
  getPlaylists: (params: { search?: string; page?: number; limit?: number }) => {
    return api.get('/playlists', { params });
  },
  createPlaylist: (data: { name: string; itemUrls?: string[] }) => {
    return api.post('/playlists', data);
  }
};

export default api;

