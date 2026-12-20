import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dwellora_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry && !original?.url?.includes('/auth/refresh')) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('dwellora_refresh_token');
        if (refreshToken) {
          const res = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken }, { withCredentials: true });
          if (res.data?.accessToken) {
            localStorage.setItem('dwellora_access_token', res.data.accessToken);
            original.headers.Authorization = `Bearer ${res.data.accessToken}`;
            return api(original);
          }
        }
      } catch {
        localStorage.removeItem('dwellora_access_token');
        localStorage.removeItem('dwellora_refresh_token');
      }
    }
    return Promise.reject(error);
  }
);
