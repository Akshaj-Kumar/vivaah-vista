import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Compass, Anchor, Shield, FileCheck2, MapPin, Star, Clock, AlertTriangle, ShoppingBag, Check } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

// ==================== ACTIVITIES ====================
export const ActivitiesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [activities, setActivities] = useState<any[]>([]);
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const p = new URLSearchParams();
    if (city) p.set('city', city);
    if (category !== 'All') p.set('category', category);
    api.get(`/catalog/activities?${p.toString()}`).then((res) => setActivities(res.data.data || []));
  }, [city, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-3">
        <h1 className="font-display text-3xl font-extrabold">Activities, Adventure Sports & Experiences</h1>
        <p className="text-sm text-blue-100">Paragliding, river rafting, scuba diving, desert safaris, cultural walks, food experiences & more.</p>
        <div className="flex flex-wrap gap-3 pt-2 text-slate-900">
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Filter by city (Manali, Goa, Dubai, Delhi...)" className="rounded-xl px-4 py-2.5 text-sm bg-white min-w-[260px]" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl px-4 py-2.5 text-sm bg-white">
            {['All', 'Paragliding', 'Scuba Diving', 'River Rafting', 'Desert Safari', 'Food Experiences', 'Adventure Sports', 'Trekking', 'Cultural Experiences'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {activities.map((a) => (
          <Link key={a._id} to={`/activities/${a.slug}`} className="group rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-xl transition">
            <div className="relative h-48 overflow-hidden">
              <img src={a.images?.[0]} alt={a.title} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-orange-500 text-white text-[11px] font-bold">{a.category}</span>
            </div>
            <div className="p-5 space-y-2">
              <div className="flex justify-between text-xs text-slate-500">
                <span>{a.city}, {a.country}</span>
                <span className="font-bold text-amber-600 flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-500" /> {a.rating}</span>
              </div>
              <h3 className="font-bold text-lg line-clamp-1">{a.title}</h3>
              <div className="text-xs text-slate-500 flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {a.duration}</div>
              <div className="pt-2 flex justify-between items-center">
                <span className="text-lg font-extrabold text-blue-700 dark:text-blue-400">{formatINR(a.pricePerPerson)}<span className="text-xs font-normal">/person</span></span>
                <span className="text-xs font-bold text-orange-600">Book Activity →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const ActivityDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, addToCart, notify } = useAppStore();
  const [act, setAct] = useState<any>(null);
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState('2027-01-20');

  useEffect(() => {
    api.get(`/catalog/activities/${id}`).then((res) => setAct(res.data.data));
  }, [id]);

  if (!act) return <div className="max-w-5xl mx-auto p-8 text-center">Loading activity...</div>;

  const bookActivity = async () => {
    if (!user) {
      notify('Please log in to book this experience.', 'info');
      navigate('/login');
      return;
    }
    const { data } = await api.post('/bookings', {
      idempotencyKey: `act-${act._id}-${Date.now()}`,
      items: [
        {
          serviceType: 'activity',
          serviceRefId: act._id,
          title: act.title,
          subtitle: `${act.city} • ${act.duration}`,
          supplierName: 'TRAVEXA Experiences Partner',
          travelDate: date,
          quantity: guests,
          unitPrice: act.pricePerPerson,
          taxes: Math.round(act.pricePerPerson * 0.18),
        },
      ],
      travellers: [{ firstName: user.name.split(' ')[0], lastName: user.name.split(' ').slice(1).join(' ') || 'Guest' }],
      contactEmail: user.email,
      contactPhone: user.phone || '+919876543210',
    });
    navigate(`/payment?bookingId=${data.data._id}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <img src={act.images?.[0]} alt={act.title} className="h-72 w-full object-cover rounded-3xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <span className="text-xs font-bold text-orange-600 uppercase">{act.category} • {act.city}</span>
          <h1 className="font-display text-2xl font-extrabold">{act.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{act.description}</p>
          <div className="space-y-1.5">
            <h3 className="font-bold text-sm">Highlights & Inclusions</h3>
            {(act.highlights || []).map((h: string) => (
              <div key={h} className="text-xs flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-600" /> {h}</div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 h-fit">
          <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(act.pricePerPerson)}<span className="text-xs font-normal text-slate-500"> / person</span></div>
          <div>
            <label className="text-xs font-semibold">Activity Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold">Participants</label>
            <input type="number" min={1} max={20} value={guests} onChange={(e) => setGuests(Math.max(1, Number(e.target.value)))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs mt-1" />
          </div>
          <button
            type="button"
            onClick={() =>
              addToCart({
                id: `act-${act._id}`,
                serviceType: 'activity',
                serviceRefId: act._id,
                title: act.title,
                subtitle: `${act.city} • ${act.duration}`,
                supplierName: 'TRAVEXA Experiences',
                travelDate: date,
                quantity: guests,
                unitPrice: act.pricePerPerson,
                taxes: Math.round(act.pricePerPerson * 0.18),
              })
            }
            className="w-full py-2.5 rounded-xl border border-blue-600 text-blue-700 dark:text-blue-300 font-bold text-xs inline-flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="h-4 w-4" /> Add to Trip Bundle
          </button>
          <button type="button" onClick={bookActivity} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm">
            Book Now ({formatINR(act.pricePerPerson * guests)})
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== CRUISES ====================
export const CruisesPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, notify } = useAppStore();
  const [cruises, setCruises] = useState<any[]>([]);
  const [selectedCabins, setSelectedCabins] = useState<Record<string, string>>({});

  useEffect(() => {
    api.get('/catalog/cruises').then((res) => setCruises(res.data.data || []));
  }, []);

  const bookCruise = async (c: any) => {
    const cabinType = selectedCabins[c._id] || c.cabins[0]?.type;
    const cabin = c.cabins.find((x: any) => x.type === cabinType) || c.cabins[0];
    if (!user) {
      notify('Please sign in to reserve a cruise cabin.', 'info');
      navigate('/login');
      return;
    }
    const { data } = await api.post('/bookings', {
      idempotencyKey: `crs-${c._id}-${cabin.type}-${Date.now()}`,
      items: [
        {
          serviceType: 'cruise',
          serviceRefId: c._id,
          title: `${c.name} (${cabin.type} Cabin)`,
          subtitle: `${c.cruiseLine} • ${c.durationNights} Nights from ${c.departurePort}`,
          supplierName: c.cruiseLine,
          travelDate: c.departureDates?.[0] || '2027-01-12',
          quantity: 2,
          unitPrice: cabin.pricePerGuest,
          taxes: Math.round(cabin.pricePerGuest * 0.18),
        },
      ],
      travellers: [{ firstName: user.name.split(' ')[0], lastName: user.name.split(' ').slice(1).join(' ') || 'Guest' }],
      contactEmail: user.email,
      contactPhone: user.phone || '+919876543210',
    });
    navigate(`/payment?bookingId=${data.data._id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-2">
        <h1 className="font-display text-3xl font-extrabold flex items-center gap-2"><Anchor className="h-7 w-7 text-orange-400" /> Domestic & International Cruise Voyages</h1>
        <p className="text-sm text-blue-100">Luxury ocean cruises, family sailings & honeymoon suites with cabin selection and port itineraries.</p>
      </div>

      <div className="space-y-6">
        {cruises.map((c) => {
          const activeCabinType = selectedCabins[c._id] || c.cabins[0]?.type;
          const activeCabin = c.cabins.find((x: any) => x.type === activeCabinType) || c.cabins[0];
          return (
            <div key={c._id} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-3">
              <img src={c.images?.[0]} alt={c.name} className="h-64 lg:h-full w-full object-cover" />
              <div className="lg:col-span-2 p-6 space-y-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-orange-600 uppercase">{c.type} • {c.theme} • {c.durationNights} Nights</span>
                    <h2 className="font-display text-xl font-bold mt-0.5">{c.name}</h2>
                    <p className="text-xs text-slate-500">{c.cruiseLine} • Ports: {c.portsOfCall.join(' → ')}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(activeCabin?.pricePerGuest)}</div>
                    <div className="text-[11px] text-slate-500">per guest ({activeCabin?.type})</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {c.cabins.map((cab: any) => (
                    <button
                      key={cab.type}
                      type="button"
                      onClick={() => setSelectedCabins({ ...selectedCabins, [c._id]: cab.type })}
                      className={`rounded-xl border p-2.5 text-left text-xs ${
                        activeCabinType === cab.type ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 font-bold' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div>{cab.type}</div>
                      <div className="text-blue-600">{formatINR(cab.pricePerGuest)}</div>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-500">{c.facilities.slice(0, 4).join(' • ')}</div>
                  <button type="button" onClick={() => bookCruise(c)} className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold">
                    Book Cabin (2 Guests)
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ==================== TRAVEL INSURANCE ====================
export const InsurancePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, notify } = useAppStore();
  const [plans, setPlans] = useState<any[]>([]);
  const [days, setDays] = useState(5);

  useEffect(() => {
    api.get('/catalog/insurance').then((res) => setPlans(res.data.data || []));
  }, []);

  const buyInsurance = async (plan: any) => {
    if (!user) {
      notify('Please sign in to purchase travel insurance.', 'info');
      navigate('/login');
      return;
    }
    const premium = plan.basePremium + plan.pricePerDay * days;
    const { data } = await api.post('/bookings', {
      idempotencyKey: `ins-${plan._id}-${Date.now()}`,
      items: [
        {
          serviceType: 'insurance',
          serviceRefId: plan._id,
          title: `${plan.planName} (${days} Days)`,
          subtitle: `${plan.scope} • Medical: ${plan.medicalEmergencyCover}`,
          supplierName: plan.providerName,
          travelDate: '2027-01-15',
          quantity: 1,
          unitPrice: premium,
          taxes: Math.round(premium * 0.18),
        },
      ],
      travellers: [{ firstName: user.name.split(' ')[0], lastName: user.name.split(' ').slice(1).join(' ') || 'Insured' }],
      contactEmail: user.email,
      contactPhone: user.phone || '+919876543210',
    });
    navigate(`/payment?bookingId=${data.data._id}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-2">
        <h1 className="font-display text-3xl font-extrabold flex items-center gap-2"><Shield className="h-7 w-7 text-orange-400" /> Domestic & International Travel Insurance</h1>
        <p className="text-sm text-blue-100">Medical emergency, trip cancellation, baggage loss & flight delay coverage through authorized insurance partners.</p>
      </div>

      <div className="flex items-center gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 w-fit">
        <span className="text-xs font-bold">Trip Duration (Days):</span>
        <input type="number" min={1} max={90} value={days} onChange={(e) => setDays(Math.max(1, Number(e.target.value)))} className="w-20 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-sm font-bold" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map((p) => {
          const premium = p.basePremium + p.pricePerDay * days;
          return (
            <div key={p._id} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold text-orange-600 uppercase">{p.scope} Coverage</span>
                  <h2 className="font-display text-xl font-bold mt-0.5">{p.planName}</h2>
                  <p className="text-[11px] text-slate-500">{p.providerName}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(premium)}</div>
                  <div className="text-[11px] text-slate-400">for {days} days + GST</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800 p-3.5 rounded-2xl">
                <div><strong>Medical:</strong> {p.medicalEmergencyCover}</div>
                <div><strong>Cancellation:</strong> {p.tripCancellationCover}</div>
                <div><strong>Baggage Loss:</strong> {p.baggageLossCover}</div>
                <div><strong>Flight Delay:</strong> {p.flightDelayCover}</div>
              </div>
              <p className="text-[11px] text-amber-700 dark:text-amber-300">{p.authorizedPartnerNotice}</p>
              <button type="button" onClick={() => buyInsurance(p)} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm">
                Select & Proceed to Checkout
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ==================== VISA & PASSPORT ASSISTANCE ====================
export const VisaAssistancePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, notify } = useAppStore();
  const [visas, setVisas] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get(`/catalog/visa?q=${encodeURIComponent(search)}`).then((res) => setVisas(res.data.data || []));
  }, [search]);

  const requestVisaAssist = async (v: any) => {
    if (!user) {
      notify('Please sign in to start a visa assistance request.', 'info');
      navigate('/login');
      return;
    }
    const { data } = await api.post('/bookings', {
      idempotencyKey: `visa-${v._id}-${Date.now()}`,
      items: [
        {
          serviceType: 'visa',
          serviceRefId: v._id,
          title: `${v.country} — ${v.visaType}`,
          subtitle: `Processing: ${v.processingTime} • Validity: ${v.validity}`,
          supplierName: 'TRAVEXA Documentation Assistance Desk',
          travelDate: '2027-02-01',
          quantity: 1,
          unitPrice: v.embassyFee + v.assistanceFee,
          taxes: Math.round(v.assistanceFee * 0.18),
        },
      ],
      travellers: [{ firstName: user.name.split(' ')[0], lastName: user.name.split(' ').slice(1).join(' ') || 'Applicant' }],
      contactEmail: user.email,
      contactPhone: user.phone || '+919876543210',
    });
    navigate(`/payment?bookingId=${data.data._id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-3">
        <h1 className="font-display text-3xl font-extrabold flex items-center gap-2"><FileCheck2 className="h-7 w-7 text-orange-400" /> Visa & Passport Documentation Assistance</h1>
        <p className="text-sm text-blue-100">Country-wise checklists, appointment scheduling support, and passport renewal guidance.</p>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search country (Dubai, Singapore, Schengen, Japan...)" className="rounded-xl px-4 py-2.5 text-sm text-slate-900 bg-white w-full max-w-md" />
      </div>

      <div className="rounded-2xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 p-4 flex items-start gap-3 text-xs text-blue-900 dark:text-blue-200">
        <AlertTriangle className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <strong>Official Distinction Notice:</strong> TRAVEXA provides private visa documentation, itinerary preparation, and appointment assistance. TRAVEXA is not an official government embassy, consulate, or passport issuing authority; visa approval decisions rest solely with the respective embassy.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visas.map((v) => (
          <div key={v._id} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-bold text-orange-600 uppercase">{v.region} • {v.entryType} Entry</span>
                <h2 className="font-display text-xl font-bold mt-0.5">{v.country}</h2>
                <p className="text-xs text-slate-500">{v.visaType} • Processing: {v.processingTime}</p>
              </div>
              <div className="text-right">
                <div className="text-xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(v.embassyFee + v.assistanceFee)}</div>
                <div className="text-[11px] text-slate-400">Embassy {formatINR(v.embassyFee)} + Assist {formatINR(v.assistanceFee)}</div>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-bold">Required Documents:</div>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-400">
                {v.requiredDocuments.map((doc: string) => <li key={doc}>{doc}</li>)}
              </ul>
            </div>

            <div className="space-y-1 text-xs bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
              <div className="font-bold">Passport Guidance:</div>
              {v.passportGuidance.map((pg: string) => <div key={pg} className="text-slate-500">• {pg}</div>)}
            </div>

            <button type="button" onClick={() => requestVisaAssist(v)} className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs">
              Start Visa Documentation Assistance
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== DESTINATION GUIDES ====================
export const DestinationGuidesPage: React.FC = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const [guides, setGuides] = useState<any[]>([]);
  const [single, setSingle] = useState<any>(null);
  const [regionType, setRegionType] = useState(searchParams.get('regionType') || 'All');

  useEffect(() => {
    if (slug) {
      api.get(`/catalog/destinations/${slug}`).then((res) => setSingle(res.data.data));
    } else {
      setSingle(null);
      api.get(`/catalog/destinations?regionType=${regionType}`).then((res) => setGuides(res.data.data || []));
    }
  }, [slug, regionType]);

  if (slug && single) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="relative h-80 rounded-3xl overflow-hidden">
          <img src={single.coverImage} alt={single.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white space-y-1">
            <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-orange-500">{single.regionType} • {single.country}</span>
            <h1 className="font-display text-4xl font-extrabold">{single.name} Travel Guide</h1>
            <p className="text-sm text-slate-200">{single.tagline}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs font-bold text-slate-500 uppercase">Best Time to Visit</div>
            <div className="font-bold text-sm mt-1">{single.bestTimeToVisit}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs font-bold text-slate-500 uppercase">Estimated Daily Expense</div>
            <div className="font-bold text-sm mt-1">{formatINR(single.estimatedDailyBudgetINR)} / day</div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs font-bold text-slate-500 uppercase">Local Transportation</div>
            <div className="font-bold text-xs mt-1">{single.localTransportation}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="font-bold text-lg">Top Places to Visit</h2>
            {single.placesToVisit.map((p: any) => (
              <div key={p.name} className="border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="font-bold text-sm">{p.name}</div>
                <div className="text-xs text-slate-500">{p.description}</div>
              </div>
            ))}
          </div>
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div>
              <h2 className="font-bold text-lg">Food Recommendations</h2>
              <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-400 mt-1 space-y-1">
                {single.foodRecommendations.map((f: string) => <li key={f}>{f}</li>)}
              </ul>
            </div>
            <div>
              <h2 className="font-bold text-lg">Insider Travel Tips</h2>
              <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-400 mt-1 space-y-1">
                {single.travelTips.map((t: string) => <li key={t}>{t}</li>)}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to={`/packages?destination=${encodeURIComponent(single.name)}`} className="px-5 py-2.5 rounded-xl bg-orange-500 text-white text-xs font-bold">
            Explore {single.name} Holiday Packages
          </Link>
          <Link to={`/trip-planner?dest=${encodeURIComponent(single.name)}`} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">
            Plan Custom {single.name} Itinerary
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Travel Guides & Destination Discovery</h1>
          <p className="text-sm text-slate-500">Seasonal recommendations, local transport, food trails, budgets, and insider blogs.</p>
        </div>
        <div className="flex gap-2">
          {['All', 'Domestic', 'International'].map((r) => (
            <button key={r} type="button" onClick={() => setRegionType(r)} className={`px-4 py-2 rounded-full text-xs font-bold ${regionType === r ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {guides.map((g) => (
          <Link key={g._id} to={`/destinations/${g.slug}`} className="group rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-xl transition">
            <div className="relative h-52 overflow-hidden">
              <img src={g.coverImage} alt={g.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0A192F]/85 text-white text-xs font-bold">{g.bestSeason}</span>
            </div>
            <div className="p-5 space-y-2">
              <div className="text-xs font-bold text-orange-600 uppercase">{g.regionType} • {g.country}</div>
              <h2 className="font-display text-xl font-bold">{g.name}</h2>
              <p className="text-xs text-slate-500 line-clamp-2">{g.tagline}</p>
              <div className="text-xs font-bold text-blue-600 pt-1">Best time: {g.bestTimeToVisit}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
