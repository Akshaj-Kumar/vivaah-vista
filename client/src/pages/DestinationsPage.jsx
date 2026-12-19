import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatINR } from '../services/api';
import IndiaInteractiveMap from '../components/IndiaInteractiveMap';
import VerificationBadge from '../components/VerificationBadge';
import { Search, MapPin, Compass, ArrowRight, Filter } from 'lucide-react';

const REGIONS = ['All', 'North', 'South', 'East', 'West', 'Central', 'North East', 'Islands'];
const DEST_TYPES = ['All', 'Royal Heritage', 'Beachfront', 'Hill & Mountain', 'Backwaters', 'Spiritual & Cultural', 'Urban Luxury', 'Island & Exotic', 'Desert & Fort', 'Lakeside'];

export default function DestinationsPage() {
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/geo/states').then((res) => setStates(res.data.data || []));
  }, []);

  useEffect(() => {
    if (selectedState) {
      api.get(`/geo/districts?stateSlug=${selectedState}`).then((res) => setDistricts(res.data.data || []));
    } else {
      setDistricts([]);
      setSelectedDistrict('');
    }
  }, [selectedState]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedState) params.set('state', selectedState);
    if (selectedDistrict) params.set('district', selectedDistrict);
    if (selectedType !== 'All') params.set('destinationType', selectedType);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());

    api
      .get(`/geo/destinations?${params.toString()}`)
      .then((res) => setDestinations(res.data.data || []))
      .finally(() => setLoading(false));
  }, [selectedState, selectedDistrict, selectedType, searchQuery]);

  const filteredStates = states.filter(
    (s) => selectedRegion === 'All' || s.region === selectedRegion
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
          Complete All-India Directory • 28 States + 8 Union Territories
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#4A0E1C]">
          Pan-India Destination Explorer
        </h1>
        <p className="text-sm text-stone-600">
          Browse every Indian state, union territory, district, and destination city. Cities without verified partner venues are honestly labeled as Coming Soon or open for custom planner sourcing.
        </p>
      </div>

      {/* Interactive India Map */}
      <IndiaInteractiveMap
        states={states}
        destinations={destinations}
        selectedStateSlug={selectedState}
        onSelectState={(st) => setSelectedState(st.slug)}
      />

      {/* State & UT Pills by Region */}
      <div className="luxury-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-editorial text-2xl font-bold text-[#4A0E1C]">
            All 36 States & Union Territories ({filteredStates.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <button
                key={r}
                onClick={() => setSelectedRegion(r)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  selectedRegion === r
                    ? 'bg-[#5B0E2D] text-white'
                    : 'bg-[#F3EBD8] text-stone-700 hover:bg-[#D4AF37]/30'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedState('')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
              selectedState === ''
                ? 'bg-[#4A0E1C] text-[#E7C96B] border-[#D4AF37]'
                : 'bg-white text-stone-700 border-stone-200 hover:border-[#D4AF37]'
            }`}
          >
            All India
          </button>
          {filteredStates.map((st) => (
            <button
              key={st._id}
              onClick={() => setSelectedState(st.slug)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                selectedState === st.slug
                  ? 'bg-[#4A0E1C] text-[#E7C96B] border-[#D4AF37]'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-[#D4AF37]'
              }`}
            >
              {st.name} {st.type === 'union_territory' ? '(UT)' : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Cascading District, City & Type Filter */}
      <div className="bg-white rounded-2xl p-5 border border-[#D4AF37]/30 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any city or state..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200 focus:border-[#5B0E2D] focus:outline-none"
          />
        </div>

        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          disabled={!selectedState}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white disabled:bg-stone-100"
        >
          <option value="">{selectedState ? 'All Districts in State' : 'Select a State for Districts'}</option>
          {districts.map((d) => (
            <option key={d._id} value={d.slug}>{d.name}</option>
          ))}
        </select>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white"
        >
          {DEST_TYPES.map((t) => (
            <option key={t} value={t}>{t === 'All' ? 'All Destination Styles' : t}</option>
          ))}
        </select>

        <button
          onClick={() => {
            setSelectedState('');
            setSelectedDistrict('');
            setSelectedType('All');
            setSearchQuery('');
          }}
          className="px-4 py-2 rounded-xl border border-[#5B0E2D]/30 text-sm font-semibold text-[#5B0E2D] hover:bg-[#F3EBD8] cursor-pointer"
        >
          Reset Filters
        </button>
      </div>

      {/* Destination Grid */}
      {loading ? (
        <div className="text-center py-16 text-stone-500">Loading destinations across India...</div>
      ) : destinations.length === 0 ? (
        <div className="text-center py-16 luxury-card rounded-2xl">
          <Compass className="w-10 h-10 text-[#8A6D1B] mx-auto mb-3" />
          <h3 className="font-editorial text-2xl font-bold text-[#4A0E1C]">No Matching Destinations</h3>
          <p className="text-sm text-stone-600 mt-1">
            Try clearing filters or ask our Admin/Planner team to add a custom town via the Wedding Studio.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((dest) => (
            <Link
              key={dest._id}
              to={`/destinations/${dest.stateSlug}/${dest.citySlug}`}
              className="luxury-card rounded-2xl overflow-hidden group flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={dest.photographs?.[0] || '/images/hero-palace.jpg'}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <VerificationBadge
                      status={dest.verificationStatus === 'coming_soon' ? 'coming_soon' : 'verified_partner'}
                      className="bg-white/95"
                    />
                  </div>
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/75 text-[#E7C96B] text-[11px] font-semibold">
                    {dest.destinationType}
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <div className="text-xs text-[#8A6D1B] font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {dest.city?.districtName} District, {dest.stateName}
                  </div>
                  <h3 className="font-editorial text-xl font-bold text-[#161412]">{dest.cityName}</h3>
                  <p className="text-xs text-stone-600 line-clamp-2">{dest.overview}</p>
                </div>
              </div>
              <div className="px-5 pb-5 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                <span className="text-stone-600">
                  Est. {formatINR(dest.estimatedBudgetMin)} – {formatINR(dest.estimatedBudgetMax)}
                </span>
                <span className="font-semibold text-[#5B0E2D] inline-flex items-center gap-1">
                  Explore <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
