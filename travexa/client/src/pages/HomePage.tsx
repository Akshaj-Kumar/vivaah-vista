import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Star,
  ShieldCheck,
  Sparkles,
  Tag,
  Copy,
  Plane,
  Car,
  Compass,
  Clock,
  CheckCircle2,
  Globe,
  Headphones,
  CreditCard,
} from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { MultiServiceSearchPanel } from '../components/MultiServiceSearchPanel';
import { useAppStore } from '../store/useAppStore';

export const HomePage: React.FC = () => {
  const { notify } = useAppStore();
  const [homeData, setHomeData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    api
      .get('/catalog/home')
      .then((res) => setHomeData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code);
    notify(`Coupon code ${code} copied to clipboard!`, 'success');
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/catalog/newsletter', { email: newsletterEmail });
      notify('Subscribed to TRAVEXA insider deals!', 'success');
      setNewsletterEmail('');
    } catch {
      notify('Please enter a valid email address.', 'error');
    }
  };

  const domestic = homeData?.domesticDestinations || [];
  const international = homeData?.internationalDestinations || [];
  const packages = homeData?.packages || [];
  const flights = homeData?.flights || [];
  const hotels = homeData?.hotels || [];
  const cabs = homeData?.cabs || [];
  const activities = homeData?.activities || [];
  const coupons = homeData?.coupons || [];
  const blogs = homeData?.blogs || [];
  const reviews = homeData?.reviews || [];

  return (
    <div className="space-y-16 pb-8">
      {/* 1. Hero and Multi-Service Search Panel */}
      <section className="relative overflow-hidden travexa-gradient text-white pt-10 pb-20 sm:pt-14 sm:pb-24">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600')",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-3xl space-y-4"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-orange-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              TRAVEXA • Everything You Need to Travel, All in One Place.
            </div>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.1]">
              Explore More. Travel Better.{' '}
              <span className="text-orange-400">Experience Everything.</span>
            </h1>
            <p className="text-base sm:text-lg text-blue-100 leading-relaxed max-w-2xl">
              <strong className="text-white">Your Journey Begins Here.</strong> From flights and hotels to trains,
              cabs, cruises, and unforgettable holiday experiences, book your entire journey with TRAVEXA.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-slate-900 dark:text-slate-100"
          >
            <MultiServiceSearchPanel />
          </motion.div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-blue-100/90">
            <Link to="/trip-planner" className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3.5 py-1.5 font-semibold transition">
              <Sparkles className="h-3.5 w-3.5 text-orange-300" /> Launch Customized Trip Planner
            </Link>
            <Link to="/visa-assistance" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3.5 py-1.5 font-semibold transition">
              Visa & Passport Checklist
            </Link>
            <Link to="/insurance" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3.5 py-1.5 font-semibold transition">
              Travel Insurance Protection
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
        {/* 12. Exclusive Offers & Coupons */}
        {coupons.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold">Exclusive Offers & Coupons</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Apply verified TRAVEXA promo codes at checkout</p>
              </div>
              <Link to="/packages" className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1">
                Explore deals <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {coupons.map((c: any) => (
                <div key={c._id} className="rounded-2xl border border-blue-200/70 dark:border-slate-700 bg-gradient-to-br from-blue-50/70 to-white dark:from-slate-900 dark:to-slate-800 p-4 flex flex-col justify-between gap-3 shadow-sm">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-600">
                      <Tag className="h-3.5 w-3.5" /> {c.applicableModules.join(', ')}
                    </div>
                    <h3 className="font-bold text-base">{c.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{c.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(c.code)}
                    className="flex items-center justify-between rounded-xl border border-dashed border-blue-400 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-bold text-blue-700 dark:text-blue-300 hover:bg-blue-50"
                  >
                    <span>CODE: {c.code}</span>
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 2. Popular Domestic Destinations */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold">Popular Domestic Destinations</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Handpicked Indian escapes across coasts, mountains, and heritage cities</p>
            </div>
            <Link to="/destinations?regionType=Domestic" className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1">
              All India Guides <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => <div key={i} className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {domestic.map((d: any) => (
                <Link
                  key={d._id}
                  to={`/destinations/${d.slug}`}
                  className="group relative h-64 rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition"
                >
                  <img src={d.coverImage} alt={d.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-500/90">
                      {d.bestSeason}
                    </span>
                    <h3 className="font-display text-xl font-bold mt-1.5">{d.name}</h3>
                    <p className="text-xs text-slate-200 line-clamp-1">{d.tagline}</p>
                    <p className="text-xs text-orange-300 font-semibold mt-1">Est. {formatINR(d.estimatedDailyBudgetINR)} / day</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 3. Trending International Destinations */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold">Trending International Destinations</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Seamless global itineraries, hotels, cruises & visa guidance</p>
            </div>
            <Link to="/destinations?regionType=International" className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1">
              Explore World <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {international.map((d: any) => (
              <Link
                key={d._id}
                to={`/destinations/${d.slug}`}
                className="group relative h-64 rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition"
              >
                <img src={d.coverImage} alt={d.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F]/90 via-[#0A192F]/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-600/90">
                    {d.country}
                  </span>
                  <h3 className="font-display text-xl font-bold mt-1.5">{d.name}</h3>
                  <p className="text-xs text-slate-200 line-clamp-1">{d.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Best-Selling Holiday Packages & 7. Weekend Getaways & 8. Luxury Travel */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold">Best-Selling Holiday Packages</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Curated weekend getaways, family tours & luxury escapes with customizable itineraries</p>
            </div>
            <Link to="/packages" className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1">
              View All Packages <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.slice(0, 6).map((pkg: any) => (
              <Link
                key={pkg._id}
                to={`/packages/${pkg.slug}`}
                className="group rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col"
              >
                <div className="relative h-48 overflow-hidden">
                  <img src={pkg.images?.[0]} alt={pkg.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0A192F]/85 text-white text-[11px] font-bold">
                    {pkg.durationDays}D / {pkg.durationNights}N
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-bold flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" /> {pkg.rating}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="text-xs font-semibold text-orange-600 uppercase">{pkg.destination} • {pkg.country}</div>
                    <h3 className="font-display font-bold text-lg mt-1 group-hover:text-blue-600 transition">{pkg.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{pkg.hotelCategory} • {pkg.mealsIncluded}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Starting from</span>
                      <span className="text-lg font-extrabold text-blue-700 dark:text-blue-400">{formatINR(pkg.startingPrice)}</span>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300 text-xs font-bold">
                      View Details
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Flight Deals */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold">Flight Deals (Sample Aviation Showcase)</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Domestic & international routes with instant seat & meal selection</p>
            </div>
            <Link to="/flights" className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1">
              Search Flights <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {flights.slice(0, 6).map((f: any) => {
              const eco = f.classes?.[0];
              return (
                <Link
                  key={f._id}
                  to={`/flights/${f._id}`}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-400 hover:shadow-md transition flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-blue-50 dark:bg-slate-800 text-blue-600"><Plane className="h-4 w-4" /></span>
                      <span className="text-xs font-bold text-slate-500">{f.airline} • {f.flightNumber}</span>
                    </div>
                    <div className="font-display font-bold text-base">
                      {f.fromCity} ({f.fromCode}) → {f.toCity} ({f.toCode})
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <Clock className="h-3 w-3" /> {f.departureTime} - {f.arrivalTime} • {f.stops === 0 ? 'Non-stop' : `${f.stops} Stop`}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] uppercase font-semibold text-amber-600">Demo Fare</div>
                    <div className="text-lg font-extrabold text-blue-700 dark:text-blue-400">
                      {formatINR((eco?.baseFare || 0) + (eco?.taxes || 0))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 6. Recommended Hotels & 8. Luxury Travel */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold">Recommended Hotels & Luxury Stays</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Beach resorts, mountain chalets, heritage palaces & business suites</p>
            </div>
            <Link to="/hotels" className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1">
              Browse Hotels <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.slice(0, 6).map((h: any) => (
              <Link
                key={h._id}
                to={`/hotels/${h.slug}`}
                className="group rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-xl transition"
              >
                <div className="relative h-48 overflow-hidden">
                  <img src={h.images?.[0]} alt={h.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[11px] font-bold">
                    {h.category} • {h.starRating}★
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">{h.city}, {h.country}</span>
                    <span className="text-xs font-bold text-amber-600 flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-500" /> {h.rating}</span>
                  </div>
                  <h3 className="font-display font-bold text-lg line-clamp-1">{h.name}</h3>
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <span className="text-lg font-extrabold text-blue-700 dark:text-blue-400">{formatINR(h.startingPricePerNight)}</span>
                      <span className="text-xs text-slate-500"> / night</span>
                    </div>
                    <span className="text-xs font-bold text-orange-600">Select Room →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Weekend Getaways & 9. Popular Cab Services & 10. Adventure Activities */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Cabs */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Car className="h-5 w-5 text-orange-500" /> Popular Cab & Transfer Services
              </h2>
              <Link to="/cabs" className="text-xs font-bold text-blue-600 hover:underline">View All</Link>
            </div>
            <div className="space-y-3">
              {cabs.slice(0, 4).map((cab: any) => (
                <Link key={cab._id} to={`/cabs/results?city=${encodeURIComponent(cab.city)}`} className="flex items-center justify-between rounded-2xl border border-slate-100 dark:border-slate-800 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition">
                  <div>
                    <div className="font-bold text-sm">{cab.title}</div>
                    <div className="text-xs text-slate-500">{cab.category} • {cab.city} • {cab.vehicleSummary?.modelName}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-sm text-blue-700 dark:text-blue-400">{formatINR(cab.baseFare)}</div>
                    <div className="text-[11px] text-slate-400">+{formatINR(cab.perKmRate)}/km</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Adventure Activities */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Compass className="h-5 w-5 text-orange-500" /> Adventure Activities & Experiences
              </h2>
              <Link to="/activities" className="text-xs font-bold text-blue-600 hover:underline">View All</Link>
            </div>
            <div className="space-y-3">
              {activities.slice(0, 4).map((act: any) => (
                <Link key={act._id} to={`/activities/${act.slug}`} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 dark:border-slate-800 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition">
                  <div className="flex items-center gap-3">
                    <img src={act.images?.[0]} alt={act.title} className="h-12 w-16 rounded-xl object-cover shrink-0" />
                    <div>
                      <div className="font-bold text-sm line-clamp-1">{act.title}</div>
                      <div className="text-xs text-slate-500">{act.city} • {act.duration} • {act.category}</div>
                    </div>
                  </div>
                  <div className="font-extrabold text-sm text-blue-700 dark:text-blue-400 shrink-0">{formatINR(act.pricePerPerson)}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 11. Travel Inspiration & Weekend Getaways Banner */}
        <section className="rounded-3xl travexa-gradient text-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5" /> Weekend Getaways & Smart Planning
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
              Build Your Custom Day-by-Day Itinerary in 10 Seconds
            </h2>
            <p className="text-sm sm:text-base text-blue-100">
              Choose your starting city, destination, budget, hotel tier, food preference, and travel style. TRAVEXA generates a complete trip plan with cost breakdowns.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/trip-planner" className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition">
                Open Trip Planner
              </Link>
              <Link to="/cruises" className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm transition">
                Explore Ocean Cruises
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {blogs.map((b: any) => (
              <Link key={b._id} to={b.ctaLink || '/destinations'} className="rounded-2xl bg-white/10 hover:bg-white/15 p-4 backdrop-blur border border-white/15 space-y-2 transition">
                <span className="text-[10px] font-bold uppercase text-orange-300">Travel Inspiration</span>
                <h3 className="font-bold text-sm leading-snug">{b.title}</h3>
                <p className="text-xs text-blue-100 line-clamp-2">{b.subtitle}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* 13. Why Book With Us */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Why Book With TRAVEXA?</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Enterprise-grade travel infrastructure engineered for speed, transparency, and peace of mind.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Globe, title: '13+ Travel Modules Unified', desc: 'Flights, hotels, trains, buses, cabs, holidays, cruises, activities, insurance & visa in one place.' },
              { icon: ShieldCheck, title: 'Honest Inventory & Pricing', desc: 'Clear separation between live partner feeds and labelled demo mode, with transparent GST invoices.' },
              { icon: CreditCard, title: 'Verified Multi-Modal Checkout', desc: 'Bundle flights + hotels + cabs into one booking ID with separate supplier references & Razorpay/Stripe security.' },
              { icon: Headphones, title: '24×7 AI + Human Support', desc: 'Instant AI travel concierge, live support tickets, and automated refund status tracking.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-base">{item.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 14. Customer Testimonials */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold">Trusted by Travellers Worldwide</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviews.slice(0, 3).map((r: any) => (
              <div key={r._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verified Traveller
                  </span>
                </div>
                <h3 className="font-bold text-sm">{r.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">“{r.comment}”</p>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">— {r.userName}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 15. Newsletter Subscription */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-display text-2xl font-bold">Get Exclusive Flight Drops & Holiday Coupons</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Join 50,000+ travellers receiving weekly destination guides and curated member deals.</p>
          </div>
          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row w-full lg:w-auto gap-2.5">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address..."
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm min-w-[260px] focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button type="submit" className="rounded-xl bg-[#0A192F] hover:bg-blue-800 text-white font-bold text-sm px-6 py-3 transition">
              Subscribe
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
