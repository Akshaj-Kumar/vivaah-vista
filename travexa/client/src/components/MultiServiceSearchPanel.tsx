import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Hotel, Train, Bus, Car, Palmtree, Compass, Search, ArrowRightLeft, Calendar, Users, MapPin } from 'lucide-react';
import { api } from '../lib/api';

type TabKey = 'flights' | 'hotels' | 'trains' | 'buses' | 'cabs' | 'holidays' | 'activities';

interface MultiServiceSearchPanelProps {
  initialTab?: TabKey;
}

export const MultiServiceSearchPanel: React.FC<MultiServiceSearchPanelProps> = ({ initialTab = 'flights' }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);

  // Flight state
  const [tripType, setTripType] = useState<'one-way' | 'round-trip' | 'multi-city'>('one-way');
  const [fromCity, setFromCity] = useState('DEL');
  const [toCity, setToCity] = useState('GOI');
  const [travelDate, setTravelDate] = useState('2027-01-15');
  const [returnDate, setReturnDate] = useState('2027-01-20');
  const [cabinClass, setCabinClass] = useState('economy');
  const [travellers, setTravellers] = useState(2);

  // Train state
  const [trainFrom, setTrainFrom] = useState('Delhi');
  const [trainTo, setTrainTo] = useState('Mumbai');
  const [trainClass, setTrainClass] = useState('All');
  const [trainQuota, setTrainQuota] = useState('General');

  // Other modules state
  const [hotelCity, setHotelCity] = useState('Goa');
  const [checkIn, setCheckIn] = useState('2027-01-15');
  const [checkOut, setCheckOut] = useState('2027-01-18');
  const [rooms, setRooms] = useState(1);
  const [busFrom, setBusFrom] = useState('Delhi');
  const [busTo, setBusTo] = useState('Manali');
  const [cabCity, setCabCity] = useState('Goa');
  const [cabType, setCabType] = useState('Outstation Cabs');
  const [holidayDest, setHolidayDest] = useState('Manali');
  const [activityCity, setActivityCity] = useState('Manali');

  // Autocomplete suggestions
  const [suggestions, setSuggestions] = useState<Array<{ label: string; value: string }>>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('travexa_recent_searches') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const query = activeTab === 'hotels' ? hotelCity : activeTab === 'holidays' ? holidayDest : '';
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/catalog/autocomplete?q=${encodeURIComponent(query)}`);
        const dests = (data.data?.destinations || []).map((d: { name: string; country: string }) => ({
          label: `${d.name}, ${d.country}`,
          value: d.name,
        }));
        setSuggestions(dests.slice(0, 4));
      } catch {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [hotelCity, holidayDest, activeTab]);

  const saveRecent = (label: string) => {
    const next = [label, ...recentSearches.filter((r) => r !== label)].slice(0, 4);
    setRecentSearches(next);
    localStorage.setItem('travexa_recent_searches', JSON.stringify(next));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'flights') {
      saveRecent(`Flight ${fromCity} → ${toCity}`);
      navigate(
        `/flights/results?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}&date=${travelDate}&cabin=${cabinClass}&pax=${travellers}&tripType=${tripType}`
      );
    } else if (activeTab === 'hotels') {
      saveRecent(`Hotels in ${hotelCity}`);
      navigate(
        `/hotels/results?city=${encodeURIComponent(hotelCity)}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${travellers}&rooms=${rooms}`
      );
    } else if (activeTab === 'trains') {
      saveRecent(`Trains ${trainFrom} → ${trainTo}`);
      navigate(
        `/trains/results?from=${encodeURIComponent(trainFrom)}&to=${encodeURIComponent(trainTo)}&date=${travelDate}&class=${trainClass}&quota=${encodeURIComponent(trainQuota)}`
      );
    } else if (activeTab === 'buses') {
      saveRecent(`Bus ${busFrom} → ${busTo}`);
      navigate(`/buses/results?from=${encodeURIComponent(busFrom)}&to=${encodeURIComponent(busTo)}&date=${travelDate}`);
    } else if (activeTab === 'cabs') {
      saveRecent(`Cab in ${cabCity}`);
      navigate(`/cabs/results?city=${encodeURIComponent(cabCity)}&serviceType=${encodeURIComponent(cabType)}&date=${travelDate}`);
    } else if (activeTab === 'holidays') {
      saveRecent(`Holiday ${holidayDest}`);
      navigate(`/packages?destination=${encodeURIComponent(holidayDest)}`);
    } else if (activeTab === 'activities') {
      saveRecent(`Activities in ${activityCity}`);
      navigate(`/activities?city=${encodeURIComponent(activityCity)}`);
    }
  };

  const tabs: Array<{ key: TabKey; label: string; icon: React.ElementType }> = [
    { key: 'flights', label: 'Flights', icon: Plane },
    { key: 'hotels', label: 'Hotels', icon: Hotel },
    { key: 'trains', label: 'Trains', icon: Train },
    { key: 'buses', label: 'Buses', icon: Bus },
    { key: 'cabs', label: 'Cabs', icon: Car },
    { key: 'holidays', label: 'Holidays', icon: Palmtree },
    { key: 'activities', label: 'Activities', icon: Compass },
  ];

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200/80 dark:border-slate-700/80 overflow-hidden">
      {/* Service Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 px-2 sm:px-4 pt-2 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-3.5 sm:px-5 py-3 text-xs sm:text-sm font-semibold rounded-t-2xl whitespace-nowrap transition-all border-b-2 ${
                active
                  ? 'border-orange-500 bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-orange-500' : 'text-slate-400'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
        {activeTab === 'flights' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {(['one-way', 'round-trip', 'multi-city'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTripType(t)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition ${
                      tripType === t
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {t.replace('-', ' ')}
                  </button>
                ))}
              </div>
              <select
                value={cabinClass}
                onChange={(e) => setCabinClass(e.target.value)}
                className="text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5"
              >
                <option value="economy">Economy</option>
                <option value="premium_economy">Premium Economy</option>
                <option value="business">Business Class</option>
                <option value="first">First Class</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
                <label className="block text-[11px] font-semibold uppercase text-slate-500">From (City / Code)</label>
                <input
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  placeholder="DEL, BOM, BLR..."
                  className="w-full bg-transparent font-bold text-sm sm:text-base focus:outline-none mt-0.5"
                />
              </div>

              <div className="relative rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between">
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold uppercase text-slate-500">To (City / Code)</label>
                  <input
                    value={toCity}
                    onChange={(e) => setToCity(e.target.value)}
                    placeholder="GOI, DXB, SIN, CDG..."
                    className="w-full bg-transparent font-bold text-sm sm:text-base focus:outline-none mt-0.5"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const tmp = fromCity;
                    setFromCity(toCity);
                    setToCity(tmp);
                  }}
                  title="Swap Airports"
                  className="p-1.5 rounded-full bg-blue-50 dark:bg-slate-700 text-blue-600 dark:text-blue-300"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
                <label className="block text-[11px] font-semibold uppercase text-slate-500 flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Departure
                </label>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full bg-transparent font-semibold text-sm focus:outline-none mt-0.5"
                />
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
                <label className="block text-[11px] font-semibold uppercase text-slate-500 flex items-center gap-1">
                  <Users className="h-3 w-3" /> Travellers
                </label>
                <select
                  value={travellers}
                  onChange={(e) => setTravellers(Number(e.target.value))}
                  className="w-full bg-transparent font-bold text-sm focus:outline-none mt-0.5"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n} className="text-slate-900">
                      {n} {n === 1 ? 'Traveller' : 'Travellers'}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 py-3.5 px-6 shadow-lg shadow-orange-500/25 transition"
              >
                <Search className="h-4 w-4" />
                Search Flights
              </button>
            </div>
            {tripType === 'round-trip' && (
              <div className="max-w-xs rounded-2xl border border-slate-200 dark:border-slate-700 p-2.5 bg-slate-50/50 dark:bg-slate-800/50">
                <label className="block text-[10px] font-semibold uppercase text-slate-500">Return Date</label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full bg-transparent font-semibold text-sm focus:outline-none"
                />
              </div>
            )}
          </>
        )}

        {activeTab === 'hotels' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500 flex items-center gap-1">
                <MapPin className="h-3 w-3" /> City, Property or Destination
              </label>
              <input
                value={hotelCity}
                onChange={(e) => setHotelCity(e.target.value)}
                placeholder="Goa, Manali, Udaipur, Dubai, Bali..."
                className="w-full bg-transparent font-bold text-sm sm:text-base focus:outline-none mt-0.5"
              />
              {suggestions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {suggestions.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setHotelCity(s.value)}
                      className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-slate-700 text-blue-700 dark:text-blue-300"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500">Check-in</label>
              <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full bg-transparent font-semibold text-sm focus:outline-none mt-0.5" />
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500">Check-out & Rooms</label>
              <div className="flex items-center gap-2 mt-0.5">
                <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full bg-transparent font-semibold text-xs focus:outline-none" />
                <select value={rooms} onChange={(e) => setRooms(Number(e.target.value))} className="bg-transparent font-bold text-xs">
                  <option value={1} className="text-slate-900">1 Rm</option>
                  <option value={2} className="text-slate-900">2 Rms</option>
                  <option value={3} className="text-slate-900">3 Rms</option>
                </select>
              </div>
            </div>
            <button type="submit" className="rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-sm flex items-center justify-center gap-2 py-3.5 px-6 shadow-lg shadow-orange-500/25">
              <Search className="h-4 w-4" /> Search Hotels
            </button>
          </div>
        )}

        {activeTab === 'trains' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 items-center justify-between">
              <div className="flex flex-wrap gap-1.5">
                {['General', 'Tatkal', 'Ladies', 'Senior Citizen'].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setTrainQuota(q)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                      trainQuota === q
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <select
                value={trainClass}
                onChange={(e) => setTrainClass(e.target.value)}
                className="text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5"
              >
                <option value="All">All Classes</option>
                <option value="1A">First AC (1A)</option>
                <option value="2A">AC 2 Tier (2A)</option>
                <option value="3A">AC 3 Tier (3A)</option>
                <option value="CC">AC Chair Car (CC)</option>
                <option value="EC">Executive Chair (EC)</option>
                <option value="SL">Sleeper / Sitting (SL)</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
                <label className="block text-[11px] font-semibold uppercase text-slate-500">From Station / City</label>
                <input value={trainFrom} onChange={(e) => setTrainFrom(e.target.value)} placeholder="Delhi, NDLS, Mumbai, Bengaluru..." className="w-full bg-transparent font-bold text-sm focus:outline-none mt-0.5" />
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between">
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold uppercase text-slate-500">To Station / City</label>
                  <input value={trainTo} onChange={(e) => setTrainTo(e.target.value)} placeholder="Mumbai, Varanasi, Goa, Agra..." className="w-full bg-transparent font-bold text-sm focus:outline-none mt-0.5" />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const tmp = trainFrom;
                    setTrainFrom(trainTo);
                    setTrainTo(tmp);
                  }}
                  title="Swap Stations"
                  className="p-1.5 rounded-full bg-blue-50 dark:bg-slate-700 text-blue-600 dark:text-blue-300"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
                <label className="block text-[11px] font-semibold uppercase text-slate-500">Journey Date</label>
                <input type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="w-full bg-transparent font-semibold text-sm focus:outline-none mt-0.5" />
              </div>
              <button type="submit" className="rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-sm flex items-center justify-center gap-2 py-3.5 px-6 shadow-lg">
                <Search className="h-4 w-4" /> Search Trains
              </button>
            </div>
          </div>
        )}

        {activeTab === 'buses' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500">From City</label>
              <input value={busFrom} onChange={(e) => setBusFrom(e.target.value)} placeholder="Delhi, Bengaluru, Mumbai..." className="w-full bg-transparent font-bold text-sm focus:outline-none mt-0.5" />
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500">To City</label>
              <input value={busTo} onChange={(e) => setBusTo(e.target.value)} placeholder="Manali, Hyderabad, Pune..." className="w-full bg-transparent font-bold text-sm focus:outline-none mt-0.5" />
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500">Journey Date</label>
              <input type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="w-full bg-transparent font-semibold text-sm focus:outline-none mt-0.5" />
            </div>
            <button type="submit" className="rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-sm flex items-center justify-center gap-2 py-3.5 px-6 shadow-lg">
              <Search className="h-4 w-4" /> Search Buses
            </button>
          </div>
        )}

        {activeTab === 'cabs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500">Pickup City</label>
              <input value={cabCity} onChange={(e) => setCabCity(e.target.value)} placeholder="Delhi, Goa, Mumbai, Manali..." className="w-full bg-transparent font-bold text-sm focus:outline-none mt-0.5" />
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500">Service Type</label>
              <select value={cabType} onChange={(e) => setCabType(e.target.value)} className="w-full bg-transparent font-bold text-sm focus:outline-none mt-0.5">
                <option value="Outstation Cabs" className="text-slate-900">Outstation Cabs</option>
                <option value="Airport Transfers" className="text-slate-900">Airport Transfers</option>
                <option value="Railway Station Transfers" className="text-slate-900">Railway Station Transfers</option>
                <option value="Local City Rides" className="text-slate-900">Local City Rides</option>
                <option value="Hourly Rental" className="text-slate-900">Hourly Rental</option>
              </select>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500">Pickup Date</label>
              <input type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="w-full bg-transparent font-semibold text-sm focus:outline-none mt-0.5" />
            </div>
            <button type="submit" className="rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-sm flex items-center justify-center gap-2 py-3.5 px-6 shadow-lg">
              <Search className="h-4 w-4" /> Search Cabs
            </button>
          </div>
        )}

        {activeTab === 'holidays' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500">Where do you want to holiday?</label>
              <input value={holidayDest} onChange={(e) => setHolidayDest(e.target.value)} placeholder="Manali, Goa, Kashmir, Dubai, Bali, Switzerland..." className="w-full bg-transparent font-bold text-sm sm:text-base focus:outline-none mt-0.5" />
            </div>
            <button type="submit" className="rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-sm flex items-center justify-center gap-2 py-3.5 px-6 shadow-lg">
              <Search className="h-4 w-4" /> Explore Packages
            </button>
          </div>
        )}

        {activeTab === 'activities' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
              <label className="block text-[11px] font-semibold uppercase text-slate-500">City or Adventure Activity</label>
              <input value={activityCity} onChange={(e) => setActivityCity(e.target.value)} placeholder="Manali, Goa, Dubai, Rishikesh, Delhi..." className="w-full bg-transparent font-bold text-sm sm:text-base focus:outline-none mt-0.5" />
            </div>
            <button type="submit" className="rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-sm flex items-center justify-center gap-2 py-3.5 px-6 shadow-lg">
              <Search className="h-4 w-4" /> Find Experiences
            </button>
          </div>
        )}

        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
            <span className="font-semibold">Recent:</span>
            {recentSearches.map((item) => (
              <span key={item} className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {item}
              </span>
            ))}
          </div>
        )}
      </form>
    </div>
  );
};
