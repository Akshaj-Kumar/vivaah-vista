import { create } from 'zustand';
import { User, TripCartItem, ToastMessage } from '../types';
import { api } from '../lib/api';

interface AppState {
  user: User | null;
  authLoading: boolean;
  theme: 'light' | 'dark';
  cart: TripCartItem[];
  toasts: ToastMessage[];
  setAuth: (user: User | null, accessToken?: string, refreshToken?: string) => void;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  toggleTheme: () => void;
  addToCart: (item: TripCartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  notify: (text: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const savedTheme = (localStorage.getItem('travexa_theme') as 'light' | 'dark') || 'light';
if (savedTheme === 'dark') {
  document.documentElement.classList.add('dark');
}

const savedCart = (() => {
  try {
    return JSON.parse(localStorage.getItem('travexa_cart') || '[]') as TripCartItem[];
  } catch {
    return [];
  }
})();

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  authLoading: true,
  theme: savedTheme,
  cart: savedCart,
  toasts: [],

  setAuth: (user, accessToken, refreshToken) => {
    if (accessToken) localStorage.setItem('travexa_access_token', accessToken);
    if (refreshToken) localStorage.setItem('travexa_refresh_token', refreshToken);
    set({ user, authLoading: false });
  },

  logout: async () => {
    try {
      const refreshToken = localStorage.getItem('travexa_refresh_token');
      await api.post('/auth/logout', { refreshToken });
    } catch {
      // ignore
    }
    localStorage.removeItem('travexa_access_token');
    localStorage.removeItem('travexa_refresh_token');
    set({ user: null });
    get().notify('Signed out of TRAVEXA.', 'info');
  },

  fetchMe: async () => {
    const token = localStorage.getItem('travexa_access_token');
    if (!token) {
      set({ authLoading: false });
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      const u = data.data?.user;
      if (u) {
        set({ user: { ...u, id: u._id || u.id }, authLoading: false });
      } else {
        set({ user: null, authLoading: false });
      }
    } catch {
      set({ user: null, authLoading: false });
    }
  },

  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('travexa_theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    set({ theme: next });
  },

  addToCart: (item) => {
    const updated = [...get().cart.filter((c) => c.id !== item.id), item];
    localStorage.setItem('travexa_cart', JSON.stringify(updated));
    set({ cart: updated });
    get().notify(`Added "${item.title}" to your TRAVEXA Trip Bundle.`, 'success');
  },

  removeFromCart: (id) => {
    const updated = get().cart.filter((c) => c.id !== id);
    localStorage.setItem('travexa_cart', JSON.stringify(updated));
    set({ cart: updated });
  },

  clearCart: () => {
    localStorage.removeItem('travexa_cart');
    set({ cart: [] });
  },

  notify: (text, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    set({ toasts: [...get().toasts, { id, type, text }] });
    setTimeout(() => {
      get().dismissToast(id);
    }, 4500);
  },

  dismissToast: (id) => {
    set({ toasts: get().toasts.filter((t) => t.id !== id) });
  },
}));
