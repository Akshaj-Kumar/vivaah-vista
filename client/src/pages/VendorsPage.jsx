import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatINR } from '../services/api';
import VerificationBadge from '../components/VerificationBadge';
import { Search, MapPin, Star, ShieldCheck, Sparkles } from 'lucide-react';

const VENDOR_CATEGORIES = [
  'All', 'Wedding Photographers', 'Cinematographers', 'Drone Operators', 'Makeup Artists',
  'Hairstylists', 'Wedding Decorators', 'Florists', 'Caterers', 'Wedding Planners',
  'DJs', 'Live Bands', 'Singers', 'Mehendi Artists', 'Choreographers',
  'Invitation Designers', 'Transportation', 'Security', 'Guest Hospitality',
  'Hotels', 'Event Equipment', 'Sound and Lighting', 'Fireworks and Special Effects',
];

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [category, setCategory] = useState('All');
  const [cityFilter, setCityFilter] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (cityFilter) params.set('city', cityFilter);
    if (q) params.set('q', q);

    api
      .get(`/marketplace/vendors?${params.toString()}`)
      .then((res) => setVendors(res.data.data || []))
      .finally(() => setLoading(false));
  }, [category, cityFilter, q]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
          22 Complete Service Categories
        </span>
        <h1 className="font-editorial text-4xl font-bold text-[#4A0E1C]">
          Wedding Vendor Marketplace
        </h1>
        <p className="text-sm text-stone-600">
          Discover verified partners, independently listed specialists, and clearly labeled demo portfolios. Vendors without fixed rates display “Request Quote”.
        </p>
      </div>

      {/* Filters */}
      <div className="luxury-card rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search vendor name or specialty..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white"
        >
          {VENDOR_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c === 'All' ? 'All 22 Service Categories' : c}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Filter by city (e.g. Jaipur, Goa)"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200"
        />
      </div>

      {loading ? (
        <div className="py-16 text-center text-stone-500">Loading wedding vendors...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map((vd) => (
            <div key={vd._id} className="luxury-card rounded-2xl overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-44">
                  <img
                    src={vd.portfolio?.[0] || '/images/floral-mandap.jpg'}
                    alt={vd.businessName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <VerificationBadge status={vd.verificationStatus} className="bg-white/95" />
                  </div>
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#8A6D1B] font-semibold">
                    <span>{vd.category}</span>
                    <span className="inline-flex items-center gap-1 text-amber-700">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {vd.ratingAvg || 'New'}
                    </span>
                  </div>
                  <h3 className="font-editorial text-xl font-bold text-[#161412]">{vd.businessName}</h3>
                  <p className="text-xs text-stone-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {vd.cityName}, {vd.stateName}
                  </p>
                  <p className="text-xs text-stone-600 line-clamp-2">{vd.bio}</p>
                  {vd.licenseNumber && (
                    <div className="text-[11px] text-emerald-800 flex items-center gap-1 pt-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> License: {vd.licenseNumber}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-stone-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-stone-400 uppercase block">Pricing ({vd.pricingUnit?.replace('_', ' ')})</span>
                  <span className="font-bold text-sm text-[#4A0E1C]">
                    {vd.pricingAvailable && vd.basePrice != null ? formatINR(vd.basePrice) : 'Request Quote'}
                  </span>
                </div>
                <Link
                  to={`/builder?vendorId=${vd._id}&city=${encodeURIComponent(vd.cityName)}`}
                  className="px-4 py-2 rounded-xl gold-shimmer text-[#161412] text-xs font-bold inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Add to Plan
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
