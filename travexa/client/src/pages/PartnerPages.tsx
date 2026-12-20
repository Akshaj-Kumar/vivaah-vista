import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Plus, Trash2, CheckCircle2, Clock, DollarSign, ShieldAlert } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export const PartnerRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, fetchMe, notify } = useAppStore();
  const [form, setForm] = useState({
    businessName: '',
    partnerType: 'Hotel',
    registrationNumber: '',
    gstin: '',
    city: '',
    country: 'India',
    contactPhone: '',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Please sign in or register an account first, then submit partner details.', 'info');
      navigate('/login?redirect=/partner/register');
      return;
    }
    try {
      await api.post('/partners/register', form);
      await fetchMe();
      notify('Partner registration submitted! Awaiting Admin verification.', 'success');
      navigate('/partner/dashboard');
    } catch (err: any) {
      notify(err.response?.data?.message || 'Registration error', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="rounded-3xl travexa-gradient text-white p-8 space-y-2">
        <span className="text-xs font-bold uppercase text-orange-300">TRAVEXA Partner Ecosystem</span>
        <h1 className="font-display text-3xl font-extrabold">Partner & Vendor Registration</h1>
        <p className="text-sm text-blue-100">Hotels, travel agencies, cab operators, activity providers, bus & tour operators — join TRAVEXA. Admin verifies all partners before services become publicly bookable.</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold">Business Legal Name *</label>
            <input required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="Sunrise Coastal Resorts Pvt Ltd" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold">Partner Category *</label>
            <select value={form.partnerType} onChange={(e) => setForm({ ...form, partnerType: e.target.value })} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm mt-1">
              <option>Hotel</option>
              <option>Travel Agency</option>
              <option>Cab Operator</option>
              <option>Activity Provider</option>
              <option>Tour Operator</option>
              <option>Bus Operator</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold">Registration / CIN Number *</label>
            <input required value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} placeholder="CIN / Trade License No." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold">GSTIN (Optional)</label>
            <input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} placeholder="30AABCM4512D1Z8" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold">City *</label>
            <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Goa" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold">Contact Phone *</label>
            <input required value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} placeholder="+91 9822223333" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm mt-1" />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold">Business Overview</label>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your properties, fleet, or tour inventory..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm mt-1" />
        </div>
        <button type="submit" className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm">
          Submit Partner Application
        </button>
      </form>
    </div>
  );
};

export const PartnerDashboardPage: React.FC = () => {
  const { user, notify } = useAppStore();
  const [data, setData] = useState<any>(null);
  const [newService, setNewService] = useState({
    serviceType: 'hotel',
    title: '',
    city: '',
    price: 4500,
    availabilityCount: 10,
    description: '',
  });

  const load = () => {
    api.get('/partners/me').then((res) => setData(res.data.data)).catch(() => setData(null));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold">Partner Portal Login Required</h1>
        <Link to="/login?redirect=/partner/dashboard" className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">Sign In</Link>
      </div>
    );
  }

  if (!data?.partner) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center space-y-4">
        <Building2 className="h-12 w-12 text-blue-600 mx-auto" />
        <h1 className="font-display text-2xl font-bold">No Partner Profile Linked</h1>
        <p className="text-sm text-slate-500">Register your travel business to list hotels, cabs, activities, or packages.</p>
        <Link to="/partner/register" className="inline-block px-5 py-2.5 rounded-xl bg-orange-500 text-white text-xs font-bold">Register as Partner</Link>
      </div>
    );
  }

  const { partner, services, bookings, settlementSummary } = data;

  const createService = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.post('/partners/services', newService);
    notify(res.data.message, 'success');
    setNewService({ serviceType: 'hotel', title: '', city: '', price: 4500, availabilityCount: 10, description: '' });
    load();
  };

  const deleteService = async (id: string) => {
    await api.delete(`/partners/services/${id}`);
    load();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-8 flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="text-xs font-bold uppercase text-orange-300">TRAVEXA Partner Portal • {partner.partnerType}</span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">{partner.businessName}</h1>
          <p className="text-xs text-blue-100">{partner.city}, {partner.country} • GSTIN: {partner.gstin || 'N/A'}</p>
        </div>
        <span className={`px-4 py-2 rounded-full text-xs font-bold uppercase inline-flex items-center gap-1.5 ${partner.verificationStatus === 'approved' ? 'bg-emerald-500 text-white' : 'bg-amber-400 text-slate-900'}`}>
          {partner.verificationStatus === 'approved' ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
          Status: {partner.verificationStatus}
        </span>
      </div>

      {partner.verificationStatus !== 'approved' && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 p-4 flex items-center gap-3 text-xs text-amber-900 dark:text-amber-200">
          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0" />
          <span>Your partner account is currently <strong>{partner.verificationStatus}</strong>. Admin approval is required before your services become publicly bookable.</span>
        </div>
      )}

      {/* Earnings & Settlement KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs text-slate-500 font-semibold">Gross Revenue</div>
          <div className="text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">{formatINR(settlementSummary.grossRevenue)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs text-slate-500 font-semibold">Platform Commission</div>
          <div className="text-2xl font-extrabold mt-1">{settlementSummary.commissionPercent}%</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs text-slate-500 font-semibold">Net Payable Earnings</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{formatINR(settlementSummary.netPayable)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs text-slate-500 font-semibold">Pending Settlement</div>
          <div className="text-2xl font-extrabold text-orange-600 mt-1">{formatINR(settlementSummary.pendingSettlement)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={createService} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 h-fit">
          <h2 className="font-bold text-base flex items-center gap-2"><Plus className="h-4 w-4 text-orange-500" /> Add Service Listing</h2>
          <select value={newService.serviceType} onChange={(e) => setNewService({ ...newService, serviceType: e.target.value })} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
            <option value="hotel">Hotel / Villa</option>
            <option value="cab">Cab / Transfer</option>
            <option value="activity">Activity</option>
            <option value="package">Tour Package</option>
            <option value="bus">Bus Route</option>
          </select>
          <input required value={newService.title} onChange={(e) => setNewService({ ...newService, title: e.target.value })} placeholder="Service Title *" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <input required value={newService.city} onChange={(e) => setNewService({ ...newService, city: e.target.value })} placeholder="City *" className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
            <input required type="number" value={newService.price} onChange={(e) => setNewService({ ...newService, price: Number(e.target.value) })} placeholder="Price" className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
          </div>
          <textarea rows={2} value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} placeholder="Description" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">Publish Listing</button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="font-bold text-base">Your Listed Services ({services.length})</h2>
            {services.map((s: any) => (
              <div key={s._id} className="rounded-2xl border border-slate-100 dark:border-slate-800 p-4 flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold uppercase text-orange-600">{s.serviceType} • {s.approvalStatus}</span>
                  <div className="font-bold text-sm">{s.title}</div>
                  <div className="text-xs text-slate-500">{s.city} • {formatINR(s.price)} • Avail: {s.availabilityCount}</div>
                </div>
                <button type="button" onClick={() => deleteService(s._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="font-bold text-base flex items-center gap-2"><DollarSign className="h-4 w-4 text-emerald-600" /> Recent Supplier Bookings ({bookings.length})</h2>
            {bookings.map((b: any) => (
              <div key={b._id} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 text-xs flex justify-between">
                <div>
                  <div className="font-bold">{b.title}</div>
                  <div className="text-slate-500">Ref: {b.supplierConfirmationRef} • Date: {b.travelDate}</div>
                </div>
                <div className="font-bold text-blue-600">{formatINR(b.totalPrice)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
