import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BadgeCheck, CheckCircle2, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export const SecurityServicesPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, selectedCity } = useAppStore();
  const [contractType, setContractType] = useState('security_single_guard');
  const [title, setTitle] = useState('');
  const [propertyAddress, setPropertyAddress] = useState('');
  const [city, setCity] = useState(selectedCity);
  const [guardCount, setGuardCount] = useState(1);
  const [shiftType, setShiftType] = useState('12_hour');
  const [armedRequired, setArmedRequired] = useState(false);
  const [psaraAccepted, setPsaraAccepted] = useState(true);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0]);
  const [submitMsg, setSubmitMsg] = useState('');

  const { data: agencyData } = useQuery({
    queryKey: ['public-agencies'],
    queryFn: async () => (await api.get('/agency/public/list')).data,
  });

  const perGuardMonthly = shiftType === '24_hour' ? 36000 : shiftType === '12_hour' ? 22500 : shiftType === 'event' ? 3800 : 18500;
  const estimatedMonthlyBilling = guardCount * perGuardMonthly + (armedRequired ? guardCount * 8500 : 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.post('/agency/contracts/request', {
        contractType,
        title,
        propertyAddress,
        city,
        guardCount,
        shiftType,
        armedRequired,
        psaraAgreementAccepted: psaraAccepted,
        startDate,
        endDate,
        monthlyBillingINR: estimatedMonthlyBilling,
      });
      setSubmitMsg(`Security Contract ${res.data.contract.contractNumber} submitted! Track deployment & guard assignments in your dashboard.`);
      setTitle('');
    } catch {
      setSubmitMsg('Unable to submit contract request. Verify all fields.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="rounded-3xl bg-[#101B2B] text-white p-8 sm:p-12 border border-[#C8A56A]/35 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8A56A]/20 text-[#C8A56A] text-xs font-bold">
            <ShieldCheck className="w-4 h-4" /> PSARA-COMPLIANT SECURITY MARKETPLACE
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Security & Personal Protection Services</h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Deploy single residential guards, multi-guard teams, female security guards, event bouncers, VIP bodyguards,
            CCTV operators, and full 24-hour society or corporate security contracts.
          </p>
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-white/10">Identity & Police Verification</span>
            <span className="px-3 py-1.5 rounded-xl bg-white/10">PSARA Agency License Tracking</span>
            <span className="px-3 py-1.5 rounded-xl bg-white/10">Shift Attendance & Emergency Replacement</span>
          </div>
        </div>
        <div className="lg:col-span-5 bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3 text-xs">
          <div className="font-bold text-[#C8A56A] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" /> Indian Legal & PSARA Compliance
          </div>
          <p className="text-slate-300 leading-relaxed">
            All security services on DWELLORA comply with the Private Security Agencies (Regulation) Act (PSARA). Armed
            personnel are strictly deployed only where legally licensed and permitted under valid Arms Act documentation.
          </p>
          <Link to="/agency/register" className="inline-block font-bold text-[#C8A56A] underline">
            Register as a Security Agency →
          </Link>
        </div>
      </div>

      {/* Request Security Guard / Contract Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 shadow-sm"
        >
          <h2 className="text-xl font-extrabold">Request Security Guards or Contract</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Deployment Type</label>
              <select
                value={contractType}
                onChange={(e) => setContractType(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option value="security_single_guard">One Security Guard</option>
                <option value="security_multiple_guards">Multiple Guards</option>
                <option value="security_full_team">Full Security Team</option>
                <option value="security_event">Temporary Event Security / Bouncers</option>
                <option value="security_monthly">Monthly Security Contract</option>
                <option value="security_long_term">Long-Term Security Arrangement</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Shift Arrangement</label>
              <select
                value={shiftType}
                onChange={(e) => setShiftType(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option value="8_hour">8-Hour Shift</option>
                <option value="12_hour">12-Hour Security Shift</option>
                <option value="24_hour">24-Hour Rotational Arrangement</option>
                <option value="event">Event / Daily Bouncer Shift</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Site / Requirement Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Emerald Residency Gate & Night Patrol"
                className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Property / Venue Address</label>
              <input
                type="text"
                required
                value={propertyAddress}
                onChange={(e) => setPropertyAddress(e.target.value)}
                placeholder="Complete site address"
                className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Number of Guards / Bouncers</label>
              <input
                type="number"
                min={1}
                max={200}
                value={guardCount}
                onChange={(e) => setGuardCount(Math.max(1, Number(e.target.value)))}
                className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Contract Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Contract End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={armedRequired} onChange={(e) => setArmedRequired(e.target.checked)} />
            Armed Security Required (subject to Arms Act & state license verification)
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" required checked={psaraAccepted} onChange={(e) => setPsaraAccepted(e.target.checked)} />
            I accept DWELLORA Security Service Agreement & PSARA compliance terms.
          </label>

          <div className="p-4 rounded-2xl bg-[#F5F6F8] dark:bg-[#101B2B] flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Transparent Contract Estimate</div>
              <div className="text-xl font-extrabold text-[#101B2B] dark:text-white">
                ₹{estimatedMonthlyBilling.toLocaleString('en-IN')}{' '}
                <span className="text-xs font-normal">/ {shiftType === 'event' ? 'event' : 'month'}</span>
              </div>
            </div>
            <button type="submit" className="px-6 py-3 rounded-xl bg-[#101B2B] text-white font-bold text-sm cursor-pointer">
              Submit Request
            </button>
          </div>
          {submitMsg && <p className="text-xs font-semibold text-[#16A36A]">{submitMsg}</p>}
        </form>

        {/* Partner Agencies */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-xl font-extrabold">Security Agencies on DWELLORA</h2>
          {(agencyData?.agencies || []).map((ag: {
            _id: string;
            companyName: string;
            serviceCities: string[];
            staffCount: number;
            verificationStatus: string;
            psaraLicense?: { licenseNumber?: string; verified?: boolean };
            isSampleData?: boolean;
            description: string;
          }) => (
            <div
              key={ag._id}
              className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-base">{ag.companyName}</h3>
                {ag.verificationStatus === 'verified' && ag.psaraLicense?.verified ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#16A36A]/15 text-[#16A36A] text-[11px] font-bold flex items-center gap-1">
                    <BadgeCheck className="w-3.5 h-3.5" /> PSARA Verified
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 text-[11px] font-bold">
                    {ag.isSampleData ? 'Sample Dev Agency' : 'Under Verification'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{ag.description}</p>
              <div className="text-xs font-semibold flex flex-wrap gap-3 pt-1">
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#C8A56A]" /> {ag.staffCount} Staff</span>
                <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-[#16A36A]" /> {ag.serviceCities.slice(0, 3).join(', ')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
