import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { formatINR } from '../services/api';
import VerificationBadge from '../components/VerificationBadge';
import {
  MapPin,
  Plane,
  Train,
  Sun,
  Sparkles,
  Building2,
  Users,
  AlertCircle,
  Compass,
} from 'lucide-react';

export default function DestinationDetailPage() {
  const { stateSlug, citySlug } = useParams();
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/geo/destinations/${stateSlug}/${citySlug}`)
      .then((res) => {
        setPayload(res.data.data);
        const dest = res.data.data?.destination;
        if (dest?.seoTitle) document.title = dest.seoTitle;
      })
      .catch(() => setPayload(null))
      .finally(() => setLoading(false));
  }, [stateSlug, citySlug]);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-stone-500">Loading destination guide...</div>;
  }

  if (!payload) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-bold text-[#4A0E1C]">Destination Not Found</h1>
        <Link to="/destinations" className="text-sm font-semibold text-[#5B0E2D] underline">
          Return to All-India Directory
        </Link>
      </div>
    );
  }

  const { destination, venues = [], vendors = [], note } = payload;
  const mapQuery = encodeURIComponent(`${destination.cityName}, ${destination.stateName}, India`);

  // JSON-LD SEO Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: `Destination Weddings in ${destination.name}`,
    description: destination.overview,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: destination.coordinates?.lat,
      longitude: destination.coordinates?.lng,
    },
  };

  return (
    <div className="pb-16">
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      {/* Hero */}
      <section className="relative h-[50vh] min-h-[360px] flex items-end bg-[#161412]">
        <img
          src={destination.photographs?.[0] || '/images/hero-palace.jpg'}
          alt={destination.name}
          className="absolute inset-0 w-full h-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161412] via-[#161412]/40 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full text-white flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#E7C96B] uppercase tracking-widest mb-2">
              <MapPin className="w-4 h-4" />
              {destination.district?.name} District • {destination.stateName}
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-bold">{destination.cityName}</h1>
            <p className="text-sm text-stone-200 mt-2 max-w-2xl">{destination.overview}</p>
          </div>
          <Link
            to={`/builder?city=${encodeURIComponent(destination.cityName)}`}
            className="gold-shimmer text-[#161412] font-bold px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 shrink-0 shadow-lg"
          >
            <Sparkles className="w-4 h-4" />
            Plan Wedding in {destination.cityName}
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {/* Honest Availability Note */}
        {note && (
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-sm">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>Transparent Coverage Notice:</strong> {note}
            </div>
          </div>
        )}

        {/* Essential Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="luxury-card rounded-2xl p-6 space-y-3">
            <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] flex items-center gap-2">
              <Plane className="w-5 h-5 text-[#C9A227]" /> Travel Connectivity
            </h3>
            <p className="text-xs text-stone-600">
              <strong>Airport:</strong> {destination.travelConnectivity?.airport || 'Regional airport access'}
            </p>
            <p className="text-xs text-stone-600 flex items-center gap-1.5">
              <Train className="w-3.5 h-3.5 text-[#5B0E2D]" />
              <strong>Rail:</strong> {destination.travelConnectivity?.railway || 'Nearest railhead'}
            </p>
            <p className="text-xs text-stone-600">
              <strong>Road:</strong> {destination.travelConnectivity?.highway}
            </p>
          </div>

          <div className="luxury-card rounded-2xl p-6 space-y-3">
            <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] flex items-center gap-2">
              <Sun className="w-5 h-5 text-[#C9A227]" /> Seasonality & Styles
            </h3>
            <p className="text-xs text-stone-600">
              <strong>Best Months:</strong> {destination.seasonalInfo?.bestMonths}
            </p>
            <p className="text-xs text-stone-600">{destination.seasonalInfo?.climateNote}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(destination.weddingStyles || []).map((st) => (
                <span key={st} className="px-2.5 py-0.5 rounded-full bg-[#F3EBD8] text-[#5B0E2D] text-[11px] font-semibold">
                  {st}
                </span>
              ))}
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-6 space-y-3">
            <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#C9A227]" /> Indicative Budget & Attractions
            </h3>
            <p className="text-sm font-bold text-[#161412]">
              {formatINR(destination.estimatedBudgetMin)} – {formatINR(destination.estimatedBudgetMax)}
            </p>
            <p className="text-[11px] text-stone-500">
              Indicative destination budget range; exact quote depends on guest count, dates & venue.
            </p>
            <ul className="text-xs text-stone-600 list-disc pl-4 space-y-1">
              {(destination.localAttractions || []).map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Venue Listings */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-3xl font-bold text-[#4A0E1C] flex items-center gap-2">
              <Building2 className="w-6 h-6 text-[#C9A227]" />
              Venues in {destination.cityName} ({venues.length})
            </h2>
            <Link to="/venues" className="text-sm font-semibold text-[#5B0E2D] hover:underline">
              Compare All Venues →
            </Link>
          </div>

          {venues.length === 0 ? (
            <div className="luxury-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-stone-700">
                We have not invented any unverified venue listings for {destination.cityName}.
              </p>
              <Link
                to={`/builder?city=${encodeURIComponent(destination.cityName)}`}
                className="inline-block px-6 py-2.5 rounded-full bg-[#5B0E2D] text-white text-sm font-semibold"
              >
                Request Custom Venue Sourcing in {destination.cityName}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {venues.map((v) => (
                <Link key={v._id} to={`/venues/${v._id}`} className="luxury-card rounded-2xl overflow-hidden group">
                  <div className="relative h-48">
                    <img src={v.gallery?.[0] || '/images/hero-palace.jpg'} alt={v.name} className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3">
                      <VerificationBadge status={v.verificationStatus} className="bg-white/95" />
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    <span className="text-xs text-[#8A6D1B] font-semibold">{v.propertyType}</span>
                    <h3 className="font-editorial text-xl font-bold">{v.name}</h3>
                    <div className="flex justify-between text-xs text-stone-600 pt-2 border-t">
                      <span>Up to {v.guestCapacityMax} guests</span>
                      <span className="font-bold text-[#4A0E1C]">
                        {v.pricingAvailable ? `${formatINR(v.pricePerDay)}/day` : 'Request Quote'}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Interactive Google Maps Embed + Regional Vendors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="luxury-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="font-editorial text-xl font-bold text-[#4A0E1C]">Interactive Destination Map</h3>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-[#5B0E2D] underline"
              >
                Open in Google Maps
              </a>
            </div>
            <iframe
              title={`${destination.cityName} Map`}
              src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-80 border-0"
              loading="lazy"
            />
          </div>

          <div className="luxury-card rounded-2xl p-6 space-y-4">
            <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#C9A227]" /> Regional Wedding Service Providers
            </h3>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {vendors.map((vd) => (
                <div key={vd._id} className="p-3 rounded-xl border border-stone-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm">{vd.businessName}</div>
                    <div className="text-xs text-stone-500">{vd.category} • {vd.cityName}</div>
                  </div>
                  <div className="text-right">
                    <VerificationBadge status={vd.verificationStatus} />
                    <div className="text-xs font-bold text-[#4A0E1C] mt-1">
                      {vd.pricingAvailable ? formatINR(vd.basePrice) : 'Request Quote'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
