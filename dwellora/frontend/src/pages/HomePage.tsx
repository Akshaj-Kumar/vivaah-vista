import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Headphones,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Users,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '../components/CategoryIcon';
import { t } from '../i18n/translations';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

interface HomepageData {
  categories: Array<{
    _id: string;
    code: string;
    name: string;
    nameHi?: string;
    slug: string;
    description: string;
    iconName: string;
    imageUrl: string;
    isPopular: boolean;
  }>;
  mostBooked: Array<{
    _id: string;
    name: string;
    slug: string;
    shortDescription: string;
    basePriceINR: number | null;
    pricingModel: string;
    requiresInspection: boolean;
    imageUrl: string;
    ratingAverage: number;
    categoryId?: { name: string; slug: string };
  }>;
  emergencyServices: Array<{
    _id: string;
    name: string;
    slug: string;
    shortDescription: string;
    basePriceINR: number | null;
    emergencySurchargeINR: number;
  }>;
  coupons: Array<{
    _id: string;
    code: string;
    title: string;
    description: string;
    discountType: string;
    discountValue: number;
    primeOnly: boolean;
  }>;
  reviews: Array<{
    _id: string;
    rating: number;
    comment: string;
    isSampleData?: boolean;
    customerId?: { fullName: string };
    serviceId?: { name: string; slug: string };
  }>;
  cities: Array<{
    _id: string;
    city: string;
    state: string;
    pinCodes: string[];
  }>;
  providers: Array<{
    _id: string;
    businessName: string;
    experienceYears: number;
    skills: string[];
    serviceCities: string[];
    ratingAverage: number;
    completedBookingsCount: number;
    verificationStatus: string;
    backgroundChecked: boolean;
    isSampleData?: boolean;
    userId?: { fullName: string };
  }>;
}

const FAQS = [
  {
    q: 'How does DWELLORA verify service professionals and security personnel?',
    a: 'All professionals undergo identity, address, and document verification reviewed by DWELLORA Trust & Safety admins. Security agencies must additionally submit valid PSARA licenses, police verification records, and arms licenses where applicable. Unverified sample profiles are explicitly labeled.',
  },
  {
    q: 'Why do renovation, painting, and security contracts show inspection or custom quotation instead of a fixed price?',
    a: 'DWELLORA never displays misleading fixed prices for complex work. For painting, renovations, large commercial cleaning, and multi-guard security contracts, specialists perform an on-site or virtual inspection and submit transparent itemized quotations.',
  },
  {
    q: 'Can a service provider add extra charges after arriving?',
    a: 'No charges can be added unilaterally. If additional labour or spare materials are required, the provider submits an itemized request inside the app, and you must explicitly approve it before it enters the final GST bill.',
  },
  {
    q: 'What payment methods are supported on DWELLORA?',
    a: 'We integrate Razorpay for UPI, Credit/Debit Cards, Net Banking, and Wallets, alongside DWELLORA Wallet credits and Cash on Delivery where permitted. Orders are only marked paid after server-side signature/webhook verification.',
  },
];

