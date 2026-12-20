import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Palmtree, Star, Check, X, Sparkles, Calendar, Users, ArrowRight, Heart, Send } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

const PACKAGE_CATEGORIES = [
  'All',
  'Domestic India Packages',
  'International Packages',
  'Honeymoon Packages',
  'Family Holiday Packages',
  'Adventure Packages',
  'Luxury Holiday Packages',
  'Budget Holiday Packages',
  'Group Tours',
  'Solo Travel Packages',
  'Weekend Getaways',
  'Religious Tours',
  'Wildlife Tours',
  'Beach Holidays',
  'Mountain Holidays',
  'Corporate Travel Packages',
  'Student Tours',
  'Customized Holiday Packages',
];

export const HolidayPackagesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [packages, setPackages] = useState<any[]>([]);
  const [category, setCategory] = useState('All');
  const [scope, setScope] = useState<'all' | 'domestic' | 'international'>('all');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');

  useEffect(() => {
    const p = new URLSearchParams();
    if (destination) p.set('destination', destination);
    if (category !== 'All') p.set('category', category);
    if (scope !== 'all') p.set('scope', scope);
    api.get(`/catalog/packages?${p.toString()}`).then((res) => setPackages(res.data.data || []));
  }, [destination, category, scope]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold">Holiday & Tour Packages Marketplace</h1>
          <p className="text-sm text-blue-100">
            Explore curated Domestic India (Goa, Manali, Kashmir, Ladakh, Kerala, Rajasthan, Andaman) & International (Dubai, Maldives, Bali, Switzerland, Japan) escapes.
          </p>
        </div>
        <Link to="/trip-planner" className="px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm inline-flex items-center gap-2 shrink-0">
          <Sparkles className="h-4 w-4" /> Customize Your Own Trip
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap gap-2">
          {(['all', 'domestic', 'international'] as const).map((s) => (
            <button key={s} type="button" onClick={() => setScope(s)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize ${scope === s ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
              {s === 'all' ? 'All Destinations' : s}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Search Goa, Manali, Dubai..." className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs max-w-[210px]">
            {PACKAGE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packages.map((pkg) => (
          <Link key={pkg._id} to={`/packages/${pkg.slug}`} className="group rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col">
            <div className="relative h-52 overflow-hidden">
              <img src={pkg.images?.[0]} alt={pkg.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0A192F]/85 text-white text-xs font-bold">
                {pkg.durationDays} Days / {pkg.durationNights} Nights
              </span>
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white text-slate-900 text-xs font-bold flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" /> {pkg.rating}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="text-xs font-bold text-orange-600 uppercase">{pkg.destination}, {pkg.country}</div>
                <h3 className="font-display font-bold text-lg mt-1">{pkg.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{pkg.hotelCategory} • {pkg.mealsIncluded}</p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 block">Per Person</span>
                  <span className="text-xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(pkg.startingPrice)}</span>
                </div>
                <span className="px-4 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold">View Itinerary</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const PackageDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, notify } = useAppStore();
  const [pkg, setPkg] = useState<any>(null);
  const [travellersCount, setTravellersCount] = useState(2);
  const [travelDate, setTravelDate] = useState('2027-02-10');
  const [customNote, setCustomNote] = useState('');

  useEffect(() => {
    api.get(`/catalog/packages/${id}`).then((res) => setPkg(res.data.data));
  }, [id]);

  if (!pkg) return <div className="max-w-5xl mx-auto p-8 text-center">Loading package details...</div>;

  const subtotal = pkg.startingPrice * travellersCount;
  const taxes = Math.round(subtotal * 0.05);

  const bookPackage = async () => {
    if (!user) {
      notify('Please log in to book this holiday package.', 'info');
      navigate('/login');
      return;
    }
    const { data } = await api.post('/bookings', {
      idempotencyKey: `pkg-${pkg._id}-${Date.now()}`,
      items: [
        {
          serviceType: 'package',
          serviceRefId: pkg._id,
          title: pkg.name,
          subtitle: `${pkg.durationDays}D/${pkg.durationNights}N • ${pkg.hotelCategory}`,
          supplierName: 'TRAVEXA Holidays',
          travelDate,
          quantity: travellersCount,
          unitPrice: pkg.startingPrice,
          taxes: Math.round(pkg.startingPrice * 0.05),
          meta: { customNote },
        },
      ],
      travellers: Array.from({ length: travellersCount }, (_, idx) => ({
        firstName: idx === 0 ? user.name.split(' ')[0] : `Guest ${idx + 1}`,
        lastName: user.name.split(' ').slice(1).join(' ') || 'Traveller',
      })),
      contactEmail: user.email,
      contactPhone: user.phone || '+919876543210',
      notes: customNote,
    });
    navigate(`/payment?bookingId=${data.data._id}`);
  };

  const saveWishlist = async () => {
    if (!user) return notify('Sign in to save packages.', 'info');
    await api.post('/wishlist', {
      itemType: 'package',
      itemRefId: pkg._id,
      slug: pkg.slug,
      title: pkg.name,
      subtitle: `${pkg.destination}, ${pkg.country} • ${pkg.durationDays}D/${pkg.durationNights}N`,
      imageUrl: pkg.images?.[0],
      price: pkg.startingPrice,
    });
    notify('Saved package to Wishlist!', 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <span className="text-xs font-bold text-orange-600 uppercase">{pkg.destination}, {pkg.country} • {pkg.durationDays} Days / {pkg.durationNights} Nights</span>
          <h1 className="font-display text-3xl font-extrabold mt-1">{pkg.name}</h1>
          <p className="text-sm text-slate-500 mt-1">{pkg.hotelCategory} • {pkg.transportationDetails} • {pkg.mealsIncluded}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={saveWishlist} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5">
            <Heart className="h-4 w-4 text-rose-500" /> Wishlist
          </button>
          <Link to={`/trip-planner?dest=${encodeURIComponent(pkg.destination)}`} className="px-4 py-2 rounded-xl bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300 text-xs font-bold inline-flex items-center gap-1.5">
            <Sparkles className="h-4 w-4" /> Customize Itinerary
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(pkg.images || []).slice(0, 2).map((img: string, idx: number) => (
          <img key={idx} src={img} alt={pkg.name} className="h-72 w-full object-cover rounded-3xl" />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold">Day-Wise Itinerary</h2>
            <div className="space-y-4">
              {(pkg.dayWiseItinerary || []).map((d: any) => (
                <div key={d.day} className="rounded-2xl border border-slate-100 dark:border-slate-800 p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-orange-600">Day {d.day}</span>
                    <span className="text-xs text-slate-500">Meals: {d.meals} • Stay: {d.stay}</span>
                  </div>
                  <h3 className="font-bold text-base">{d.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{d.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-2">
              <h3 className="font-bold text-sm text-emerald-800 dark:text-emerald-300">Included Services</h3>
              {(pkg.inclusions || []).map((inc: string) => (
                <div key={inc} className="text-xs flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-600" /> {inc}</div>
              ))}
            </div>
            <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 p-5 space-y-2">
              <h3 className="font-bold text-sm text-rose-800 dark:text-rose-300">Excluded Services</h3>
              {(pkg.exclusions || []).map((exc: string) => (
                <div key={exc} className="text-xs flex items-center gap-2"><X className="h-3.5 w-3.5 text-rose-600" /> {exc}</div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 h-fit sticky top-24">
          <div className="flex justify-between items-baseline">
            <span className="text-xs text-slate-500">Package Price</span>
            <span className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(pkg.startingPrice)}<span className="text-xs font-normal">/person</span></span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500">Departure Date</label>
              <input type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500">Travellers</label>
              <input type="number" min={1} max={20} value={travellersCount} onChange={(e) => setTravellersCount(Math.max(1, Number(e.target.value)))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase text-slate-500">Customization Requests (Optional)</label>
            <textarea rows={2} value={customNote} onChange={(e) => setCustomNote(e.target.value)} placeholder="Room upgrade, honeymoon decor, Jain meals..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
          </div>
          <div className="space-y-1 text-sm pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex justify-between"><span>Base ({travellersCount} pax)</span><span>{formatINR(subtotal)}</span></div>
            <div className="flex justify-between"><span>GST (5%)</span><span>{formatINR(taxes)}</span></div>
            <div className="flex justify-between font-extrabold text-lg pt-1"><span>Total</span><span className="text-blue-700 dark:text-blue-400">{formatINR(subtotal + taxes)}</span></div>
          </div>
          <button type="button" onClick={bookPackage} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-lg">
            Book Package Now
          </button>
          <p className="text-[11px] text-slate-500">{pkg.cancellationPolicy}</p>
        </div>
      </div>
    </div>
  );
};

// ==================== CUSTOMIZED TRIP PLANNER ====================
export const TripPlannerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { notify } = useAppStore();

  const [form, setForm] = useState({
    startingCity: 'Delhi',
    destination: searchParams.get('dest') || 'Manali',
    startDate: '2027-02-15',
    durationDays: 5,
    travellersCount: 4,
    budget: 50000,
    preferredTransport: 'Private Cab',
    hotelCategory: '4-star',
    foodPreferences: 'Local & North Indian',
    activities: ['Paragliding', 'River Rafting'],
    sightseeingPreferences: ['Mountains', 'Temples & Culture'],
    travelStyle: 'Adventure & Leisure',
    tierPreference: 'Balanced' as 'Budget' | 'Balanced' | 'Luxury',
  });

  const [itinerary, setItinerary] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generatePlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/catalog/trip-planner/generate', form);
      setItinerary(data.data);
      notify('Custom travel itinerary & cost breakdown generated!', 'success');
    } catch {
      notify('Could not generate itinerary.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const requestQuotation = async () => {
    if (!itinerary?._id) return;
    const { data } = await api.post(`/catalog/trip-planner/${itinerary._id}/quote`);
    setItinerary(data.data);
    notify('Custom quotation request sent to TRAVEXA Holiday Experts!', 'success');
  };

  const updateDayHeading = (dayIdx: number, val: string) => {
    if (!itinerary) return;
    const updatedDays = itinerary.days.map((d: any, i: number) => (i === dayIdx ? { ...d, heading: val } : d));
    setItinerary({ ...itinerary, days: updatedDays });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-orange-300">
          <Sparkles className="h-4 w-4" /> Intelligent Trip Architecture
        </span>
        <h1 className="font-display text-3xl font-extrabold">Customized Trip Planner</h1>
        <p className="text-sm text-blue-100 max-w-2xl">
          Configure your starting city, destination, duration, budget, transport, hotel category, food & activities. TRAVEXA builds an editable day-wise itinerary and expense estimate.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={generatePlan} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 h-fit">
          <h2 className="font-bold text-lg">Trip Preferences</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold">Starting City</label>
              <input value={form.startingCity} onChange={(e) => setForm({ ...form, startingCity: e.target.value })} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold">Destination</label>
              <input value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold">Start Date</label>
              <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold">Duration (Days)</label>
              <input type="number" min={1} max={15} value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold">Travellers</label>
              <input type="number" min={1} max={30} value={form.travellersCount} onChange={(e) => setForm({ ...form, travellersCount: Number(e.target.value) })} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold">Total Budget (INR)</label>
              <input type="number" min={5000} step={1000} value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold">Transport</label>
              <select value={form.preferredTransport} onChange={(e) => setForm({ ...form, preferredTransport: e.target.value })} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1">
                <option>Private Cab</option>
                <option>Flight + Cab</option>
                <option>Train + Cab</option>
                <option>Volvo Bus</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold">Hotel Category</label>
              <select value={form.hotelCategory} onChange={(e) => setForm({ ...form, hotelCategory: e.target.value })} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1">
                <option>3-star</option>
                <option>4-star</option>
                <option>5-star Luxury</option>
                <option>Boutique Homestay</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold">Food & Travel Style</label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <input value={form.foodPreferences} onChange={(e) => setForm({ ...form, foodPreferences: e.target.value })} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
              <select value={form.tierPreference} onChange={(e) => setForm({ ...form, tierPreference: e.target.value as any })} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
                <option value="Budget">Budget Friendly</option>
                <option value="Balanced">Balanced</option>
                <option value="Luxury">Luxury</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-lg">
            {loading ? 'Generating Itinerary...' : 'Generate Suggested Travel Plan'}
          </button>
        </form>

        <div className="lg:col-span-2 space-y-6">
          {!itinerary ? (
            <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3">
              <Sparkles className="h-10 w-10 text-orange-500 mx-auto" />
              <h3 className="font-bold text-lg">Ready to Architect Your Trip</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Click "Generate Suggested Travel Plan" on the left (pre-loaded with Manali • 5 Days • 4 Travellers • ₹50,000 example) to preview your personalized day-by-day schedule and expense breakdown.
              </p>
              <button type="button" onClick={() => generatePlan()} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">
                Generate Sample Manali Plan Now
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-extrabold">{itinerary.title}</h2>
                    <p className="text-xs text-slate-500">From {itinerary.startingCity} • {itinerary.preferredTransport} • {itinerary.hotelCategory}</p>
                  </div>
                  <button
                    type="button"
                    onClick={requestQuotation}
                    disabled={itinerary.quotationRequested}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" /> {itinerary.quotationRequested ? 'Quotation Requested ✓' : 'Request Customized Quotation'}
                  </button>
                </div>

                {/* Expense Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2">
                  {[
                    { label: 'Stay', val: itinerary.expenseBreakdown.accommodation },
                    { label: 'Transport', val: itinerary.expenseBreakdown.transportation },
                    { label: 'Food', val: itinerary.expenseBreakdown.food },
                    { label: 'Activities', val: itinerary.expenseBreakdown.activities },
                    { label: 'Sightseeing', val: itinerary.expenseBreakdown.sightseeing },
                    { label: 'Est. Total', val: itinerary.expenseBreakdown.totalEstimated, highlight: true },
                  ].map((b) => (
                    <div key={b.label} className={`rounded-2xl p-3 border ${b.highlight ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                      <div className="text-[11px] font-semibold text-slate-500">{b.label}</div>
                      <div className="font-extrabold text-sm mt-0.5">{formatINR(b.val)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Editable Day-Wise Cards */}
              <div className="space-y-3">
                {itinerary.days.map((d: any, idx: number) => (
                  <div key={d.day} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase text-orange-600">Day {d.day}</span>
                      <span className="text-xs font-bold text-blue-600">Est. {formatINR(d.estimatedCost)}</span>
                    </div>
                    <input
                      value={d.heading}
                      onChange={(e) => updateDayHeading(idx, e.target.value)}
                      className="w-full font-bold text-base bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600 dark:text-slate-400 pt-1">
                      <div><strong className="text-slate-800 dark:text-slate-200">Morning:</strong> {d.morning}</div>
                      <div><strong className="text-slate-800 dark:text-slate-200">Afternoon:</strong> {d.afternoon}</div>
                      <div><strong className="text-slate-800 dark:text-slate-200">Evening:</strong> {d.evening}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
