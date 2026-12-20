import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BadgeCheck, Check, Plus, Star, X } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { api } from '../../lib/api';

const NAV = [
  { to: '/provider/dashboard', label: 'Provider Overview' },
  { to: '/provider/bookings', label: 'Bookings & Calendar' },
  { to: '/provider/services', label: 'Service Pricing & Quotations' },
  { to: '/provider/earnings', label: 'Earnings & Payouts' },
  { to: '/provider/profile', label: 'Profile & Availability' },
];

export const ProviderPortal: React.FC<{ section: 'overview' | 'bookings' | 'services' | 'earnings' | 'profile' }> = ({ section }) => {
  const [payoutAmt, setPayoutAmt] = useState(500);
  const [extraCharge, setExtraCharge] = useState<{ bookingId: string; description: string; amountINR: number; category: 'labour' | 'material' | 'additional_work' } | null>(null);
  const [msg, setMsg] = useState('');

  const { data: dash, refetch } = useQuery({
    queryKey: ['provider-dashboard'],
    queryFn: async () => (await api.get('/provider/dashboard')).data,
  });

  const { data: catalogData } = useQuery({
    queryKey: ['provider-services-catalog'],
    enabled: section === 'services',
    queryFn: async () => (await api.get('/provider/services-catalog')).data,
  });

  const { data: quotationsData, refetch: refetchQuotes } = useQuery({
    queryKey: ['provider-quotations'],
    enabled: section === 'services',
    queryFn: async () => (await api.get('/bookings/quotations/list')).data,
  });

  const handleRespond = async (bookingId: string, action: 'accept' | 'reject') => {
    await api.patch(`/provider/bookings/${bookingId}/respond`, { action });
    setMsg(`Booking ${action}ed.`);
    refetch();
  };

  const handleStatusUpdate = async (bookingId: string, status: string) => {
    await api.patch(`/bookings/${bookingId}/status`, { status });
    setMsg(`Booking marked as ${status}.`);
    refetch();
  };

  const handleRequestCharge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extraCharge) return;
    await api.post(`/bookings/${extraCharge.bookingId}/additional-charges`, {
      description: extraCharge.description,
      category: extraCharge.category,
      amountINR: extraCharge.amountINR,
    });
    setExtraCharge(null);
    setMsg('Additional charge sent to customer for approval.');
    refetch();
  };

  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/provider/payouts', { amountINR: payoutAmt });
    setMsg('Payout request submitted to DWELLORA finance.');
    refetch();
  };

  const stats = dash?.stats || {};
  const provider = dash?.provider;

  return (
    <DashboardShell title={provider?.businessName || 'Provider Portal'} subtitle="Service Provider Panel" navItems={NAV}>
      {msg && <div className="p-3 rounded-xl bg-[#16A36A]/15 text-[#16A36A] text-xs font-bold">{msg}</div>}

      {provider && provider.verificationStatus !== 'verified' && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-300">
          Verification Status: <span className="uppercase font-extrabold">{provider.verificationStatus}</span> — Admin approval is required before your profile displays a Verified badge.
        </div>
      )}

      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Earnings', value: `₹${stats.totalEarnings ?? 0}` },
              { label: "Today's Bookings", value: stats.todayCount ?? 0 },
              { label: 'Pending Requests', value: stats.pendingCount ?? 0 },
              { label: 'Performance Score', value: `${stats.performanceScore ?? 100}%` },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">{c.label}</div>
                <div className="text-2xl font-extrabold mt-1">{c.value}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-bold text-base">Recent Customer Reviews</h2>
            {(dash?.reviews || []).map((r: { _id: string; rating: number; comment: string; customerId?: { fullName: string } }) => (
              <div key={r._id} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] text-xs space-y-1">
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-500" /> {r.rating} • {r.customerId?.fullName}
                </div>
                <p className="text-slate-600 dark:text-slate-300">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'bookings' && (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold">Booking Requests & Active Jobs</h2>
          {(dash?.bookings || []).map((b: {
            _id: string;
            bookingNumber: string;
            status: string;
            scheduledDate: string;
            timeSlot: string;
            problemDescription: string;
            serviceId?: { name: string };
            customerId?: { fullName: string; mobile: string };
            addressSnapshot: { line1: string; city: string };
            pricingBreakdown: { finalAmount: number };
          }) => (
            <div key={b._id} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-[#C8A56A] font-bold">{b.bookingNumber}</div>
                  <h3 className="font-bold text-base">{b.serviceId?.name}</h3>
                  <div className="text-xs text-slate-500">
                    Customer: {b.customerId?.fullName} ({b.customerId?.mobile}) • {b.addressSnapshot?.line1}, {b.addressSnapshot?.city}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {new Date(b.scheduledDate).toLocaleDateString('en-IN')} • {b.timeSlot}
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded-full bg-[#101B2B] text-white text-xs font-bold">{b.status}</span>
                  <div className="font-extrabold mt-1">₹{b.pricingBreakdown.finalAmount}</div>
                </div>
              </div>
              <p className="text-xs bg-[#F5F6F8] dark:bg-[#101B2B] p-3 rounded-xl">{b.problemDescription}</p>

              <div className="flex flex-wrap gap-2">
                {['Pending', 'Professional Assigned'].includes(b.status) && (
                  <>
                    <button type="button" onClick={() => handleRespond(b._id, 'accept')} className="px-3.5 py-1.5 rounded-xl bg-[#16A36A] text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
                      <Check className="w-3.5 h-3.5" /> Accept
                    </button>
                    <button type="button" onClick={() => handleRespond(b._id, 'reject')} className="px-3.5 py-1.5 rounded-xl border border-red-300 text-red-600 text-xs font-bold flex items-center gap-1 cursor-pointer">
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                )}
                {['Accepted', 'Confirmed', 'On The Way', 'Arrived', 'Service Started'].includes(b.status) && (
                  <>
                    {(['On The Way', 'Arrived', 'Service Started', 'Completed'] as const).map((nextSt) => (
                      <button
                        key={nextSt}
                        type="button"
                        onClick={() => handleStatusUpdate(b._id, nextSt)}
                        className="px-3 py-1.5 rounded-xl bg-[#101B2B] text-white text-xs font-semibold cursor-pointer"
                      >
                        Mark {nextSt}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setExtraCharge({ bookingId: b._id, description: '', amountINR: 200, category: 'material' })}
                      className="px-3 py-1.5 rounded-xl bg-[#C8A56A] text-[#101B2B] text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Request Additional Charge
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}

          {extraCharge && (
            <form onSubmit={handleRequestCharge} className="rounded-2xl bg-white dark:bg-[#152236] border border-[#C8A56A] p-5 space-y-3">
              <h3 className="font-bold text-sm">Request Customer Approval for Additional Work / Materials</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input required value={extraCharge.description} onChange={(e) => setExtraCharge({ ...extraCharge, description: e.target.value })} placeholder="Item description" className="sm:col-span-2 p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
                <input required type="number" min={1} value={extraCharge.amountINR} onChange={(e) => setExtraCharge({ ...extraCharge, amountINR: Number(e.target.value) })} className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#101B2B] text-white text-xs font-bold cursor-pointer">Send for Approval</button>
                <button type="button" onClick={() => setExtraCharge(null)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
              </div>
            </form>
          )}
        </div>
      )}

      {section === 'services' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-bold text-lg">Assigned Services & Pricing Models</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(catalogData?.services || []).map((s: { _id: string; name: string; pricingModel: string; basePriceINR: number | null }) => (
                <div key={s._id} className="p-3.5 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] flex justify-between items-center text-xs">
                  <div>
                    <div className="font-bold">{s.name}</div>
                    <div className="text-slate-500">{s.pricingModel.replace(/_/g, ' ')}</div>
                  </div>
                  <span className="font-extrabold">{s.basePriceINR ? `₹${s.basePriceINR}` : 'Custom Quote'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-bold text-lg">Open Customer Quotation Requests</h2>
            {(quotationsData?.quotations || []).map((q: { _id: string; quotationNumber: string; projectTitle: string; requirements: string; city: string }) => (
              <div key={q._id} className="p-4 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] text-xs space-y-2">
                <div className="font-bold text-sm">{q.quotationNumber}: {q.projectTitle} ({q.city})</div>
                <p className="text-slate-500">{q.requirements}</p>
                <button
                  type="button"
                  onClick={async () => {
                    await api.post(`/bookings/quotations/${q._id}/offers`, {
                      quotedAmountINR: 15000,
                      labourEstimateINR: 8000,
                      materialEstimateINR: 7000,
                      estimatedDays: 3,
                      scopeNotes: 'Includes inspection, materials, and cleanup.',
                    });
                    refetchQuotes();
                    setMsg('Offer submitted to customer.');
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#101B2B] text-white font-bold cursor-pointer"
                >
                  Submit Quote Offer
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'earnings' && (
        <div className="space-y-6">
          <form onSubmit={handleRequestPayout} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-bold mb-1">Pending Balance: ₹{stats.pendingPayout ?? 0}</label>
              <input type="number" min={100} value={payoutAmt} onChange={(e) => setPayoutAmt(Number(e.target.value))} className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            </div>
            <button type="submit" className="px-6 py-3 rounded-xl bg-[#101B2B] text-white font-bold text-sm cursor-pointer">
              Request Payout
            </button>
          </form>

          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="font-bold text-base">Payout History</h3>
            {(dash?.payouts || []).map((p: { _id: string; amountINR: number; netPayoutINR: number; status: string; requestedAt: string }) => (
              <div key={p._id} className="flex justify-between text-xs py-2 border-b border-slate-100 dark:border-slate-800">
                <span>Requested {new Date(p.requestedAt).toLocaleDateString('en-IN')} • Gross ₹{p.amountINR} (Net ₹{p.netPayoutINR})</span>
                <span className="font-bold uppercase text-[#C8A56A]">{p.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'profile' && (
        <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Availability & Live Status</h2>
            {provider?.verificationStatus === 'verified' && <BadgeCheck className="w-5 h-5 text-[#16A36A]" />}
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={async () => {
                await api.patch('/provider/availability', { isAvailable: !provider?.isAvailable });
                refetch();
              }}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                provider?.isAvailable ? 'bg-[#16A36A] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {provider?.isAvailable ? 'Online & Accepting Bookings' : 'Offline'}
            </button>
            <button
              type="button"
              onClick={async () => {
                await api.patch('/provider/availability', { emergencyAvailable: !provider?.emergencyAvailable });
                refetch();
              }}
              className="px-5 py-2.5 rounded-xl border border-[#C8A56A] text-xs font-bold cursor-pointer"
            >
              Emergency Dispatch: {provider?.emergencyAvailable ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
