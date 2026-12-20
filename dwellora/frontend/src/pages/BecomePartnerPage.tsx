import React from 'react';
import { Briefcase, CheckCircle2, ShieldCheck, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';

export const BecomePartnerPage: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#C8A56A]">Grow With DWELLORA</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#101B2B] dark:text-white">
          Partner With India&apos;s Trusted Home & Security Marketplace
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Choose the onboarding portal tailored to your business — individual skilled technicians or licensed security & facility agencies.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-8 space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#C8A56A]/15 text-[#C8A56A] flex items-center justify-center">
            <Wrench className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold">Individual Service Provider / Company</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            For electricians, plumbers, AC technicians, painters, carpenters, cleaners, appliance repair engineers, and pest control teams.
          </p>
          <ul className="space-y-2 text-sm">
            {['Manage booking calendar & availability', 'Submit custom quotations for complex jobs', 'Track earnings & request bank/UPI payouts'].map((i) => (
              <li key={i} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#16A36A]" /> {i}</li>
            ))}
          </ul>
          <Link to="/provider/register" className="block text-center py-3.5 rounded-xl bg-[#101B2B] text-white font-bold text-sm">
            Register as Service Provider
          </Link>
        </div>

        <div className="rounded-3xl bg-[#101B2B] text-white border border-[#C8A56A]/35 p-8 space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#C8A56A]/20 text-[#C8A56A] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold">Security Agency & Staffing Partner</h2>
          <p className="text-sm text-slate-300">
            For PSARA-licensed security companies, bouncer staffing agencies, and commercial facility management teams.
          </p>
          <ul className="space-y-2 text-sm text-slate-200">
            {['Register guards, bouncers & supervisors', 'Manage shift deployments & attendance', 'Track monthly contracts, payroll & renewals'].map((i) => (
              <li key={i} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#16A36A]" /> {i}</li>
            ))}
          </ul>
          <Link to="/agency/register" className="block text-center py-3.5 rounded-xl bg-[#C8A56A] text-[#101B2B] font-bold text-sm">
            Register Security Agency
          </Link>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
        <Briefcase className="w-6 h-6 text-[#C8A56A] shrink-0" />
        <span>
          Note: All providers and agencies undergo mandatory document verification and Admin approval before receiving live verification badges.
        </span>
      </div>
    </div>
  );
};
