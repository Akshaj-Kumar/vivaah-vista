import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Train, Bus, Car, Star, ShieldAlert, ArrowRight, ShoppingBag } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { MultiServiceSearchPanel } from '../components/MultiServiceSearchPanel';
import { useAppStore } from '../store/useAppStore';

// ==================== TRAINS ====================
export const TrainSearchPage: React.FC = () => {
  const [pnrInput, setPnrInput] = useState('');
  const [pnrResult, setPnrResult] = useState<any>(null);

  const checkPnr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pnrInput.trim()) return;
    const { data } = await api.get(`/catalog/trains/pnr/${encodeURIComponent(pnrInput.trim())}`);
    setPnrResult(data.data);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Indian Railways Search & PNR Tracking</h1>
          <p className="text-sm text-blue-100 mt-1">Search Vande Bharat, Rajdhani, Shatabdi & Express trains across India with authorized partner integration readiness.</p>
        </div>
        <div className="text-slate-900 dark:text-slate-100">
          <MultiServiceSearchPanel initialTab="trains" />
        </div>
      </div>

      <DemoNoticeBanner
        moduleName="Indian Railways"
        customText="Live confirmed Indian Railways reservations require authorized IRCTC partner API credentials. TRAVEXA does not simulate live confirmed IRCTC tickets in production; train schedules and reservations below operate in clearly labelled Demo Preview mode."
      />

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="font-bold text-lg">Track PNR Status</h2>
        <form onSubmit={checkPnr} className="flex flex-col sm:flex-row gap-3 max-w-lg">
          <input value={pnrInput} onChange={(e) => setPnrInput(e.target.value)} placeholder="Enter 10-digit PNR or Demo PNR..." className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm" />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold">Check Status</button>
        </form>
        {pnrResult && (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-4 text-xs space-y-1">
            <div className="font-bold text-sm">PNR: {pnrResult.pnr} — {pnrResult.status}</div>
            <div className="text-slate-500">{pnrResult.trainTitle} {pnrResult.note ? `• ${pnrResult.note}` : ''}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export const TrainResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, notify } = useAppStore();
  const [trains, setTrains] = useState<any[]>([]);
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const date = searchParams.get('date') || '2027-01-15';

  useEffect(() => {
    const p = new URLSearchParams();
    if (from) p.set('from', from);
    if (to) p.set('to', to);
    api.get(`/catalog/trains?${p.toString()}`).then((res) => setTrains(res.data.data || []));
  }, [from, to]);

  const handleBookTrain = async (t: any, cls: any) => {
    if (!user) {
      notify('Please log in to submit a rail booking request.', 'info');
      navigate('/login');
      return;
    }
    const { data } = await api.post('/bookings', {
      idempotencyKey: `trn-${t._id}-${cls.code}-${Date.now()}`,
      items: [
        {
          serviceType: 'train',
          serviceRefId: t._id,
          title: `${t.trainNumber} ${t.trainName} (${cls.code})`,
          subtitle: `${t.fromStationCode} (${t.departureTime}) → ${t.toStationCode} (${t.arrivalTime}) • Demo Preview`,
          supplierName: t.providerName,
          travelDate: date,
          quantity: 1,
          unitPrice: cls.fare,
          taxes: Math.round(cls.fare * 0.05),
        },
      ],
      travellers: [{ firstName: user.name.split(' ')[0], lastName: user.name.split(' ').slice(1).join(' ') || 'Passenger' }],
      contactEmail: user.email,
      contactPhone: user.phone || '+919876543210',
    });
    navigate(`/payment?bookingId=${data.data._id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-2xl font-extrabold">Trains {from && `from ${from}`} {to && `to ${to}`}</h1>
        <Link to="/trains" className="text-xs font-bold px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700">New Search</Link>
      </div>
      <DemoNoticeBanner moduleName="Indian Railways" />
      <div className="space-y-4">
        {trains.map((t) => (
          <div key={t._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="text-xs font-bold text-orange-600">{t.trainType} • #{t.trainNumber}</div>
                <h3 className="font-display font-bold text-lg">{t.trainName}</h3>
                <p className="text-xs text-slate-500">{t.fromStationName} ({t.departureTime}) → {t.toStationName} ({t.arrivalTime}) • {t.duration}</p>
              </div>
              <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5" /> Demo Preview (Requires Authorized IRCTC Key)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {t.classes.map((c: any) => (
                <div key={c.code} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">{c.code} — {c.name}</div>
                    <div className="text-[11px] text-emerald-600 font-semibold">{c.availabilityStatus}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-blue-700 dark:text-blue-400">{formatINR(c.fare)}</div>
                    <button type="button" onClick={() => handleBookTrain(t, c)} className="mt-1 px-3 py-1 rounded-lg bg-orange-500 text-white text-[11px] font-bold">
                      Book Demo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== BUSES ====================
export const BusSearchPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Volvo, Electric & Sleeper Bus Bookings</h1>
          <p className="text-sm text-blue-100 mt-1">Government & private operators with interactive live seat layout and boarding point selection.</p>
        </div>
        <div className="text-slate-900 dark:text-slate-100">
          <MultiServiceSearchPanel initialTab="buses" />
        </div>
      </div>
      <DemoNoticeBanner moduleName="Buses" />
    </div>
  );
};

export const BusResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [buses, setBuses] = useState<any[]>([]);
  const [operatorType, setOperatorType] = useState('All');
  const [acOnly, setAcOnly] = useState(false);
  const [electricOnly, setElectricOnly] = useState(false);
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';

  useEffect(() => {
    const p = new URLSearchParams();
    if (from) p.set('from', from);
    if (to) p.set('to', to);
    if (operatorType !== 'All') p.set('operatorType', operatorType);
    if (acOnly) p.set('acOnly', 'true');
    if (electricOnly) p.set('electricOnly', 'true');
    api.get(`/catalog/buses?${p.toString()}`).then((res) => setBuses(res.data.data || []));
  }, [from, to, operatorType, acOnly, electricOnly]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-display text-2xl font-extrabold">Bus Results {from && `${from} → ${to}`}</h1>
      <DemoNoticeBanner moduleName="Buses" />
      <div className="flex flex-wrap gap-3 items-center bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <select value={operatorType} onChange={(e) => setOperatorType(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold">
          <option value="All">All Operators</option>
          <option value="Private">Private Operators</option>
          <option value="Government">Government RTC</option>
        </select>
        <label className="flex items-center gap-1.5 text-xs font-semibold">
          <input type="checkbox" checked={acOnly} onChange={(e) => setAcOnly(e.target.checked)} /> AC Buses
        </label>
        <label className="flex items-center gap-1.5 text-xs font-semibold">
          <input type="checkbox" checked={electricOnly} onChange={(e) => setElectricOnly(e.target.checked)} /> Electric EV Buses
        </label>
      </div>

      <div className="space-y-4">
        {buses.map((b) => (
          <div key={b._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base">{b.operatorName}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold">{b.operatorType}</span>
                {b.isElectric && <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">Electric EV</span>}
              </div>
              <div className="text-xs text-slate-500">{b.busType} • {b.fromCity} ({b.departureTime}) → {b.toCity} ({b.arrivalTime}) • {b.duration}</div>
              <div className="text-xs text-amber-600 font-semibold flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-500" /> {b.rating} • {b.availableSeats} seats left</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(b.fare)}</div>
              <Link to={`/buses/${b._id}/seats`} className="mt-2 inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold">
                Select Seats <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BusSeatSelectionPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, notify } = useAppStore();
  const [bus, setBus] = useState<any>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [boardingPoint, setBoardingPoint] = useState('');
  const [genderPref, setGenderPref] = useState<'any' | 'female' | 'male'>('any');

  useEffect(() => {
    api.get(`/catalog/buses/${id}`).then((res) => {
      const b = res.data.data;
      setBus(b);
      if (b?.boardingPoints?.[0]) setBoardingPoint(b.boardingPoints[0].name);
    });
  }, [id]);

  if (!bus) return <div className="max-w-5xl mx-auto p-8 text-center">Loading seat layout...</div>;

  const toggleSeat = (seat: any) => {
    if (seat.isBooked) return;
    if (seat.genderRestriction === 'female_only' && genderPref === 'male') {
      notify('This seat is reserved for female passengers.', 'error');
      return;
    }
    setSelectedSeats((prev) => (prev.includes(seat.seatNo) ? prev.filter((s) => s !== seat.seatNo) : [...prev, seat.seatNo]));
  };

  const totalFare = selectedSeats.reduce((sum, sNo) => {
    const s = bus.seatLayout.find((x: any) => x.seatNo === sNo);
    return sum + (s?.price || bus.fare);
  }, 0);

  const confirmBus = async () => {
    if (selectedSeats.length === 0) {
      notify('Please select at least one seat.', 'error');
      return;
    }
    if (!user) {
      notify('Please log in to continue.', 'info');
      navigate('/login');
      return;
    }
    const { data } = await api.post('/bookings', {
      idempotencyKey: `bus-${bus._id}-${selectedSeats.join('-')}-${Date.now()}`,
      items: [
        {
          serviceType: 'bus',
          serviceRefId: bus._id,
          title: `${bus.operatorName} (${bus.fromCity} → ${bus.toCity})`,
          subtitle: `${bus.busType} • Seats: ${selectedSeats.join(', ')} • Boarding: ${boardingPoint}`,
          supplierName: bus.operatorName,
          travelDate: '2027-01-15',
          quantity: selectedSeats.length,
          unitPrice: Math.round(totalFare / selectedSeats.length),
          taxes: Math.round((totalFare * 0.05) / selectedSeats.length),
        },
      ],
      travellers: selectedSeats.map((s) => ({
        firstName: user.name.split(' ')[0],
        lastName: user.name.split(' ').slice(1).join(' ') || 'Traveller',
        seatAssigned: s,
      })),
      contactEmail: user.email,
      contactPhone: user.phone || '+919876543210',
    });
    navigate(`/payment?bookingId=${data.data._id}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-display text-2xl font-extrabold">{bus.operatorName} — Live Seat Layout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-white border border-slate-400 inline-block" /> Available</span>
              <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-pink-200 border border-pink-500 inline-block" /> Female</span>
              <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-orange-500 inline-block" /> Selected</span>
              <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-slate-300 inline-block" /> Booked</span>
            </div>
            <select value={genderPref} onChange={(e) => setGenderPref(e.target.value as any)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs">
              <option value="any">Passenger Preference: Any</option>
              <option value="female">Female Traveller</option>
              <option value="male">Male Traveller</option>
            </select>
          </div>

          {(['lower', 'upper'] as const).map((deck) => (
            <div key={deck} className="space-y-2">
              <div className="text-xs font-bold uppercase text-slate-500">{deck} Deck ({deck === 'upper' ? 'Sleeper' : 'Seater'})</div>
              <div className="grid grid-cols-4 gap-2.5 max-w-md p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {bus.seatLayout
                  .filter((s: any) => s.deck === deck)
                  .map((seat: any) => {
                    const isSel = selectedSeats.includes(seat.seatNo);
                    return (
                      <button
                        key={seat.seatNo}
                        type="button"
                        disabled={seat.isBooked}
                        onClick={() => toggleSeat(seat)}
                        className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                          seat.isBooked
                            ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 border-transparent cursor-not-allowed'
                            : isSel
                              ? 'bg-orange-500 text-white border-orange-600'
                              : seat.genderRestriction === 'female_only'
                                ? 'bg-pink-50 border-pink-400 text-pink-800'
                                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-blue-500'
                        }`}
                      >
                        {seat.seatNo}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 h-fit">
          <h2 className="font-bold text-base">Boarding & Fare</h2>
          <div>
            <label className="text-xs font-semibold block mb-1">Boarding Point</label>
            <select value={boardingPoint} onChange={(e) => setBoardingPoint(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
              {(bus.boardingPoints || []).map((bp: any) => (
                <option key={bp.name} value={bp.name}>{bp.name} ({bp.time})</option>
              ))}
            </select>
          </div>
          <div className="text-sm space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex justify-between"><span>Selected Seats</span><span className="font-bold">{selectedSeats.join(', ') || 'None'}</span></div>
            <div className="flex justify-between font-extrabold text-lg"><span>Total Fare</span><span className="text-blue-700 dark:text-blue-400">{formatINR(totalFare)}</span></div>
          </div>
          <button type="button" onClick={confirmBus} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm">
            Confirm Bus Seats
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== CABS & AIRPORT TRANSFERS ====================
export const CabSearchPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Cabs, Airport Transfers & Chauffeur Rentals</h1>
          <p className="text-sm text-blue-100 mt-1">Hatchback, Sedan, SUV, Luxury Cars, Tempo Traveller & Mini Bus for outstation, local, airport, and railway pickups.</p>
        </div>
        <div className="text-slate-900 dark:text-slate-100">
          <MultiServiceSearchPanel initialTab="cabs" />
        </div>
      </div>
      <DemoNoticeBanner moduleName="Cabs & Transfers" />
    </div>
  );
};

export const CabResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, addToCart, notify } = useAppStore();
  const [cabs, setCabs] = useState<any[]>([]);
  const [category, setCategory] = useState('All');
  const [distanceKm, setDistanceKm] = useState(45);
  const city = searchParams.get('city') || '';
  const serviceType = searchParams.get('serviceType') || '';

  useEffect(() => {
    const p = new URLSearchParams();
    if (city) p.set('city', city);
    if (category !== 'All') p.set('category', category);
    if (serviceType) p.set('serviceType', serviceType);
    api.get(`/catalog/cabs?${p.toString()}`).then((res) => setCabs(res.data.data || []));
  }, [city, category, serviceType]);

  const calculateCabFare = (cab: any) => {
    const extraKm = Math.max(0, distanceKm - (cab.includedKm || 25));
    return cab.baseFare + extraKm * cab.perKmRate;
  };

  const bookCab = async (cab: any) => {
    const fare = calculateCabFare(cab);
    if (!user) {
      notify('Please sign in to book your cab.', 'info');
      navigate('/login');
      return;
    }
    const { data } = await api.post('/bookings', {
      idempotencyKey: `cab-${cab._id}-${Date.now()}`,
      items: [
        {
          serviceType: 'cab',
          serviceRefId: cab._id,
          title: `${cab.title} (${cab.category})`,
          subtitle: `Driver: ${cab.vehicleSummary?.driverName} (${cab.vehicleSummary?.driverPhone}) • Est. ${distanceKm} km`,
          supplierName: 'TRAVEXA Mobility Desk',
          travelDate: '2027-01-15',
          quantity: 1,
          unitPrice: fare,
          taxes: Math.round(fare * 0.05),
        },
      ],
      travellers: [{ firstName: user.name.split(' ')[0], lastName: user.name.split(' ').slice(1).join(' ') || 'Passenger' }],
      contactEmail: user.email,
      contactPhone: user.phone || '+919876543210',
    });
    navigate(`/payment?bookingId=${data.data._id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold">Available Cabs & Airport Transfers {city && `in ${city}`}</h1>
        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-4 py-2 rounded-2xl border border-slate-200 dark:border-slate-700">
          <span className="text-xs font-bold">Est. Distance (km):</span>
          <input type="number" min={5} max={1000} value={distanceKm} onChange={(e) => setDistanceKm(Math.max(5, Number(e.target.value)))} className="w-20 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs font-bold" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Hatchback', 'Sedan', 'SUV', 'Premium Sedan', 'Luxury Car', 'Tempo Traveller'].map((c) => (
          <button key={c} type="button" onClick={() => setCategory(c)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${category === c ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 dark:border-slate-700'}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {cabs.map((cab) => {
          const fare = calculateCabFare(cab);
          return (
            <div key={cab._id} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
              <div className="flex gap-4">
                <img src={cab.imageUrl} alt={cab.title} className="h-24 w-32 rounded-2xl object-cover shrink-0" />
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-orange-600 uppercase">{cab.category} • {cab.serviceType}</span>
                  <h3 className="font-bold text-lg">{cab.title}</h3>
                  <p className="text-xs text-slate-500">{cab.vehicleSummary?.modelName} • {cab.vehicleSummary?.seats} Seats • {cab.vehicleSummary?.bags} Bags</p>
                  <p className="text-xs text-slate-500">Driver: {cab.vehicleSummary?.driverName} ({cab.vehicleSummary?.driverRating}★)</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(fare)}</div>
                  <div className="text-[11px] text-slate-400">Est. for {distanceKm} km (~{Math.ceil(distanceKm / 40)}h journey)</div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: `cab-${cab._id}`,
                        serviceType: 'cab',
                        serviceRefId: cab._id,
                        title: cab.title,
                        subtitle: `${cab.category} • ${distanceKm} km`,
                        supplierName: 'TRAVEXA Mobility Desk',
                        travelDate: '2027-01-15',
                        quantity: 1,
                        unitPrice: fare,
                        taxes: Math.round(fare * 0.05),
                      })
                    }
                    className="px-3.5 py-2 rounded-xl border border-blue-600 text-blue-700 dark:text-blue-300 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Bundle
                  </button>
                  <button type="button" onClick={() => bookCab(cab)} className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold">
                    Book Cab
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
