import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api, { formatINR } from '../services/api';
import IndiaInteractiveMap from '../components/IndiaInteractiveMap';
import VerificationBadge from '../components/VerificationBadge';
import {
  MapPin,
  Search,
  Sparkles,
  Crown,
  Calendar,
  Users,
  ShieldCheck,
  ArrowRight,
  Compass,
  Check,
  Building2,
} from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const [states, setStates] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [venues, setVenues] = useState([]);
  const [packages, setPackages] = useState([]);
  const [events, setEvents] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [quickCity, setQuickCity] = useState('');
  const [quickGuests, setQuickGuests] = useState('250');
  const [quickDate, setQuickDate] = useState('');

  const [selectedStateOnMap, setSelectedStateOnMap] = useState('');
  const [packageFilter, setPackageFilter] = useState('All');

  useEffect(() => {
    Promise.all([
      api.get('/geo/states'),
      api.get('/geo/destinations'),
      api.get('/marketplace/venues'),
      api.get('/marketplace/packages'),
      api.get('/marketplace/events'),
      api.get('/marketplace/content?type=blog'),
    ])
      .then(([st, dst, ven, pkg, evt, blg]) => {
        setStates(st.data.data || []);
        setDestinations(dst.data.data || []);
        setVenues((ven.data.data || []).slice(0, 9));
        setPackages(pkg.data.data || []);
        setEvents(evt.data.data || []);
        setBlogs(blg.data.data || []);
      })
      .catch(console.error);
  }, []);

  const handleQuickPlan = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickCity) params.set('city', quickCity);
    if (quickGuests) params.set('guests', quickGuests);
    if (quickDate) params.set('date', quickDate);
    navigate(`/builder?${params.toString()}`);
  };

  return (
    <div>
      {/* 1. CINEMATIC LUXURY HERO */}
      <section className="relative min-h-[84vh] flex items-center overflow-hidden bg-[#161412]">
        <img
          src="/images/hero-palace.jpg"
          alt="Royal Indian Destination Wedding Palace Courtyard at Twilight"
          className="absolute inset-0 w-full h-full object-cover opacity-65 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#161412]/90 via-[#3B071C]/65 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-[#D4AF37]/50 text-[#E7C96B] text-xs font-semibold uppercase tracking-[0.2em]">
              <Crown className="w-3.5 h-3.5" />
              India’s Complete Destination Wedding Marketplace
            </div>

            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-bold text-[#FAF6EE] leading-[1.08]">
              Every City. Every Dream.{' '}
              <span className="text-[#D4AF37] italic font-normal">Every Celebration.</span>
            </h1>

            <p className="text-base sm:text-lg text-stone-200 max-w-2xl leading-relaxed">
              Plan an unforgettable Indian wedding across <strong>all 28 States & 8 Union Territories</strong>.
              Select your city, palace or resort, 16 bespoke ceremonies, custom decor, gourmet menus,
              and calculate a live decimal-safe quotation in minutes.
            </p>

            {/* Quick Search / Launch Bar */}
            <form
              onSubmit={handleQuickPlan}
              className="bg-[#FAF6EE]/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl shadow-2xl border border-[#D4AF37]/50 grid grid-cols-1 sm:grid-cols-4 gap-3 text-[#161412]"
            >
              <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-stone-200">
                <MapPin className="w-4 h-4 text-[#5B0E2D] shrink-0" />
                <input
                  type="text"
                  value={quickCity}
                  onChange={(e) => setQuickCity(e.target.value)}
                  placeholder="Any Indian city (e.g. Udaipur)"
                  className="w-full text-sm focus:outline-none bg-transparent"
                />
              </div>
              <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-stone-200">
                <Calendar className="w-4 h-4 text-[#5B0E2D] shrink-0" />
                <input
                  type="date"
                  value={quickDate}
                  onChange={(e) => setQuickDate(e.target.value)}
                  className="w-full text-sm focus:outline-none bg-transparent"
                />
              </div>
              <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-stone-200">
                <Users className="w-4 h-4 text-[#5B0E2D] shrink-0" />
                <input
                  type="number"
                  min="20"
                  value={quickGuests}
                  onChange={(e) => setQuickGuests(e.target.value)}
                  placeholder="Guests"
                  className="w-full text-sm focus:outline-none bg-transparent"
                />
              </div>
              <button
                type="submit"
                className="gold-shimmer text-[#161412] font-bold text-sm rounded-xl px-5 py-3 flex items-center justify-center gap-2 hover:opacity-95 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Launch Studio
              </button>
            </form>

            <div className="flex flex-wrap gap-6 pt-2 text-xs text-stone-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" /> 36 States & UTs Covered
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" /> Verified & Honest Listings
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" /> Instant PDF Quotations
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. ALL-INDIA INTERACTIVE ATLAS & POPULAR DESTINATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
              Pan-India Coverage • A to Z
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#4A0E1C] mt-1">
              Discover Destinations Across All India
            </h2>
          </div>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5B0E2D] hover:text-[#3B071C]"
          >
            Explore All {states.length || 36} States & UTs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="space-y-8">
          <IndiaInteractiveMap
            states={states}
            destinations={destinations}
            selectedStateSlug={selectedStateOnMap}
            onSelectState={(st) => setSelectedStateOnMap(st.slug || '')}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {destinations
              .filter((d) => d.isFeatured)
              .slice(0, 8)
              .map((dest) => (
              <Link
                key={dest._id}
                to={`/destinations/${dest.stateSlug}/${dest.citySlug}`}
                className="group relative rounded-2xl overflow-hidden h-40 border border-[#D4AF37]/30 shadow-md"
              >
                <img
                  src={dest.photographs?.[0] || '/images/hero-palace.jpg'}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="text-[10px] uppercase tracking-widest text-[#E7C96B] block">
                    {dest.destinationType}
                  </span>
                  <h3 className="font-editorial text-lg font-bold leading-tight">{dest.cityName}</h3>
                  <p className="text-[11px] text-stone-300">
                    {dest.stateName} • {dest.venuesCount || 0} listed venues
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED VENUES WITH TRANSPARENT VERIFICATION STATUS */}
      <section className="bg-[#F3EBD8]/70 py-16 border-y border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
                Curated Venue Marketplace
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#4A0E1C] mt-1">
                Palaces, Resorts, Forts & Coastal Villas
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                Every venue transparently indicates its verification status — zero fabricated partnerships.
              </p>
            </div>
            <Link
              to="/venues"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5B0E2D] text-white text-sm font-semibold hover:bg-[#3B071C] transition"
            >
              <Building2 className="w-4 h-4 text-[#D4AF37]" />
              Browse & Compare Venues
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {venues.map((v) => (
              <div
                key={v._id}
                className="luxury-card rounded-2xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={v.gallery?.[0] || '/images/hero-palace.jpg'}
                      alt={v.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <VerificationBadge status={v.verificationStatus} className="bg-white/95 backdrop-blur-sm" />
                    </div>
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/75 text-[#E7C96B] text-xs font-semibold">
                      {v.propertyType}
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="text-xs text-[#8A6D1B] font-semibold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {v.cityName}, {v.stateName}
                    </div>
                    <h3 className="font-editorial text-xl font-bold text-[#161412]">{v.name}</h3>
                    <p className="text-xs text-stone-600 line-clamp-2">{v.description}</p>
                    <div className="flex items-center justify-between pt-2 text-xs text-stone-700 border-t border-stone-100">
                      <span>Up to {v.guestCapacityMax} Guests • {v.roomsCount} Rooms</span>
                      <span className="font-bold text-[#4A0E1C]">
                        {v.pricingAvailable ? `${formatINR(v.pricePerDay)}/day` : 'Request Quote'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <Link
                    to={`/venues/${v._id}`}
                    className="w-full block text-center py-2.5 rounded-xl border border-[#5B0E2D] text-[#5B0E2D] text-sm font-semibold hover:bg-[#5B0E2D] hover:text-white transition"
                  >
                    Inspect Venue & Availability
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PACKAGES A–T SHOWCASE (INCLUDING BUILD YOUR OWN WEDDING) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
            {packages.length || 20} Curated & Modular Packages • Never Forced Into Fixed Bundles
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#4A0E1C] mt-1">
            Tailored Tiers, Regional Editions & Bespoke Builder
          </h2>
          <p className="text-sm text-stone-600 mt-2">
            Start from 20 specialized packages (Royal Palace, Beachfront, Himalayan, Backwater, Vedic, Jain, NRI, Desert, Micro-Wedding) — or choose <strong>Package F: Build Your Own Wedding</strong>.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {['All', 'Core Tier', 'Royal Palace', 'Beach & Island', 'Mountain & Hill', 'Cultural & Sacred', 'Boutique & Intimate', 'Custom'].map((cat) => (
            <button
              key={cat}
              onClick={() => setPackageFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                packageFilter === cat
                  ? 'bg-[#4A0E1C] text-[#E7C96B] border-[#D4AF37]'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-[#D4AF37]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages
            .filter((p) => packageFilter === 'All' || p.category === packageFilter)
            .slice(0, 9)
            .map((pkg) => {
            const isFlagship = pkg.code === 'F';
            return (
              <div
                key={pkg._id}
                className={`rounded-2xl p-6 flex flex-col justify-between transition ${
                  isFlagship
                    ? 'luxury-gradient text-[#FAF6EE] border-2 border-[#D4AF37] shadow-2xl'
                    : 'luxury-card text-[#161412]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full ${
                        isFlagship ? 'bg-[#D4AF37] text-[#161412]' : 'bg-[#F3EBD8] text-[#5B0E2D]'
                      }`}
                    >
                      Package {pkg.code} • {pkg.category || pkg.tier}
                    </span>
                  </div>
                  <h3 className={`font-editorial text-2xl font-bold mb-2 ${isFlagship ? 'text-[#D4AF37]' : 'text-[#4A0E1C]'}`}>
                    {pkg.name}
                  </h3>
                  <p className={`text-xs mb-4 leading-relaxed ${isFlagship ? 'text-stone-200' : 'text-stone-600'}`}>
                    {pkg.description}
                  </p>
                  <div className="mb-4 pb-4 border-b border-current/15">
                    <span className={`text-xs block ${isFlagship ? 'text-stone-300' : 'text-stone-500'}`}>
                      {pkg.code === 'F' ? 'Pricing Mode' : 'Indicative Tier Baseline'}
                    </span>
                    <span className="font-editorial text-2xl font-bold">
                      {pkg.code === 'F' ? '100% Modular Live Quote' : formatINR(pkg.basePrice)}
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs mb-6">
                    {(pkg.includedServices || []).slice(0, 5).map((srv) => (
                      <li key={srv} className="flex items-start gap-2">
                        <Check className={`w-4 h-4 shrink-0 ${isFlagship ? 'text-[#D4AF37]' : 'text-emerald-700'}`} />
                        <span>{srv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/builder?package=${pkg.code}`}
                  className={`w-full text-center py-3 rounded-xl text-sm font-bold transition ${
                    isFlagship
                      ? 'gold-shimmer text-[#161412] hover:opacity-95'
                      : 'bg-[#5B0E2D] text-white hover:bg-[#3B071C]'
                  }`}
                >
                  {isFlagship ? 'Build Your Own Wedding' : `Customize Package ${pkg.code}`}
                </Link>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Link
            to="/packages"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#4A0E1C] text-[#E7C96B] text-sm font-bold hover:bg-[#3B071C] transition shadow-md"
          >
            View All {packages.length || 20} Wedding Packages <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 5. 16 CEREMONIES STRIP + SAFETY & BLOG */}
      <section className="bg-[#161412] text-[#FAF6EE] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10">
            <div>
              <span className="text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
                16 Curated Ceremonies
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-white mt-1">
                Every Ritual & Celebration Customized Individually
              </h2>
            </div>
            <Link to="/builder" className="text-sm font-semibold text-[#E7C96B] hover:underline">
              Customize Event Budgets →
            </Link>
          </div>

          <div className="flex flex-wrap gap-2.5 mb-14">
            {events.map((evt, idx) => (
              <Link
                key={evt._id}
                to="/builder"
                className="px-4 py-2 rounded-full bg-white/5 border border-[#D4AF37]/30 hover:border-[#D4AF37] hover:bg-[#5B0E2D] text-xs font-medium transition"
              >
                {idx + 1}. {evt.name}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.slice(0, 3).map((b) => (
              <Link
                key={b._id}
                to="/inspiration"
                className="rounded-2xl overflow-hidden bg-white/5 border border-white/10 hover:border-[#D4AF37]/50 transition group"
              >
                <div className="h-44 overflow-hidden">
                  <img
                    src={b.image || '/images/hero-palace.jpg'}
                    alt={b.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-5">
                  <span className="text-[11px] uppercase tracking-widest text-[#D4AF37]">{b.subtitle}</span>
                  <h3 className="font-editorial text-lg font-bold text-white mt-1 mb-2">{b.title}</h3>
                  <p className="text-xs text-stone-300 line-clamp-2">{b.content}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
