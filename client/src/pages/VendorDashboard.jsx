import React, { useEffect, useState } from 'react';
import api, { formatINR } from '../services/api';
import VerificationBadge from '../components/VerificationBadge';
import { Calendar, Briefcase, Star, IndianRupee } from 'lucide-react';

export default function VendorDashboard() {
  const [data, setData] = useState(null);
  const [dateInput, setDateInput] = useState('2026-12-18');
  const [availStatus, setAvailStatus] = useState('unavailable');
  const [profileForm, setProfileForm] = useState({ businessName: '', bio: '', basePrice: '', pricingUnit: 'per_event' });
  const [msg, setMsg] = useState('');

  const loadVendor = () => {
    api.get('/vendor/my-profile').then((res) => {
      setData(res.data.data);
      const v = res.data.data?.vendor;
      if (v) {
        setProfileForm({
          businessName: v.businessName || '',
          bio: v.bio || '',
          basePrice: v.basePrice ?? '',
          pricingUnit: v.pricingUnit || 'per_event',
        });
      }
    });
  };

  useEffect(() => {
    loadVendor();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await api.post('/vendor/profile', profileForm);
    setMsg('Vendor profile & pricing updated.');
    loadVendor();
  };

  const handleSetAvailability = async (e) => {
    e.preventDefault();
    await api.post('/vendor/availability', { date: dateInput, status: availStatus });
    setMsg(`Date ${dateInput} marked as ${availStatus}.`);
    loadVendor();
  };

  const vendor = data?.vendor;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">Vendor Partner Portal</span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#4A0E1C]">
            {vendor ? vendor.businessName : 'Complete Your Vendor Profile'}
          </h1>
        </div>
        {vendor && <VerificationBadge status={vendor.verificationStatus} />}
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold">{msg}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="luxury-card rounded-2xl p-5">
          <IndianRupee className="w-5 h-5 text-[#C9A227] mb-1" />
          <span className="text-xs text-stone-500 block">Recorded Earnings</span>
          <strong className="font-editorial text-2xl text-[#4A0E1C]">{formatINR(vendor?.earningsTotal || 0)}</strong>
        </div>
        <div className="luxury-card rounded-2xl p-5">
          <Briefcase className="w-5 h-5 text-[#C9A227] mb-1" />
          <span className="text-xs text-stone-500 block">Booking Requests</span>
          <strong className="font-editorial text-2xl text-[#4A0E1C]">{data?.bookings?.length || 0}</strong>
        </div>
        <div className="luxury-card rounded-2xl p-5">
          <Star className="w-5 h-5 text-[#C9A227] mb-1" />
          <span className="text-xs text-stone-500 block">Average Rating</span>
          <strong className="font-editorial text-2xl text-[#4A0E1C]">{vendor?.ratingAvg || 'N/A'}</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSaveProfile} className="luxury-card rounded-2xl p-6 space-y-4 text-xs">
          <h3 className="font-editorial text-xl font-bold text-[#4A0E1C]">Profile, Services & Pricing</h3>
          <input value={profileForm.businessName} onChange={(e) => setProfileForm({ ...profileForm, businessName: e.target.value })} placeholder="Business Name" className="w-full px-3 py-2 rounded-lg border" />
          <textarea rows={3} value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} placeholder="Portfolio Bio & Services" className="w-full px-3 py-2 rounded-lg border" />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" value={profileForm.basePrice} onChange={(e) => setProfileForm({ ...profileForm, basePrice: e.target.value })} placeholder="Base Price (blank = Request Quote)" className="px-3 py-2 rounded-lg border" />
            <select value={profileForm.pricingUnit} onChange={(e) => setProfileForm({ ...profileForm, pricingUnit: e.target.value })} className="px-3 py-2 rounded-lg border bg-white">
              <option value="per_event">Per Event</option>
              <option value="per_day">Per Day</option>
              <option value="per_guest">Per Guest</option>
              <option value="fixed">Fixed</option>
              <option value="custom_quote">Request Quote</option>
            </select>
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#5B0E2D] text-white font-bold cursor-pointer">Save Vendor Details</button>
        </form>

        <div className="luxury-card rounded-2xl p-6 space-y-4 text-xs">
          <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#C9A227]" /> Availability Calendar
          </h3>
          <form onSubmit={handleSetAvailability} className="flex gap-2">
            <input type="date" value={dateInput} onChange={(e) => setDateInput(e.target.value)} className="px-3 py-2 rounded-lg border" />
            <select value={availStatus} onChange={(e) => setAvailStatus(e.target.value)} className="px-3 py-2 rounded-lg border bg-white">
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
              <option value="booked">Booked</option>
            </select>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#4A0E1C] text-[#E7C96B] font-bold cursor-pointer">Set</button>
          </form>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {(data?.availability || []).map((a) => (
              <div key={a._id} className="flex justify-between p-2 rounded bg-[#FAF6EE] border">
                <span>{a.date}</span>
                <span className="uppercase font-bold text-[#5B0E2D]">{a.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
