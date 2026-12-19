import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  User,
  Heart,
  CalendarCheck,
  FileText,
  CreditCard,
  CheckSquare,
  Clock,
  Bell,
  FileDown,
  Trash2,
  Plus,
  MessageCircle,
  Sparkles,
} from 'lucide-react';

export default function CustomerDashboard() {
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [paymentsData, setPaymentsData] = useState({ payments: [], invoices: [] });
  const [wishlist, setWishlist] = useState([]);
  const [checklist, setChecklist] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    partnerName: user?.weddingProfile?.partnerName || '',
    weddingStyle: user?.weddingProfile?.weddingStyle || 'Royal Heritage',
  });
  const [statusMsg, setStatusMsg] = useState('');

  const loadAll = () => {
    Promise.all([
      api.get('/bookings/my'),
      api.get('/customer/quotations'),
      api.get('/payments/my'),
      api.get('/customer/wishlist'),
      api.get('/customer/checklist'),
      api.get('/customer/timeline'),
      api.get('/customer/notifications'),
    ])
      .then(([b, q, p, w, c, t, n]) => {
        setBookings(b.data.data || []);
        setQuotations(q.data.data || []);
        setPaymentsData(p.data.data || { payments: [], invoices: [] });
        setWishlist(w.data.data || []);
        setChecklist(c.data.data || []);
        setTimeline(t.data.data || []);
        setNotifications(n.data.data || []);
      })
      .catch(console.error);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const primaryBooking = bookings[0];

  const budgetChartData = primaryBooking
    ? [
        { name: 'Venue', cost: primaryBooking.pricingSummary?.venueCost || 0 },
        { name: 'Food', cost: primaryBooking.pricingSummary?.foodCost || 0 },
        { name: 'Decor', cost: primaryBooking.pricingSummary?.decorationCost || 0 },
        { name: 'Rooms', cost: primaryBooking.pricingSummary?.accommodationCost || 0 },
        { name: 'Photo', cost: primaryBooking.pricingSummary?.photographyCost || 0 },
        { name: 'Ent/SFX', cost: (primaryBooking.pricingSummary?.entertainmentCost || 0) + (primaryBooking.pricingSummary?.specialEffectsCost || 0) },
      ]
    : [];

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await api.put('/auth/profile', {
      name: profileForm.name,
      phone: profileForm.phone,
      city: profileForm.city,
      weddingProfile: {
        partnerName: profileForm.partnerName,
        weddingStyle: profileForm.weddingStyle,
      },
    });
    setUser(res.data.user);
    setStatusMsg('Profile updated.');
  };

  const handleApproveAndPay = async (bookingId) => {
    try {
      await api.post(`/bookings/${bookingId}/quotation/approve`);
      const orderRes = await api.post('/payments/create-order', { bookingId, paymentType: 'advance' });
      await api.post('/payments/simulate-test-success', { orderId: orderRes.data.data.orderId });
      setStatusMsg('Quotation approved & Razorpay Test Mode advance verified!');
      loadAll();
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Action failed');
    }
  };

  const handleAddChecklist = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    await api.post('/customer/checklist', { title: newTask, category: 'Couple Task' });
    setNewTask('');
    loadAll();
  };

  const toggleChecklist = async (item) => {
    await api.patch(`/customer/checklist/${item._id}`, { completed: !item.completed });
    loadAll();
  };

  const deleteChecklist = async (id) => {
    await api.delete(`/customer/checklist/${id}`);
    loadAll();
  };

  const handleEditGuestsBeforeConfirm = async (booking) => {
    const updated = window.prompt('Update guest count (allowed before confirmation):', booking.guestCount);
    if (!updated || Number.isNaN(Number(updated))) return;
    try {
      await api.put(`/bookings/${booking._id}`, { guestCount: Number(updated) });
      setStatusMsg('Guest count updated & quotation recalculated.');
      loadAll();
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Could not update booking');
    }
  };

  const tabs = [
    { id: 'overview', label: 'My Wedding & Budget', icon: Sparkles },
    { id: 'bookings', label: 'My Bookings & Quotes', icon: CalendarCheck },
    { id: 'payments', label: 'Payments & Invoices', icon: CreditCard },
    { id: 'checklist', label: 'Checklist & Timeline', icon: CheckSquare },
    { id: 'wishlist', label: 'Saved Wishlist', icon: Heart },
    { id: 'notifications', label: `Notifications (${notifications.filter((n) => !n.isRead).length})`, icon: Bell },
    { id: 'profile', label: 'My Profile & Support', icon: User },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
            Customer Wedding Portal
          </span>
          <h1 className="font-editorial text-3xl font-bold text-[#4A0E1C]">
            Namaste, {user?.name}
          </h1>
        </div>
        <Link
          to="/builder"
          className="gold-shimmer text-[#161412] font-bold px-5 py-2.5 rounded-full text-sm inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Plan Another Celebration
        </Link>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold">
          {statusMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#D4AF37]/30 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                tab === t.id ? 'bg-[#5B0E2D] text-[#E7C96B]' : 'bg-white text-stone-700 border border-stone-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW & BUDGET TRACKER */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="luxury-card rounded-2xl p-5">
              <span className="text-xs text-stone-500">Total Bookings</span>
              <div className="font-editorial text-3xl font-bold text-[#4A0E1C] mt-1">{bookings.length}</div>
            </div>
            <div className="luxury-card rounded-2xl p-5">
              <span className="text-xs text-stone-500">Estimated Total Budget</span>
              <div className="font-editorial text-2xl font-bold text-[#4A0E1C] mt-1">
                {primaryBooking ? formatINR(primaryBooking.pricingSummary?.totalEstimatedCost) : '₹0'}
              </div>
            </div>
            <div className="luxury-card rounded-2xl p-5">
              <span className="text-xs text-stone-500">Verified Payments</span>
              <div className="font-editorial text-2xl font-bold text-emerald-800 mt-1">
                {formatINR(paymentsData.payments.reduce((a, b) => a + b.amount, 0))}
              </div>
            </div>
            <div className="luxury-card rounded-2xl p-5">
              <span className="text-xs text-stone-500">Checklist Completed</span>
              <div className="font-editorial text-3xl font-bold text-[#4A0E1C] mt-1">
                {checklist.filter((c) => c.completed).length}/{checklist.length}
              </div>
            </div>
          </div>

          {primaryBooking ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 luxury-card rounded-2xl p-6 space-y-4">
                <h3 className="font-editorial text-xl font-bold text-[#4A0E1C]">
                  Budget Allocation ({primaryBooking.bookingCode})
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={budgetChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5DCC5" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(val) => formatINR(val)} />
                      <Bar dataKey="cost" fill="#5B0E2D" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="lg:col-span-5 luxury-card rounded-2xl p-6 space-y-3">
                <h3 className="font-editorial text-xl font-bold text-[#4A0E1C]">My Wedding Summary</h3>
                <div className="text-xs space-y-2 text-stone-700">
                  <div><strong>Destination:</strong> {primaryBooking.locationSnapshot?.cityName}, {primaryBooking.locationSnapshot?.stateName}</div>
                  <div><strong>Venue:</strong> {primaryBooking.locationSnapshot?.venueName}</div>
                  <div><strong>Dates:</strong> {primaryBooking.weddingStartDate} to {primaryBooking.weddingEndDate}</div>
                  <div><strong>Package:</strong> {primaryBooking.packageTier}</div>
                  <div><strong>Status:</strong> <span className="px-2 py-0.5 rounded bg-[#F3EBD8] text-[#5B0E2D] font-bold">{primaryBooking.status}</span></div>
                  <div><strong>Assigned Planner:</strong> {primaryBooking.assignedPlanner?.fullName || 'Pending Admin Assignment'}</div>
                </div>
                <div className="pt-2">
                  <h4 className="font-semibold text-xs text-[#4A0E1C] mb-1">My Selected Events ({primaryBooking.events?.length || 0})</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {(primaryBooking.events || []).map((e) => (
                      <span key={e.eventName} className="px-2.5 py-1 rounded-full bg-[#FAF6EE] border border-[#D4AF37]/40 text-[11px]">
                        {e.eventName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="luxury-card rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm text-stone-600">You have not created a wedding plan yet.</p>
              <Link to="/builder" className="inline-block px-6 py-2.5 rounded-full gold-shimmer text-[#161412] font-bold text-sm">
                Start Planning Your Wedding
              </Link>
            </div>
          )}
        </div>
      )}

      {/* BOOKINGS & QUOTATIONS */}
      {tab === 'bookings' && (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="luxury-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
                <div>
                  <span className="text-xs font-bold text-[#8A6D1B]">{b.bookingCode}</span>
                  <h3 className="font-editorial text-2xl font-bold text-[#4A0E1C]">
                    {b.locationSnapshot?.cityName}, {b.locationSnapshot?.stateName} — {b.locationSnapshot?.venueName}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {b.weddingStartDate} to {b.weddingEndDate} • {b.guestCount} Guests • {b.events?.length || 0} Events
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#4A0E1C] text-[#E7C96B] text-xs font-bold">
                  {b.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
                <div>
                  <span className="text-xs text-stone-500 block">Total Quotation</span>
                  <strong className="text-lg text-[#161412]">{formatINR(b.pricingSummary?.totalEstimatedCost)}</strong>
                  <span className="text-xs text-stone-500 ml-2">(Paid: {formatINR(b.totalPaid)})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => window.open(`/api/bookings/${b._id}/quotation/pdf?token=${localStorage.getItem('vv_token')}`, '_blank')}
                    className="px-3.5 py-2 rounded-xl border border-[#5B0E2D] text-[#5B0E2D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" /> PDF Quote
                  </button>
                  {!['Confirmed', 'In Progress', 'Completed', 'Cancelled'].includes(b.status) && (
                    <button
                      onClick={() => handleEditGuestsBeforeConfirm(b)}
                      className="px-3.5 py-2 rounded-xl border border-stone-300 text-xs font-semibold cursor-pointer"
                    >
                      Edit Guests
                    </button>
                  )}
                  {b.status !== 'Confirmed' && (
                    <button
                      onClick={() => handleApproveAndPay(b._id)}
                      className="px-4 py-2 rounded-xl gold-shimmer text-[#161412] text-xs font-bold cursor-pointer"
                    >
                      Approve & Pay Advance (Test)
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {quotations.length > 0 && (
            <div className="luxury-card rounded-2xl p-6 space-y-3">
              <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#C9A227]" /> Quotation History
              </h3>
              {quotations.map((q) => (
                <div key={q._id} className="p-3 rounded-xl bg-[#FAF6EE] border text-xs flex justify-between items-center">
                  <div>
                    <strong>{q.quotationNumber}</strong> • Status: <span className="uppercase font-bold">{q.status}</span>
                  </div>
                  <div className="font-bold text-[#4A0E1C]">{formatINR(q.totalEstimatedCost)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PAYMENTS & INVOICES */}
      {tab === 'payments' && (
        <div className="luxury-card rounded-2xl p-6 space-y-4">
          <h3 className="font-editorial text-2xl font-bold text-[#4A0E1C]">Verified Transactions & Invoices</h3>
          {paymentsData.payments.length === 0 ? (
            <p className="text-sm text-stone-500">No server-verified transactions recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {paymentsData.payments.map((p) => (
                <div key={p._id} className="p-4 rounded-xl border bg-emerald-50/50 flex flex-wrap justify-between items-center text-xs">
                  <div>
                    <strong className="text-sm text-emerald-950">{formatINR(p.amount)}</strong> ({p.paymentType})
                    <div className="text-stone-600">Order: {p.razorpayOrderId} • Payment: {p.razorpayPaymentId}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-800 text-white font-bold">
                    Server Verified ✓
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CHECKLIST & TIMELINE */}
      {tab === 'checklist' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="luxury-card rounded-2xl p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-bold text-[#4A0E1C]">Wedding Checklist</h3>
            <form onSubmit={handleAddChecklist} className="flex gap-2">
              <input
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add new task (e.g. Book Mehendi artist)"
                className="flex-1 px-3 py-2 text-sm rounded-xl border"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#5B0E2D] text-white text-xs font-bold cursor-pointer">
                Add
              </button>
            </form>
            <div className="space-y-2">
              {checklist.map((item) => (
                <div key={item._id} className="flex items-center justify-between p-3 rounded-xl bg-[#FAF6EE] border text-sm">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input type="checkbox" checked={item.completed} onChange={() => toggleChecklist(item)} />
                    <span className={item.completed ? 'line-through text-stone-400' : ''}>{item.title}</span>
                  </label>
                  <button onClick={() => deleteChecklist(item._id)} className="text-stone-400 hover:text-red-600 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-bold text-[#4A0E1C] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#C9A227]" /> Wedding Event Timeline
            </h3>
            {timeline.length === 0 ? (
              <p className="text-xs text-stone-500">Submit a booking plan to auto-populate your ceremony timeline.</p>
            ) : (
              <div className="space-y-3">
                {timeline.map((t) => (
                  <div key={t._id} className="p-3 rounded-xl border-l-4 border-[#D4AF37] bg-[#FAF6EE] text-xs">
                    <div className="font-bold text-sm text-[#4A0E1C]">{t.eventTitle}</div>
                    <div className="text-stone-600">{t.date} • {t.time} • {t.location}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* WISHLIST */}
      {tab === 'wishlist' && (
        <div className="luxury-card rounded-2xl p-6 space-y-4">
          <h3 className="font-editorial text-2xl font-bold text-[#4A0E1C]">My Saved Venues & Destinations</h3>
          {wishlist.length === 0 ? (
            <p className="text-sm text-stone-500">No items saved yet. Click “Save to Wishlist” on any venue page.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlist.map((w) => (
                <div key={w._id} className="p-4 rounded-xl border bg-[#FAF6EE] space-y-1">
                  <span className="text-[11px] uppercase font-bold text-[#8A6D1B]">{w.itemType}</span>
                  <div className="font-editorial text-lg font-bold">{w.venue?.name || w.destination?.name || w.vendor?.businessName}</div>
                  <div className="text-xs text-stone-600">{w.venue?.cityName || w.vendor?.cityName}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* NOTIFICATIONS */}
      {tab === 'notifications' && (
        <div className="luxury-card rounded-2xl p-6 space-y-3">
          <h3 className="font-editorial text-2xl font-bold text-[#4A0E1C]">Notifications</h3>
          {notifications.map((n) => (
            <div key={n._id} className="p-3.5 rounded-xl border bg-[#FAF6EE] text-xs">
              <div className="font-bold text-sm text-[#4A0E1C]">{n.title}</div>
              <p className="text-stone-600 mt-0.5">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* PROFILE & SUPPORT */}
      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleSaveProfile} className="luxury-card rounded-2xl p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-bold text-[#4A0E1C]">My Wedding Profile</h3>
            <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} placeholder="Full Name" className="w-full px-3 py-2 text-sm rounded-xl border" />
            <input value={profileForm.partnerName} onChange={(e) => setProfileForm({ ...profileForm, partnerName: e.target.value })} placeholder="Partner Name" className="w-full px-3 py-2 text-sm rounded-xl border" />
            <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} placeholder="Phone" className="w-full px-3 py-2 text-sm rounded-xl border" />
            <input value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} placeholder="Home City" className="w-full px-3 py-2 text-sm rounded-xl border" />
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#5B0E2D] text-white text-sm font-bold cursor-pointer">
              Save Profile
            </button>
          </form>

          <div className="luxury-gradient text-[#FAF6EE] rounded-2xl p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-bold text-[#D4AF37]">Dedicated Concierge Support</h3>
            <p className="text-xs text-stone-200 leading-relaxed">
              Need help coordinating multi-city logistics, Jain menus, or venue NOCs? Reach our senior wedding concierge desk directly.
            </p>
            <button
              onClick={() => window.open('https://wa.me/919810000001?text=Hello%20VIVAAH%20VISTA%20Support', '_blank')}
              className="gold-shimmer text-[#161412] font-bold px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
