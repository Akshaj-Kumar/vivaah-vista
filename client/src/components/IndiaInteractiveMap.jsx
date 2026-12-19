import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import IndiaMapData from '@svg-maps/india';
import { MapPin, ZoomIn, ZoomOut, RotateCcw, Search, Sparkles, Compass } from 'lucide-react';

// Map @svg-maps/india IDs to our DB state slugs
const SVG_ID_TO_STATE_SLUG = {
  an: 'andaman-and-nicobar-islands',
  ap: 'andhra-pradesh',
  ar: 'arunachal-pradesh',
  as: 'assam',
  br: 'bihar',
  ch: 'chandigarh',
  ct: 'chhattisgarh',
  dn: 'dadra-and-nagar-haveli-and-daman-and-diu',
  dd: 'dadra-and-nagar-haveli-and-daman-and-diu',
  dl: 'delhi',
  ga: 'goa',
  gj: 'gujarat',
  hr: 'haryana',
  hp: 'himachal-pradesh',
  jk: 'jammu-and-kashmir',
  jh: 'jharkhand',
  ka: 'karnataka',
  kl: 'kerala',
  ld: 'lakshadweep',
  mp: 'madhya-pradesh',
  mh: 'maharashtra',
  mn: 'manipur',
  ml: 'meghalaya',
  mz: 'mizoram',
  nl: 'nagaland',
  or: 'odisha',
  py: 'puducherry',
  pb: 'punjab',
  rj: 'rajasthan',
  sk: 'sikkim',
  tn: 'tamil-nadu',
  tg: 'telangana',
  tr: 'tripura',
  up: 'uttar-pradesh',
  ut: 'uttarakhand',
  wb: 'west-bengal',
};

const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + ((lat * Math.PI) / 180) / 2));
const Y_MAX = mercY(37.09);
const Y_MIN = mercY(8.08);

function projectLatLng(lat, lng) {
  const x = ((Number(lng) - 68.18) / (97.41 - 68.18)) * 611.86;
  const y = ((Y_MAX - mercY(Number(lat))) / (Y_MAX - Y_MIN)) * 667.77;
  return {
    x: Math.min(606, Math.max(6, x)),
    y: Math.min(690, Math.max(6, y)),
  };
}

