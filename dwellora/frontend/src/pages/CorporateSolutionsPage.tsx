import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2, CheckCircle2, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

const SECTORS = [
  'Offices',
  'IT companies',
  'Hotels',
  'Hospitals',
  'Schools',
  'Colleges',
  'Shopping malls',
  'Residential societies',
  'Commercial buildings',
  'Property management companies',
];

export const CorporateSolutionsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, selectedCity } = useAppStore();
  const [companyName, setCompanyName] = useState('');
  const [companyType, setCompanyType] = useState('IT companies');
  const [gstNumber, setGstNumber] = useState('');
  const [serviceType, setServiceType] = useState('facility_management');
  const [title, setTitle] = useState('');
  const [propertyAddress, setPropertyAddress] = useState('');
  const [city, setCity] = useState(selectedCity);
  const [staffCount, setStaffCount] = useState(10);
  const [monthlyBudgetINR, setMonthlyBudgetINR] = useState(95000);
  const [msg, setMsg] = useState('');

  const { data: corpDashboard, refetch } = useQuery({
    queryKey: ['corporate-dashboard', user?.id],
    enabled: Boolean(user),
    queryFn: async () => (await api.get('/corporate/dashboard')).data,
  });

  const handleBulkRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/register?role=corporate');
      return;
    }
    try {
      const res = await api.post('/corporate/bulk-request', {
        companyName,
        companyType,
        gstNumber,
        serviceType,
        title,
        propertyAddress,
        city,
        staffOrUnitCount: staffCount,
        monthlyBudgetINR,
      });
      setMsg(`Corporate Contract ${res.data.contract.contractNumber} submitted! Dedicated account manager assigned.`);
      refetch();
    } catch {
      setMsg('Unable to submit corporate request.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-3xl bg-[#101B2B] text-white p-8 sm:p-12 border border-[#C8A56A]/35 space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#C8A56A]">DWELLORA Enterprise & B2B</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold">Corporate Facility, AMC & Security Solutions</h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-3xl">
          Unified SLA-governed facility management, annual maintenance contracts, bulk cleaning & HVAC care, PSARA
          security staffing, consolidated monthly billing, and GST invoices.
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          {SECTORS.map((s) => (
            <span key={s} className="px-3 py-1 rounded-full bg-white/10 text-xs font-medium">
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleBulkRequest}
          className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 shadow-sm"
        >
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#C8A56A]" /> Submit Bulk Corporate / AMC Request
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Organization / Society Name"
              className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            <select
              value={companyType}
              onChange={(e) => setCompanyType(e.target.value)}
              className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              {SECTORS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="text"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              placeholder="GSTIN (Optional)"
              className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option value="facility_management">Complete Facility Management</option>
              <option value="corporate_amc">Annual Maintenance Contract (Electrical/Plumbing/HVAC)</option>
              <option value="security_full_team">Security Staff Contract</option>
              <option value="property_management">Building / Society Maintenance</option>
            </select>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contract Title"
              className="sm:col-span-2 p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            <input
              type="text"
              required
              value={propertyAddress}
              onChange={(e) => setPropertyAddress(e.target.value)}
              placeholder="Campus / Building Address"
              className="sm:col-span-2 p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            <input
              type="number"
              min={1}
              value={staffCount}
              onChange={(e) => setStaffCount(Number(e.target.value))}
              placeholder="Manpower / Units"
              className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Estimated Monthly Budget (INR)</label>
              <input
                type="number"
                min={5000}
                value={monthlyBudgetINR}
                onChange={(e) => setMonthlyBudgetINR(Number(e.target.value))}
                className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-3.5 rounded-xl bg-[#101B2B] text-white font-bold text-sm cursor-pointer">
            Submit Enterprise Contract Request
          </button>
          {msg && <p className="text-xs font-semibold text-[#16A36A]">{msg}</p>}
        </form>

        {/* Corporate Contract Dashboard */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-xl font-extrabold flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-[#16A36A]" /> Corporate Contract Dashboard
            </h2>
            {!user ? (
              <p className="text-sm text-slate-500">Log in with a Corporate or Customer account to view active SLAs, contracts, and GST invoices.</p>
            ) : (
              <div className="space-y-3">
                {corpDashboard?.corporateProfile && (
                  <div className="p-4 rounded-2xl bg-[#F5F6F8] dark:bg-[#101B2B] text-xs space-y-1">
                    <div className="font-bold text-sm">{corpDashboard.corporateProfile.companyName}</div>
                    <div>GSTIN: {corpDashboard.corporateProfile.gstNumber || 'Not Provided'}</div>
                    <div className="text-[#C8A56A] font-semibold">
                      Account Manager: {corpDashboard.corporateProfile.dedicatedAccountManager || 'Enterprise Desk'} •{' '}
                      {corpDashboard.corporateProfile.slaTier}
                    </div>
                  </div>
                )}

                {(corpDashboard?.contracts || []).map((c: { _id: string; contractNumber: string; title: string; monthlyBillingINR: number; status: string; city: string }) => (
                  <div key={c._id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-sm">{c.title}</div>
                      <div className="text-slate-500">{c.contractNumber} • {c.city}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold">₹{c.monthlyBillingINR?.toLocaleString('en-IN')}/mo</div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-[#16A36A]/15 text-[#16A36A] font-bold uppercase text-[10px]">
                        {c.status}
                      </span>
                    </div>
                  </div>
                ))}

                {(corpDashboard?.contracts || []).length === 0 && (
                  <p className="text-sm text-slate-500">No contracts submitted under this account yet.</p>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#101B2B] text-white p-6 space-y-2 text-xs">
            <div className="font-bold text-[#C8A56A] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Enterprise SLA Commitments
            </div>
            {['Dedicated Account Manager & Monthly Consolidated GST Invoices', '4-Hour Emergency Technician & Guard Replacement SLA', 'Attendance Logs & Inspection Reports'].map((t) => (
              <div key={t} className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A36A]" /> {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
