import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Tag,
  Building2,
  RefreshCcw,
  Download,
  Headphones,
  FileText,
  Bell,
  Plus,
  Trash2,
  Check,
  X,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';
import { api, formatINR } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

type AdminTab =
  | 'overview'
  | 'users'
  | 'services'
  | 'bookings'
  | 'refunds'
  | 'coupons'
  | 'partners'
  | 'support'
  | 'cms'
  | 'audit';

export const AdminDashboardPage: React.FC = () => {
  const { user, notify } = useAppStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [dash, setDash] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [refunds, setRefunds] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [content, setContent] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [serviceModule, setServiceModule] = useState('hotels');
  const [serviceItems, setServiceItems] = useState<any[]>([]);

  // Forms
  const [newCoupon, setNewCoupon] = useState({ code: '', title: '', discountType: 'percentage', discountValue: 15, maxDiscount: 3000, minOrderAmount: 2000 });
  const [broadcast, setBroadcast] = useState({ title: '', message: '' });

  const isAdmin = user && ['super_admin', 'admin', 'booking_manager', 'customer_support', 'finance_manager', 'content_manager'].includes(user.role);

  const loadOverview = () => api.get('/admin/dashboard').then((r) => setDash(r.data.data));

  useEffect(() => {
    if (!isAdmin) return;
    loadOverview();
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === 'users') api.get('/admin/users').then((r) => setUsers(r.data.data || []));
    if (tab === 'bookings') api.get('/admin/bookings').then((r) => setBookings(r.data.data || []));
    if (tab === 'refunds') api.get('/admin/refunds').then((r) => setRefunds(r.data.data || []));
    if (tab === 'coupons') api.get('/admin/coupons').then((r) => setCoupons(r.data.data || []));
    if (tab === 'partners') api.get('/admin/partners').then((r) => setPartners(r.data.data || []));
    if (tab === 'support') api.get('/admin/support').then((r) => setTickets(r.data.data || []));
    if (tab === 'cms') api.get('/admin/content').then((r) => setContent(r.data.data || []));
    if (tab === 'audit') api.get('/admin/audit-logs').then((r) => setAuditLogs(r.data.data || []));
    if (tab === 'services') api.get(`/admin/services/${serviceModule}`).then((r) => setServiceItems(r.data.data || []));
  }, [tab, serviceModule, isAdmin]);

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center space-y-4">
        <ShieldCheck className="h-12 w-12 text-blue-600 mx-auto" />
        <h1 className="font-display text-2xl font-bold">TRAVEXA Admin Portal Access Required</h1>
        <p className="text-sm text-slate-500">Sign in with an Admin / Super Admin account to manage platform operations.</p>
        <Link to="/admin/login" className="inline-block px-6 py-3 rounded-xl bg-[#0A192F] text-white text-xs font-bold">Go to Admin Login</Link>
      </div>
    );
  }

  const exportCsv = async () => {
    const res = await api.get('/admin/bookings/export', { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'travexa-bookings-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const updateUserRole = async (id: string, role: string) => {
    await api.patch(`/admin/users/${id}`, { role });
    notify('User role updated.', 'success');
    api.get('/admin/users').then((r) => setUsers(r.data.data || []));
  };

  const handleRefundDecision = async (id: string, status: 'approved' | 'processed' | 'rejected') => {
    await api.patch(`/admin/refunds/${id}`, { status });
    notify(`Refund marked as ${status}.`, 'success');
    api.get('/admin/refunds').then((r) => setRefunds(r.data.data || []));
  };

  const handlePartnerDecision = async (id: string, verificationStatus: 'approved' | 'rejected') => {
    await api.patch(`/admin/partners/${id}`, { verificationStatus });
    notify(`Partner ${verificationStatus}.`, 'success');
    api.get('/admin/partners').then((r) => setPartners(r.data.data || []));
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/admin/coupons', {
      ...newCoupon,
      applicableModules: ['all'],
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    });
    notify('Coupon created!', 'success');
    setNewCoupon({ code: '', title: '', discountType: 'percentage', discountValue: 15, maxDiscount: 3000, minOrderAmount: 2000 });
    api.get('/admin/coupons').then((r) => setCoupons(r.data.data || []));
  };

  const sendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.post('/admin/notifications/broadcast', broadcast);
    notify(res.data.message, 'success');
    setBroadcast({ title: '', message: '' });
  };

  const deleteService = async (id: string) => {
    await api.delete(`/admin/services/${serviceModule}/${id}`);
    notify('Service removed.', 'info');
    api.get(`/admin/services/${serviceModule}`).then((r) => setServiceItems(r.data.data || []));
  };

  const navItems: Array<{ key: AdminTab; label: string; icon: React.ElementType }> = [
    { key: 'overview', label: 'Analytics & KPIs', icon: LayoutDashboard },
    { key: 'bookings', label: 'Bookings & Export', icon: Briefcase },
    { key: 'services', label: 'All Services CRUD', icon: Plane },
    { key: 'users', label: 'Users & RBAC Roles', icon: Users },
    { key: 'partners', label: 'Partner Approvals', icon: Building2 },
    { key: 'refunds', label: 'Refund Management', icon: RefreshCcw },
    { key: 'coupons', label: 'Coupons & Promos', icon: Tag },
    { key: 'support', label: 'Support Tickets', icon: Headphones },
    { key: 'cms', label: 'CMS & Broadcasts', icon: Bell },
    { key: 'audit', label: 'Audit Logs', icon: FileText },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="rounded-3xl travexa-gradient text-white p-6 flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="text-xs font-bold uppercase text-orange-300">TRAVEXA Enterprise Admin Control</span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Platform Operations & Analytics</h1>
        </div>
        <button type="button" onClick={exportCsv} className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5">
          <Download className="h-4 w-4" /> Export Bookings CSV
        </button>
      </div>

      <div className="flex overflow-x-auto gap-2 pb-1">
        {navItems.map((n) => {
          const Icon = n.icon;
          return (
            <button
              key={n.key}
              type="button"
              onClick={() => setTab(n.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 border ${
                tab === n.key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {n.label}
            </button>
          );
        })}
      </div>

      {tab === 'overview' && dash && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Revenue', val: formatINR(dash.kpis.totalRevenue) },
              { label: 'Total Bookings', val: dash.kpis.totalBookings },
              { label: 'Confirmed Bookings', val: dash.kpis.confirmedBookings },
              { label: 'Registered Users', val: dash.kpis.totalUsers },
              { label: 'Pending Bookings', val: dash.kpis.pendingBookings },
              { label: 'Cancelled / Refunds', val: dash.kpis.cancelledBookings },
              { label: 'Pending Partners', val: dash.kpis.partnersPending },
              { label: 'Open Support Tickets', val: dash.kpis.openTickets },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <div className="text-xs text-slate-500 font-semibold">{k.label}</div>
                <div className="text-xl sm:text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">{k.val}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h2 className="font-bold text-sm">Revenue Analytics Trend</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dash.revenueSeries}>
                    <XAxis dataKey="month" fontSize={11} />
                    <YAxis fontSize={11} />
                    <Tooltip />
                    <Area type="monotone" dataKey="revenue" stroke="#1D4ED8" fill="#3B82F6" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h2 className="font-bold text-sm">Popular Destinations</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dash.popularDestinations}>
                    <XAxis dataKey="name" fontSize={11} />
                    <YAxis fontSize={11} />
                    <Tooltip />
                    <Bar dataKey="bookings" fill="#F97316" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase">
              <tr><th className="py-2">Name</th><th>Email</th><th>Role (RBAC)</th><th>Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-2.5 font-bold">{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select value={u.role} onChange={(e) => updateUserRole(u._id, e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1">
                      {['customer', 'travel_partner', 'booking_manager', 'customer_support', 'finance_manager', 'content_manager', 'admin', 'super_admin'].map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                  <td className="uppercase font-semibold">{u.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'services' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {['flights', 'hotels', 'trains', 'buses', 'cabs', 'packages', 'activities', 'cruises', 'insurance', 'visa'].map((m) => (
              <button key={m} type="button" onClick={() => setServiceModule(m)} className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize ${serviceModule === m ? 'bg-orange-500 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                {m}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {serviceItems.map((it) => (
              <div key={it._id} className="rounded-xl border border-slate-100 dark:border-slate-800 p-3 flex justify-between items-center text-xs">
                <div>
                  <div className="font-bold text-sm">{it.name || it.title || it.trainName || it.operatorName || it.planName || it.country || it.flightNumber}</div>
                  <div className="text-slate-500">{it.city || it.destination || it.fromCity || ''} {it.country ? `• ${it.country}` : ''}</div>
                </div>
                <button type="button" onClick={() => deleteService(it._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase">
              <tr><th className="py-2">Reference</th><th>Customer</th><th>Service</th><th>Total</th><th>Status</th><th>Payment</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="py-2.5 font-mono font-bold text-blue-600">{b.bookingReference}</td>
                  <td>{b.contactEmail}</td>
                  <td className="uppercase">{b.primaryServiceType}</td>
                  <td className="font-bold">{formatINR(b.totalAmount)}</td>
                  <td>{b.status}</td>
                  <td className="uppercase">{b.paymentStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'partners' && (
        <div className="space-y-3">
          {partners.map((p) => (
            <div key={p._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap justify-between items-center gap-4">
              <div>
                <div className="text-xs font-bold text-orange-600 uppercase">{p.partnerType} • {p.verificationStatus}</div>
                <div className="font-bold text-lg">{p.businessName}</div>
                <div className="text-xs text-slate-500">{p.contactPerson} ({p.contactEmail}) • {p.city}, {p.country}</div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => handlePartnerDecision(p._id, 'approved')} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1"><Check className="h-3.5 w-3.5" /> Approve</button>
                <button type="button" onClick={() => handlePartnerDecision(p._id, 'rejected')} className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1"><X className="h-3.5 w-3.5" /> Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'refunds' && (
        <div className="space-y-3">
          {refunds.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">No pending refund requests.</div>
          ) : (
            refunds.map((r) => (
              <div key={r._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <div className="font-mono text-xs font-bold text-blue-600">{r.refundReference}</div>
                  <div className="font-bold">Booking: {r.bookingId?.bookingReference} • Amount: {formatINR(r.refundAmount)}</div>
                  <div className="text-xs text-slate-500">Status: {r.status} • Reason: {r.reason}</div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleRefundDecision(r._id, 'processed')} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Approve & Mark Refunded</button>
                  <button type="button" onClick={() => handleRefundDecision(r._id, 'rejected')} className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold">Reject</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={createCoupon} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 h-fit">
            <h2 className="font-bold text-base flex items-center gap-1.5"><Plus className="h-4 w-4 text-orange-500" /> Create Coupon</h2>
            <input required value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} placeholder="CODE (e.g. SUMMER25)" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
            <input required value={newCoupon.title} onChange={(e) => setNewCoupon({ ...newCoupon, title: e.target.value })} placeholder="Campaign Title" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
                <option value="percentage">Percentage</option>
                <option value="flat">Flat INR</option>
              </select>
              <input type="number" value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">Publish Coupon</button>
          </form>
          <div className="lg:col-span-2 space-y-3">
            {coupons.map((c) => (
              <div key={c._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex justify-between items-center text-xs">
                <div>
                  <span className="font-mono font-bold text-orange-600 text-sm">{c.code}</span> — <strong>{c.title}</strong>
                  <div className="text-slate-500">Value: {c.discountValue}{c.discountType === 'percentage' ? '%' : ' INR'} • Used: {c.usedCount}</div>
                </div>
                <button type="button" onClick={async () => { await api.delete(`/admin/coupons/${c._id}`); api.get('/admin/coupons').then((r) => setCoupons(r.data.data || [])); }} className="text-red-500"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'support' && (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap justify-between items-center gap-3 text-xs">
              <div>
                <div className="font-bold text-blue-600">{t.ticketNumber} • {t.category}</div>
                <div className="font-bold text-sm">{t.subject}</div>
                <div className="text-slate-500">{t.email} — {t.description}</div>
              </div>
              <select value={t.status} onChange={async (e) => { await api.patch(`/admin/support/${t._id}`, { status: e.target.value }); api.get('/admin/support').then((r) => setTickets(r.data.data || [])); }} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 font-bold">
                <option value="open">open</option>
                <option value="in_progress">in_progress</option>
                <option value="resolved">resolved</option>
                <option value="closed">closed</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === 'cms' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={sendBroadcast} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 h-fit">
            <h2 className="font-bold text-base">Broadcast Customer Notification</h2>
            <input required value={broadcast.title} onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })} placeholder="Notification Title" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
            <textarea required rows={3} value={broadcast.message} onChange={(e) => setBroadcast({ ...broadcast, message: e.target.value })} placeholder="Announcement or promo message..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-orange-500 text-white text-xs font-bold">Send Broadcast</button>
          </form>
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="font-bold text-base">Active Banners, Blogs & FAQs ({content.length})</h2>
            {content.map((c) => (
              <div key={c._id} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 text-xs">
                <span className="uppercase font-bold text-blue-600 text-[10px]">{c.section}</span>
                <div className="font-bold">{c.title}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
          {auditLogs.map((l) => (
            <div key={l._id} className="text-xs border-b border-slate-100 dark:border-slate-800 py-2 flex justify-between">
              <span><strong>{l.action}</strong> on {l.resourceType} by {l.actorEmail} ({l.actorRole})</span>
              <span className="text-slate-400">{new Date(l.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
