import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add a request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle auth errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      // Redirect to login if not already there and not trying to login/signup
      if (
        window.location.pathname !== '/login' &&
        window.location.pathname !== '/signup' &&
        !error.config.url.includes('/auth/me') // don't redirect if just checking initial auth
      ) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const getBaseUrl = () => {
    return API_URL.replace('/api', '');
};

export default api;
