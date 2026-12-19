import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatINR } from '../services/api';
import VerificationBadge from '../components/VerificationBadge';
import { Search, Scale, MapPin, X, Check } from 'lucide-react';

const PROPERTY_TYPES = [
  'All', 'Royal Palaces', 'Luxury Hotels', 'Heritage Hotels', 'Forts', 'Beach Resorts',
  'Mountain Resorts', 'Private Villas', 'Farmhouses', 'Banquet Halls', 'Gardens',
  'Luxury Lawns', 'Private Estates', 'Temples and Approved Ceremonial Venues',
  'Destination Resorts', 'Lakeside Properties', 'Backwater Resorts',
];

const LUXURY_LEVELS = ['All', 'Essential', 'Standard', 'Premium', 'Luxury', 'Ultra Luxury'];

export default function VenuesPage() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [compareList, setCompareList] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const [filters, setFilters] = useState({
    q: '',
    state: '',
    city: '',
    propertyType: 'All',
    luxuryLevel: 'All',
    indoorOutdoor: 'All',
    guestCapacity: '',
    roomsMin: '',
    budgetMax: '',
    weddingDate: '',
    verificationStatus: 'All',
  });

  const fetchVenues = () => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== 'All') params.set(k, v);
    });
    api
      .get(`/marketplace/venues?${params.toString()}`)
      .then((res) => setVenues(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchVenues();
  }, [filters]);

  const toggleCompare = (venue) => {
    setCompareList((prev) => {
      if (prev.some((v) => v._id === venue._id)) return prev.filter((v) => v._id !== venue._id);
      if (prev.length >= 3) return [...prev.slice(1), venue];
      return [...prev, venue];
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
            16 Property Categories • Real Availability Filtering
          </span>
          <h1 className="font-editorial text-4xl font-bold text-[#4A0E1C] mt-1">
            Wedding Venue Marketplace
          </h1>
        </div>

        {compareList.length > 0 && (
          <button
            onClick={() => setShowCompareModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4A0E1C] text-[#E7C96B] text-sm font-bold shadow-lg cursor-pointer"
          >
            <Scale className="w-4 h-4" />
            Compare Selected ({compareList.length}/3)
          </button>
        )}
      </div>

      {/* Advanced Filter Bar */}
      <div className="luxury-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search palace, resort, city or state..."
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#5B0E2D]"
          />
        </div>

        <select
          value={filters.propertyType}
          onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white"
        >
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>{t === 'All' ? 'All 16 Property Types' : t}</option>
          ))}
        </select>

        <select
          value={filters.luxuryLevel}
          onChange={(e) => setFilters({ ...filters, luxuryLevel: e.target.value })}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white"
        >
          {LUXURY_LEVELS.map((l) => (
            <option key={l} value={l}>{l === 'All' ? 'All Luxury Tiers' : l}</option>
          ))}
        </select>

        <select
          value={filters.indoorOutdoor}
          onChange={(e) => setFilters({ ...filters, indoorOutdoor: e.target.value })}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white"
        >
          <option value="All">Indoor & Outdoor</option>
          <option value="Indoor">Indoor Hall</option>
          <option value="Outdoor">Outdoor Lawn / Beach</option>
          <option value="Both">Both Indoor & Outdoor</option>
        </select>

        <input
          type="number"
          placeholder="Min Guests (e.g. 200)"
          value={filters.guestCapacity}
          onChange={(e) => setFilters({ ...filters, guestCapacity: e.target.value })}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200"
        />

        <input
          type="number"
          placeholder="Min Rooms (e.g. 40)"
          value={filters.roomsMin}
          onChange={(e) => setFilters({ ...filters, roomsMin: e.target.value })}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200"
        />

        <input
          type="number"
          placeholder="Max Tariff/Day (₹)"
          value={filters.budgetMax}
          onChange={(e) => setFilters({ ...filters, budgetMax: e.target.value })}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200"
        />

        <input
          type="date"
          title="Check date availability"
          value={filters.weddingDate}
          onChange={(e) => setFilters({ ...filters, weddingDate: e.target.value })}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200"
        />

        <select
          value={filters.verificationStatus}
          onChange={(e) => setFilters({ ...filters, verificationStatus: e.target.value })}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white"
        >
          <option value="All">All Verification Statuses</option>
          <option value="verified_partner">Verified Partner</option>
          <option value="independently_listed">Independently Listed</option>
          <option value="sample_demo">Sample / Demo Listings</option>
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <div className="py-16 text-center text-stone-500">Searching venues...</div>
      ) : venues.length === 0 ? (
        <div className="luxury-card rounded-2xl p-12 text-center space-y-2">
          <h3 className="font-editorial text-2xl font-bold text-[#4A0E1C]">No Venues Match These Filters</h3>
          <p className="text-sm text-stone-600">Try widening capacity or budget filters, or request custom sourcing in the Wedding Studio.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {venues.map((v) => {
            const isCompared = compareList.some((c) => c._id === v._id);
            return (
              <div key={v._id} className="luxury-card rounded-2xl overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="relative h-52">
                    <img
                      src={v.gallery?.[0] || '/images/hero-palace.jpg'}
                      alt={v.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <VerificationBadge status={v.verificationStatus} className="bg-white/95" />
                    </div>
                    <button
                      onClick={() => toggleCompare(v)}
                      className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 cursor-pointer transition ${
                        isCompared ? 'bg-[#D4AF37] text-[#161412]' : 'bg-black/70 text-white hover:bg-black'
                      }`}
                    >
                      {isCompared ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
                      {isCompared ? 'Added' : 'Compare'}
                    </button>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex justify-between items-center text-xs text-[#8A6D1B] font-semibold">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {v.cityName}, {v.stateName}
                      </span>
                      <span>{v.luxuryLevel}</span>
                    </div>
                    <h3 className="font-editorial text-xl font-bold text-[#161412]">{v.name}</h3>
                    <p className="text-xs text-stone-600 line-clamp-2">{v.description}</p>
                    <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-stone-600 border-t border-stone-100">
                      <div>
                        <span className="block text-stone-400">Capacity</span>
                        <strong>{v.guestCapacityMin}–{v.guestCapacityMax}</strong>
                      </div>
                      <div>
                        <span className="block text-stone-400">Rooms</span>
                        <strong>{v.roomsCount} Keys</strong>
                      </div>
                      <div className="text-right">
                        <span className="block text-stone-400">Tariff/Day</span>
                        <strong className="text-[#4A0E1C]">
                          {v.pricingAvailable ? formatINR(v.pricePerDay) : 'Request Quote'}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 flex gap-2">
                  <Link
                    to={`/venues/${v._id}`}
                    className="flex-1 text-center py-2.5 rounded-xl border border-[#5B0E2D] text-[#5B0E2D] text-xs font-bold hover:bg-[#5B0E2D] hover:text-white transition"
                  >
                    View Details
                  </Link>
                  <Link
                    to={`/builder?venueId=${v._id}&city=${encodeURIComponent(v.cityName)}`}
                    className="flex-1 text-center py-2.5 rounded-xl gold-shimmer text-[#161412] text-xs font-bold"
                  >
                    Plan Here
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {showCompareModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF6EE] rounded-2xl max-w-5xl w-full max-h-[88vh] overflow-auto border-2 border-[#D4AF37] p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#D4AF37]/30 pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[#4A0E1C]">
                Side-by-Side Venue Comparison
              </h2>
              <button onClick={() => setShowCompareModal(false)} className="p-2 rounded-full hover:bg-stone-200 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-stone-300">
                    <th className="py-2 pr-4 text-stone-500">Attribute</th>
                    {compareList.map((v) => (
                      <th key={v._id} className="py-2 px-3 font-editorial text-lg text-[#4A0E1C]">
                        {v.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 text-xs">
                  <tr>
                    <td className="py-3 font-semibold">Location</td>
                    {compareList.map((v) => <td key={v._id} className="py-3 px-3">{v.cityName}, {v.stateName}</td>)}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold">Property Type</td>
                    {compareList.map((v) => <td key={v._id} className="py-3 px-3">{v.propertyType} ({v.luxuryLevel})</td>)}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold">Verification</td>
                    {compareList.map((v) => <td key={v._id} className="py-3 px-3"><VerificationBadge status={v.verificationStatus} /></td>)}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold">Guest Capacity</td>
                    {compareList.map((v) => <td key={v._id} className="py-3 px-3">{v.guestCapacityMin} – {v.guestCapacityMax} (Indoor: {v.indoorCapacity}, Outdoor: {v.outdoorCapacity})</td>)}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold">Rooms & Tariff</td>
                    {compareList.map((v) => <td key={v._id} className="py-3 px-3">{v.roomsCount} rooms ({formatINR(v.roomRatePerNight)}/night)</td>)}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold">Venue Price / Day</td>
                    {compareList.map((v) => <td key={v._id} className="py-3 px-3 font-bold text-[#4A0E1C]">{v.pricingAvailable ? formatINR(v.pricePerDay) : 'Request Quote'}</td>)}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold">Fireworks Policy</td>
                    {compareList.map((v) => <td key={v._id} className="py-3 px-3">{v.policies?.fireworksPolicy || (v.fireworksPermitted ? 'Requires PESO & NOC' : 'Prohibited')}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
