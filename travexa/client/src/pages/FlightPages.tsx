import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Plane, Clock, Luggage, Utensils, ShieldCheck, ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { MultiServiceSearchPanel } from '../components/MultiServiceSearchPanel';
import { useAppStore } from '../store/useAppStore';

export const FlightSearchPage: React.FC = () => {
  const [deals, setDeals] = useState<any[]>([]);
  useEffect(() => {
    api.get('/catalog/flights').then((res) => setDeals(res.data.data || [])).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Search Domestic & International Flights</h1>
          <p className="text-sm text-blue-100 mt-1">Compare Economy, Premium Economy, Business & First Class fares with transparent baggage and cancellation rules.</p>
        </div>
        <div className="text-slate-900 dark:text-slate-100">
          <MultiServiceSearchPanel initialTab="flights" />
        </div>
      </div>

      <DemoNoticeBanner moduleName="Flights" />

      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold">Popular Routes & Sample Fares</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {deals.map((f) => {
            const cls = f.classes?.[0];
            return (
              <Link key={f._id} to={`/flights/${f._id}`} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-500 transition flex justify-between items-center">
                <div>
                  <div className="text-xs font-bold text-orange-600">{f.airline} • {f.flightNumber}</div>
                  <div className="font-bold text-base mt-0.5">{f.fromCode} → {f.toCode}</div>
                  <div className="text-xs text-slate-500">{f.fromCity} to {f.toCity} • {f.departureTime}</div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold text-blue-700 dark:text-blue-400">{formatINR((cls?.baseFare || 0) + (cls?.taxes || 0))}</div>
                  <div className="text-[11px] text-slate-400">{f.stops === 0 ? 'Non-stop' : `${f.stops} Stop`}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const FlightResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [flights, setFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [stops, setStops] = useState('');
  const [airline, setAirline] = useState('');
  const [refundable, setRefundable] = useState(false);
  const [timeSlot, setTimeSlot] = useState('');
  const [sortBy, setSortBy] = useState('cheapest');
  const [maxPrice, setMaxPrice] = useState(150000);

  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const cabin = searchParams.get('cabin') || 'economy';
  const date = searchParams.get('date') || '2027-01-15';

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    if (cabin) params.set('cabin', cabin);
    if (stops) params.set('stops', stops);
    if (airline) params.set('airline', airline);
    if (refundable) params.set('refundable', 'true');
    if (timeSlot) params.set('timeSlot', timeSlot);
    params.set('sortBy', sortBy);
    params.set('maxPrice', String(maxPrice));

    api
      .get(`/catalog/flights?${params.toString()}`)
      .then((res) => setFlights(res.data.data || []))
      .catch(() => setFlights([]))
      .finally(() => setLoading(false));
  }, [from, to, cabin, stops, airline, refundable, timeSlot, sortBy, maxPrice]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">
            Flights {from ? `from ${from}` : ''} {to ? `to ${to}` : '(All Routes)'}
          </h1>
          <p className="text-xs text-slate-500">Departure: {date} • Cabin: {cabin.replace('_', ' ').toUpperCase()}</p>
        </div>
        <Link to="/flights" className="text-xs font-bold px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800">
          Modify Search
        </Link>
      </div>

      <DemoNoticeBanner moduleName="Flights" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Dynamic Filter Sidebar */}
        <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm">Filters</h2>
            <button
              type="button"
              onClick={() => {
                setStops('');
                setAirline('');
                setRefundable(false);
                setTimeSlot('');
                setMaxPrice(150000);
              }}
              className="text-xs text-blue-600 font-semibold"
            >
              Reset
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-slate-500">Sort By</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold">
              <option value="cheapest">Cheapest Fare</option>
              <option value="fastest">Fastest Duration</option>
              <option value="departure">Earliest Departure</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-slate-500">Stops</label>
            <div className="flex flex-wrap gap-2">
              {[
                { val: '', label: 'Any' },
                { val: '0', label: 'Non-stop' },
                { val: '1+', label: '1+ Stops' },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setStops(s.val)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    stops === s.val ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-slate-500">Departure Window</label>
            <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
              <option value="">All Times</option>
              <option value="morning">Morning (05:00 – 12:00)</option>
              <option value="afternoon">Afternoon (12:00 – 17:00)</option>
              <option value="evening">Evening (17:00 – 21:00)</option>
              <option value="night">Night (21:00 – 05:00)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-slate-500">Airline</label>
            <input value={airline} onChange={(e) => setAirline(e.target.value)} placeholder="IndiGo, Emirates, Air India..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-500">Max Fare: {formatINR(maxPrice)}</label>
            <input type="range" min={3000} max={150000} step={1000} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-orange-500" />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={refundable} onChange={(e) => setRefundable(e.target.checked)} className="rounded accent-blue-600" />
            Refundable fares only
          </label>
        </aside>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {loading ? (
            [1, 2, 3].map((i) => <div key={i} className="h-32 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />)
          ) : flights.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
              <Plane className="h-10 w-10 text-slate-400 mx-auto" />
              <div className="font-bold">No matching flights found for those criteria</div>
              <p className="text-xs text-slate-500">Try clearing filters or searching DEL → BOM, DEL → GOI, DEL → DXB, or BOM → SIN.</p>
              <Link to="/flights/results" className="inline-block px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
                Show All Available Sample Flights
              </Link>
            </div>
          ) : (
            flights.map((f) => {
              const cls = f.classes?.find((c: any) => c.cabin === cabin) || f.classes?.[0];
              const total = (cls?.baseFare || 0) + (cls?.taxes || 0);
              return (
                <div key={f._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm">{f.airline}</span>
                      <span className="text-xs text-slate-500">{f.flightNumber} • {f.aircraft}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cls?.refundable ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {cls?.refundable ? 'Refundable' : 'Non-Refundable'}
                      </span>
                    </div>
                    <div className="flex items-center gap-6">
                      <div>
                        <div className="text-xl font-extrabold">{f.departureTime}</div>
                        <div className="text-xs font-semibold text-slate-500">{f.fromCode} • {f.fromCity}</div>
                      </div>
                      <div className="flex-1 max-w-[160px] text-center">
                        <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
                          <Clock className="h-3 w-3" /> {Math.floor(f.durationMinutes / 60)}h {f.durationMinutes % 60}m
                        </div>
                        <div className="h-0.5 bg-slate-300 dark:bg-slate-700 my-1 relative" />
                        <div className="text-[11px] font-semibold text-blue-600">
                          {f.stops === 0 ? 'Non-stop' : `${f.stops} Stop (${f.layoverCities?.join(', ')})`}
                        </div>
                      </div>
                      <div>
                        <div className="text-xl font-extrabold">{f.arrivalTime}</div>
                        <div className="text-xs font-semibold text-slate-500">{f.toCode} • {f.toCity}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 pt-1">
                      <span className="flex items-center gap-1"><Luggage className="h-3.5 w-3.5" /> Cabin: {f.baggage?.cabin} | Check-in: {f.baggage?.checkIn}</span>
                      <span className="flex items-center gap-1"><Utensils className="h-3.5 w-3.5" /> {f.mealsIncluded ? 'Complimentary Meal' : 'Paid Meals Available'}</span>
                    </div>
                  </div>

                  <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-slate-800 pt-3 sm:pt-0 sm:pl-5 shrink-0 space-y-2">
                    <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(total)}</div>
                    <div className="text-[11px] text-slate-400">incl. taxes • {cls?.seatsAvailable} seats left (Demo)</div>
                    <Link
                      to={`/flights/${f._id}?cabin=${cls?.cabin}&date=${date}`}
                      className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition"
                    >
                      Select & Seat <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export const FlightDetailsPage: React.FC = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart } = useAppStore();

  const [flight, setFlight] = useState<any>(null);
  const [selectedCabin, setSelectedCabin] = useState(searchParams.get('cabin') || 'economy');
  const [selectedSeat, setSelectedSeat] = useState('');
  const [selectedMeal, setSelectedMeal] = useState('');
  const travelDate = searchParams.get('date') || '2027-01-15';

  useEffect(() => {
    api.get(`/catalog/flights/${id}`).then((res) => {
      const f = res.data.data;
      setFlight(f);
      if (f?.availableMeals?.length) setSelectedMeal(f.availableMeals[0]);
      if (f?.classes?.length && !f.classes.some((c: any) => c.cabin === selectedCabin)) {
        setSelectedCabin(f.classes[0].cabin);
      }
    });
  }, [id]);

  if (!flight) return <div className="max-w-5xl mx-auto p-8 text-center">Loading flight details...</div>;

  const activeClass = flight.classes.find((c: any) => c.cabin === selectedCabin) || flight.classes[0];
  const seatCharge = flight.seatMap?.find((s: any) => s.seatNo === selectedSeat)?.extraCharge || 0;
  const totalPerPax = (activeClass?.baseFare || 0) + (activeClass?.taxes || 0) + seatCharge;

  const handleBundle = () => {
    addToCart({
      id: `flight-${flight._id}-${selectedCabin}`,
      serviceType: 'flight',
      serviceRefId: flight._id,
      title: `${flight.airline} ${flight.flightNumber} (${flight.fromCode} → ${flight.toCode})`,
      subtitle: `${selectedCabin.toUpperCase()} • Seat: ${selectedSeat || 'Auto'} • Meal: ${selectedMeal || 'Standard'}`,
      supplierName: flight.providerName,
      travelDate,
      quantity: 1,
      unitPrice: (activeClass?.baseFare || 0) + seatCharge,
      taxes: activeClass?.taxes || 0,
      meta: { seat: selectedSeat, meal: selectedMeal, cabin: selectedCabin },
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <DemoNoticeBanner moduleName="Flights" />

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold text-orange-600">{flight.airline} • {flight.flightNumber} • {flight.aircraft}</span>
            <h1 className="font-display text-2xl font-extrabold mt-1">
              {flight.fromCity} ({flight.fromCode}) → {flight.toCity} ({flight.toCode})
            </h1>
            <p className="text-xs text-slate-500">{flight.fromAirport} to {flight.toAirport} • Date: {travelDate}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(totalPerPax)}</div>
            <div className="text-xs text-slate-500">Total fare per passenger</div>
          </div>
        </div>

        {/* Cabin Fare Comparison */}
        <div className="space-y-3">
          <h2 className="font-bold text-sm">Compare & Select Cabin Class</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {flight.classes.map((c: any) => (
              <button
                key={c.cabin}
                type="button"
                onClick={() => setSelectedCabin(c.cabin)}
                className={`rounded-2xl border p-4 text-left transition ${
                  selectedCabin === c.cabin
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 ring-2 ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold uppercase text-xs">{c.cabin.replace('_', ' ')}</span>
                  <span className="font-extrabold text-blue-700 dark:text-blue-400">{formatINR(c.baseFare + c.taxes)}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-2 space-y-0.5">
                  <div>{c.refundable ? '✓ Refundable fare' : '• Non-refundable fare'}</div>
                  <div>Cancel fee: {formatINR(c.cancellationFee)} | Reschedule: {formatINR(c.rescheduleFee)}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Meal Selection & Interactive Seat Map */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="font-bold text-sm">Meal Preference</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(flight.availableMeals || ['Standard Veg Meal', 'Standard Non-Veg Meal']).map((meal: string) => (
                <button
                  key={meal}
                  type="button"
                  onClick={() => setSelectedMeal(meal)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold text-left flex items-center justify-between ${
                    selectedMeal === meal ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <span>{meal}</span>
                  {selectedMeal === meal && <Check className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4 text-xs space-y-1">
              <div className="font-bold flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-blue-600" /> Baggage & Cancellation Rules</div>
              <p className="text-slate-600 dark:text-slate-400">Cabin Baggage: {flight.baggage?.cabin} • Check-in Baggage: {flight.baggage?.checkIn}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-bold text-sm">Interactive Seat Selection {selectedSeat && <span className="text-orange-600">(Selected: {selectedSeat})</span>}</h2>
            <div className="grid grid-cols-6 gap-2 max-h-56 overflow-y-auto p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
              {(flight.seatMap || []).slice(0, 36).map((seat: any) => (
                <button
                  key={seat.seatNo}
                  type="button"
                  disabled={seat.isOccupied}
                  onClick={() => setSelectedSeat(seat.seatNo)}
                  className={`py-2 rounded-lg text-[11px] font-bold transition ${
                    seat.isOccupied
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                      : selectedSeat === seat.seatNo
                        ? 'bg-orange-500 text-white'
                        : 'bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 hover:border-blue-500'
                  }`}
                  title={seat.isOccupied ? 'Occupied' : `Seat ${seat.seatNo} (+${formatINR(seat.extraCharge)})`}
                >
                  {seat.seatNo}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={handleBundle}
            className="px-5 py-3 rounded-xl border border-blue-600 text-blue-700 dark:text-blue-300 font-bold text-sm inline-flex items-center gap-2 hover:bg-blue-50 dark:hover:bg-slate-800"
          >
            <ShoppingBag className="h-4 w-4" /> Add to Trip Bundle
          </button>
          <button
            type="button"
            onClick={() =>
              navigate(
                `/flights/${flight._id}/checkout?cabin=${selectedCabin}&seat=${encodeURIComponent(selectedSeat)}&meal=${encodeURIComponent(selectedMeal)}&date=${travelDate}`
              )
            }
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-sm inline-flex items-center gap-2 shadow-lg"
          >
            Continue to Flight Checkout <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const FlightCheckoutPage: React.FC = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, notify } = useAppStore();

  const [flight, setFlight] = useState<any>(null);
  const [firstName, setFirstName] = useState(user?.name?.split(' ')[0] || '');
  const [lastName, setLastName] = useState(user?.name?.split(' ').slice(1).join(' ') || 'Traveller');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '+919876543210');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const cabin = searchParams.get('cabin') || 'economy';
  const seat = searchParams.get('seat') || 'Auto';
  const meal = searchParams.get('meal') || 'Standard';
  const date = searchParams.get('date') || '2027-01-15';

  useEffect(() => {
    api.get(`/catalog/flights/${id}`).then((res) => setFlight(res.data.data));
  }, [id]);

  if (!flight) return <div className="max-w-4xl mx-auto p-8 text-center">Loading checkout...</div>;

  const cls = flight.classes.find((c: any) => c.cabin === cabin) || flight.classes[0];
  const base = cls?.baseFare || 0;
  const taxes = cls?.taxes || 0;
  const total = Math.max(100, base + taxes - discount);

  const applyCoupon = async () => {
    try {
      const { data } = await api.post('/catalog/coupons/validate', { code: couponCode, amount: base, module: 'flight' });
      setDiscount(data.data.discountAmount);
      notify(`Coupon applied! Saved ${formatINR(data.data.discountAmount)}`, 'success');
    } catch (err: any) {
      notify(err.response?.data?.message || 'Invalid coupon', 'error');
    }
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Please sign in first to complete your booking.', 'info');
      navigate(`/login?redirect=/flights/${id}/checkout`);
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        idempotencyKey: `flt-${flight._id}-${Date.now()}`,
        items: [
          {
            serviceType: 'flight',
            serviceRefId: flight._id,
            title: `${flight.airline} ${flight.flightNumber} (${flight.fromCode} → ${flight.toCode})`,
            subtitle: `${cabin.toUpperCase()} • Seat ${seat} • ${meal}`,
            supplierName: flight.providerName,
            travelDate: date,
            quantity: 1,
            unitPrice: base,
            taxes,
            meta: { seat, meal, cabin },
          },
        ],
        travellers: [{ firstName, lastName, seatAssigned: seat, mealSelected: meal }],
        contactEmail: email,
        contactPhone: phone,
        couponCode: discount > 0 ? couponCode : undefined,
      });
      navigate(`/payment?bookingId=${data.data._id}`);
    } catch (err: any) {
      notify(err.response?.data?.message || 'Could not create booking', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-display text-2xl font-extrabold">Flight Passenger & Checkout Details</h1>
      <form onSubmit={handleCreateBooking} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="font-bold text-base">Traveller Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">First Name *</label>
              <input required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Last Name *</label>
              <input required value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Contact Email *</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Mobile Number *</label>
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-semibold mb-1">Apply Promo Coupon (try TRAVEXA10 or FLYSAVE1500)</label>
            <div className="flex gap-2">
              <input value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="Enter coupon code" className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm" />
              <button type="button" onClick={applyCoupon} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Apply</button>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 h-fit">
          <h2 className="font-bold text-base">Fare Summary</h2>
          <div className="text-xs space-y-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="font-bold text-sm">{flight.airline} ({flight.fromCode} → {flight.toCode})</div>
            <div className="text-slate-500">{date} • Seat {seat} • {meal}</div>
          </div>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between"><span>Base Fare</span><span>{formatINR(base)}</span></div>
            <div className="flex justify-between"><span>Taxes & Fees</span><span>{formatINR(taxes)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-600 font-semibold"><span>Discount</span><span>-{formatINR(discount)}</span></div>}
            <div className="flex justify-between font-extrabold text-lg pt-2 border-t border-slate-100 dark:border-slate-800">
              <span>Total</span><span className="text-blue-700 dark:text-blue-400">{formatINR(total)}</span>
            </div>
          </div>
          <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-lg disabled:opacity-50">
            {submitting ? 'Creating Booking...' : 'Proceed to Secure Payment'}
          </button>
        </div>
      </form>
    </div>
  );
};
