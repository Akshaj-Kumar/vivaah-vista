import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vv_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('vv_token');
      localStorage.removeItem('vv_user');
    }
    return Promise.reject(err);
  }
);

export const formatINR = (num) => {
  if (num === null || num === undefined || Number.isNaN(Number(num))) return 'Request Quote';
  return `₹${Number(num).toLocaleString('en-IN')}`;
};

export const VERIFICATION_LABELS = {
  verified_partner: { label: 'Verified Partner', badge: 'bg-emerald-900/10 text-emerald-900 border-emerald-700/30' },
  independently_listed: { label: 'Independently Listed', badge: 'bg-amber-900/10 text-amber-900 border-amber-700/30' },
  sample_demo: { label: 'Sample / Demo Listing', badge: 'bg-stone-200 text-stone-700 border-stone-400/50' },
  coming_soon: { label: 'Coming Soon', badge: 'bg-purple-900/10 text-purple-900 border-purple-700/30' },
  pending_verification: { label: 'Pending Verification', badge: 'bg-orange-100 text-orange-800 border-orange-300' },
};

export default api;
