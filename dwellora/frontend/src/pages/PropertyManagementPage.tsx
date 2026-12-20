import React from 'react';
import { Building2, CheckCircle2, ClipboardCheck, KeyRound, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const PROPERTY_SERVICES = [
  'Rental property maintenance',
  'Property inspection',
  'Tenant move-in assistance',
  'Tenant move-out inspection',
  'Property cleaning',
  'Rental maintenance coordination',
  'Property caretaker',
  'Vacant property supervision',
  'Society maintenance',
  'Commercial building maintenance',
  'Facility management',
];

export const PropertyManagementPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-3xl bg-[#101B2B] text-white p-8 sm:p-12 border border-[#C8A56A]/35 space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#C8A56A]">Category P • End-to-End Stewardship</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold">Property Management & Vacant Home Care</h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-3xl">
          Whether you own an NRI investment apartment, manage a gated residential society, or oversee commercial assets,
          DWELLORA coordinates preventive inspections, tenant transitions, caretakers, and repairs under one dashboard.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/services/property-management" className="px-6 py-3 rounded-xl bg-[#C8A56A] text-[#101B2B] font-bold text-sm">
            Browse Property Services
          </Link>
          <Link to="/corporate-solutions" className="px-6 py-3 rounded-xl bg-white/10 text-white font-semibold text-sm">
            Society & Commercial Contracts
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: KeyRound, title: 'NRI & Vacant Property Care', desc: 'Scheduled photo/video inspection reports, deep airing, plumbing checks, and caretaker staffing.' },
          { icon: ClipboardCheck, title: 'Tenant Move-In / Move-Out Audits', desc: 'Room-by-room inventory verification, painting, lock replacement, and deep sanitization.' },
          { icon: Building2, title: 'Society & Commercial Facility', desc: 'Integrated electrical, STP/water tank, elevator support coordination, and 24/7 security guards.' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <Icon className="w-7 h-7 text-[#C8A56A]" />
              <h2 className="font-bold text-lg">{card.title}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{card.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-8 space-y-5">
        <h2 className="text-xl font-extrabold flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#16A36A]" /> Included Property Management Capabilities
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
          {PROPERTY_SERVICES.map((item) => (
            <div key={item} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
