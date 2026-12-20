import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { api } from '../../lib/api';

const NAV = [
  { to: '/admin/dashboard', label: 'Executive Overview' },
  { to: '/admin/customers', label: 'Customer Management' },
  { to: '/admin/providers', label: 'Provider Verification' },
  { to: '/admin/agencies', label: 'Agencies & Security Staff' },
  { to: '/admin/bookings', label: 'Booking Management' },
  { to: '/admin/services', label: 'Services, Categories & Cities' },
  { to: '/admin/payments', label: 'Payments, Payouts & Refunds' },
  { to: '/admin/reports', label: 'Reports, Reviews & Audit Logs' },
  { to: '/admin/settings', label: 'Platform Settings & Roles' },
];

export const AdminPortal: React.FC<{
  section: 'overview' | 'customers' | 'providers' | 'agencies' | 'bookings' | 'services' | 'payments' | 'reports' | 'settings';
}> = ({ section }) => {
  const [msg, setMsg] = useState('');
  const [couponForm, setCouponForm] = useState({ code: '', title: '', description: '', discountType: 'percentage', discountValue: 10 });
  const [commissionPct, setCommissionPct] = useState(15);
  const [taxPct, setTaxPct] = useState(18);

  const { data: overviewData } = useQuery({
    queryKey: ['admin-overview'],
    enabled: section === 'overview',
    queryFn: async () => (await api.get('/admin/overview')).data,
  });

  const { data: customersData } = useQuery({
    queryKey: ['admin-customers'],
    enabled: section === 'customers',
    queryFn: async () => (await api.get('/admin/customers')).data,
  });

  const { data: providersData, refetch: refetchProviders } = useQuery({
    queryKey: ['admin-providers'],
    enabled: section === 'providers',
    queryFn: async () => (await api.get('/admin/providers')).data,
  });

  const { data: agenciesData, refetch: refetchAgencies } = useQuery({
    queryKey: ['admin-agencies'],
    enabled: section === 'agencies',
    queryFn: async () => (await api.get('/admin/agencies')).data,
  });

  const { data: bookingsData } = useQuery({
    queryKey: ['admin-bookings'],
    enabled: section === 'bookings',
    queryFn: async () => (await api.get('/admin/bookings')).data,
  });

  const { data: servicesData } = useQuery({
    queryKey: ['admin-services'],
    enabled: section === 'services',
    queryFn: async () => (await api.get('/admin/services')).data,
  });

  const { data: payData, refetch: refetchPay } = useQuery({
    queryKey: ['admin-payments'],
    enabled: section === 'payments',
    queryFn: async () => (await api.get('/admin/payments-and-refunds')).data,
  });

  const { data: reportsData, refetch: refetchReports } = useQuery({
    queryKey: ['admin-reports'],
    enabled: section === 'reports' || section === 'settings',
    queryFn: async () => (await api.get('/admin/reports-and-moderation')).data,
  });

  const updateProviderStatus = async (id: string, verificationStatus: string, backgroundChecked: boolean) => {
    await api.patch(`/admin/providers/${id}/status`, { verificationStatus, backgroundChecked });
    setMsg(`Provider marked ${verificationStatus}.`);
    refetchProviders();
  };

  const updateAgencyStatus = async (id: string, verificationStatus: string, psaraVerified: boolean) => {
    await api.patch(`/admin/agencies/${id}/status`, { verificationStatus, psaraVerified });
    setMsg(`Agency marked ${verificationStatus}.`);
    refetchAgencies();
  };

  const ov = overviewData?.overview || {};

  return (
    <DashboardShell title="Super Admin Command Center" subtitle="DWELLORA Operations" navItems={NAV}>
      {msg && <div className="p-3 rounded-xl bg-[#16A36A]/15 text-[#16A36A] text-xs font-bold">{msg}</div>}

      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Customers', value: ov.totalCustomers ?? 0 },
              { label: 'Total Providers', value: ov.totalProviders ?? 0 },
              { label: 'Security Agencies', value: ov.totalAgencies ?? 0 },
              { label: 'Total Bookings', value: ov.totalBookings ?? 0 },
              { label: 'Active Bookings', value: ov.activeBookings ?? 0 },
              { label: 'Completed Bookings', value: ov.completedBookings ?? 0 },
              { label: 'Cancelled Bookings', value: ov.cancelledBookings ?? 0 },
              { label: 'Total Revenue', value: `₹${ov.totalRevenue ?? 0}` },
              { label: 'Platform Commission', value: `₹${ov.platformCommission ?? 0}` },
              { label: 'Pending Payouts', value: ov.pendingPayouts ?? 0 },
              { label: 'Refund Requests', value: ov.refundRequests ?? 0 },
              { label: 'New Registrations', value: ov.newRegistrations ?? 0 },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-[11px] text-slate-500 font-semibold">{k.label}</div>
                <div className="text-xl font-extrabold mt-1">{k.value}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-bold text-base">Recent Platform Registrations</h2>
            {(overviewData?.recentUsers || []).map((u: { _id: string; fullName: string; email: string; role: string; isSampleData?: boolean }) => (
              <div key={u._id} className="flex justify-between text-xs py-2 border-b border-slate-100 dark:border-slate-800">
                <span>{u.fullName} ({u.email})</span>
                <span className="font-bold uppercase text-[#C8A56A]">{u.role} {u.isSampleData ? '• Sample' : ''}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'customers' && (
        <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h2 className="font-bold text-lg">Customer & Corporate Accounts</h2>
          {(customersData?.customers || []).map((c: { _id: string; city: string; pinCode: string; walletBalance: number; userId?: { fullName: string; email: string; role: string } }) => (
            <div key={c._id} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] flex justify-between text-xs">
              <div>
                <div className="font-bold text-sm">{c.userId?.fullName} ({c.userId?.role})</div>
                <div className="text-slate-500">{c.userId?.email} • {c.city} - {c.pinCode}</div>
              </div>
              <div className="font-bold">Wallet: ₹{c.walletBalance}</div>
            </div>
          ))}
        </div>
      )}

      {section === 'providers' && (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold">Provider Approval & Trust Moderation</h2>
          {(providersData?.providers || []).map((p: {
            _id: string;
            businessName: string;
            experienceYears: number;
            verificationStatus: string;
            backgroundChecked: boolean;
            isSampleData?: boolean;
            userId?: { fullName: string; email: string };
          }) => (
            <div key={p._id} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap justify-between items-center gap-4">
              <div>
                <div className="font-bold text-base">{p.businessName} {p.isSampleData && <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">Sample Dev</span>}</div>
                <div className="text-xs text-slate-500">{p.userId?.fullName} ({p.userId?.email}) • {p.experienceYears} yrs exp</div>
                <div className="text-xs font-bold mt-1 text-[#C8A56A]">Status: {p.verificationStatus.toUpperCase()} • BG Check: {p.backgroundChecked ? 'Completed' : 'Pending'}</div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <button type="button" onClick={() => updateProviderStatus(p._id, 'verified', true)} className="px-3 py-1.5 rounded-lg bg-[#16A36A] text-white font-bold cursor-pointer">Approve & Verify</button>
                <button type="button" onClick={() => updateProviderStatus(p._id, 'rejected', false)} className="px-3 py-1.5 rounded-lg border border-amber-400 text-amber-600 font-bold cursor-pointer">Reject</button>
                <button type="button" onClick={() => updateProviderStatus(p._id, 'suspended', false)} className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold cursor-pointer">Suspend</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'agencies' && (
        <div className="space-y-6">
          <h2 className="text-xl font-extrabold">Security Agencies & PSARA Verification</h2>
          {(agenciesData?.agencies || []).map((a: {
            _id: string;
            companyName: string;
            registrationNumber: string;
            verificationStatus: string;
            psaraLicense?: { licenseNumber?: string; verified?: boolean };
          }) => (
            <div key={a._id} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap justify-between items-center gap-4">
              <div>
                <div className="font-bold text-base">{a.companyName}</div>
                <div className="text-xs text-slate-500">Reg: {a.registrationNumber} • PSARA: {a.psaraLicense?.licenseNumber || 'N/A'}</div>
                <div className="text-xs font-bold mt-1">Status: {a.verificationStatus.toUpperCase()} • PSARA Verified: {a.psaraLicense?.verified ? 'Yes' : 'No'}</div>
              </div>
              <div className="flex gap-2 text-xs">
                <button type="button" onClick={() => updateAgencyStatus(a._id, 'verified', true)} className="px-3 py-1.5 rounded-lg bg-[#16A36A] text-white font-bold cursor-pointer">Approve PSARA</button>
                <button type="button" onClick={() => updateAgencyStatus(a._id, 'suspended', false)} className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold cursor-pointer">Suspend</button>
              </div>
            </div>
          ))}

          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="font-bold text-base flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[#C8A56A]" /> Security Personnel Verification</h3>
            {(agenciesData?.personnel || []).map((st: { _id: string; fullName: string; roleType: string; policeVerificationStatus: string; agencyId?: { companyName: string } }) => (
              <div key={st._id} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] flex flex-wrap justify-between items-center text-xs gap-2">
                <span><strong>{st.fullName}</strong> ({st.roleType}) — {st.agencyId?.companyName}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await api.patch(`/admin/security-personnel/${st._id}/verify`, { policeVerificationStatus: 'verified', identityVerified: true });
                    refetchAgencies();
                    setMsg(`${st.fullName} police verification approved.`);
                  }}
                  className="px-3 py-1 rounded-lg bg-[#101B2B] text-white font-bold cursor-pointer"
                >
                  {st.policeVerificationStatus === 'verified' ? 'Police Verified ✓' : 'Verify Police & ID'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'bookings' && (
        <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h2 className="font-bold text-lg">All Platform Bookings</h2>
          {(bookingsData?.bookings || []).map((b: { _id: string; bookingNumber: string; status: string; paymentStatus: string; pricingBreakdown: { finalAmount: number }; serviceId?: { name: string }; customerId?: { fullName: string } }) => (
            <div key={b._id} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] flex justify-between text-xs">
              <div>
                <span className="font-mono font-bold text-[#C8A56A]">{b.bookingNumber}</span> — <strong>{b.serviceId?.name}</strong>
                <div className="text-slate-500">Customer: {b.customerId?.fullName}</div>
              </div>
              <div className="text-right font-bold">
                <div>{b.status}</div>
                <div>₹{b.pricingBreakdown.finalAmount} ({b.paymentStatus})</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'services' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-bold text-lg">Active Cities & Service Areas ({servicesData?.cities?.length || 0})</h2>
            <div className="flex flex-wrap gap-2">
              {(servicesData?.cities || []).map((c: { _id: string; city: string; state: string }) => (
                <span key={c._id} className="px-3 py-1 rounded-full bg-[#F5F6F8] dark:bg-[#101B2B] text-xs font-bold">{c.city}, {c.state}</span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-bold text-lg">Catalog Services ({servicesData?.services?.length || 0}) across {servicesData?.categories?.length || 17} Categories</h2>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {(servicesData?.services || []).map((s: { _id: string; name: string; pricingModel: string; basePriceINR: number | null; categoryId?: { name: string } }) => (
                <div key={s._id} className="flex justify-between text-xs py-2 border-b border-slate-100 dark:border-slate-800">
                  <span><strong>{s.name}</strong> ({s.categoryId?.name})</span>
                  <span>{s.basePriceINR !== null ? `₹${s.basePriceINR}` : 'Quote / Inspection'} ({s.pricingModel})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'payments' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api.post('/admin/coupons', couponForm);
              setCouponForm({ code: '', title: '', description: '', discountType: 'percentage', discountValue: 10 });
              refetchPay();
              setMsg('Promotional coupon created.');
            }}
            className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3"
          >
            <h2 className="font-bold text-base">Create Coupon / Campaign</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input required value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} placeholder="Code (e.g. FESTIVE20)" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-xs uppercase" />
              <input required value={couponForm.title} onChange={(e) => setCouponForm({ ...couponForm, title: e.target.value })} placeholder="Title" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-xs" />
              <input required value={couponForm.description} onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })} placeholder="Description" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-xs" />
              <input required type="number" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })} placeholder="Discount %" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-xs" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#101B2B] text-white text-xs font-bold cursor-pointer">Create Coupon</button>
          </form>

          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="font-bold text-base">Refund Requests</h3>
            {(payData?.refunds || []).map((r: { _id: string; amountINR: number; reason: string; status: string; bookingId?: { bookingNumber: string } }) => (
              <div key={r._id} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] flex justify-between items-center text-xs">
                <span>{r.bookingId?.bookingNumber} • ₹{r.amountINR} — {r.reason} ({r.status})</span>
                {r.status === 'requested' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.patch(`/admin/refunds/${r._id}`, { status: 'processed' });
                      refetchPay();
                      setMsg('Refund processed to customer.');
                    }}
                    className="px-3 py-1 rounded-lg bg-[#16A36A] text-white font-bold cursor-pointer"
                  >
                    Process Refund
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'reports' && (
        <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h2 className="font-bold text-lg">System Audit Logs</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {(reportsData?.auditLogs || []).map((l: { _id: string; action: string; actorRole: string; targetCollection: string; createdAt: string }) => (
              <div key={l._id} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] flex justify-between text-xs">
                <span><strong>{l.action}</strong> on {l.targetCollection} by {l.actorRole}</span>
                <span className="text-slate-400">{new Date(l.createdAt).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await api.patch('/admin/settings', { defaultCommissionPercent: commissionPct, defaultTaxPercent: taxPct });
            refetchReports();
            setMsg('Platform commission & tax settings saved.');
          }}
          className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h2 className="font-bold text-lg">Platform Commission & Tax Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-bold mb-1">Default Platform Commission (%)</label>
              <input type="number" value={commissionPct} onChange={(e) => setCommissionPct(Number(e.target.value))} className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Default GST Rate (%)</label>
              <input type="number" value={taxPct} onChange={(e) => setTaxPct(Number(e.target.value))} className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800" />
            </div>
          </div>
          <button type="submit" className="px-6 py-3 rounded-xl bg-[#101B2B] text-white font-bold text-sm cursor-pointer">
            Save Platform Settings
          </button>
        </form>
      )}
    </DashboardShell>
  );
};