export default function IndiaInteractiveMap({
  states = [],
  destinations = [],
  selectedStateSlug = '',
  onSelectState,
}) {
  const navigate = useNavigate();
  const [hoveredState, setHoveredState] = useState(null);
  const [hoveredDest, setHoveredDest] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [filterLetter, setFilterLetter] = useState('ALL');
  const [mapSearch, setMapSearch] = useState('');

  // Show ALL destinations (no 60-item cap!)
  const visibleDestinations = useMemo(() => {
    return destinations.filter((d) => {
      if (selectedStateSlug && d.stateSlug !== selectedStateSlug) return false;
      if (filterLetter !== 'ALL' && !d.cityName?.toUpperCase().startsWith(filterLetter)) return false;
      if (
        mapSearch.trim() &&
        !`${d.cityName} ${d.stateName} ${d.destinationType}`
          .toLowerCase()
          .includes(mapSearch.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [destinations, selectedStateSlug, filterLetter, mapSearch]);

  const sortedAtoZ = useMemo(() => {
    return [...visibleDestinations].sort((a, b) => a.cityName.localeCompare(b.cityName));
  }, [visibleDestinations]);

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const handleStateClick = (loc) => {
    const slug = SVG_ID_TO_STATE_SLUG[loc.id];
    const matched = states.find((s) => s.slug === slug);
    if (onSelectState) {
      onSelectState(matched || { slug, name: loc.name });
    }
  };

  return (
    <div className="rounded-3xl overflow-hidden border-2 border-[#D4AF37]/50 bg-gradient-to-br from-[#2B0715] via-[#4A0E1C] to-[#161412] text-[#FAF6EE] shadow-2xl">
      {/* Map Header Bar */}
      <div className="px-5 py-4 border-b border-[#D4AF37]/25 flex flex-wrap items-center justify-between gap-3 bg-black/20">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#D4AF37] font-semibold flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" /> Complete India Map • All 28 States & 8 Union Territories
          </span>
          <h3 className="font-editorial text-2xl font-bold text-white">
            Showing {visibleDestinations.length} of {destinations.length} Pan-India Wedding Destinations
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {selectedStateSlug && (
            <button
              type="button"
              onClick={() => onSelectState && onSelectState({ slug: '', name: 'All India' })}
              className="px-3 py-1.5 rounded-full bg-[#D4AF37] text-[#161412] text-xs font-bold cursor-pointer"
            >
              Show All India
            </button>
          )}
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.6, +(z + 0.35).toFixed(2)))}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4 text-[#E7C96B]" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, +(z - 0.35).toFixed(2)))}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4 text-[#E7C96B]" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
              setFilterLetter('ALL');
              setMapSearch('');
              if (onSelectState) onSelectState({ slug: '', name: 'All India' });
            }}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 cursor-pointer"
            title="Reset Map"
          >
            <RotateCcw className="w-4 h-4 text-[#E7C96B]" />
          </button>
        </div>
      </div>

      {/* Main Split: Real India SVG Map + A-to-Z All Destinations Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT: Full India Geographical SVG Map */}
        <div className="lg:col-span-7 relative p-4 sm:p-6 flex flex-col items-center justify-center bg-[#1A0810]/60 min-h-[520px] overflow-hidden">
          {/* Hover Status Pill */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-2 z-10 text-xs">
            <div className="px-3 py-1 rounded-full bg-black/50 border border-[#D4AF37]/40 text-[#E7C96B] font-medium">
              {hoveredDest
                ? `${hoveredDest.cityName}, ${hoveredDest.stateName} (${hoveredDest.destinationType})`
                : hoveredState
                ? `State / UT: ${hoveredState}`
                : 'Click any State or City pin to explore'}
            </div>
            <div className="flex items-center gap-3 text-[11px] text-stone-300">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37] inline-block" /> Active Hub
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400 inline-block" /> Coming Soon
              </span>
            </div>
          </div>

          <div className="relative w-full max-w-[540px] aspect-[612/696] overflow-hidden rounded-2xl border border-white/10 bg-[#12060B]/70 p-2">
            <svg
              viewBox={IndiaMapData.viewBox}
              className="w-full h-full transition-transform duration-300 ease-out select-none"
              style={{
                transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
                transformOrigin: 'center center',
              }}
            >
              {/* All 36 State/UT Boundary Polygons */}
              <g>
                {IndiaMapData.locations.map((loc) => {
                  const stSlug = SVG_ID_TO_STATE_SLUG[loc.id];
                  const isSelected = selectedStateSlug && selectedStateSlug === stSlug;
                  const isHovered = hoveredState === loc.name;

                  return (
                    <path
                      key={loc.id}
                      d={loc.path}
                      onMouseEnter={() => setHoveredState(loc.name)}
                      onMouseLeave={() => setHoveredState(null)}
                      onClick={() => handleStateClick(loc)}
                      fill={
                        isSelected
                          ? '#C9A227'
                          : isHovered
                          ? '#7A1B41'
                          : '#3D0E21'
                      }
                      stroke="#D4AF37"
                      strokeWidth={isSelected ? '1.3' : '0.65'}
                      strokeOpacity={isSelected ? '1' : '0.55'}
                      className="cursor-pointer transition-colors duration-150"
                    />
                  );
                })}
              </g>

              {/* Plot ALL Visible Destinations accurately by Lat/Lng */}
              <g>
                {visibleDestinations.map((dest) => {
                  const lat = dest.coordinates?.lat;
                  const lng = dest.coordinates?.lng;
                  if (lat == null || lng == null) return null;
                  const { x, y } = projectLatLng(lat, lng);
                  const isFeatured = Boolean(dest.isFeatured);
                  const isComingSoon = dest.verificationStatus === 'coming_soon';
                  const isHovered = hoveredDest?._id === dest._id;
                  const r = isHovered ? 5.5 / zoom : isFeatured ? 3.5 / zoom : 2.5 / zoom;

                  return (
                    <g
                      key={dest._id || `${dest.stateSlug}-${dest.citySlug}`}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredDest(dest)}
                      onMouseLeave={() => setHoveredDest(null)}
                      onClick={() => navigate(`/destinations/${dest.stateSlug}/${dest.citySlug}`)}
                    >
                      {isFeatured && (
                        <circle
                          cx={x}
                          cy={y}
                          r={(isHovered ? 9 : 6) / zoom}
                          fill={isComingSoon ? '#A855F7' : '#D4AF37'}
                          fillOpacity="0.25"
                        />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={r}
                        fill={
                          isHovered
                            ? '#FFFFFF'
                            : isComingSoon
                            ? '#C084FC'
                            : isFeatured
                            ? '#FDE047'
                            : '#E7C96B'
                        }
                        stroke="#161412"
                        strokeWidth={0.7 / zoom}
                      />
                      {(zoom >= 1.5 || isHovered) && (
                        <text
                          x={x + 5 / zoom}
                          y={y + 2 / zoom}
                          fontSize={8 / zoom}
                          fill="#FAF6EE"
                          fontWeight="600"
                          className="pointer-events-none drop-shadow"
                        >
                          {dest.cityName}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>

        {/* RIGHT: Complete A-to-Z All-India Destinations Directory */}
        <div className="lg:col-span-5 p-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#D4AF37]/25 bg-[#161412]/70 max-h-[600px]">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-editorial text-xl font-bold text-[#E7C96B] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> All-India Destinations (A to Z)
              </h4>
              <span className="text-xs text-stone-400">{sortedAtoZ.length} cities</span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={mapSearch}
                onChange={(e) => setMapSearch(e.target.value)}
                placeholder="Filter city, state, or style..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white/10 border border-[#D4AF37]/30 text-white placeholder:text-stone-400 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* A-Z Index Bar */}
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setFilterLetter('ALL')}
                className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                  filterLetter === 'ALL' ? 'bg-[#D4AF37] text-[#161412]' : 'bg-white/10 text-stone-300'
                }`}
              >
                ALL
              </button>
              {alphabet.map((ltr) => (
                <button
                  key={ltr}
                  type="button"
                  onClick={() => setFilterLetter(ltr)}
                  className={`w-5 h-5 rounded text-[10px] font-bold cursor-pointer ${
                    filterLetter === ltr ? 'bg-[#D4AF37] text-[#161412]' : 'bg-white/5 text-stone-300 hover:bg-white/15'
                  }`}
                >
                  {ltr}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable City List */}
          <div className="mt-3 flex-1 overflow-y-auto pr-1 space-y-1.5 min-h-[280px]">
            {sortedAtoZ.length === 0 ? (
              <p className="text-xs text-stone-400 py-8 text-center">
                No destinations match filter “{filterLetter}”.
              </p>
            ) : (
              sortedAtoZ.map((d) => (
                <button
                  key={d._id || `${d.stateSlug}-${d.citySlug}`}
                  type="button"
                  onMouseEnter={() => setHoveredDest(d)}
                  onMouseLeave={() => setHoveredDest(null)}
                  onClick={() => navigate(`/destinations/${d.stateSlug}/${d.citySlug}`)}
                  className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-[#5B0E2D]/70 border border-white/10 hover:border-[#D4AF37]/60 flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-[#D4AF37] shrink-0" />
                      {d.cityName}
                      {d.verificationStatus === 'coming_soon' && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-500/30 text-purple-200">
                          Coming Soon
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-stone-400 truncate pl-4">
                      {d.stateName} • {d.destinationType}
                    </div>
                  </div>
                  <span className="text-[10px] text-[#E7C96B] shrink-0 font-semibold">Explore →</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
