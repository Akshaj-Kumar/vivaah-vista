import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Hotel, Star, MapPin, Wifi, Waves, Utensils, Car, Heart, Check, ShoppingBag, ArrowRight } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { MultiServiceSearchPanel } from '../components/MultiServiceSearchPanel';
import { useAppStore } from '../store/useAppStore';

export const HotelSearchPage: React.FC = () => {
  const [hotels, setHotels] = useState<any[]>([]);
  useEffect(() => {
    api.get('/catalog/hotels').then((res) => setHotels(res.data.data || [])).catch(() => {});
  }, []);

  const categories = ['Luxury', 'Beach Resort', 'Mountain Resort', 'Business Hotel', 'Villa', 'Hostel', 'Budget'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Hotels, Resorts, Villas & Homestays Worldwide</h1>
          <p className="text-sm text-blue-100 mt-1">Compare verified stays, transparent per-night pricing, breakfast options, and flexible cancellations.</p>
        </div>
        <div className="text-slate-900 dark:text-slate-100">
          <MultiServiceSearchPanel initialTab="hotels" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Link key={cat} to={`/hotels/results?category=${encodeURIComponent(cat)}`} className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold hover:border-blue-500">
            {cat}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {hotels.map((h) => (
          <Link key={h._id} to={`/hotels/${h.slug}`} className="group rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-xl transition">
            <div className="relative h-48 overflow-hidden">
              <img src={h.images?.[0]} alt={h.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[11px] font-bold">
                {h.category} • {h.starRating}★
              </span>
            </div>
            <div className="p-5 space-y-2">
              <div className="flex justify-between text-xs text-slate-500">
                <span>{h.city}, {h.country}</span>
                <span className="font-bold text-amber-600 flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-500" /> {h.rating}</span>
              </div>
              <h3 className="font-display font-bold text-lg">{h.name}</h3>
              <div className="flex justify-between items-center pt-2">
                <span className="text-lg font-extrabold text-blue-700 dark:text-blue-400">{formatINR(h.startingPricePerNight)}<span className="text-xs font-normal text-slate-500">/night</span></span>
                <span className="text-xs font-bold text-orange-600">View Rooms →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const HotelResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false);

  const city = searchParams.get('city') || '';
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [starRating, setStarRating] = useState('');
  const [maxPrice, setMaxPrice] = useState(30000);
  const [sortBy, setSortBy] = useState('recommended');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (category !== 'All') params.set('category', category);
    if (starRating) params.set('starRating', starRating);
    params.set('maxPrice', String(maxPrice));
    params.set('sortBy', sortBy);

    api
      .get(`/catalog/hotels?${params.toString()}`)
      .then((res) => setHotels(res.data.data || []))
      .finally(() => setLoading(false));
  }, [city, category, starRating, maxPrice, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">
            {city ? `Hotels in ${city}` : 'All Hotels & Resorts'} ({hotels.length})
          </h1>
          <p className="text-xs text-slate-500">Dynamic filters • Instant room & tax calculation</p>
        </div>
        <button
          type="button"
          onClick={() => setShowMap((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-blue-600 text-blue-700 dark:text-blue-300 text-xs font-bold"
        >
          <MapPin className="h-4 w-4" /> {showMap ? 'Hide Map Discovery' : 'Map-Based Discovery'}
        </button>
      </div>

      <DemoNoticeBanner moduleName="Hotels" />

      {showMap && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-5 space-y-3">
          <div className="text-xs font-bold uppercase text-slate-500">Interactive Property Coordinates Overview</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {hotels.map((h) => (
              <Link key={h._id} to={`/hotels/${h.slug}`} className="rounded-xl bg-white dark:bg-slate-800 p-3 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs">{h.name}</div>
                  <div className="text-[11px] text-slate-500">{h.city} ({h.coordinates?.lat?.toFixed(2)}, {h.coordinates?.lng?.toFixed(2)})</div>
                </div>
                <span className="text-xs font-extrabold text-blue-600">{formatINR(h.startingPricePerNight)}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5 h-fit">
          <h2 className="font-bold text-sm">Filter Stays</h2>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase">Sort By</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
              <option value="recommended">Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase">Property Type</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
              {['All', 'Luxury', 'Beach Resort', 'Mountain Resort', 'Business Hotel', 'Villa', 'Hostel', 'Budget'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase">Minimum Star Rating</label>
            <select value={starRating} onChange={(e) => setStarRating(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
              <option value="">Any Star Rating</option>
              <option value="3">3★ & above</option>
              <option value="4">4★ & above</option>
              <option value="5">5★ Luxury</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Max Price/Night: {formatINR(maxPrice)}</label>
            <input type="range" min={1500} max={30000} step={500} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-orange-500" />
          </div>
        </aside>

        <div className="lg:col-span-3 space-y-4">
          {loading ? (
            [1, 2, 3].map((i) => <div key={i} className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />)
          ) : hotels.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
              <Hotel className="h-10 w-10 text-slate-400 mx-auto" />
              <div className="font-bold">No properties match those filters</div>
              <Link to="/hotels/results" className="inline-block px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
                View All Hotels
              </Link>
            </div>
          ) : (
            hotels.map((h) => (
              <div key={h._id} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-md transition grid grid-cols-1 md:grid-cols-3">
                <img src={h.images?.[0]} alt={h.name} className="h-52 md:h-full w-full object-cover" />
                <div className="md:col-span-2 p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-orange-600 uppercase">{h.category} • {h.starRating}★</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1">
                        <Star className="h-3 w-3 fill-emerald-600" /> {h.rating} ({h.reviewCount} reviews)
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold">{h.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {h.address}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{h.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {h.amenities?.slice(0, 5).map((am: string) => (
                        <span key={am} className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{am}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(h.startingPricePerNight)}</div>
                      <div className="text-[11px] text-slate-500">per night +{h.taxesPercent}% taxes</div>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/hotels/${h.slug}`} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">Details</Link>
                      <Link to={`/hotels/${h._id}/rooms`} className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold">Select Room</Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const HotelDetailsPage: React.FC = () => {
  const { id } = useParams();
  const { user, notify } = useAppStore();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get(`/catalog/hotels/${id}`).then((res) => setData(res.data.data));
  }, [id]);

  if (!data?.hotel) return <div className="max-w-5xl mx-auto p-8 text-center">Loading hotel details...</div>;
  const { hotel, rooms, reviews } = data;

  const saveWishlist = async () => {
    if (!user) {
      notify('Log in to save hotels to your wishlist.', 'info');
      return;
    }
    await api.post('/wishlist', {
      itemType: 'hotel',
      itemRefId: hotel._id,
      slug: hotel.slug,
      title: hotel.name,
      subtitle: `${hotel.city}, ${hotel.country}`,
      imageUrl: hotel.images?.[0],
      price: hotel.startingPricePerNight,
    });
    notify('Saved hotel to your wishlist!', 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-orange-600 uppercase">{hotel.category} • {hotel.starRating}★</span>
          <h1 className="font-display text-3xl font-extrabold mt-1">{hotel.name}</h1>
          <p className="text-sm text-slate-500 flex items-center gap-1 mt-1"><MapPin className="h-4 w-4" /> {hotel.address}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={saveWishlist} className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5">
            <Heart className="h-4 w-4 text-rose-500" /> Save
          </button>
          <Link to={`/hotels/${hotel._id}/rooms`} className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5">
            Choose Room <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <img src={hotel.images?.[0]} alt={hotel.name} className="md:col-span-2 h-80 w-full object-cover rounded-3xl" />
        <div className="grid grid-cols-1 gap-4">
          {(hotel.images?.slice(1, 3) || [hotel.images?.[0]]).map((img: string, idx: number) => (
            <img key={idx} src={img} alt="" className="h-[152px] w-full object-cover rounded-2xl" />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-bold text-lg">About the Property</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{hotel.description}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {(hotel.amenities || []).map((am: string) => (
                <div key={am} className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Check className="h-4 w-4 text-emerald-500" /> {am}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="font-bold text-lg">Room Categories Preview ({rooms?.length || 0})</h2>
            <div className="space-y-3">
              {(rooms || []).map((r: any) => (
                <div key={r._id} className="rounded-2xl border border-slate-100 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm">{r.roomType}</div>
                    <div className="text-xs text-slate-500">{r.bedType} • {r.sizeSqFt} sq.ft • Max {r.maxAdults} Adults</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-extrabold text-blue-700 dark:text-blue-400">{formatINR(r.pricePerNight)}/night</span>
                    <Link to={`/hotels/${hotel._id}/rooms`} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Select</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="font-bold text-base">Policies & Location</h3>
            <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
              <div>Check-in: <strong>{hotel.checkInTime}</strong> | Check-out: <strong>{hotel.checkOutTime}</strong></div>
              <div>Cancellation: {hotel.cancellationPolicy}</div>
              <div>Map Coordinates: {hotel.coordinates?.lat}, {hotel.coordinates?.lng}</div>
            </div>
          </div>
          {reviews?.length > 0 && (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="font-bold text-base">Guest Reviews</h3>
              {reviews.map((rev: any) => (
                <div key={rev._id} className="text-xs space-y-1 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <div className="font-bold">{rev.userName} ({rev.rating}★)</div>
                  <div className="text-slate-500">{rev.comment}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const RoomSelectionPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, addToCart, notify } = useAppStore();

  const [hotelData, setHotelData] = useState<any>(null);
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [nights, setNights] = useState(2);
  const [checkIn, setCheckIn] = useState('2027-01-15');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    api.get(`/catalog/hotels/${id}`).then((res) => {
      setHotelData(res.data.data);
      if (res.data.data?.rooms?.[0]) setSelectedRoomId(res.data.data.rooms[0]._id);
    });
  }, [id]);

  if (!hotelData?.hotel) return <div className="max-w-5xl mx-auto p-8 text-center">Loading rooms...</div>;
  const { hotel, rooms } = hotelData;
  const room = rooms.find((r: any) => r._id === selectedRoomId) || rooms[0];
  const subtotal = (room?.pricePerNight || hotel.startingPricePerNight) * nights;
  const taxes = Math.round((subtotal * (hotel.taxesPercent || 12)) / 100);
  const total = Math.max(100, subtotal + taxes - discount);

  const applyCoupon = async () => {
    try {
      const { data } = await api.post('/catalog/coupons/validate', { code: couponCode, amount: subtotal, module: 'hotel' });
      setDiscount(data.data.discountAmount);
      notify(`Coupon applied! Saved ${formatINR(data.data.discountAmount)}`, 'success');
    } catch (err: any) {
      notify(err.response?.data?.message || 'Invalid coupon', 'error');
    }
  };

  const handleBookNow = async () => {
    if (!user) {
      notify('Please log in to confirm your hotel reservation.', 'info');
      navigate(`/login?redirect=/hotels/${id}/rooms`);
      return;
    }
    const { data } = await api.post('/bookings', {
      idempotencyKey: `htl-${hotel._id}-${room._id}-${Date.now()}`,
      items: [
        {
          serviceType: 'hotel',
          serviceRefId: hotel._id,
          title: `${hotel.name} (${nights} Nights)`,
          subtitle: `${room.roomType} • ${room.breakfastIncluded ? 'Breakfast Included' : 'Room Only'}`,
          supplierName: hotel.providerName || 'TRAVEXA Hospitality Desk',
          travelDate: checkIn,
          quantity: nights,
          unitPrice: room.pricePerNight,
          taxes: Math.round((room.pricePerNight * (hotel.taxesPercent || 12)) / 100),
        },
      ],
      travellers: [{ firstName: user.name.split(' ')[0], lastName: user.name.split(' ').slice(1).join(' ') || 'Guest' }],
      contactEmail: user.email,
      contactPhone: user.phone || '+919876543210',
      couponCode: discount > 0 ? couponCode : undefined,
    });
    navigate(`/payment?bookingId=${data.data._id}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-display text-2xl font-extrabold">Room Selection — {hotel.name}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {rooms.map((r: any) => (
            <div
              key={r._id}
              onClick={() => setSelectedRoomId(r._id)}
              className={`cursor-pointer rounded-3xl border p-5 transition ${
                selectedRoomId === r._id ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 ring-2 ring-blue-500/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="flex flex-wrap justify-between gap-4">
                <div className="space-y-1.5">
                  <h3 className="font-bold text-lg">{r.roomType}</h3>
                  <p className="text-xs text-slate-500">{r.bedType} • {r.sizeSqFt} sq.ft • {r.availableRooms} rooms available</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {r.amenities?.map((a: string) => (
                      <span key={a} className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">{a}</span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(r.pricePerNight)}</div>
                  <div className="text-xs text-slate-500">per night</div>
                  <div className="text-[11px] text-emerald-600 font-semibold mt-1">{r.breakfastIncluded ? '✓ Breakfast Included' : 'Room Only'}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 h-fit">
          <h2 className="font-bold text-base">Reservation Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500">Check-in Date</label>
              <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500">Nights</label>
              <input type="number" min={1} max={30} value={nights} onChange={(e) => setNights(Math.max(1, Number(e.target.value)))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
          </div>

          <div className="flex gap-2">
            <input value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="Coupon (HOTEL20)" className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
            <button type="button" onClick={applyCoupon} className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Apply</button>
          </div>

          <div className="space-y-1.5 text-sm border-t border-slate-100 dark:border-slate-800 pt-3">
            <div className="flex justify-between"><span>{nights} Night(s) × {formatINR(room?.pricePerNight)}</span><span>{formatINR(subtotal)}</span></div>
            <div className="flex justify-between"><span>Taxes & GST ({hotel.taxesPercent}%)</span><span>{formatINR(taxes)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Coupon Discount</span><span>-{formatINR(discount)}</span></div>}
            <div className="flex justify-between font-extrabold text-lg pt-2 border-t border-slate-100 dark:border-slate-800">
              <span>Total</span><span className="text-blue-700 dark:text-blue-400">{formatINR(total)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              addToCart({
                id: `hotel-${hotel._id}-${room._id}`,
                serviceType: 'hotel',
                serviceRefId: hotel._id,
                title: `${hotel.name} (${nights}N)`,
                subtitle: room.roomType,
                supplierName: hotel.providerName || 'TRAVEXA Hotel Desk',
                travelDate: checkIn,
                quantity: nights,
                unitPrice: room.pricePerNight,
                taxes: Math.round((room.pricePerNight * (hotel.taxesPercent || 12)) / 100),
              })
            }
            className="w-full py-2.5 rounded-xl border border-blue-600 text-blue-700 dark:text-blue-300 font-bold text-xs inline-flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="h-4 w-4" /> Add to Trip Bundle
          </button>

          <button type="button" onClick={handleBookNow} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-lg">
            Confirm & Proceed to Payment
          </button>
        </div>
      </div>
    </div>
  );
};
