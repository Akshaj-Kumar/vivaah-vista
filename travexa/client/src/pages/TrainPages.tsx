import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Train,
  Clock,
  ShieldAlert,
  ArrowRight,
  Route,
  Utensils,
  Plus,
  Trash2,
  ShoppingBag,
  Search,
  CheckCircle2,
  Ticket,
} from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { MultiServiceSearchPanel } from '../components/MultiServiceSearchPanel';
import { useAppStore } from '../store/useAppStore';

const POPULAR_CORRIDORS = [
  { label: 'Delhi → Mumbai', from: 'Delhi', to: 'Mumbai' },
  { label: 'Delhi → Varanasi', from: 'Delhi', to: 'Varanasi' },
  { label: 'Mumbai → Goa', from: 'Mumbai', to: 'Goa' },
  { label: 'Delhi → Agra', from: 'Delhi', to: 'Agra' },
  { label: 'Bengaluru → Chennai', from: 'Bengaluru', to: 'Chennai' },
  { label: 'Mumbai → Pune', from: 'Mumbai', to: 'Pune' },
  { label: 'Delhi → Jaipur', from: 'Delhi', to: 'Jaipur' },
  { label: 'Delhi → Kolkata', from: 'Delhi', to: 'Kolkata' },
];

export const TrainSearchPage: React.FC = () => {
  const { user } = useAppStore();
  const [pnrInput, setPnrInput] = useState('');
  const [pnrResult, setPnrResult] = useState<any>(null);
  const [pnrLoading, setPnrLoading] = useState(false);
  const [featuredTrains, setFeaturedTrains] = useState<any[]>([]);
  const [recentTrainPnrs, setRecentTrainPnrs] = useState<Array<{ pnr: string; title: string }>>([]);

  useEffect(() => {
    api.get('/catalog/trains').then((res) => setFeaturedTrains(res.data.data || [])).catch(() => {});
    if (user) {
      api
        .get('/bookings')
        .then((res) => {
          const pnrs: Array<{ pnr: string; title: string }> = [];
          (res.data.data || []).forEach((b: any) => {
            (b.items || []).forEach((it: any) => {
              if (it.serviceType === 'train' && it.pnr) {
                pnrs.push({ pnr: it.pnr, title: it.title });
              }
            });
          });
          setRecentTrainPnrs(pnrs);
        })
        .catch(() => {});
    }
  }, [user]);

  const lookupPnr = async (val: string) => {
    if (!val.trim()) return;
    setPnrLoading(true);
    try {
      const { data } = await api.get(`/catalog/trains/pnr/${encodeURIComponent(val.trim())}`);
      setPnrResult(data.data);
    } finally {
      setPnrLoading(false);
    }
  };

  const checkPnr = async (e: React.FormEvent) => {
    e.preventDefault();
    await lookupPnr(pnrInput);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-orange-300 text-xs font-bold mb-2">
            <Train className="h-3.5 w-3.5" /> Indian Railways Booking & PNR Module
          </span>
          <h1 className="font-display text-3xl font-extrabold">Train Search, Live PNR Tracking & Berth Selection</h1>
          <p className="text-sm text-blue-100 mt-1">
            Search Vande Bharat, Rajdhani, Shatabdi & Superfast trains with class fares (1A, 2A, 3A, CC, EC, SL), quotas, and full route schedules.
          </p>
        </div>
        <div className="text-slate-900 dark:text-slate-100">
          <MultiServiceSearchPanel initialTab="trains" />
        </div>
      </div>

      <DemoNoticeBanner
        moduleName="Indian Railways"
        customText="Live confirmed Indian Railways reservations require authorized IRCTC partner API credentials. TRAVEXA does not simulate live confirmed IRCTC tickets in production; schedules, fares, and PNR previews below operate in clearly labelled Demo Preview mode."
      />

      {/* Quick Popular Rail Corridors */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold">Popular Rail Corridors</h2>
        <div className="flex flex-wrap gap-2">
          {POPULAR_CORRIDORS.map((c) => (
            <Link
              key={c.label}
              to={`/trains/results?from=${encodeURIComponent(c.from)}&to=${encodeURIComponent(c.to)}`}
              className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold hover:border-blue-500 hover:text-blue-600 transition"
            >
              {c.label}
            </Link>
          ))}
          <Link
            to="/trains/results"
            className="px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
          >
            Browse All Trains ({featuredTrains.length})
          </Link>
        </div>
      </div>

      {/* PNR Status Tracker */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Ticket className="h-5 w-5 text-orange-500" /> Track Train PNR Status
            </h2>
            <p className="text-xs text-slate-500">Enter a 10-digit TRAVEXA demo PNR from your booked train tickets or test any PNR format.</p>
          </div>
        </div>

        <form onSubmit={checkPnr} className="flex flex-col sm:flex-row gap-3 max-w-xl">
          <input
            value={pnrInput}
            onChange={(e) => setPnrInput(e.target.value)}
            placeholder="Enter 10-digit PNR (e.g. 4123456789)..."
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm font-mono"
          />
          <button type="submit" disabled={pnrLoading} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold disabled:opacity-50">
            {pnrLoading ? 'Checking...' : 'Check PNR Status'}
          </button>
        </form>

        {recentTrainPnrs.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Your Booked Train PNRs:</span>
            {recentTrainPnrs.map((p) => (
              <button
                key={p.pnr}
                type="button"
                onClick={() => {
                  setPnrInput(p.pnr);
                  lookupPnr(p.pnr);
                }}
                className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-mono font-bold hover:bg-blue-100"
              >
                {p.pnr} ({p.title.split(' ')[0]})
              </button>
            ))}
          </div>
        )}

        {pnrResult && (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-2 text-xs">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div className="font-bold text-sm">PNR: <span className="font-mono text-blue-600">{pnrResult.pnr}</span> — {pnrResult.status}</div>
              {pnrResult.bookingReference && (
                <span className="font-mono px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  Ref: {pnrResult.bookingReference}
                </span>
              )}
            </div>
            <div className="text-slate-600 dark:text-slate-300 font-semibold">{pnrResult.trainTitle} {pnrResult.subtitle ? `• ${pnrResult.subtitle}` : ''}</div>
            {pnrResult.travelDate && <div className="text-slate-500">Journey Date: {pnrResult.travelDate} • Supplier Ref: {pnrResult.supplierRef}</div>}
            {pnrResult.passengers?.length > 0 && (
              <div className="pt-2 space-y-1">
                {pnrResult.passengers.map((pax: any, idx: number) => (
                  <div key={idx} className="flex justify-between rounded-lg bg-white dark:bg-slate-900 px-3 py-1.5">
                    <span>{idx + 1}. {pax.name}</span>
                    <span className="font-mono font-bold text-emerald-600">{pax.status} • {pax.coachBerth}</span>
                  </div>
                ))}
              </div>
            )}
            {pnrResult.note && <div className="text-slate-500">{pnrResult.note}</div>}
          </div>
        )}
      </div>

      {/* Featured Trains Showcase */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold">Featured Indian Railways Express Routes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredTrains.slice(0, 6).map((t) => {
            const minFare = Math.min(...t.classes.map((c: any) => c.fare));
            return (
              <Link
                key={t._id}
                to={`/trains/${t._id}/checkout?class=${t.classes[0]?.code}&date=2027-01-15`}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-500 transition space-y-2"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-orange-600">{t.trainType} • #{t.trainNumber}</span>
                  <span className="text-slate-500">{t.duration}</span>
                </div>
                <h3 className="font-bold text-base line-clamp-1">{t.trainName}</h3>
                <div className="text-xs text-slate-500">
                  {t.fromStationCode} ({t.departureTime}) → {t.toStationCode} ({t.arrivalTime})
                </div>
                <div className="pt-2 flex justify-between items-center border-t border-slate-100 dark:border-slate-800">
                  <span className="font-extrabold text-blue-700 dark:text-blue-400">From {formatINR(minFare)}</span>
                  <span className="text-xs font-bold text-orange-600">Select Class →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const TrainResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [trains, setTrains] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const date = searchParams.get('date') || '2027-01-15';

  const [q, setQ] = useState('');
  const [trainType, setTrainType] = useState('All');
  const [trainClass, setTrainClass] = useState(searchParams.get('class') || 'All');
  const [quota, setQuota] = useState(searchParams.get('quota') || 'General');
  const [timeSlot, setTimeSlot] = useState('');
  const [sortBy, setSortBy] = useState('departure');
  const [expandedRouteId, setExpandedRouteId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const p = new URLSearchParams();
    if (from) p.set('from', from);
    if (to) p.set('to', to);
    if (q) p.set('q', q);
    if (trainType !== 'All') p.set('trainType', trainType);
    if (trainClass !== 'All') p.set('trainClass', trainClass);
    if (timeSlot) p.set('timeSlot', timeSlot);
    p.set('sortBy', sortBy);

    api
      .get(`/catalog/trains?${p.toString()}`)
      .then((res) => setTrains(res.data.data || []))
      .finally(() => setLoading(false));
  }, [from, to, q, trainType, trainClass, timeSlot, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">
            Trains {from ? `from ${from}` : ''} {to ? `to ${to}` : '(All Available Routes)'}
          </h1>
          <p className="text-xs text-slate-500">Journey Date: {date} • Quota: {quota} • {trains.length} trains found</p>
        </div>
        <div className="flex gap-2">
          {(from || to) && (
            <button
              type="button"
              onClick={() => setSearchParams({ date })}
              className="text-xs font-bold px-4 py-2 rounded-xl border border-blue-600 text-blue-600"
            >
              Show All Trains
            </button>
          )}
          <Link to="/trains" className="text-xs font-bold px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700">
            Modify Search
          </Link>
        </div>
      </div>

      <DemoNoticeBanner moduleName="Indian Railways" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5 h-fit">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-sm">Filter Trains</h2>
            <button
              type="button"
              onClick={() => {
                setQ('');
                setTrainType('All');
                setTrainClass('All');
                setQuota('General');
                setTimeSlot('');
              }}
              className="text-xs font-semibold text-blue-600"
            >
              Reset
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase text-slate-500">Train No. / Name</label>
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="e.g. 22436, Rajdhani..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-8 pr-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase text-slate-500">Sort By</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold">
              <option value="departure">Earliest Departure</option>
              <option value="fastest">Fastest Travel Time</option>
              <option value="cheapest">Lowest Fare</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase text-slate-500">Quota</label>
            <select value={quota} onChange={(e) => setQuota(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold">
              <option value="General">General (GN)</option>
              <option value="Tatkal">Tatkal (TQ)</option>
              <option value="Ladies">Ladies (LD)</option>
              <option value="Senior Citizen">Senior Citizen (SS)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase text-slate-500">Train Class</label>
            <div className="flex flex-wrap gap-1.5">
              {['All', '1A', '2A', '3A', 'CC', 'EC', 'SL'].map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setTrainClass(cls)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                    trainClass === cls ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase text-slate-500">Train Type</label>
            <select value={trainType} onChange={(e) => setTrainType(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
              {['All', 'Vande Bharat', 'Rajdhani', 'Shatabdi', 'Duronto', 'Superfast', 'Express'].map((tt) => (
                <option key={tt} value={tt}>{tt}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase text-slate-500">Departure Window</label>
            <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
              <option value="">All Times</option>
              <option value="morning">Morning (05:00 – 12:00)</option>
              <option value="afternoon">Afternoon (12:00 – 17:00)</option>
              <option value="evening">Evening (17:00 – 21:00)</option>
              <option value="night">Night (21:00 – 05:00)</option>
            </select>
          </div>
        </aside>

        {/* Results List */}
        <div className="lg:col-span-3 space-y-4">
          {loading ? (
            [1, 2, 3].map((i) => <div key={i} className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />)
          ) : trains.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
              <Train className="h-10 w-10 text-slate-400 mx-auto" />
              <div className="font-bold text-base">No trains found for "{from || 'Any'}" → "{to || 'Any'}"</div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Try searching Delhi → Mumbai, Delhi → Varanasi, Mumbai → Goa, Bengaluru → Chennai, or view all seeded routes.
              </p>
              <button
                type="button"
                onClick={() => setSearchParams({ date })}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Show All Available Trains
              </button>
            </div>
          ) : (
            trains.map((t) => (
              <div key={t._id} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm">
                <div className="flex flex-wrap justify-between items-start gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-orange-600 uppercase">{t.trainType}</span>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">#{t.trainNumber}</span>
                      {t.hasPantry && (
                        <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-flex items-center gap-1 font-semibold">
                          <Utensils className="h-3 w-3" /> Pantry
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-lg">{t.trainName}</h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                      <div>
                        <span className="font-extrabold text-base">{t.departureTime}</span>{' '}
                        <span className="text-slate-500">{t.fromStationName} ({t.fromStationCode})</span>
                      </div>
                      <span className="text-slate-400 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {t.duration} ({t.distanceKm} km)
                      </span>
                      <div>
                        <span className="font-extrabold text-base">{t.arrivalTime}</span>{' '}
                        <span className="text-slate-500">{t.toStationName} ({t.toStationCode})</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500">
                      <span>Runs on: {t.runsOn?.join(', ')}</span>
                      <button
                        type="button"
                        onClick={() => setExpandedRouteId(expandedRouteId === t._id ? null : t._id)}
                        className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1"
                      >
                        <Route className="h-3.5 w-3.5" /> {expandedRouteId === t._id ? 'Hide Route & Stops' : `View Route (${t.routeStops?.length || 0} stops)`}
                      </button>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                    <ShieldAlert className="h-3.5 w-3.5" /> Demo Preview
                  </span>
                </div>

                {/* Expandable Route Stops Timeline */}
                {expandedRouteId === t._id && t.routeStops?.length > 0 && (
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-2 border border-slate-200 dark:border-slate-700">
                    <div className="text-xs font-bold uppercase text-slate-500">Train Schedule & Intermediate Stops</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                      {t.routeStops.map((st: any) => (
                        <div key={st.stationCode} className="rounded-xl bg-white dark:bg-slate-900 p-2.5 border border-slate-200 dark:border-slate-700">
                          <div className="font-bold">{st.stationName} ({st.stationCode})</div>
                          <div className="text-[11px] text-slate-500">Arr: {st.arrival} • Dep: {st.departure}</div>
                          <div className="text-[10px] text-blue-600 font-semibold">Day {st.day} • {st.distanceKm} km</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Class Availability Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {t.classes.map((c: any) => {
                    const effectiveFare = quota === 'Tatkal' ? c.fare + (c.tatkalCharges || 300) : c.fare;
                    return (
                      <div key={c.code} className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 flex items-center justify-between hover:border-blue-500 transition">
                        <div>
                          <div className="font-bold text-sm">{c.code} — {c.name}</div>
                          <div className="text-[11px] text-emerald-600 font-semibold">{c.availabilityStatus}</div>
                          {quota === 'Tatkal' && <div className="text-[10px] text-orange-600">Incl. Tatkal charge</div>}
                        </div>
                        <div className="text-right">
                          <div className="font-extrabold text-blue-700 dark:text-blue-400">{formatINR(effectiveFare)}</div>
                          <Link
                            to={`/trains/${t._id}/checkout?class=${c.code}&quota=${encodeURIComponent(quota)}&date=${date}`}
                            className="mt-1 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold"
                          >
                            Book <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ==================== TRAIN CHECKOUT & PASSENGER BERTH PREFERENCES ====================
interface RailPassenger {
  firstName: string;
  lastName: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  berthPreference: string;
}

export const TrainCheckoutPage: React.FC = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, addToCart, notify } = useAppStore();

  const [train, setTrain] = useState<any>(null);
  const [selectedClass, setSelectedClass] = useState(searchParams.get('class') || '');
  const [quota, setQuota] = useState(searchParams.get('quota') || 'General');
  const [travelDate, setTravelDate] = useState(searchParams.get('date') || '2027-01-15');
  const [boardingStation, setBoardingStation] = useState('');
  const [mealChoice, setMealChoice] = useState('No E-Catering');
  const [addInsurance, setAddInsurance] = useState(true);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '+919876543210');
  const [submitting, setSubmitting] = useState(false);

  const [passengers, setPassengers] = useState<RailPassenger[]>([
    {
      firstName: user?.name?.split(' ')[0] || 'Aarav',
      lastName: user?.name?.split(' ').slice(1).join(' ') || 'Sharma',
      age: 29,
      gender: 'male',
      berthPreference: 'Lower Berth',
    },
  ]);

  useEffect(() => {
    api.get(`/catalog/trains/${id}`).then((res) => {
      const t = res.data.data;
      setTrain(t);
      if (t?.classes?.length && (!selectedClass || !t.classes.some((c: any) => c.code === selectedClass))) {
        setSelectedClass(t.classes[0].code);
      }
      setBoardingStation(t?.fromStationName || '');
    });
  }, [id]);

  if (!train) return <div className="max-w-5xl mx-auto p-8 text-center">Loading train booking details...</div>;

  const cls = train.classes.find((c: any) => c.code === selectedClass) || train.classes[0];
  const perPaxFare = cls.fare + (quota === 'Tatkal' ? cls.tatkalCharges || 300 : 0);
  const mealCharge = mealChoice === 'No E-Catering' ? 0 : 220 * passengers.length;
  const insuranceCharge = addInsurance ? 35 * passengers.length : 0;
  const subtotal = perPaxFare * passengers.length + mealCharge + insuranceCharge;
  const taxes = Math.round(subtotal * 0.05);
  const total = Math.max(100, subtotal + taxes - discount);

  const addPassenger = () => {
    if (passengers.length >= 6) return notify('Maximum 6 passengers allowed per train PNR.', 'info');
    setPassengers([...passengers, { firstName: '', lastName: '', age: 26, gender: 'female', berthPreference: 'Side Lower' }]);
  };

  const updatePassenger = (idx: number, field: keyof RailPassenger, value: string | number) => {
    setPassengers(passengers.map((p, i) => (i === idx ? { ...p, [field]: value } : p)));
  };

  const applyCoupon = async () => {
    try {
      const { data } = await api.post('/catalog/coupons/validate', { code: couponCode, amount: subtotal, module: 'train' });
      setDiscount(data.data.discountAmount);
      notify(`Coupon applied! Saved ${formatINR(data.data.discountAmount)}`, 'success');
    } catch (err: any) {
      notify(err.response?.data?.message || 'Invalid coupon', 'error');
    }
  };

  const submitRailBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Please sign in to proceed with your train reservation.', 'info');
      navigate(`/login?redirect=/trains/${id}/checkout`);
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        idempotencyKey: `trn-${train._id}-${cls.code}-${Date.now()}`,
        items: [
          {
            serviceType: 'train',
            serviceRefId: train._id,
            title: `${train.trainNumber} ${train.trainName} (${cls.code})`,
            subtitle: `${boardingStation || train.fromStationCode} (${train.departureTime}) → ${train.toStationCode} (${train.arrivalTime}) • ${quota} Quota • ${mealChoice}`,
            supplierName: train.providerName,
            travelDate,
            quantity: passengers.length,
            unitPrice: Math.round(subtotal / passengers.length),
            taxes: Math.round(taxes / passengers.length),
            meta: { quota, classCode: cls.code, boardingStation, mealChoice, addInsurance },
          },
        ],
        travellers: passengers.map((p, idx) => ({
          firstName: p.firstName,
          lastName: p.lastName,
          age: p.age,
          gender: p.gender,
          seatAssigned: `${cls.code}-B${idx + 1}/${21 + idx * 2} (${p.berthPreference})`,
          mealSelected: mealChoice,
        })),
        contactEmail: contactEmail || user.email,
        contactPhone: contactPhone || user.phone || '+919876543210',
        couponCode: discount > 0 ? couponCode : undefined,
      });
      navigate(`/payment?bookingId=${data.data._id}`);
    } catch (err: any) {
      notify(err.response?.data?.message || 'Could not create train booking', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <DemoNoticeBanner moduleName="Indian Railways" />

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="text-xs font-bold text-orange-600 uppercase">{train.trainType} • #{train.trainNumber}</span>
          <h1 className="font-display text-2xl font-extrabold">{train.trainName}</h1>
          <p className="text-xs text-slate-500">{train.fromStationName} ({train.departureTime}) → {train.toStationName} ({train.arrivalTime}) • {train.duration}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {train.classes.map((c: any) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setSelectedClass(c.code)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold ${
                selectedClass === c.code ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300' : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              {c.code} ({formatINR(c.fare)})
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={submitRailBooking} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Journey Config */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold">Journey Date</label>
              <input type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold">Quota</label>
              <select value={quota} onChange={(e) => setQuota(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1">
                <option value="General">General (GN)</option>
                <option value="Tatkal">Tatkal (TQ)</option>
                <option value="Ladies">Ladies (LD)</option>
                <option value="Senior Citizen">Senior Citizen (SS)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold">Boarding Station</label>
              <select value={boardingStation} onChange={(e) => setBoardingStation(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1">
                {(train.routeStops?.length ? train.routeStops.slice(0, -1) : [{ stationName: train.fromStationName, stationCode: train.fromStationCode, departure: train.departureTime }]).map((st: any) => (
                  <option key={st.stationCode} value={st.stationName}>{st.stationName} ({st.departure})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Passengers */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-base">Passenger Details & Berth Preferences ({passengers.length}/6)</h2>
              <button type="button" onClick={addPassenger} className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300 text-xs font-bold inline-flex items-center gap-1">
                <Plus className="h-3.5 w-3.5" /> Add Passenger
              </button>
            </div>
            <div className="space-y-3">
              {passengers.map((p, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className="text-[11px] font-semibold">First Name *</label>
                    <input required value={p.firstName} onChange={(e) => updatePassenger(idx, 'firstName', e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold">Last Name *</label>
                    <input required value={p.lastName} onChange={(e) => updatePassenger(idx, 'lastName', e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold">Age *</label>
                    <input required type="number" min={1} max={110} value={p.age} onChange={(e) => updatePassenger(idx, 'age', Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold">Gender & Berth</label>
                    <div className="flex gap-1.5 mt-1">
                      <select value={p.gender} onChange={(e) => updatePassenger(idx, 'gender', e.target.value)} className="w-1/2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-2 text-xs">
                        <option value="male">M</option>
                        <option value="female">F</option>
                        <option value="other">O</option>
                      </select>
                      <select value={p.berthPreference} onChange={(e) => updatePassenger(idx, 'berthPreference', e.target.value)} className="w-1/2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-2 text-xs">
                        <option>Lower Berth</option>
                        <option>Middle Berth</option>
                        <option>Upper Berth</option>
                        <option>Side Lower</option>
                        <option>Side Upper</option>
                        <option>Window Seat</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    {passengers.length > 1 && (
                      <button type="button" onClick={() => setPassengers(passengers.filter((_, i) => i !== idx))} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="text-xs font-semibold">Contact Email (For Demo E-Ticket)</label>
                <input required type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold">E-Catering Meal Preference</label>
                <select value={mealChoice} onChange={(e) => setMealChoice(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1">
                  <option>No E-Catering</option>
                  <option>Veg Standard Thali (+₹220/pax)</option>
                  <option>Non-Veg Meal Box (+₹220/pax)</option>
                  <option>Jain Meal (+₹220/pax)</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={addInsurance} onChange={(e) => setAddInsurance(e.target.checked)} className="accent-blue-600" />
              Add Rail Travel Accident & Baggage Cover (₹35/passenger)
            </label>
          </div>
        </div>

        {/* Fare Summary */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 h-fit sticky top-24">
          <h2 className="font-bold text-base">Rail Fare Breakdown</h2>
          <div className="flex gap-2">
            <input value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="Coupon (TRAVEXA10)" className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
            <button type="button" onClick={applyCoupon} className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Apply</button>
          </div>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between"><span>Ticket Fare ({passengers.length} × {formatINR(perPaxFare)})</span><span>{formatINR(perPaxFare * passengers.length)}</span></div>
            {mealCharge > 0 && <div className="flex justify-between"><span>E-Catering</span><span>{formatINR(mealCharge)}</span></div>}
            {insuranceCharge > 0 && <div className="flex justify-between"><span>Rail Insurance</span><span>{formatINR(insuranceCharge)}</span></div>}
            <div className="flex justify-between"><span>GST & IRCTC Convenience Fee</span><span>{formatINR(taxes)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-600 font-semibold"><span>Discount</span><span>-{formatINR(discount)}</span></div>}
            <div className="flex justify-between font-extrabold text-lg pt-2 border-t border-slate-100 dark:border-slate-800">
              <span>Total Payable</span><span className="text-blue-700 dark:text-blue-400">{formatINR(total)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              addToCart({
                id: `train-${train._id}-${cls.code}`,
                serviceType: 'train',
                serviceRefId: train._id,
                title: `${train.trainNumber} ${train.trainName} (${cls.code})`,
                subtitle: `${boardingStation} → ${train.toStationCode} • ${quota}`,
                supplierName: train.providerName,
                travelDate,
                quantity: passengers.length,
                unitPrice: Math.round(subtotal / passengers.length),
                taxes: Math.round(taxes / passengers.length),
              })
            }
            className="w-full py-2.5 rounded-xl border border-blue-600 text-blue-700 dark:text-blue-300 font-bold text-xs inline-flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="h-4 w-4" /> Add to Trip Bundle
          </button>

          <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-lg disabled:opacity-50">
            {submitting ? 'Generating Demo PNR...' : 'Proceed to Payment'}
          </button>

          <div className="text-[11px] text-slate-500 flex items-start gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
            Generates a trackable 10-digit TRAVEXA Demo PNR upon confirmation.
          </div>
        </div>
      </form>
    </div>
  );
};