export const HomePage: React.FC = () => {
  const { selectedCity, setLocation, language } = useAppStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  const { data, isLoading } = useQuery<HomepageData>({
    queryKey: ['homepage', selectedCity],
    queryFn: async () => {
      const res = await api.get('/catalog/homepage', { params: { city: selectedCity } });
      return res.data;
    },
  });

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/catalog/newsletter', { email: newsletterEmail });
      setNewsletterMsg(res.data.message);
      setNewsletterEmail('');
    } catch {
      setNewsletterMsg('Please enter a valid email address.');
    }
  };

  const categories = data?.categories || [];
  const popularCategories = categories.filter((c) => c.isPopular).slice(0, 8);

  return (
    <div className="space-y-20 pb-16">
      {/* 7-11. Large Hero Section */}
      <section className="relative bg-[#101B2B] text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101B2B] via-[#101B2B]/92 to-[#101B2B]/70" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#C8A56A]/40 text-xs font-semibold text-[#C8A56A]">
              <ShieldCheck className="w-4 h-4" />
              <span>Active in {selectedCity} & 7+ Major Indian Cities</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
              {t(language, 'heroHeadline')}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              {t(language, 'heroSubtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/book"
                className="px-7 py-3.5 rounded-2xl bg-[#C8A56A] hover:bg-[#B08B4F] text-[#101B2B] font-bold text-sm sm:text-base flex items-center gap-2 shadow-lg transition-all"
              >
                {t(language, 'bookServiceCta')} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/services"
                className="px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/25 text-white font-semibold text-sm sm:text-base transition-all"
              >
                {t(language, 'exploreServicesCta')}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-xl">
              <div>
                <div className="text-2xl font-extrabold text-[#C8A56A]">17</div>
                <div className="text-xs text-slate-300">Service Verticals (A–Q)</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-[#16A36A]">100%</div>
                <div className="text-xs text-slate-300">Transparent Approval Billing</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-white">PSARA</div>
                <div className="text-xs text-slate-300">Compliant Security Portal</div>
              </div>
            </div>
          </motion.div>

          {/* Hero Showcase Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-5 sm:p-6 space-y-4 shadow-2xl">
              <div className="relative rounded-2xl overflow-hidden h-52">
                <img
                  src="https://images.unsplash.com/photo-1581578731548-c6464c695295?auto=format&fit=crop&w=900&q=80"
                  alt="DWELLORA Home Care Specialist"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 bg-[#101B2B]/85 backdrop-blur-sm rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[#C8A56A]">YOUR SPACE. OUR RESPONSIBILITY.</div>
                    <div className="text-sm font-bold text-white">Residential, Villa, Office & Society Care</div>
                  </div>
                  <BadgeCheck className="w-6 h-6 text-[#16A36A] shrink-0" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <Link
                  to="/book?emergency=true"
                  className="p-3 rounded-xl bg-red-500/15 border border-red-400/30 hover:bg-red-500/25 transition-colors flex items-center gap-2.5"
                >
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                  <div>
                    <div className="font-bold text-white">Emergency Dispatch</div>
                    <div className="text-slate-300">Electrician, Plumber, Lock</div>
                  </div>
                </Link>
                <Link
                  to="/security-services"
                  className="p-3 rounded-xl bg-[#C8A56A]/15 border border-[#C8A56A]/35 hover:bg-[#C8A56A]/25 transition-colors flex items-center gap-2.5"
                >
                  <ShieldCheck className="w-5 h-5 text-[#C8A56A] shrink-0" />
                  <div>
                    <div className="font-bold text-white">Security & Guards</div>
                    <div className="text-slate-300">PSARA Agency Contracts</div>
                  </div>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 12. Popular Service Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C8A56A]">17 Complete Verticals</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white mt-1">
              Popular Service Categories
            </h2>
          </div>
          <Link to="/services" className="text-sm font-bold text-[#101B2B] dark:text-[#C8A56A] flex items-center gap-1 hover:underline">
            Explore all {categories.length || 17} categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {popularCategories.map((cat) => (
              <Link
                key={cat._id}
                to={`/services/${cat.slug}`}
                className="dwellora-card group rounded-2xl bg-white dark:bg-[#152236] border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm flex flex-col"
              >
                <div className="h-32 overflow-hidden relative">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 w-9 h-9 rounded-xl bg-[#101B2B]/90 text-[#C8A56A] flex items-center justify-center shadow">
                    <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-[#101B2B] dark:text-white group-hover:text-[#C8A56A] transition-colors">
                      {language === 'hi' && cat.nameHi ? cat.nameHi : cat.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{cat.description}</p>
                  </div>
                  <div className="mt-3 text-xs font-semibold text-[#16A36A] flex items-center gap-1">
                    Browse services <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 13. Most Booked Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#16A36A]">High Demand in {selectedCity}</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white mt-1">
              Most Booked Services
            </h2>
          </div>
          <Link to="/services" className="text-sm font-semibold text-[#C8A56A] hover:underline">
            View full catalog →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(data?.mostBooked || []).map((svc) => (
            <div
              key={svc._id}
              className="dwellora-card rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="px-2.5 py-1 rounded-full bg-[#F5F6F8] dark:bg-slate-800 font-semibold text-[#101B2B] dark:text-slate-200">
                    {svc.categoryId?.name || 'Home Service'}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> {svc.ratingAverage || 4.8}
                  </span>
                </div>
                <Link to={`/service/${svc.slug}`} className="font-bold text-base text-[#101B2B] dark:text-white hover:text-[#C8A56A]">
                  {svc.name}
                </Link>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">{svc.shortDescription}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-400 uppercase font-semibold">
                    {svc.requiresInspection || svc.basePriceINR === null ? 'Inspection / Quote' : 'Starts at'}
                  </div>
                  <div className="text-base font-extrabold text-[#101B2B] dark:text-white">
                    {svc.basePriceINR !== null ? `₹${svc.basePriceINR}` : 'Custom Quote'}
                  </div>
                </div>
                <Link
                  to={`/book?service=${svc.slug}`}
                  className="px-4 py-2 rounded-xl bg-[#101B2B] hover:bg-[#C8A56A] hover:text-[#101B2B] text-white text-xs font-bold transition-colors"
                >
                  Book Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 14. Emergency Home Assistance */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-[#101B2B] to-[#1A2B44] text-white p-6 sm:p-10 border border-[#C8A56A]/30 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold">
                <ShieldAlert className="w-4 h-4" /> URGENT PRIORITY DISPATCH
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">{t(language, 'emergencyTitle')}</h2>
              <p className="text-sm text-slate-300 max-w-2xl">
                Power trip, burst pipe, jammed door lock, or geyser fault? Book urgent emergency technicians with priority routing.
              </p>
            </div>
            <Link
              to="/book?emergency=true"
              className="shrink-0 px-6 py-3.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg"
            >
              Request Emergency Service <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data?.emergencyServices || []).slice(0, 6).map((svc) => (
              <Link
                key={svc._id}
                to={`/book?service=${svc.slug}&emergency=true`}
                className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm text-white">{svc.name}</div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {svc.basePriceINR !== null ? `Base ₹${svc.basePriceINR}` : 'Inspection'} + ₹{svc.emergencySurchargeINR} urgent fee
                  </div>
                </div>
                <Clock className="w-5 h-5 text-[#C8A56A] shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 15. Security and Protection Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C8A56A]">Category K Highlight</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white">
            {t(language, 'securityTitle')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Book single residential guards, multi-guard teams, female security staff, event bouncers, VIP bodyguards, or
            24-hour society & commercial security contracts with strict PSARA license, identity, and police verification tracking.
          </p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              '12-Hr & 24-Hr Rotational Shifts',
              'PSARA & Police Verification',
              'Shift Attendance & Replacement SLA',
              'Monthly & Long-Term Contracts',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/security-services"
              className="px-6 py-3 rounded-xl bg-[#101B2B] text-white text-sm font-bold hover:bg-[#1A2B44] transition-colors"
            >
              Configure Security Contract
            </Link>
            <Link
              to="/agency/register"
              className="px-6 py-3 rounded-xl border border-[#101B2B]/20 dark:border-slate-700 text-sm font-semibold hover:border-[#C8A56A]"
            >
              Register Security Agency
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-3xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 relative h-80">
          <img
            src="https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=1000&q=80"
            alt="PSARA Security Services"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101B2B]/90 via-transparent to-transparent flex items-end p-6">
            <div className="text-white">
              <div className="text-xs font-bold text-[#C8A56A] uppercase">Dedicated Agency & Staffing Portal</div>
              <div className="text-lg font-bold">Guards, Bouncers, Supervisors & CCTV Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      {/* 16. Deep Cleaning and Maintenance Packages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#16A36A]">Subscriptions & AMC</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white">
            {t(language, 'cleaningTitle')}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Lock in predictable year-round care with DWELLORA Prime, Annual Maintenance Plans, and recurring cleaning schedules.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Weekly / Monthly Deep Cleaning',
              price: '₹1,499/mo',
              badge: 'POPULAR',
              features: ['Kitchen & bathroom sanitization', 'Floor scrubbing & dust extraction', 'Priority slot locking'],
              link: '/services/home-cleaning-services',
            },
            {
              title: 'Complete Home AMC Plan',
              price: '₹4,999/yr',
              badge: 'BEST VALUE',
              features: ['Electrical, plumbing & AC preventive checks', 'Zero inspection charges', 'Priority emergency SLA'],
              link: '/customer/dashboard',
            },
            {
              title: 'DWELLORA Prime Membership',
              price: '₹999/yr',
              badge: 'MEMBER PERKS',
              features: ['Up to 20% off member coupons', 'Priority technician assignment', 'Dedicated support desk'],
              link: '/customer/dashboard',
            },
          ].map((pkg) => (
            <div
              key={pkg.title}
              className="dwellora-card rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#C8A56A]/20 text-[#101B2B] dark:text-[#C8A56A]">
                    {pkg.badge}
                  </span>
                  <Sparkles className="w-5 h-5 text-[#C8A56A]" />
                </div>
                <h3 className="text-xl font-extrabold text-[#101B2B] dark:text-white">{pkg.title}</h3>
                <div className="text-2xl font-extrabold text-[#16A36A]">{pkg.price}</div>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {pkg.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to={pkg.link}
                className="mt-6 w-full text-center py-3 rounded-xl bg-[#101B2B] hover:bg-[#1A2B44] text-white text-sm font-bold transition-colors"
              >
                Explore Plan
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 17. How DWELLORA Works & 18. Why Choose DWELLORA */}
      <section className="bg-white dark:bg-[#152236] border-y border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white">
                {t(language, 'howItWorksTitle')}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                12-step guided booking engine with transparent estimates and real-time tracking
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { step: '01', title: 'Select Service & Location', desc: 'Choose from 17 verticals; availability is checked live for your city & PIN code.', icon: MapPin },
                { step: '02', title: 'Describe & Upload Media', desc: 'Share issue details, upload photos/videos, or schedule an inspection for complex jobs.', icon: Wrench },
                { step: '03', title: 'Pick Slot & Expert', desc: 'Choose your preferred professional or let DWELLORA auto-assign the top-rated available expert.', icon: CalendarClock },
                { step: '04', title: 'Approve & Pay Securely', desc: 'Approve any additional work before billing, pay via Razorpay/UPI/Wallet, and get GST invoices.', icon: CreditCard },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.step} className="p-6 rounded-2xl bg-[#F5F6F8] dark:bg-[#101B2B] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#C8A56A]">STEP {s.step}</span>
                      <Icon className="w-5 h-5 text-[#101B2B] dark:text-[#C8A56A]" />
                    </div>
                    <h3 className="font-bold text-[#101B2B] dark:text-white">{s.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{s.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-[#101B2B] dark:text-white">
              {t(language, 'whyChooseTitle')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { title: 'Honest Verification Badges', desc: 'We never claim background-verified status unless Admin document checks are genuinely completed.', icon: BadgeCheck },
                { title: 'No Fake Fixed Prices', desc: 'Complex renovations, painting, and contracts use formal inspections & customer-approved quotes.', icon: Tag },
                { title: 'Customer Charge Approval', desc: 'Providers cannot add extra labour or material costs without your explicit in-app approval.', icon: ShieldCheck },
                { title: '24/7 Support & Disputes', desc: 'Integrated support tickets, refund tracking, and DWELLORA Wallet protection.', icon: Headphones },
              ].map((w) => {
                const Icon = w.icon;
                return (
                  <div key={w.title} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                    <Icon className="w-6 h-6 text-[#16A36A]" />
                    <h3 className="font-bold text-sm text-[#101B2B] dark:text-white">{w.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{w.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 19. Verified / Registered Professionals Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C8A56A]">Trust & Safety Transparency</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white mt-1">
              {t(language, 'verifiedTitle')} in {selectedCity}
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sample development profiles are clearly labeled and never disguised as verified.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(data?.providers || []).map((prov) => (
            <div
              key={prov._id}
              className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[#101B2B] dark:text-white">{prov.businessName}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {prov.userId?.fullName} • {prov.experienceYears} yrs exp
                  </p>
                </div>
                {prov.verificationStatus === 'verified' && prov.backgroundChecked ? (
                  <span className="px-2.5 py-1 rounded-full bg-[#16A36A]/15 text-[#16A36A] text-[11px] font-bold flex items-center gap-1">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[11px] font-bold">
                    {prov.isSampleData ? 'Sample Dev Profile' : 'Verification Pending'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {prov.skills.slice(0, 4).map((sk) => (
                  <span key={sk} className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F5F6F8] dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {sk}
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 font-bold text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-500" /> {prov.ratingAverage || 4.8} ({prov.completedBookingsCount} jobs)
                </span>
                <span className="text-slate-500">{prov.serviceCities.slice(0, 2).join(', ')}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 20. Special Offers & Seasonal Discounts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white">
          {t(language, 'offersTitle')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(data?.coupons || []).map((c) => (
            <div
              key={c._id}
              className="rounded-2xl bg-gradient-to-br from-[#101B2B] to-[#1A2B44] text-white p-5 border border-[#C8A56A]/35 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#C8A56A] uppercase">
                    {c.primeOnly ? 'PRIME EXCLUSIVE' : 'SEASONAL OFFER'}
                  </span>
                  <Tag className="w-4 h-4 text-[#C8A56A]" />
                </div>
                <h3 className="font-bold text-lg">{c.title}</h3>
                <p className="text-xs text-slate-300">{c.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                <code className="px-3 py-1 rounded-lg bg-white/10 font-mono text-sm font-bold text-[#C8A56A]">
                  {c.code}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(c.code);
                    setCopiedCode(c.code);
                    setTimeout(() => setCopiedCode(''), 2000);
                  }}
                  className="text-xs font-semibold text-white hover:text-[#C8A56A] cursor-pointer"
                >
                  {copiedCode === c.code ? 'Copied!' : 'Copy Code'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 21. Customer Reviews & Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white">
          {t(language, 'reviewsTitle')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(data?.reviews || []).map((rev) => (
            <div
              key={rev._id}
              className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-500" />
                  ))}
                </div>
                {rev.isSampleData && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                    Sample Dev Review
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
              <div className="text-xs font-bold text-[#101B2B] dark:text-white">
                {rev.customerId?.fullName || 'Customer'} •{' '}
                <span className="text-[#C8A56A]">{rev.serviceId?.name || 'DWELLORA Service'}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 22. Cities We Serve */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white">
          {t(language, 'citiesTitle')}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {(data?.cities || []).map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => setLocation(c.city, c.pinCodes[0])}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                selectedCity === c.city
                  ? 'bg-[#101B2B] text-white border-[#C8A56A]'
                  : 'bg-white dark:bg-[#152236] border-slate-200 dark:border-slate-800 hover:border-[#C8A56A]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{c.city}</span>
                <MapPin className="w-4 h-4 text-[#C8A56A]" />
              </div>
              <div className="text-xs opacity-70 mt-1">{c.state} • {c.pinCodes.length}+ PIN hubs</div>
            </button>
          ))}
        </div>
      </section>

      {/* 23. Become a Service Partner & 24. Corporate & Property Management */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-8 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#C8A56A]/15 text-[#C8A56A] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-extrabold text-[#101B2B] dark:text-white">{t(language, 'partnerTitle')}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Individual technicians, cleaning agencies, and PSARA-licensed security companies can onboard with transparent
            payouts, calendar management, and verified customer leads.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/provider/register" className="px-5 py-2.5 rounded-xl bg-[#101B2B] text-white text-xs font-bold">
              Register as Provider
            </Link>
            <Link to="/agency/register" className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">
              Register Security Agency
            </Link>
          </div>
        </div>

        <div className="rounded-3xl bg-[#101B2B] text-white border border-[#C8A56A]/30 p-8 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#C8A56A]/20 text-[#C8A56A] flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-extrabold">{t(language, 'corporateTitle')}</h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Dedicated SLA-backed facility management, annual maintenance contracts (AMC), monthly GST billing, and
            manpower deployment for offices, IT parks, hotels, hospitals, malls, and residential societies.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/corporate-solutions" className="px-5 py-2.5 rounded-xl bg-[#C8A56A] text-[#101B2B] text-xs font-bold">
              Explore Corporate B2B
            </Link>
            <Link to="/property-management" className="px-5 py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold">
              Property Management
            </Link>
          </div>
        </div>
      </section>

      {/* 25. Frequently Asked Questions */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-[#101B2B] dark:text-white">
          {t(language, 'faqTitle')}
        </h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div
              key={item.q}
              className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-5 text-left font-bold text-sm sm:text-base flex items-center justify-between gap-4 cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 26. Newsletter Subscription */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-1.5">
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#101B2B] dark:text-white">
              {t(language, 'newsletterTitle')}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Receive seasonal preventive checklists, monsoon waterproofing reminders, and member offers.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              className="px-4 py-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm min-w-[260px] focus:outline-none focus:border-[#C8A56A]"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#101B2B] hover:bg-[#1A2B44] text-white text-sm font-bold cursor-pointer"
            >
              Subscribe
            </button>
          </form>
        </div>
        {newsletterMsg && (
          <p className="text-center text-xs font-semibold text-[#16A36A] mt-3">{newsletterMsg}</p>
        )}
      </section>
    </div>
  );
};
