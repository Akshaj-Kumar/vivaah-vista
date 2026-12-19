import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  Crown,
  Menu,
  X,
  MapPin,
  Building2,
  Sparkles,
  Users,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  BookOpen,
} from 'lucide-react';

export default function MainLayout({ children }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'vendor'
      ? '/dashboard/vendor'
      : user?.role === 'planner'
      ? '/dashboard/planner'
      : '/dashboard/customer';

  const navLinks = [
    { to: '/destinations', label: 'India Map & Destinations', icon: MapPin },
    { to: '/packages', label: 'Packages (20+)', icon: Crown },
    { to: '/venues', label: 'Venues', icon: Building2 },
    { to: '/vendors', label: 'Vendors', icon: Users },
    { to: '/builder', label: 'Wedding Studio', icon: Sparkles },
    { to: '/inspiration', label: 'Journal', icon: BookOpen },
  ];

  const handleWhatsAppEnquiry = () => {
    const text = encodeURIComponent(
      'Namaste VIVAAH VISTA Concierge! I would like assistance planning a destination wedding in India.'
    );
    window.open(`https://wa.me/919810000001?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#161412]">
      {/* Top Heritage Bar */}
      <div className="bg-[#3B071C] text-[#FAF6EE] text-xs py-2 px-4 border-b border-[#D4AF37]/30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="tracking-wide">
            <span className="text-[#D4AF37] font-semibold">VIVAAH VISTA</span> — Covering All 28 Indian States & 8 Union Territories • Transparent Dynamic Quotations
          </p>
          <div className="flex items-center gap-4">
            <button
              onClick={handleWhatsAppEnquiry}
              className="inline-flex items-center gap-1.5 text-[#E7C96B] hover:text-white transition cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Concierge
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF6EE]/95 backdrop-blur-md border-b border-[#D4AF37]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-full luxury-gradient flex items-center justify-center border border-[#D4AF37] shadow-md group-hover:scale-105 transition">
              <Crown className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
              <span className="font-editorial text-xl sm:text-2xl font-bold tracking-wider text-[#4A0E1C] block leading-none">
                VIVAAH VISTA
              </span>
              <span className="text-[10px] tracking-[0.22em] uppercase text-[#8A6D1B] font-semibold">
                Every City. Every Dream.
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-sm font-medium text-[#292524] hover:text-[#5B0E2D] transition relative py-1"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Auth / Portal Actions */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#5B0E2D] text-[#FAF6EE] text-sm font-medium hover:bg-[#3B071C] transition"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#D4AF37]" />
                  <span>{user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal</span>
                </Link>
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  title="Sign out"
                  className="p-2 rounded-full border border-[#D4AF37]/40 text-[#4A0E1C] hover:bg-[#F3EBD8] transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="px-4 py-2 text-sm font-semibold text-[#5B0E2D] hover:text-[#3B071C] transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/builder"
                  className="px-5 py-2.5 rounded-full gold-shimmer text-[#161412] text-sm font-bold shadow-sm hover:opacity-95 transition"
                >
                  Plan Your Wedding
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg border border-[#D4AF37]/40 text-[#4A0E1C]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden bg-[#FAF6EE] border-b border-[#D4AF37]/30 overflow-hidden"
            >
              <div className="px-4 py-4 space-y-2">
                {navLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#161412] hover:bg-[#F3EBD8]"
                    >
                      <Icon className="w-4 h-4 text-[#5B0E2D]" />
                      {item.label}
                    </Link>
                  );
                })}
                <div className="pt-3 border-t border-[#D4AF37]/20 flex flex-col gap-2">
                  {user ? (
                    <>
                      <Link
                        to={dashboardPath}
                        onClick={() => setMobileOpen(false)}
                        className="w-full text-center py-2.5 rounded-full bg-[#5B0E2D] text-white text-sm font-semibold"
                      >
                        Open {user.role} Portal ({user.name})
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          setMobileOpen(false);
                          navigate('/');
                        }}
                        className="w-full py-2 rounded-full border border-[#5B0E2D]/30 text-sm text-[#5B0E2D]"
                      >
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/auth"
                        onClick={() => setMobileOpen(false)}
                        className="w-full text-center py-2.5 rounded-full border border-[#5B0E2D] text-[#5B0E2D] text-sm font-semibold"
                      >
                        Sign In / Register
                      </Link>
                      <Link
                        to="/builder"
                        onClick={() => setMobileOpen(false)}
                        className="w-full text-center py-2.5 rounded-full gold-shimmer text-[#161412] text-sm font-bold"
                      >
                        Build Your Wedding
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#161412] text-[#FAF6EE] border-t-2 border-[#D4AF37]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-3">
              <Crown className="w-6 h-6 text-[#D4AF37]" />
              <span className="font-editorial text-2xl font-bold text-[#D4AF37]">VIVAAH VISTA</span>
            </div>
            <p className="text-xs uppercase tracking-widest text-[#C9A227] mb-3">
              Every City. Every Dream. Every Celebration.
            </p>
            <p className="text-sm text-stone-300 leading-relaxed">
              India’s complete destination wedding planning, discovery, custom package, and booking marketplace covering all 28 States & 8 Union Territories.
            </p>
          </div>

          <div>
            <h4 className="font-editorial text-lg text-[#D4AF37] mb-3">Iconic Hubs</h4>
            <ul className="space-y-2 text-sm text-stone-300">
              <li><Link to="/destinations/rajasthan/udaipur" className="hover:text-[#D4AF37]">Udaipur, Rajasthan</Link></li>
              <li><Link to="/destinations/goa/north-goa" className="hover:text-[#D4AF37]">North Goa Beaches</Link></li>
              <li><Link to="/destinations/uttar-pradesh/mathura" className="hover:text-[#D4AF37]">Mathura, Uttar Pradesh</Link></li>
              <li><Link to="/destinations/uttarakhand/mussoorie" className="hover:text-[#D4AF37]">Mussoorie, Uttarakhand</Link></li>
              <li><Link to="/destinations/kerala/kumarakom" className="hover:text-[#D4AF37]">Kumarakom, Kerala</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-editorial text-lg text-[#D4AF37] mb-3">Marketplace</h4>
            <ul className="space-y-2 text-sm text-stone-300">
              <li><Link to="/destinations" className="hover:text-[#D4AF37]">All 36 States & UTs Directory</Link></li>
              <li><Link to="/venues" className="hover:text-[#D4AF37]">Palace & Resort Venues</Link></li>
              <li><Link to="/vendors" className="hover:text-[#D4AF37]">22-Category Vendor Guild</Link></li>
              <li><Link to="/builder" className="hover:text-[#D4AF37]">Build Your Own Wedding</Link></li>
              <li><Link to="/inspiration" className="hover:text-[#D4AF37]">Editorial Blog & FAQs</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-editorial text-lg text-[#D4AF37] mb-3">Transparency & Safety</h4>
            <p className="text-xs text-stone-400 leading-relaxed mb-3">
              Every venue & vendor clearly displays its status (Verified Partner, Independently Listed, Sample/Demo, or Coming Soon). Unpriced items display “Request Quote”.
            </p>
            <p className="text-xs text-stone-400 leading-relaxed">
              Fireworks & aerial effects require PESO/DGCA licenses and local authority NOC. Payments operate via Razorpay Test Mode with server-side HMAC verification.
            </p>
          </div>
        </div>
        <div className="border-t border-stone-800 py-5 px-4 text-center text-xs text-stone-400">
          © {new Date().getFullYear()} VIVAAH VISTA Marketplace. Built for All-India Destination Weddings.
        </div>
      </footer>
    </div>
  );
}
