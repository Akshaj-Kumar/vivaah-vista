import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  User as UserIcon,
  Briefcase,
  Heart,
  Bell,
  Download,
  RefreshCw,
  XCircle,
  Plus,
  Trash2,
  CreditCard,
} from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export const CustomerDashboardPage: React.FC = () => {
  const { user, fetchMe, notify } = useAppStore();
  const [travellers, setTravellers] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<any>({ payments: [], refunds: [] });
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [newTravFirst, setNewTravFirst] = useState('');
  const [newTravLast, setNewTravLast] = useState('');

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone || '');
    api.get('/auth/travellers').then((r) => setTravellers(r.data.data || []));
    api.get('/notifications').then((r) => setNotifications(r.data.data || []));
    api.get('/payments/history').then((r) => setPaymentHistory(r.data.data || { payments: [], refunds: [] }));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Please Sign In to View Your TRAVEXA Dashboard</h1>
        <Link to="/login" className="inline-block px-6 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm">Sign In</Link>
      </div>
    );
  }

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.put('/auth/profile', { name, phone });
    await fetchMe();
    notify('Profile updated!', 'success');
  };

  const addTraveller = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await api.post('/auth/travellers', { firstName: newTravFirst, lastName: newTravLast });
    setTravellers([data.data, ...travellers]);
    setNewTravFirst('');
    setNewTravLast('');
    notify('Saved traveller added!', 'success');
  };

  const deleteTraveller = async (id: string) => {
    await api.delete(`/auth/travellers/${id}`);
    setTravellers(travellers.filter((t) => t._id !== id));
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-8 flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="text-xs font-bold uppercase text-orange-300">TRAVEXA Customer Portal</span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">Welcome, {user.name}</h1>
          <p className="text-xs text-blue-100">{user.email} • Role: {user.role}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/dashboard/bookings" className="px-4 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold inline-flex items-center gap-1.5">
            <Briefcase className="h-4 w-4" /> My Bookings
          </Link>
          <Link to="/dashboard/wishlist" className="px-4 py-2 rounded-xl bg-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5">
            <Heart className="h-4 w-4" /> Wishlist
          </Link>
          <Link to="/dashboard/cancellations" className="px-4 py-2 rounded-xl bg-white/15 text-white text-xs font-bold">
            Refunds
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile */}
        <form onSubmit={updateProfile} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="font-bold text-base flex items-center gap-2"><UserIcon className="h-4 w-4 text-blue-600" /> Personal Information</h2>
          <div>
            <label className="text-xs font-semibold">Full Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold">Mobile Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm mt-1" />
          </div>
          <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Save Profile</button>
        </form>

        {/* Saved Travellers */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="font-bold text-base">Saved Travellers ({travellers.length})</h2>
          <form onSubmit={addTraveller} className="flex gap-2">
            <input required value={newTravFirst} onChange={(e) => setNewTravFirst(e.target.value)} placeholder="First name" className="w-1/2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs" />
            <input required value={newTravLast} onChange={(e) => setNewTravLast(e.target.value)} placeholder="Last name" className="w-1/2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs" />
            <button type="submit" className="p-2 rounded-xl bg-orange-500 text-white"><Plus className="h-4 w-4" /></button>
          </form>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {travellers.map((t) => (
              <div key={t._id} className="flex justify-between items-center rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
                <span className="font-semibold">{t.firstName} {t.lastName} ({t.seatPreference})</span>
                <button type="button" onClick={() => deleteTraveller(t._id)} className="text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-base flex items-center gap-2"><Bell className="h-4 w-4 text-orange-500" /> Notifications</h2>
            <button type="button" onClick={markAllRead} className="text-[11px] font-bold text-blue-600">Mark all read</button>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {notifications.map((n) => (
              <div key={n._id} className={`rounded-xl p-3 text-xs border ${n.isRead ? 'border-slate-100 dark:border-slate-800 opacity-75' : 'border-blue-200 bg-blue-50/50 dark:bg-blue-950/30'}`}>
                <div className="font-bold">{n.title}</div>
                <div className="text-slate-500 mt-0.5">{n.message}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment History */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="font-bold text-lg flex items-center gap-2"><CreditCard className="h-5 w-5 text-blue-600" /> Payment History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase">
              <tr><th className="py-2">Order ID</th><th>Booking</th><th>Method</th><th>Amount</th><th>Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(paymentHistory.payments || []).map((p: any) => (
                <tr key={p._id}>
                  <td className="py-2.5 font-mono">{p.orderId}</td>
                  <td>{p.bookingId?.bookingReference || '—'}</td>
                  <td>{p.paymentMethod}</td>
                  <td className="font-bold">{formatINR(p.amount)}</td>
                  <td><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold uppercase">{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const MyBookingsPage: React.FC = () => {
  const { user } = useAppStore();
  const [bookings, setBookings] = useState<any[]>([]);
  const [tab, setTab] = useState('All');

  useEffect(() => {
    if (!user) return;
    api.get('/bookings').then((res) => setBookings(res.data.data || []));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Sign In to View My Bookings</h1>
        <Link to="/login?redirect=/dashboard/bookings" className="inline-block px-6 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm">Sign In</Link>
      </div>
    );
  }

  const filtered = bookings.filter((b) => {
    if (tab === 'All') return true;
    if (tab === 'Cancelled') return ['Cancelled', 'Refunded', 'Refund Processing'].includes(b.status);
    return b.status === tab;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold">My Bookings</h1>
        <div className="flex flex-wrap gap-2">
          {['All', 'Confirmed', 'Pending', 'Cancelled'].map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`px-4 py-1.5 rounded-full text-xs font-bold ${tab === t ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((b) => (
          <div key={b._id} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-blue-600">{b.bookingReference}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold uppercase">{b.status}</span>
                {b.isDemoBooking && <span className="text-[10px] font-semibold text-amber-600">Demo Mode</span>}
              </div>
              <h2 className="font-bold text-base">{b.items?.[0]?.title || b.primaryServiceType} {b.items?.length > 1 && `+ ${b.items.length - 1} more`}</h2>
              <p className="text-xs text-slate-500">Invoice: {b.invoiceNumber} • Travel Date: {b.items?.[0]?.travelDate}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xl font-extrabold text-blue-700 dark:text-blue-400">{formatINR(b.totalAmount)}</div>
                <div className="text-[11px] text-slate-400 uppercase">{b.paymentStatus}</div>
              </div>
              <Link to={`/dashboard/bookings/${b._id}`} className="px-4 py-2 rounded-xl bg-[#0A192F] text-white text-xs font-bold">
                Manage
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BookingDetailsPage: React.FC = () => {
  const { id } = useParams();
  const { notify } = useAppStore();
  const [data, setData] = useState<any>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');

  const load = () => api.get(`/bookings/${id}`).then((res) => setData(res.data.data));
  useEffect(() => { load(); }, [id]);

  if (!data?.booking) return <div className="max-w-4xl mx-auto p-8 text-center">Loading booking details...</div>;
  const { booking, payment, refund } = data;

  const downloadPdf = async (type: 'ticket' | 'invoice') => {
    const res = await api.get(`/bookings/${booking._id}/pdf?type=${type}`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TRAVEXA-${type}-${booking.bookingReference}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    await api.post(`/bookings/${booking._id}/cancel`, { reason: 'Customer requested cancellation from dashboard' });
    notify('Cancellation processed.', 'info');
    load();
  };

  const handleReschedule = async () => {
    if (!rescheduleDate) return;
    await api.post(`/bookings/${booking._id}/reschedule`, { newDate: rescheduleDate });
    notify(`Rescheduled to ${rescheduleDate}`, 'success');
    load();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="font-mono text-xs font-bold text-blue-600">{booking.bookingReference}</span>
          <h1 className="font-display text-2xl font-extrabold">Booking Details & Documents</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => downloadPdf('ticket')} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5">
            <Download className="h-4 w-4" /> E-Ticket / Voucher
          </button>
          <button type="button" onClick={() => downloadPdf('invoice')} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5">
            <Download className="h-4 w-4" /> GST Invoice
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="text-sm">Status: <strong className="text-blue-600">{booking.status}</strong> | Payment: <strong className="uppercase">{booking.paymentStatus}</strong></div>
          <div className="text-sm font-extrabold">Total: {formatINR(booking.totalAmount)}</div>
        </div>

        <h2 className="font-bold text-sm uppercase text-slate-500">Booked Travel Components</h2>
        <div className="space-y-3">
          {booking.items?.map((it: any) => (
            <div key={it._id} className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-4 flex flex-wrap justify-between items-center gap-3 text-xs">
              <div>
                <div className="font-bold text-sm">{it.title}</div>
                <div className="text-slate-500">{it.subtitle}</div>
                <div className="text-slate-500 mt-1">Supplier: {it.supplierName} • Supplier Ref: <strong>{it.supplierConfirmationRef}</strong> {it.pnr && `• PNR: ${it.pnr}`}</div>
              </div>
              <div className="font-bold text-sm">{formatINR(it.totalPrice)}</div>
            </div>
          ))}
        </div>

        {refund && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 p-4 text-xs">
            <strong>Refund Tracking ({refund.refundReference}):</strong> Status <span className="uppercase font-bold">{refund.status}</span> • Refundable Amount: {formatINR(refund.refundAmount)} (Cancellation fee: {formatINR(refund.cancellationFee)})
          </div>
        )}

        {!['Cancelled', 'Refunded'].includes(booking.status) && (
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <input type="date" value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs" />
              <button type="button" onClick={handleReschedule} className="px-4 py-2 rounded-xl border border-blue-600 text-blue-600 text-xs font-bold inline-flex items-center gap-1">
                <RefreshCw className="h-3.5 w-3.5" /> Reschedule
              </button>
            </div>
            <button type="button" onClick={handleCancel} className="px-4 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold inline-flex items-center gap-1">
              <XCircle className="h-3.5 w-3.5" /> Cancel Booking & Request Refund
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const CancellationsAndRefundsPage: React.FC = () => {
  const [refunds, setRefunds] = useState<any[]>([]);
  useEffect(() => {
    api.get('/payments/history').then((res) => setRefunds(res.data.data?.refunds || []));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-display text-2xl font-extrabold">Cancellations & Refund Tracking</h1>
      {refunds.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
          No refund requests recorded yet. You can initiate cancellations from any booking in <Link to="/dashboard/bookings" className="text-blue-600 font-bold underline">My Bookings</Link>.
        </div>
      ) : (
        <div className="space-y-3">
          {refunds.map((r) => (
            <div key={r._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex justify-between items-center">
              <div>
                <div className="font-mono text-xs font-bold text-blue-600">{r.refundReference}</div>
                <div className="font-bold text-sm">Booking: {r.bookingId?.bookingReference}</div>
                <div className="text-xs text-slate-500">{r.reason}</div>
              </div>
              <div className="text-right">
                <div className="font-extrabold text-base">{formatINR(r.refundAmount)}</div>
                <span className="text-xs font-bold uppercase text-orange-600">{r.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const WishlistPage: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    api.get('/wishlist').then((res) => setItems(res.data.data || []));
  }, []);

  const removeItem = async (id: string) => {
    await api.delete(`/wishlist/${id}`);
    setItems(items.filter((i) => i._id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-display text-2xl font-extrabold">Saved Wishlist & Destinations</h1>
      {items.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
          Your wishlist is empty. Save hotels, packages, or destinations while browsing!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((w) => (
            <div key={w._id} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <img src={w.imageUrl} alt={w.title} className="h-44 w-full object-cover" />
              <div className="p-4 space-y-2">
                <span className="text-[11px] font-bold uppercase text-orange-600">{w.itemType}</span>
                <h3 className="font-bold text-base">{w.title}</h3>
                <p className="text-xs text-slate-500">{w.subtitle}</p>
                <div className="flex justify-between items-center pt-2">
                  <span className="font-extrabold text-blue-700 dark:text-blue-400">{w.price ? formatINR(w.price) : ''}</span>
                  <button type="button" onClick={() => removeItem(w._id)} className="text-xs text-red-600 font-bold">Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
