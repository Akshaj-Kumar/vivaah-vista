import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';
import VerificationBadge from '../components/VerificationBadge';
import {
  MapPin,
  Users,
  BedDouble,
  Car,
  Accessibility,
  ShieldAlert,
  Heart,
  Sparkles,
  CheckCircle2,
  Calendar,
} from 'lucide-react';

export default function VenueDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [wishSaved, setWishSaved] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/marketplace/venues/${id}`)
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSaveWishlist = async () => {
    if (!user) return alert('Please sign in to save venues to your wishlist.');
    await api.post('/customer/wishlist', { itemType: 'venue', venue: id });
    setWishSaved(true);
  };

  if (loading) return <div className="py-20 text-center text-stone-500">Loading venue profile...</div>;
  if (!data?.venue) return <div className="py-20 text-center">Venue not found.</div>;

  const { venue, reviews = [], availability = [] } = data;
  const photos = venue.gallery?.length ? venue.gallery : ['/images/hero-palace.jpg'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <VerificationBadge status={venue.verificationStatus} />
            <span className="px-3 py-1 rounded-full bg-[#F3EBD8] text-[#5B0E2D] text-xs font-semibold">
              {venue.propertyType} • {venue.luxuryLevel}
            </span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#4A0E1C]">{venue.name}</h1>
          <p className="text-sm text-stone-600 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#C9A227]" /> {venue.address}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleSaveWishlist}
            className="px-4 py-2.5 rounded-full border border-[#5B0E2D] text-[#5B0E2D] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer hover:bg-[#F3EBD8]"
          >
            <Heart className={`w-4 h-4 ${wishSaved ? 'fill-[#5B0E2D]' : ''}`} />
            {wishSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}
          </button>
          <Link
            to={`/builder?venueId=${venue._id}&city=${encodeURIComponent(venue.cityName)}`}
            className="gold-shimmer text-[#161412] font-bold px-6 py-2.5 rounded-full text-sm inline-flex items-center gap-2 shadow-md"
          >
            <Sparkles className="w-4 h-4" /> Plan Wedding Here
          </Link>
        </div>
      </div>

      {/* Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-2xl overflow-hidden h-[420px] border border-[#D4AF37]/30">
          <img src={photos[activePhoto]} alt={venue.name} className="w-full h-full object-cover" />
        </div>
        <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
          {photos.map((src, idx) => (
            <button
              key={src + idx}
              onClick={() => setActivePhoto(idx)}
              className={`rounded-xl overflow-hidden h-32 border-2 cursor-pointer ${
                activePhoto === idx ? 'border-[#D4AF37]' : 'border-transparent opacity-80'
              }`}
            >
              <img src={src} alt="Gallery" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Details + Policies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="luxury-card rounded-2xl p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-bold text-[#4A0E1C]">Property Overview</h2>
            <p className="text-sm text-stone-700 leading-relaxed">{venue.description}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-stone-100 text-xs">
              <div className="p-3 rounded-xl bg-[#FAF6EE]">
                <Users className="w-4 h-4 text-[#5B0E2D] mb-1" />
                <span className="text-stone-500 block">Guest Capacity</span>
                <strong className="text-sm">{venue.guestCapacityMin}–{venue.guestCapacityMax}</strong>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF6EE]">
                <BedDouble className="w-4 h-4 text-[#5B0E2D] mb-1" />
                <span className="text-stone-500 block">Accommodation</span>
                <strong className="text-sm">{venue.roomsCount} Rooms</strong>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF6EE]">
                <Car className="w-4 h-4 text-[#5B0E2D] mb-1" />
                <span className="text-stone-500 block">Parking</span>
                <strong className="text-sm">{venue.parkingCapacity} Cars</strong>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF6EE]">
                <Accessibility className="w-4 h-4 text-[#5B0E2D] mb-1" />
                <span className="text-stone-500 block">Spaces</span>
                <strong className="text-sm">{venue.indoorOutdoor}</strong>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-sm text-[#4A0E1C] mb-2">Amenities & Accessibility</h4>
              <div className="flex flex-wrap gap-2">
                {[...(venue.amenities || []), ...(venue.accessibilityFeatures || [])].map((a) => (
                  <span key={a} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-stone-200 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> {a}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-6 space-y-3">
            <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#C9A227]" /> Venue Policies & Safety Compliance
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-700">
              <div><strong>Food Policy:</strong> {venue.foodPolicy}</div>
              <div><strong>Decoration Policy:</strong> {venue.decorationPolicy}</div>
              <div><strong>Noise Curfew:</strong> {venue.policies?.noiseCurfew}</div>
              <div><strong>Fireworks Policy:</strong> {venue.policies?.fireworksPolicy}</div>
            </div>
          </div>

          {/* Transparent Reviews */}
          <div className="luxury-card rounded-2xl p-6 space-y-4">
            <h3 className="font-editorial text-xl font-bold text-[#4A0E1C]">
              Evaluations & Reviews ({reviews.length})
            </h3>
            {reviews.map((r) => (
              <div key={r._id} className="p-4 rounded-xl bg-[#FAF6EE] border border-[#D4AF37]/30 space-y-1">
                <div className="flex items-center justify-between">
                  <strong className="text-sm">{r.authorName}</strong>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white border text-stone-600">
                    {r.isDemoSample ? 'Sample Demo Showcase' : r.isVerifiedBooking ? 'Verified Booking' : 'Community Review'} • {r.rating}/5 ★
                  </span>
                </div>
                <div className="font-semibold text-xs text-[#4A0E1C]">{r.title}</div>
                <p className="text-xs text-stone-600">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing & Availability Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="luxury-card rounded-2xl p-6 space-y-4">
            <span className="text-xs uppercase tracking-widest text-[#8A6D1B] font-semibold">Indicative Venue Tariff</span>
            <div className="font-editorial text-3xl font-bold text-[#4A0E1C]">
              {venue.pricingAvailable ? `${formatINR(venue.pricePerDay)} / day` : 'Request Quote'}
            </div>
            <p className="text-xs text-stone-500">
              Room Block Rate: {venue.roomRatePerNight ? `${formatINR(venue.roomRatePerNight)} / night` : 'Upon Quotation'}
            </p>
            <p className="text-[11px] text-stone-500 bg-[#FAF6EE] p-3 rounded-lg border border-stone-200">
              {venue.priceDisclaimer}
            </p>
            <Link
              to={`/builder?venueId=${venue._id}&city=${encodeURIComponent(venue.cityName)}`}
              className="w-full block text-center py-3 rounded-xl gold-shimmer text-[#161412] font-bold text-sm"
            >
              Build Wedding With This Venue
            </Link>
          </div>

          <div className="luxury-card rounded-2xl p-6 space-y-3">
            <h3 className="font-editorial text-lg font-bold text-[#4A0E1C] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#C9A227]" /> Confirmed / Blocked Dates
            </h3>
            {availability.length === 0 ? (
              <p className="text-xs text-emerald-800 bg-emerald-50 p-3 rounded-lg">
                No confirmed calendar blocks currently recorded. Final confirmation requires admin availability verification.
              </p>
            ) : (
              <ul className="space-y-2 text-xs">
                {availability.map((a) => (
                  <li key={a._id} className="flex justify-between p-2 rounded bg-stone-100">
                    <span>{a.date}</span>
                    <span className="uppercase font-bold text-[#5B0E2D]">{a.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
