import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Wrench } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAppStore } from '../../store/useAppStore';

export const ProviderRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setUser } = useAppStore();
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [experienceYears, setExperienceYears] = useState(3);
  const [skillsText, setSkillsText] = useState('');
  const [citiesText, setCitiesText] = useState('Bengaluru');
  const [identityDocType, setIdentityDocType] = useState('Aadhaar');
  const [identityDocNumberMasked, setIdentityDocNumberMasked] = useState('');
  const [upiId, setUpiId] = useState('');
  const [certificateTitle, setCertificateTitle] = useState('');
  const [error, setError] = useState('');

  const { data: catData } = useQuery({
    queryKey: ['provider-reg-cats'],
    queryFn: async () => (await api.get('/catalog/categories')).data,
  });

  const toggleCat = (id: string) => {
    setSelectedCats((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register/provider', {
        fullName,
        businessName,
        mobile,
        email,
        password,
        categoryIds: selectedCats,
        experienceYears: Number(experienceYears),
        skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        serviceCities: citiesText.split(',').map((c) => c.trim()).filter(Boolean),
        identityDocType,
        identityDocNumberMasked,
        upiId,
        certificateTitle: certificateTitle || undefined,
      });
      localStorage.setItem('dwellora_access_token', res.data.accessToken);
      localStorage.setItem('dwellora_refresh_token', res.data.refreshToken);
      setUser(res.data.user);
      navigate('/provider/dashboard');
    } catch (err: unknown) {
      const eObj = err as { response?: { data?: { message?: string } } };
      setError(eObj.response?.data?.message || 'Provider registration failed.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-8 space-y-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#101B2B] text-[#C8A56A] flex items-center justify-center">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">Service Provider Registration</h1>
            <p className="text-xs text-slate-500">Document verification & Admin approval required before activation</p>
          </div>
        </div>

        {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Business / Trade Name" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="Mobile Number" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 8 chars)" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required type="number" min={0} value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} placeholder="Years of Experience" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Skills (comma-separated)" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input required value={citiesText} onChange={(e) => setCitiesText(e.target.value)} placeholder="Service Cities (e.g. Bengaluru, Pune)" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <select value={identityDocType} onChange={(e) => setIdentityDocType(e.target.value)} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm">
              <option value="Aadhaar">Aadhaar Card</option>
              <option value="PAN">PAN Card</option>
              <option value="Passport">Passport / Voter ID</option>
            </select>
            <input required value={identityDocNumberMasked} onChange={(e) => setIdentityDocNumberMasked(e.target.value)} placeholder="Masked ID (e.g. XXXX-XXXX-1234)" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="Bank / Payout UPI ID" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <input value={certificateTitle} onChange={(e) => setCertificateTitle(e.target.value)} placeholder="License / Certificate Title (Optional)" className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold mb-2">Select Service Categories (at least 1)</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 rounded-xl bg-[#F5F6F8] dark:bg-slate-800">
              {(catData?.categories || []).map((c: { _id: string; code: string; name: string }) => (
                <label key={c._id} className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="checkbox" checked={selectedCats.includes(c._id)} onChange={() => toggleCat(c._id)} />
                  <span>{c.code}. {c.name}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" disabled={selectedCats.length === 0} className="w-full py-3.5 rounded-xl bg-[#101B2B] text-white font-bold text-sm disabled:opacity-40 cursor-pointer">
            Submit Provider Application
          </button>
        </form>
      </div>
    </div>
  );
};
