import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Plane,
  Hotel,
  Train,
  Bus,
  Car,
  Palmtree,
  Compass,
  ChevronDown,
  Menu,
  X,
  Sun,
  Moon,
  Briefcase,
  Headphones,
  ShoppingBag,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { TravexaLogo } from './TravexaLogo';
import { useAppStore } from '../store/useAppStore';

export const Navbar: React.FC = () => {
  const { user, logout, theme, toggleTheme, cart } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const navigate = useNavigate();

  const primaryLinks = [
    { to: '/flights', label: 'Flights', icon: Plane },
    { to: '/hotels', label: 'Hotels', icon: Hotel },
    { to: '/trains', label: 'Trains', icon: Train },
    { to: '/buses', label: 'Buses', icon: Bus },
    { to: '/cabs', label: 'Cabs', icon: Car },
    { to: '/packages', label: 'Holidays', icon: Palmtree },
    { to: '/activities', label: 'Activities', icon: Compass },
  ];

  const travelServiceLinks = [
    { to: '/trip-planner', label: 'Customized Trip Planner', desc: 'AI-assisted day-wise itinerary & budget' },
    { to: '/cruises', label: 'Cruise Booking', desc: 'Domestic & international ocean voyages' },
    { to: '/insurance', label: 'Travel Insurance', desc: 'Domestic & global medical/trip cover' },
    { to: '/visa-assistance', label: 'Visa & Passport Assistance', desc: 'Country checklists & guided filing' },
    { to: '/destinations', label: 'Destination Guides', desc: 'Travel blogs, tips & seasonal discovery' },
    { to: '/cabs?type=Airport+Transfers', label: 'Airport Transfers', desc: 'Private, shared & chauffeur pickups' },
  ];

  const isAdmin = user && ['super_admin', 'admin', 'booking_manager', 'customer_support', 'finance_manager', 'content_manager'].includes(user.role);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-slate-800 travexa-glass shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-2">
          <Link to="/" className="shrink-0" aria-label="TRAVEXA Home">
            <TravexaLogo size="sm" />
          </Link>

          {/* Desktop Primary Nav */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Primary Travel Modules">
            {primaryLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'text-slate-700 hover:text-blue-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 text-orange-500" />
                  {item.label}
                </NavLink>
              );
            })}

            {/* Travel Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setServicesOpen((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-sm font-medium text-slate-700 hover:text-blue-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Travel Services
                <ChevronDown className="h-4 w-4" />
              </button>
              {servicesOpen && (
                <div className="absolute left-0 top-full pt-1 w-80 z-50">
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-2">
                    {travelServiceLinks.map((s) => (
                      <Link
                        key={s.to}
                        to={s.to}
                        onClick={() => setServicesOpen(false)}
                        className="block rounded-xl px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">{s.label}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{s.desc}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              to="/dashboard/bookings"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Briefcase className="h-4 w-4 text-blue-600" />
              My Bookings
            </Link>

            <Link
              to="/support"
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Headphones className="h-4 w-4 text-orange-500" />
              Support
            </Link>

            {cart.length > 0 && (
              <Link
                to="/payment"
                className="relative inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 transition"
                title="View Multi-Component Trip Bundle"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{cart.length}</span>
              </Link>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light/Dark Theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {user ? (
              <div className="flex items-center gap-1.5">
                {isAdmin && (
                  <Link
                    to="/admin/dashboard"
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-navy-900 bg-[#0A192F] text-white text-xs font-semibold hover:bg-blue-800"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-orange-400" />
                    Admin
                  </Link>
                )}
                {user.role === 'travel_partner' && (
                  <Link
                    to="/partner/dashboard"
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    Partner
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 transition"
                >
                  <UserIcon className="h-4 w-4" />
                  <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  title="Logout"
                  className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#0A192F] to-[#1D4ED8] text-white text-xs sm:text-sm font-semibold hover:opacity-95 shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="xl:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              aria-label="Toggle Mobile Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Menu */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {primaryLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100"
                >
                  <Icon className="h-4 w-4 text-orange-500" />
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {travelServiceLinks.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {s.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
            <Link to="/dashboard/bookings" onClick={() => setMobileOpen(false)} className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-slate-800 text-xs font-semibold text-blue-700 dark:text-blue-300">
              My Bookings
            </Link>
            <Link to="/support" onClick={() => setMobileOpen(false)} className="px-3 py-1.5 rounded-lg bg-orange-50 dark:bg-slate-800 text-xs font-semibold text-orange-700 dark:text-orange-300">
              Customer Support
            </Link>
            <Link to="/partner/register" onClick={() => setMobileOpen(false)} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
              Partner Portal
            </Link>
            <Link to="/admin/login" onClick={() => setMobileOpen(false)} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
              Admin Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
