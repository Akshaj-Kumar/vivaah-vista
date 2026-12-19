import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatINR } from '../services/api';
import { Check, Sparkles, Users, Calendar, MapPin, Crown } from 'lucide-react';

const PACKAGE_CATEGORIES = [
  'All',
  'Core Tier',
  'Royal Palace',
  'Beach & Island',
  'Mountain & Hill',
  'Cultural & Sacred',
  'Boutique & Intimate',
  'Custom',
];

export default function PackagesPage() {
  const [packages, setPackages] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/marketplace/packages')
      .then((res) => setPackages(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = packages.filter(
    (p) => category === 'All' || p.category === category
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
          20 Curated & Modular Wedding Packages (Packages A–T)
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#4A0E1C]">
          Explore All Wedding Packages
        </h1>
        <p className="text-sm text-stone-600">
          Choose from Essential, Royal Palace, Beachfront, Himalayan, Backwater, Vedic, Jain, NRI, Desert, Eco-Botanical, or <strong>Package F: Build Your Own Wedding</strong>. Every package is 100% customizable.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap justify-center gap-2">
        {PACKAGE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
              category === cat
                ? 'bg-[#4A0E1C] text-[#E7C96B] border-[#D4AF37]'
                : 'bg-white text-stone-700 border-stone-200 hover:border-[#D4AF37]'
            }`}
          >
            {cat} {cat === 'All' ? `(${packages.length})` : ''}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 text-center text-stone-500">Loading curated wedding packages...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pkg) => {
            const isFlagship = pkg.code === 'F';
            return (
              <div
                key={pkg._id}
                className={`rounded-2xl overflow-hidden flex flex-col justify-between transition ${
                  isFlagship
                    ? 'luxury-gradient text-[#FAF6EE] border-2 border-[#D4AF37] shadow-2xl'
                    : 'luxury-card text-[#161412]'
                }`}
              >
                <div>
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={pkg.image || '/images/hero-palace.jpg'}
                      alt={pkg.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <span
                      className={`absolute top-3 left-3 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                        isFlagship ? 'bg-[#D4AF37] text-[#161412]' : 'bg-white/95 text-[#4A0E1C]'
                      }`}
                    >
                      Package {pkg.code} • {pkg.category}
                    </span>
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <span className="text-[11px] text-[#E7C96B] font-semibold block">{pkg.tier}</span>
                      <h3 className="font-editorial text-xl font-bold leading-snug">{pkg.name}</h3>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <p className={`text-xs leading-relaxed ${isFlagship ? 'text-stone-200' : 'text-stone-600'}`}>
                      {pkg.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-[11px] p-3 rounded-xl bg-black/5 border border-current/10">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                        <span>{pkg.recommendedGuests || 'Flexible Guests'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                        <span>{pkg.durationDays || 2} Days</span>
                      </div>
                      {pkg.idealLocations?.length > 0 && (
                        <div className="col-span-2 flex items-center gap-1.5 pt-1 border-t border-current/10">
                          <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                          <span className="truncate">{pkg.idealLocations.join(', ')}</span>
                        </div>
                      )}
                    </div>

                    <div className="pb-3 border-b border-current/15">
                      <span className={`text-[11px] block ${isFlagship ? 'text-stone-300' : 'text-stone-500'}`}>
                        {pkg.code === 'F' ? 'Pricing Mode' : 'Indicative Baseline Allocation'}
                      </span>
                      <span className={`font-editorial text-2xl font-bold ${isFlagship ? 'text-[#D4AF37]' : 'text-[#4A0E1C]'}`}>
                        {pkg.code === 'F' ? '100% Modular Live Quote' : formatINR(pkg.basePrice)}
                      </span>
                    </div>

                    <ul className="space-y-1.5 text-xs">
                      {(pkg.includedServices || []).map((srv) => (
                        <li key={srv} className="flex items-start gap-2">
                          <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isFlagship ? 'text-[#D4AF37]' : 'text-emerald-700'}`} />
                          <span>{srv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <Link
                    to={`/builder?package=${pkg.code}`}
                    className={`w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition ${
                      isFlagship
                        ? 'gold-shimmer text-[#161412] hover:opacity-95'
                        : 'bg-[#5B0E2D] text-white hover:bg-[#3B071C]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    {isFlagship ? 'Launch Build Your Own Studio' : `Customize Package ${pkg.code}`}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
