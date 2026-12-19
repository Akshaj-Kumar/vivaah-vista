import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api, { formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';
import BudgetSummaryPanel from '../components/BudgetSummaryPanel';
import VerificationBadge from '../components/VerificationBadge';
import {
  MapPin,
  Calendar,
  Sparkles,
  Utensils,
  Music,
  Flame,
  Car,
  CheckCircle2,
  AlertTriangle,
  Upload,
  FileDown,
  CreditCard,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';

const DECOR_CATEGORIES = [
  'Royal Traditional', 'Modern Luxury', 'Floral', 'Minimalist', 'Pastel', 'Bohemian',
  'Rajasthani Royal', 'Mughal Theme', 'Garden Theme', 'Beach Theme', 'LED Theme',
  'Crystal Theme', 'White Wedding Theme', 'Bollywood Theme',
];
const DECOR_TIERS = ['Basic', 'Standard', 'Premium', 'Luxury', 'Ultra Luxury'];
const DECOR_SERVICES = [
  'Wedding Mandap', 'Stage Design', 'Entrance Gate', 'Floral Decoration', 'Table Decoration',
  'Ceiling Decoration', 'Lighting', 'Walkway Decoration', 'Couple Seating', 'Photo Booth',
  'Welcome Area', 'Dining Area', 'Poolside Decoration', 'Theme Props',
];

export default function WeddingBuilderPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Catalogs
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [venues, setVenues] = useState([]);
  const [packages, setPackages] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [cateringList, setCateringList] = useState([]);
  const [entertainmentList, setEntertainmentList] = useState([]);
  const [sfxList, setSfxList] = useState([]);
  const [vendorsList, setVendorsList] = useState([]);

  // Builder State
  const [step, setStep] = useState(1);
  const [selectedStateId, setSelectedStateId] = useState('');
  const [selectedCityId, setSelectedCityId] = useState('');
  const [selectedVenueId, setSelectedVenueId] = useState(searchParams.get('venueId') || '');
  const [packageCode, setPackageCode] = useState(searchParams.get('package') || 'F');
  const [weddingStartDate, setWeddingStartDate] = useState('2026-12-18');
  const [numberOfDays, setNumberOfDays] = useState(2);
  const [guestCount, setGuestCount] = useState(Number(searchParams.get('guests')) || 220);
  const [roomsCount, setRoomsCount] = useState(35);
  const [nightsCount, setNightsCount] = useState(2);
  const [tripsCount, setTripsCount] = useState(6);
  const [photographyTier, setPhotographyTier] = useState('Editorial Cinema & Drone');
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [selectedEntertainmentIds, setSelectedEntertainmentIds] = useState([]);
  const [selectedSfxIds, setSelectedSfxIds] = useState([]);
  const [selectedVendorIds, setSelectedVendorIds] = useState([]);
  const [couponCode, setCouponCode] = useState('');
  const [couponMessage, setCouponMessage] = useState('');

  const [customerInfo, setCustomerInfo] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    partnerName: '',
    specialNotes: '',
  });

  // Live Checks & Submissions
  const [availabilityCheck, setAvailabilityCheck] = useState(null);
  const [quote, setQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Load initial catalogs
  useEffect(() => {
    Promise.all([
      api.get('/geo/states'),
      api.get('/geo/cities'),
      api.get('/marketplace/venues'),
      api.get('/marketplace/packages'),
      api.get('/marketplace/events'),
      api.get('/marketplace/catering'),
      api.get('/marketplace/entertainment'),
      api.get('/marketplace/special-effects'),
      api.get('/marketplace/vendors'),
    ]).then(([st, ct, vn, pk, ev, cat, ent, sfx, vnd]) => {
      const stList = st.data.data || [];
      const ctList = ct.data.data || [];
      const vnList = vn.data.data || [];
      const evList = ev.data.data || [];

      setStates(stList);
      setCities(ctList);
      setVenues(vnList);
      setPackages(pk.data.data || []);
      setAllEvents(evList);
      setCateringList(cat.data.data || []);
      setEntertainmentList(ent.data.data || []);
      setSfxList(sfx.data.data || []);
      setVendorsList(vnd.data.data || []);

      // Pre-select default events (Haldi, Sangeet, Wedding Ceremony)
      const defaults = evList
        .filter((e) => ['Haldi', 'Sangeet', 'Wedding Ceremony'].includes(e.name))
        .map((e) => ({
          eventName: e.name,
          date: searchParams.get('date') || '2026-12-18',
          time: e.typicalTimeOfDay,
          theme: e.suggestedThemes?.[0] || 'Royal Traditional',
          decorationCategory: e.suggestedThemes?.[0] || 'Royal Traditional',
          decorationTier: 'Premium',
          decorationServices: ['Wedding Mandap', 'Floral Decoration', 'Lighting'],
          referenceImages: [],
          cateringCuisine: 'North Indian',
          dietaryType: 'Vegetarian',
          mealsCount: e.defaultMealsCount ?? 1,
          cateringPricePerGuest: 1850,
          guestCount: Number(searchParams.get('guests')) || 220,
          photographyTier: 'Editorial Cinema & Drone',
          videographyTier: '4K Cinematic Highlight & Full Film',
          lightingOption: 'Architectural & Chandelier',
          soundOption: 'Concert Line Array',
          stageOption: 'Designer Mandap / Stage',
          guestArrangements: 'VIP Seating & Hospitality Lounge',
        }));
      setSelectedEvents(defaults);

      // Handle URL query params (?city=Udaipur, ?venueId=..., ?vendorId=...)
      const qCity = searchParams.get('city');
      const qVenue = searchParams.get('venueId');
      const qVendor = searchParams.get('vendorId');
      if (qVendor) setSelectedVendorIds([qVendor]);

      if (qVenue) {
        const matchedV = vnList.find((v) => v._id === qVenue);
        if (matchedV) {
          setSelectedStateId(matchedV.state);
          setSelectedCityId(matchedV.city);
          setSelectedVenueId(matchedV._id);
          return;
        }
      }
      if (qCity) {
        const matchedC = ctList.find((c) => c.name.toLowerCase() === qCity.toLowerCase());
        if (matchedC) {
          setSelectedStateId(matchedC.state);
          setSelectedCityId(matchedC._id);
          return;
        }
      }
      const udaipur = ctList.find((c) => c.name === 'Udaipur') || ctList[0];
      if (udaipur) {
        setSelectedStateId(udaipur.state);
        setSelectedCityId(udaipur._id);
      }
    });
  }, []);

  useEffect(() => {
    if (user) {
      setCustomerInfo((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const selectedVenueObj = venues.find((v) => v._id === selectedVenueId) || null;
  const filteredCities = selectedStateId ? cities.filter((c) => c.state === selectedStateId) : cities;
  const filteredVenues = selectedCityId ? venues.filter((v) => v.city === selectedCityId) : venues;

  // Check venue/vendor date conflicts whenever date, days, or venue change
  useEffect(() => {
    if (!weddingStartDate) return;
    api
      .post('/availability/check-conflicts', {
        venueId: selectedVenueId || undefined,
        vendorIds: selectedVendorIds,
        startDate: weddingStartDate,
        numberOfDays,
      })
      .then((res) => setAvailabilityCheck(res.data))
      .catch(() => {});
  }, [selectedVenueId, selectedVendorIds, weddingStartDate, numberOfDays]);

  // Live Server Pricing Engine call
  const refreshQuotation = useCallback(() => {
    setQuoteLoading(true);
    const entItems = entertainmentList.filter((e) => selectedEntertainmentIds.includes(e._id));
    const sfxItems = sfxList.filter((s) => selectedSfxIds.includes(s._id));

    api
      .post('/bookings/calculate-quote', {
        venueId: selectedVenueId || undefined,
        packageCode,
        guestCount,
        numberOfDays,
        weddingStartDate,
        events: selectedEvents,
        accommodation: {
          roomsCount,
          nightsCount,
          ratePerNight: selectedVenueObj?.roomRatePerNight || 14000,
        },
        transportation: {
          tripsCount,
          costPerTrip: 24000,
        },
        selectedEntertainment: entItems,
        selectedSpecialEffects: sfxItems,
        vendorIds: selectedVendorIds,
        photographyTier,
        couponCode: couponCode || undefined,
      })
      .then((res) => setQuote(res.data.data))
      .finally(() => setQuoteLoading(false));
  }, [
    selectedVenueId,
    packageCode,
    guestCount,
    numberOfDays,
    weddingStartDate,
    selectedEvents,
    roomsCount,
    nightsCount,
    tripsCount,
    selectedEntertainmentIds,
    selectedSfxIds,
    selectedVendorIds,
    photographyTier,
    couponCode,
    entertainmentList,
    sfxList,
    selectedVenueObj,
  ]);

  useEffect(() => {
    const timer = setTimeout(refreshQuotation, 250);
    return () => clearTimeout(timer);
  }, [refreshQuotation]);

  const toggleEvent = (evt) => {
    setSelectedEvents((prev) => {
      const exists = prev.some((e) => e.eventName === evt.name);
      if (exists) return prev.filter((e) => e.eventName !== evt.name);
      return [
        ...prev,
        {
          eventName: evt.name,
          date: weddingStartDate,
          time: evt.typicalTimeOfDay,
          theme: evt.suggestedThemes?.[0] || 'Royal Traditional',
          decorationCategory: evt.suggestedThemes?.[0] || 'Royal Traditional',
          decorationTier: 'Premium',
          decorationServices: ['Stage Design', 'Floral Decoration'],
          referenceImages: [],
          cateringCuisine: 'North Indian',
          dietaryType: 'Vegetarian',
          mealsCount: evt.defaultMealsCount ?? 1,
          cateringPricePerGuest: 1850,
          guestCount,
          photographyTier,
          videographyTier: '4K Cinematic',
          lightingOption: 'Warm Architectural',
          soundOption: 'Concert Line Array',
          stageOption: 'Custom Stage',
          guestArrangements: 'Hospitality Desk',
        },
      ];
    });
  };

  const updateEventField = (idx, field, value) => {
    setSelectedEvents((prev) => prev.map((e, i) => (i === idx ? { ...e, [field]: value } : e)));
  };

  const handleUploadReferenceImage = async (idx, file) => {
    if (!file) return;
    if (!user) return alert('Please sign in first to upload reference inspiration photos.');
    const formData = new FormData();
    formData.append('image', file);
    const res = await api.post('/uploads/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const current = selectedEvents[idx].referenceImages || [];
    updateEventField(idx, 'referenceImages', [...current, res.data.url]);
  };

  const handleApplyCoupon = async () => {
    setCouponMessage('');
    try {
      const res = await api.post('/marketplace/coupons/validate', {
        code: couponCode,
        amount: quote?.totalEstimatedCost || 0,
      });
      setCouponMessage(`Applied: ${res.data.data.description}`);
      refreshQuotation();
    } catch (err) {
      setCouponMessage(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const handleSubmitBooking = async () => {
    setErrorMsg('');
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!selectedCityId) {
      setErrorMsg('Please select a destination city.');
      return;
    }
    if (availabilityCheck && !availabilityCheck.available) {
      setErrorMsg('Date conflict detected! Please choose an available date or venue.');
      return;
    }

    setSubmitting(true);
    try {
      const entItems = entertainmentList.filter((e) => selectedEntertainmentIds.includes(e._id));
      const sfxItems = sfxList.filter((s) => selectedSfxIds.includes(s._id));
      const res = await api.post('/bookings', {
        cityId: selectedCityId,
        venueId: selectedVenueId || undefined,
        packageCode,
        weddingStartDate,
        numberOfDays,
        guestCount,
        events: selectedEvents,
        accommodation: {
          roomsCount,
          nightsCount,
          ratePerNight: selectedVenueObj?.roomRatePerNight || 14000,
          roomTier: 'Luxury Guest Block',
        },
        transportation: {
          tripsCount,
          costPerTrip: 24000,
          vehicleType: 'Luxury Sedan & Coach Fleet',
        },
        selectedEntertainment: entItems,
        selectedSpecialEffects: sfxItems,
        vendorIds: selectedVendorIds,
        photographyTier,
        couponCode: couponCode || undefined,
        customerInfo,
      });
      setSubmittedBooking(res.data.data.booking);
      setStep(5);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not submit booking request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveAndPayTest = async () => {
    if (!submittedBooking) return;
    setSubmitting(true);
    try {
      await api.post(`/bookings/${submittedBooking._id}/quotation/approve`);
      const orderRes = await api.post('/payments/create-order', {
        bookingId: submittedBooking._id,
        paymentType: 'advance',
      });
      const verifyRes = await api.post('/payments/simulate-test-success', {
        orderId: orderRes.data.data.orderId,
      });
      setSubmittedBooking(verifyRes.data.data.booking);
      setPaymentResult(verifyRes.data.data.payment);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Payment verification failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!submittedBooking) return;
    const token = localStorage.getItem('vv_token');
    window.open(`/api/bookings/${submittedBooking._id}/quotation/pdf?token=${token}`, '_blank');
  };

  const handleWhatsAppShare = () => {
    const cityName = cities.find((c) => c._id === selectedCityId)?.name || 'India';
    const text = encodeURIComponent(
      `Namaste VIVAAH VISTA! Planning a ${numberOfDays}-day wedding in ${cityName} for ${guestCount} guests (${weddingStartDate}). Est. budget: ${formatINR(quote?.totalEstimatedCost)}.`
    );
    window.open(`https://wa.me/919810000001?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const stepsNav = [
    { num: 1, title: 'Destination & Venue' },
    { num: 2, title: 'Packages & 16 Events' },
    { num: 3, title: 'Entertainment & SFX Safety' },
    { num: 4, title: 'Guest Stay & Review' },
    { num: 5, title: 'Booking & Payment' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
            Package F: Build Your Own Wedding & Packages A–E
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#4A0E1C] mt-1">
            Interactive Wedding Planning & Budget Studio
          </h1>
        </div>
        <button
          onClick={handleWhatsAppShare}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-800 text-white text-xs font-bold cursor-pointer hover:bg-emerald-900"
        >
          <MessageCircle className="w-4 h-4" /> Send Plan on WhatsApp
        </button>
      </div>

      {/* Stepper */}
      <div className="flex flex-wrap gap-2 mb-8">
        {stepsNav.map((s) => (
          <button
            key={s.num}
            onClick={() => (s.num < 5 || submittedBooking) && setStep(s.num)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
              step === s.num
                ? 'bg-[#4A0E1C] text-[#E7C96B] border-[#D4AF37]'
                : 'bg-white text-stone-600 border-stone-200 hover:border-[#D4AF37]'
            }`}
          >
            {s.num}. {s.title}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-300 text-sm text-red-800">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* STEP 1: LOCATION, VENUE, DATES & GUESTS */}
          {step === 1 && (
            <div className="luxury-card rounded-2xl p-6 space-y-6">
              <h2 className="font-editorial text-2xl font-bold text-[#4A0E1C] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#C9A227]" /> 1. Choose State, City, Venue & Dates
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-stone-600 block mb-1">Indian State / UT (All 36)</label>
                  <select
                    value={selectedStateId}
                    onChange={(e) => {
                      setSelectedStateId(e.target.value);
                      setSelectedCityId('');
                      setSelectedVenueId('');
                    }}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="">All States & UTs</option>
                    {states.map((st) => (
                      <option key={st._id} value={st._id}>{st.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-600 block mb-1">City / Town</label>
                  <select
                    value={selectedCityId}
                    onChange={(e) => {
                      setSelectedCityId(e.target.value);
                      setSelectedVenueId('');
                    }}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="">Select City / Destination</option>
                    {filteredCities.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.districtName}) {c.status === 'coming_soon' ? '— Coming Soon' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-600 block mb-2">
                  Select Venue ({filteredVenues.length} listed in selection)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedVenueId('')}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                      selectedVenueId === '' ? 'border-[#5B0E2D] bg-[#FAF6EE] ring-2 ring-[#D4AF37]/40' : 'border-stone-200'
                    }`}
                  >
                    <div className="font-bold text-sm text-[#4A0E1C]">Planner-Sourced Custom Venue</div>
                    <div className="text-xs text-stone-500">Use package tier baseline or request local sourcing in any Indian city.</div>
                  </button>

                  {filteredVenues.map((v) => (
                    <button
                      key={v._id}
                      type="button"
                      onClick={() => setSelectedVenueId(v._id)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                        selectedVenueId === v._id ? 'border-[#5B0E2D] bg-[#FAF6EE] ring-2 ring-[#D4AF37]/40' : 'border-stone-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-sm text-[#161412]">{v.name}</span>
                      </div>
                      <VerificationBadge status={v.verificationStatus} />
                      <div className="text-xs text-stone-600 mt-1.5">
                        {v.propertyType} • Up to {v.guestCapacityMax} guests •{' '}
                        <strong>{v.pricingAvailable ? `${formatINR(v.pricePerDay)}/day` : 'Request Quote'}</strong>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-stone-600 block mb-1">Wedding Start Date</label>
                  <input
                    type="date"
                    value={weddingStartDate}
                    onChange={(e) => setWeddingStartDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600 block mb-1">Celebration Days</label>
                  <input
                    type="number"
                    min="1"
                    max="7"
                    value={numberOfDays}
                    onChange={(e) => setNumberOfDays(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600 block mb-1">Estimated Guests</label>
                  <input
                    type="number"
                    min="10"
                    max="3000"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              {availabilityCheck && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                    availabilityCheck.available
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-300 text-red-900'
                  }`}
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  {availabilityCheck.available
                    ? `Dates checked (${availabilityCheck.datesChecked?.join(', ')}): No confirmed conflicts recorded.`
                    : `Date conflict on ${availabilityCheck.conflicts.map((c) => c.date).join(', ')} — please pick alternate dates.`}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-2.5 rounded-xl bg-[#5B0E2D] text-white text-sm font-bold cursor-pointer"
                >
                  Next: Packages & 16 Ceremonies →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PACKAGES A-F & 16 EVENT CUSTOMIZATION */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="luxury-card rounded-2xl p-6 space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#4A0E1C] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#C9A227]" /> 2. Select From {packages.length || 20} Packages or Build Your Own (A–T)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
                  {packages.map((p) => (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => setPackageCode(p.code)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                        packageCode === p.code ? 'border-[#5B0E2D] bg-[#FAF6EE] ring-2 ring-[#D4AF37]' : 'border-stone-200'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-[#8A6D1B]">Package {p.code} • {p.category || p.tier}</div>
                      <div className="font-editorial text-base font-bold text-[#4A0E1C] leading-snug">{p.name}</div>
                      <div className="text-xs text-stone-600 mt-1">
                        {p.code === 'F' ? '100% Modular Services' : formatINR(p.basePrice)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="luxury-card rounded-2xl p-6 space-y-4">
                <h3 className="font-editorial text-xl font-bold text-[#4A0E1C]">
                  Select Wedding Events ({selectedEvents.length} of 16 selected)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {allEvents.map((evt) => {
                    const active = selectedEvents.some((e) => e.eventName === evt.name);
                    return (
                      <button
                        key={evt._id}
                        type="button"
                        onClick={() => toggleEvent(evt)}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer transition ${
                          active
                            ? 'bg-[#5B0E2D] text-[#E7C96B] border-[#D4AF37]'
                            : 'bg-white text-stone-700 border-stone-200 hover:border-[#D4AF37]'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}{evt.name}
                      </button>
                    );
                  })}
                </div>

                {/* Per-event customization accordion */}
                <div className="space-y-4 pt-2">
                  {selectedEvents.map((evt, idx) => (
                    <div key={evt.eventName} className="p-4 rounded-2xl border border-[#D4AF37]/40 bg-[#FAF6EE] space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-editorial text-xl font-bold text-[#4A0E1C]">
                          {idx + 1}. {evt.eventName}
                        </h4>
                        <span className="text-xs text-stone-500">Individual Event Budget & Config</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                        <div>
                          <label className="font-semibold block mb-1">Date</label>
                          <input
                            type="date"
                            value={evt.date}
                            onChange={(e) => updateEventField(idx, 'date', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border bg-white"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Decoration Theme (14)</label>
                          <select
                            value={evt.decorationCategory}
                            onChange={(e) => updateEventField(idx, 'decorationCategory', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border bg-white"
                          >
                            {DECOR_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Decor Tier</label>
                          <select
                            value={evt.decorationTier}
                            onChange={(e) => updateEventField(idx, 'decorationTier', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border bg-white"
                          >
                            {DECOR_TIERS.map((t) => <option key={t}>{t}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Event Guests</label>
                          <input
                            type="number"
                            value={evt.guestCount}
                            onChange={(e) => updateEventField(idx, 'guestCount', Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 rounded-lg border bg-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="font-semibold flex items-center gap-1 mb-1">
                            <Utensils className="w-3.5 h-3.5 text-[#5B0E2D]" /> Cuisine (17 Types)
                          </label>
                          <select
                            value={evt.cateringCuisine}
                            onChange={(e) => {
                              const found = cateringList.find((c) => c.cuisineType === e.target.value);
                              updateEventField(idx, 'cateringCuisine', e.target.value);
                              if (found?.pricePerGuestPerMeal) {
                                updateEventField(idx, 'cateringPricePerGuest', found.pricePerGuestPerMeal);
                              }
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border bg-white"
                          >
                            {cateringList.map((c) => (
                              <option key={c._id} value={c.cuisineType}>
                                {c.cuisineType} ({c.pricePerGuestPerMeal ? `₹${c.pricePerGuestPerMeal}/plate` : 'Custom'})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Dietary Preference</label>
                          <select
                            value={evt.dietaryType}
                            onChange={(e) => updateEventField(idx, 'dietaryType', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border bg-white"
                          >
                            <option value="Vegetarian">Pure Vegetarian</option>
                            <option value="Jain">Strict Jain Menu</option>
                            <option value="Non-Vegetarian">Non-Vegetarian + Veg</option>
                            <option value="Mixed">Mixed Multi-Station</option>
                          </select>
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Meals Count</label>
                          <input
                            type="number"
                            min="0"
                            max="3"
                            value={evt.mealsCount}
                            onChange={(e) => updateEventField(idx, 'mealsCount', Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 rounded-lg border bg-white"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B0E2D] cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          Upload Reference Decor Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleUploadReferenceImage(idx, e.target.files?.[0])}
                          />
                        </label>
                        {evt.referenceImages?.length > 0 && (
                          <span className="text-[11px] text-emerald-800 font-semibold">
                            ✓ {evt.referenceImages.length} reference image(s) attached
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(1)} className="px-5 py-2.5 rounded-xl border border-stone-300 text-sm cursor-pointer">
                  ← Back
                </button>
                <button type="button" onClick={() => setStep(3)} className="px-6 py-2.5 rounded-xl bg-[#5B0E2D] text-white text-sm font-bold cursor-pointer">
                  Next: Entertainment & SFX Safety →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: ENTERTAINMENT, SPECIAL EFFECTS (WITH SAFETY & COMPLIANCE), VENDORS */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="luxury-card rounded-2xl p-6 space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#4A0E1C] flex items-center gap-2">
                  <Music className="w-5 h-5 text-[#C9A227]" /> 3A. Entertainment & Grand Entries
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                  {entertainmentList.map((ent) => {
                    const checked = selectedEntertainmentIds.includes(ent._id);
                    return (
                      <button
                        key={ent._id}
                        type="button"
                        onClick={() =>
                          setSelectedEntertainmentIds((p) =>
                            p.includes(ent._id) ? p.filter((id) => id !== ent._id) : [...p, ent._id]
                          )
                        }
                        className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${
                          checked ? 'border-[#5B0E2D] bg-[#FAF6EE] ring-2 ring-[#D4AF37]/40' : 'border-stone-200'
                        }`}
                      >
                        <div className="flex justify-between font-bold text-[#161412]">
                          <span>{ent.name}</span>
                          <span className="text-[#5B0E2D]">
                            {ent.pricingAvailable ? formatINR(ent.basePrice) : 'Request Quote'}
                          </span>
                        </div>
                        <div className="text-stone-500 mt-1">{ent.category} • {ent.subType}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Special Effects with Safety Compliance Guard */}
              <div className="luxury-card rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] flex items-center gap-2">
                      <Flame className="w-5 h-5 text-[#C9A227]" /> 3B. Fireworks & Special Effects (Safety & Compliance)
                    </h3>
                    <p className="text-xs text-stone-600 mt-1">
                      Pyrotechnics & aerial shows require PESO/DGCA licenses, local legal NOC, venue approval & insurance. We never auto-confirm unsafe effects.
                    </p>
                  </div>
                </div>

                {selectedVenueObj && !selectedVenueObj.fireworksPermitted && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>
                      <strong>Venue Policy Alert:</strong> {selectedVenueObj.name} restricts open fireworks. Recommended legal alternatives:{' '}
                      <strong>DMX Sparkular Effects, 3D Architectural Laser Show, LED Wall, or Flower Cannons.</strong>
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {sfxList.map((fx) => {
                    const checked = selectedSfxIds.includes(fx._id);
                    const prohibitedByVenue = fx.isPyrotechnicOrAerial && selectedVenueObj && !selectedVenueObj.fireworksPermitted;
                    return (
                      <button
                        key={fx._id}
                        type="button"
                        onClick={() =>
                          setSelectedSfxIds((p) =>
                            p.includes(fx._id) ? p.filter((id) => id !== fx._id) : [...p, fx._id]
                          )
                        }
                        className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${
                          checked ? 'border-[#5B0E2D] bg-[#FAF6EE] ring-2 ring-[#D4AF37]/40' : 'border-stone-200'
                        }`}
                      >
                        <div className="flex justify-between font-bold text-[#161412]">
                          <span>{fx.name}</span>
                          <span className="text-[#5B0E2D]">
                            {fx.pricingAvailable ? formatINR(fx.basePrice) : 'Request Quote'}
                          </span>
                        </div>
                        <p className="text-stone-500 mt-1">{fx.description}</p>
                        {fx.authorizedVendorOnly && (
                          <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                            Authorized Licensed Operator + NOC Required
                          </span>
                        )}
                        {prohibitedByVenue && (
                          <span className="block mt-1 text-[10px] text-red-700 font-semibold">
                            ⚠ Prohibited at selected venue — use Laser / DMX Sparkular alternative
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Direct Vendors */}
              <div className="luxury-card rounded-2xl p-6 space-y-3">
                <h3 className="font-editorial text-xl font-bold text-[#4A0E1C]">
                  3C. Add Specific Marketplace Vendors (Optional)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                  {vendorsList.map((vd) => {
                    const checked = selectedVendorIds.includes(vd._id);
                    return (
                      <button
                        key={vd._id}
                        type="button"
                        onClick={() =>
                          setSelectedVendorIds((p) =>
                            p.includes(vd._id) ? p.filter((id) => id !== vd._id) : [...p, vd._id]
                          )
                        }
                        className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${
                          checked ? 'border-[#5B0E2D] bg-[#FAF6EE] ring-2 ring-[#D4AF37]/40' : 'border-stone-200'
                        }`}
                      >
                        <div className="flex justify-between font-bold">
                          <span>{vd.businessName}</span>
                          <span className="text-[#5B0E2D]">{vd.pricingAvailable ? formatINR(vd.basePrice) : 'Request Quote'}</span>
                        </div>
                        <div className="text-stone-500">{vd.category} • {vd.cityName}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(2)} className="px-5 py-2.5 rounded-xl border border-stone-300 text-sm cursor-pointer">
                  ← Back
                </button>
                <button type="button" onClick={() => setStep(4)} className="px-6 py-2.5 rounded-xl bg-[#5B0E2D] text-white text-sm font-bold cursor-pointer">
                  Next: Rooms, Fleet & Customer Info →
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: ACCOMMODATION, TRANSPORT, COUPON & SUBMIT */}
          {step === 4 && (
            <div className="luxury-card rounded-2xl p-6 space-y-6">
              <h2 className="font-editorial text-2xl font-bold text-[#4A0E1C] flex items-center gap-2">
                <Car className="w-5 h-5 text-[#C9A227]" /> 4. Accommodation, Transportation & Contact Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Guest Rooms Needed</label>
                  <input type="number" min="0" value={roomsCount} onChange={(e) => setRoomsCount(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Room Nights</label>
                  <input type="number" min="0" value={nightsCount} onChange={(e) => setNightsCount(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Fleet Trips / Shuttles</label>
                  <input type="number" min="0" value={tripsCount} onChange={(e) => setTripsCount(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Photography Package</label>
                  <select value={photographyTier} onChange={(e) => setPhotographyTier(e.target.value)} className="w-full px-3 py-2 rounded-xl border bg-white">
                    <option>Basic Coverage</option>
                    <option>Standard Coverage</option>
                    <option>Editorial Cinema & Drone</option>
                    <option>Royal Multi-Cam Production</option>
                  </select>
                </div>
              </div>

              {/* Coupon */}
              <div className="p-4 rounded-xl bg-[#FAF6EE] border border-[#D4AF37]/40 space-y-2">
                <label className="text-xs font-bold text-[#4A0E1C] block">Apply Privilege Coupon (Try ROYAL10 or VISTA50K)</label>
                <div className="flex gap-2">
                  <input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    className="flex-1 px-3 py-2 text-sm rounded-xl border bg-white"
                  />
                  <button type="button" onClick={handleApplyCoupon} className="px-4 py-2 rounded-xl bg-[#4A0E1C] text-[#E7C96B] text-xs font-bold cursor-pointer">
                    Apply
                  </button>
                </div>
                {couponMessage && <p className="text-xs text-emerald-800 font-medium">{couponMessage}</p>}
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <input
                  value={customerInfo.fullName}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, fullName: e.target.value })}
                  placeholder="Primary Contact Name"
                  className="px-3 py-2.5 rounded-xl border"
                />
                <input
                  value={customerInfo.partnerName}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, partnerName: e.target.value })}
                  placeholder="Partner Name"
                  className="px-3 py-2.5 rounded-xl border"
                />
                <input
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                  placeholder="Email Address"
                  className="px-3 py-2.5 rounded-xl border"
                />
                <input
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                  placeholder="Phone / WhatsApp Number"
                  className="px-3 py-2.5 rounded-xl border"
                />
                <textarea
                  rows={3}
                  value={customerInfo.specialNotes}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, specialNotes: e.target.value })}
                  placeholder="Special traditions, accessibility requests, or custom notes..."
                  className="sm:col-span-2 px-3 py-2.5 rounded-xl border"
                />
              </div>

              <div className="flex justify-between items-center pt-2">
                <button type="button" onClick={() => setStep(3)} className="px-5 py-2.5 rounded-xl border border-stone-300 text-sm cursor-pointer">
                  ← Back
                </button>
                {user ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitBooking}
                    className="px-7 py-3 rounded-xl gold-shimmer text-[#161412] font-bold text-sm shadow-lg cursor-pointer"
                  >
                    {submitting ? 'Submitting Request...' : 'Submit Booking Request & Generate Quotation'}
                  </button>
                ) : (
                  <Link to="/auth" className="px-7 py-3 rounded-xl bg-[#5B0E2D] text-white font-bold text-sm">
                    Sign In to Submit Booking Request
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: BOOKING ID, QUOTATION APPROVAL, PDF & RAZORPAY TEST PAYMENT */}
          {step === 5 && submittedBooking && (
            <div className="luxury-card rounded-2xl p-8 space-y-6 border-2 border-[#D4AF37]">
              <div className="flex items-center justify-between flex-wrap gap-3 border-b border-stone-200 pb-4">
                <div>
                  <span className="text-xs uppercase tracking-widest text-[#8A6D1B] font-bold">
                    Booking ID: {submittedBooking.bookingCode}
                  </span>
                  <h2 className="font-editorial text-3xl font-bold text-[#4A0E1C]">
                    Status: {submittedBooking.status}
                  </h2>
                </div>
                <button
                  onClick={handleDownloadPDF}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#5B0E2D] text-[#5B0E2D] text-xs font-bold hover:bg-[#F3EBD8] cursor-pointer"
                >
                  <FileDown className="w-4 h-4" /> Download PDF Quotation
                </button>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF6EE] text-xs text-stone-700 space-y-1">
                <div><strong>Destination:</strong> {submittedBooking.locationSnapshot?.cityName}, {submittedBooking.locationSnapshot?.stateName}</div>
                <div><strong>Venue:</strong> {submittedBooking.locationSnapshot?.venueName}</div>
                <div><strong>Dates:</strong> {submittedBooking.weddingStartDate} to {submittedBooking.weddingEndDate} ({submittedBooking.guestCount} guests)</div>
                <div><strong>Total Estimated Quotation:</strong> {formatINR(submittedBooking.pricingSummary?.totalEstimatedCost)}</div>
              </div>

              {!paymentResult ? (
                <div className="p-5 rounded-2xl luxury-gradient text-[#FAF6EE] space-y-4">
                  <div className="flex items-center gap-2 text-[#D4AF37]">
                    <ShieldCheck className="w-5 h-5" />
                    <h3 className="font-editorial text-xl font-bold">Step 18–20: Approve Quotation & Complete Advance (Razorpay Test Mode)</h3>
                  </div>
                  <p className="text-xs text-stone-200">
                    Final confirmation requires quotation approval and server-verified payment. No raw card details are ever stored.
                  </p>
                  <button
                    onClick={handleApproveAndPayTest}
                    disabled={submitting}
                    className="gold-shimmer text-[#161412] font-bold px-6 py-3 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" />
                    {submitting
                      ? 'Verifying Signature...'
                      : `Approve Quotation & Pay Advance (${formatINR(submittedBooking.pricingSummary?.advancePayment)}) — Test Mode`}
                  </button>
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-base">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    Payment Verified & Booking Confirmed!
                  </div>
                  <p className="text-xs">
                    Razorpay Test Payment ID: <code>{paymentResult.razorpayPaymentId}</code> • Amount Paid: <strong>{formatINR(paymentResult.amount)}</strong>
                  </p>
                  <Link
                    to="/dashboard/customer"
                    className="inline-block mt-2 px-5 py-2 rounded-xl bg-[#0D4F3C] text-white text-xs font-bold"
                  >
                    Open Customer Wedding Dashboard →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Live Quotation Panel */}
        <div className="lg:col-span-4">
          <BudgetSummaryPanel quote={quote} guestCount={guestCount} loading={quoteLoading} />
        </div>
      </div>
    </div>
  );
}
