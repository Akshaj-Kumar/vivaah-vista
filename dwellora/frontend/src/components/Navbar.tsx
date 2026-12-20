import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  Globe,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Search,
  Shield,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { t } from '../i18n/translations';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';
import { BrandLogo } from './BrandLogo';

const CITIES = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Pune', 'Chennai', 'Ahmedabad', 'Kolkata'];

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { user, selectedCity, setLocation, language, setLanguage, theme, toggleTheme, logout } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [detectingLoc, setDetectingLoc] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/services?search=${encodeURIComponent(searchTerm.trim())}`);
    setMobileMenuOpen(false);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) return;
    setDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setDetectingLoc(false);
      },
      () => {
        setDetectingLoc(false);
      },
      { timeout: 5000 }
    );
  };

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'provider'
      ? '/provider/dashboard'
      : user?.role === 'agency'
      ? '/agency/dashboard'
      : user?.role === 'corporate'
      ? '/corporate-solutions'
      : '/customer/dashboard';

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* 1. Premium announcement bar */}
      <div className="bg-[#101B2B] text-white text-xs py-2 px-4 border-b border-[#C8A56A]/25">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium tracking-wide flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-[#16A36A]" />
            <span>{t(language, 'announcement')}</span>
          </p>
          <div className="hidden sm:flex items-center gap-4 text-slate-300">
            <Link to="/security-services" className="hover:text-[#C8A56A] transition-colors flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-[#C8A56A]" /> PSARA Security
            </Link>
            <Link to="/corporate-solutions" className="hover:text-[#C8A56A] transition-colors flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-[#C8A56A]" /> Corporate B2B
            </Link>
            <Link to="/become-a-partner" className="hover:text-[#C8A56A] transition-colors">
              Partner With Us
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Modern navigation header */}
      <div className="bg-white/95 dark:bg-[#101B2B]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-3">
          {/* 3. DWELLORA logo & branding */}
          <Link to="/" className="shrink-0">
            <BrandLogo dark={theme === 'dark'} />
          </Link>

          {/* 4. Location selector + 5. Search bar (Desktop) */}
          <div className="hidden lg:flex items-center flex-1 max-w-2xl mx-4 bg-[#F5F6F8] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-1">
            <div className="flex items-center gap-1.5 px-3 border-r border-slate-300 dark:border-slate-700 shrink-0">
              <MapPin className="w-4 h-4 text-[#C8A56A]" />
              <select
                aria-label="Select City"
                value={selectedCity}
                onChange={(e) => setLocation(e.target.value)}
                className="bg-transparent text-sm font-semibold text-[#101B2B] dark:text-white focus:outline-none cursor-pointer pr-1"
              >
                {CITIES.map((city) => (
                  <option key={city} value={city} className="text-[#101B2B]">
                    {city}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleDetectLocation}
                title="Detect current location"
                className="text-[11px] text-slate-500 hover:text-[#101B2B] dark:hover:text-white"
              >
                {detectingLoc ? '...' : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
            <form onSubmit={handleSearch} className="flex-1 flex items-center">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t(language, 'searchPlaceholder')}
                className="w-full bg-transparent px-3 py-1.5 text-sm text-[#202938] dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#101B2B] hover:bg-[#1A2B44] text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-[#C8A56A]" /> Search
              </button>
            </form>
          </div>

          {/* Nav Links & Actions */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link to="/services" className="text-sm font-semibold text-[#202938] dark:text-slate-200 hover:text-[#C8A56A] transition-colors">
              Services
            </Link>
            <Link to="/property-management" className="text-sm font-semibold text-[#202938] dark:text-slate-200 hover:text-[#C8A56A] transition-colors">
              Property Care
            </Link>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1 hover:border-[#C8A56A] transition-colors cursor-pointer dark:text-slate-200"
              title="Switch Language (English / Hindi)"
            >
              <Globe className="w-3.5 h-3.5 text-[#C8A56A]" />
              {language === 'en' ? 'EN' : 'हिं'}
            </button>

            {/* Dark/Light Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark/Light Theme"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#C8A56A] transition-colors cursor-pointer dark:text-slate-200"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#C8A56A]" /> : <Moon className="w-4 h-4 text-[#101B2B]" />}
            </button>

            {/* 6. Login & Registration buttons or Account */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={dashboardPath}
                  className="px-3.5 py-2 rounded-xl bg-[#101B2B] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#1A2B44] transition-colors"
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#C8A56A]" />
                  {user.fullName.split(' ')[0]} ({user.role})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-red-600 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl border border-[#101B2B]/20 dark:border-slate-700 text-xs font-semibold text-[#101B2B] dark:text-white hover:border-[#C8A56A] transition-colors"
                >
                  {t(language, 'login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-[#C8A56A] hover:bg-[#B08B4F] text-[#101B2B] text-xs font-bold transition-colors shadow-sm"
                >
                  {t(language, 'register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 dark:text-white"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101B2B] px-4 py-4 space-y-3">
            <div className="flex items-center gap-2 bg-[#F5F6F8] dark:bg-slate-800 rounded-xl px-3 py-2">
              <MapPin className="w-4 h-4 text-[#C8A56A]" />
              <select
                value={selectedCity}
                onChange={(e) => setLocation(e.target.value)}
                className="bg-transparent text-sm font-semibold w-full dark:text-white focus:outline-none"
              >
                {CITIES.map((city) => (
                  <option key={city} value={city} className="text-[#101B2B]">
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search any service..."
                className="flex-1 bg-[#F5F6F8] dark:bg-slate-800 rounded-xl px-3 py-2 text-sm dark:text-white"
              />
              <button type="submit" className="bg-[#101B2B] text-white px-4 py-2 rounded-xl text-sm font-semibold">
                Go
              </button>
            </form>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium pt-1">
              <Link to="/services" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-[#F5F6F8] dark:bg-slate-800 dark:text-white">
                All Services
              </Link>
              <Link to="/security-services" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-[#F5F6F8] dark:bg-slate-800 dark:text-white">
                Security & Guards
              </Link>
              <Link to="/property-management" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-[#F5F6F8] dark:bg-slate-800 dark:text-white">
                Property Care
              </Link>
              <Link to="/corporate-solutions" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-[#F5F6F8] dark:bg-slate-800 dark:text-white">
                Corporate B2B
              </Link>
              <Link to="/become-a-partner" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-[#F5F6F8] dark:bg-slate-800 dark:text-white">
                Partner Portal
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-[#F5F6F8] dark:bg-slate-800 dark:text-white text-left flex items-center gap-2"
              >
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
            <div className="flex gap-2 pt-2">
              {user ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl bg-[#101B2B] text-white text-sm font-semibold"
                  >
                    Dashboard ({user.role})
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm dark:text-white"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold dark:text-white"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl bg-[#C8A56A] text-[#101B2B] text-sm font-bold"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
