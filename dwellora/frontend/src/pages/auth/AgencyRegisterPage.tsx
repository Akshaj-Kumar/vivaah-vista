import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAppStore } from '../../store/useAppStore';

export const AgencyRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setUser } = useAppStore();
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [agencyType, setAgencyType] = useState('security');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [psaraApplicable, setPsaraApplicable] = useState(true);
  const [psaraLicenseNumber, setPsaraLicenseNumber] = useState('');
  const [psaraIssuingState, setPsaraIssuingState] = useState('Karnataka');
  const [citiesText, setCitiesText] = useState('Bengaluru');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register/agency', {
        fullName,
        companyName,
        email,
        mobile,
        password,
        agencyType,
        registrationNumber,
        gstNumber: gstNumber || undefined,
        psaraApplicable,
        psaraLicenseNumber: psaraLicenseNumber || undefined,
        psaraIssuingState: psaraIssuingState || undefined,
        serviceCities: citiesText.split(',').map((c) => c.trim()).filter(Boolean),
        description,
      });
      localStorage.setItem('dwellora_access_token', res.data.accessToken);
      localStorage.setItem('dwellora_refresh_token', res.data.refreshToken);
      setUser(res.data.user);
      navigate('/agency/dashboard');
    } catch (err: unknown) {
      const eObj = err as { response?: { data?: { message?: string } } };
      setError(eObj.response?.data?.message || 'Agency registration failed.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-8 space-y-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#101B2B] text-[#C8A56A] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">Security & Staffing Agency Registration</h1>
            <p className="text-xs text-slate-500">PSARA license & business verification reviewed by DWELLORA Admin</p>
          </div>
        </div>

        {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Authorized Director Name" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Agency / Company Name" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Official Email" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="Contact Mobile" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 8 chars)" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <select value={agencyType} onChange={(e) => setAgencyType(e.target.value)} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm">
              <option value="security">Security Agency</option>
              <option value="cleaning">Cleaning Agency</option>
              <option value="facility_management">Facility Management</option>
              <option value="multi_service">Multi-Service Staffing</option>
            </select>
            <input required value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} placeholder="Company Registration / CIN" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} placeholder="GSTIN (Optional)" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required value={citiesText} onChange={(e) => setCitiesText(e.target.value)} placeholder="Operating Cities (comma-separated)" className="sm:col-span-2 p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
          </div>

          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input type="checkbox" checked={psaraApplicable} onChange={(e) => setPsaraApplicable(e.target.checked)} />
            PSARA License Applicable (Required for Private Security Agencies in India)
          </label>

          {psaraApplicable && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input value={psaraLicenseNumber} onChange={(e) => setPsaraLicenseNumber(e.target.value)} placeholder="PSARA License Number" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
              <input value={psaraIssuingState} onChange={(e) => setPsaraIssuingState(e.target.value)} placeholder="PSARA Issuing State" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            </div>
          )}

          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Agency profile, specializations & guard categories..." className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />

          <button type="submit" className="w-full py-3.5 rounded-xl bg-[#C8A56A] text-[#101B2B] font-extrabold text-sm cursor-pointer">
            Submit Agency Registration
          </button>
        </form>
      </div>
    </div>
  );
};
