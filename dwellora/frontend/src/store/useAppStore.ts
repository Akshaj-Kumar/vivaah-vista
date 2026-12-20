import { create } from 'zustand';
import { SupportedLang } from '../i18n/translations';

export interface AuthUser {
  id: string;
  _id?: string;
  fullName: string;
  email: string;
  mobile: string;
  role: 'customer' | 'provider' | 'agency' | 'corporate' | 'admin';
  isMobileVerified?: boolean;
  referralCode?: string;
}

interface AppState {
  user: AuthUser | null;
  selectedCity: string;
  selectedPinCode: string;
  language: SupportedLang;
  theme: 'light' | 'dark';
  setUser: (user: AuthUser | null) => void;
  setLocation: (city: string, pinCode?: string) => void;
  setLanguage: (lang: SupportedLang) => void;
  toggleTheme: () => void;
  logout: () => void;
}

const storedUser = (() => {
  try {
    const raw = localStorage.getItem('dwellora_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

const storedTheme = (localStorage.getItem('dwellora_theme') as 'light' | 'dark') || 'light';
if (storedTheme === 'dark') {
  document.documentElement.classList.add('dark');
}

export const useAppStore = create<AppState>((set) => ({
  user: storedUser,
  selectedCity: localStorage.getItem('dwellora_city') || 'Bengaluru',
  selectedPinCode: localStorage.getItem('dwellora_pincode') || '560034',
  language: (localStorage.getItem('dwellora_lang') as SupportedLang) || 'en',
  theme: storedTheme,

  setUser: (user) => {
    if (user) localStorage.setItem('dwellora_user', JSON.stringify(user));
    else localStorage.removeItem('dwellora_user');
    set({ user });
  },

  setLocation: (city, pinCode) => {
    localStorage.setItem('dwellora_city', city);
    if (pinCode !== undefined) localStorage.setItem('dwellora_pincode', pinCode);
    set((s) => ({ selectedCity: city, selectedPinCode: pinCode ?? s.selectedPinCode }));
  },

  setLanguage: (language) => {
    localStorage.setItem('dwellora_lang', language);
    set({ language });
  },

  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('dwellora_theme', next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return { theme: next };
    }),

  logout: () => {
    localStorage.removeItem('dwellora_user');
    localStorage.removeItem('dwellora_access_token');
    localStorage.removeItem('dwellora_refresh_token');
    set({ user: null });
  },
}));
