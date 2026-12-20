import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('travexa_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry) {
      const refreshToken = localStorage.getItem('travexa_refresh_token');
      if (refreshToken) {
        original._retry = true;
        try {
          const { data } = await axios.post('/api/auth/refresh', { refreshToken });
          const newToken = data.data?.accessToken;
          if (newToken) {
            localStorage.setItem('travexa_access_token', newToken);
            original.headers.Authorization = `Bearer ${newToken}`;
            return api(original);
          }
        } catch {
          localStorage.removeItem('travexa_access_token');
          localStorage.removeItem('travexa_refresh_token');
        }
      }
    }
    return Promise.reject(error);
  }
);

export const formatINR = (amount: number): string => {
  return `₹${Math.round(amount || 0).toLocaleString('en-IN')}`;
};
