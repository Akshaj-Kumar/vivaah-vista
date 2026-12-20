import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell, CheckCircle2, Crown, Download, MessageSquare, Plus, Star, Trash2, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardShell } from '../../components/DashboardShell';
import { api } from '../../lib/api';
import { useAppStore } from '../../store/useAppStore';

const NAV = [
  { to: '/customer/dashboard', label: 'Overview & Plans' },
  { to: '/customer/bookings', label: 'My Bookings & Track' },
  { to: '/customer/addresses', label: 'Saved Addresses' },
  { to: '/customer/payments', label: 'Payments, GST Invoices & Refunds' },
  { to: '/customer/profile', label: 'Profile & Referrals' },
  { to: '/customer/support', label: 'Complaints & Support' },
];

export const CustomerPortal: React.FC<{ section: 'overview' | 'bookings' | 'addresses' | 'payments' | 'profile' | 'support' }> = ({
  section,
}) => {
  const { user, selectedCity } = useAppStore();
  const [newAddress, setNewAddress] = useState({ label: 'Home', line1: '', city: selectedCity, state: 'Karnataka', pinCode: '' });
  const [ticketForm, setTicketForm] = useState({ subject: '', category: 'general', description: '' });
  const [chatInputs, setChatInputs] = useState<Record<string, string>>({});
  const [reviewForm, setReviewForm] = useState<{ bookingId: string; rating: number; comment: string } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const { data: dash, refetch } = useQuery({
    queryKey: ['customer-dashboard'],
    queryFn: async () => (await api.get('/customer/dashboard')).data,
  });

  const { data: bookingsData, refetch: refetchBookings } = useQuery({
    queryKey: ['customer-bookings'],
    queryFn: async () => (await api.get('/bookings')).data,
  });

  const { data: payData, refetch: refetchPay } = useQuery({
    queryKey: ['customer-payments'],
    enabled: section === 'payments',
    queryFn: async () => (await api.get('/payments/history')).data,
  });

  const { data: ticketsData, refetch: refetchTickets } = useQuery({
    queryKey: ['customer-tickets'],
    enabled: section === 'support',
    queryFn: async () => (await api.get('/customer/support')).data,
  });

  const handleCancelBooking = async (id: string) => {
    await api.patch(`/bookings/${id}/status`, { status: 'Cancelled', note: 'Cancelled by customer' });
    refetchBookings();
    refetch();
  };

  const handleApproveAdditionalCharge = async (bookingId: string, chargeId: string) => {
    await api.patch(`/bookings/${bookingId}/additional-charges/${chargeId}/approve`);
    setStatusMsg('Additional charge approved and updated in invoice total.');
    refetchBookings();
  };

  const handleSendMessage = async (bookingId: string) => {
    const content = chatInputs[bookingId]?.trim();
    if (!content) return;
    await api.post(`/bookings/${bookingId}/messages`, { content });
    setChatInputs((p) => ({ ...p, [bookingId]: '' }));
    setStatusMsg('Message sent to service professional.');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm) return;
    await api.post(`/bookings/${reviewForm.bookingId}/review`, {
      rating: reviewForm.rating,
      comment: reviewForm.comment,
    });
    setReviewForm(null);
    setStatusMsg('Thank you! Your verified booking review has been published.');
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/customer/addresses', newAddress);
    setNewAddress({ label: 'Home', line1: '', city: selectedCity, state: 'Karnataka', pinCode: '' });
    refetch();
  };

  const handleSubscribe = async (planType: string) => {
    await api.post('/customer/subscriptions', { planType, city: selectedCity });
    setStatusMsg('Subscription plan activated!');
    refetch();
  };

  const handleRequestRefund = async (bookingId: string) => {
    await api.post('/payments/refunds', {
      bookingId,
      reason: 'Customer requested refund via dashboard',
      refundMethod: 'dwellora_wallet',
    });
    setStatusMsg('Refund request submitted and status moved to Refund Initiated.');
    refetchPay();
    refetchBookings();
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/customer/support', ticketForm);
    setTicketForm({ subject: '', category: 'general', description: '' });
    refetchTickets();
  };

  const stats = dash?.stats || {};

  return (
    <DashboardShell title={user?.fullName || 'Customer Account'} subtitle="Customer Portal" navItems={NAV}>
      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-[#16A36A]/15 border border-[#16A36A]/30 text-[#16A36A] text-xs font-bold">
          {statusMsg}
        </div>
      )}

      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Bookings', value: stats.totalBookings ?? 0 },
              { label: 'Upcoming', value: stats.upcomingCount ?? 0 },
              { label: 'Completed', value: stats.completedCount ?? 0 },
              { label: 'DWELLORA Wallet', value: `₹${stats.walletBalance ?? 0}` },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">{s.label}</div>
                <div className="text-2xl font-extrabold mt-1">{s.value}</div>
              </div>
            ))}
          </div>

          {/* Prime & AMC Subscriptions */}
          <div className="rounded-3xl bg-[#101B2B] text-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-[#C8A56A]" />
                <h2 className="font-bold text-lg">DWELLORA Prime & Annual Maintenance Plans</h2>
              </div>
              {stats.primeActive && (
                <span className="px-3 py-1 rounded-full bg-[#16A36A]/20 text-[#16A36A] text-xs font-bold">
                  PRIME ACTIVE
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {[
                { id: 'prime_membership', name: 'DWELLORA Prime (Annual)', price: '₹999/yr' },
                { id: 'amc_complete_home', name: 'Complete Home AMC', price: '₹4,999/yr' },
                { id: 'weekly_cleaning', name: 'Weekly Deep Cleaning', price: '₹2,999/mo' },
              ].map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm">{p.name}</div>
                    <div className="text-[#C8A56A] font-extrabold mt-1">{p.price}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSubscribe(p.id)}
                    className="py-2 rounded-xl bg-[#C8A56A] text-[#101B2B] font-bold cursor-pointer"
                  >
                    Activate Plan
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Notification Center & Smart Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#C8A56A]" /> Notification Center
                </h3>
                <button
                  type="button"
                  onClick={async () => {
                    await api.patch('/customer/notifications/read-all');
                    refetch();
                  }}
                  className="text-xs text-[#C8A56A] font-semibold cursor-pointer"
                >
                  Mark all read
                </button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(dash?.notifications || []).map((n: { _id: string; title: string; message: string; isRead: boolean }) => (
                  <div key={n._id} className={`p-3 rounded-xl text-xs ${n.isRead ? 'bg-[#F5F6F8] dark:bg-[#101B2B]' : 'bg-[#C8A56A]/10 border border-[#C8A56A]/30'}`}>
                    <div className="font-bold">{n.title}</div>
                    <div className="text-slate-500 mt-0.5">{n.message}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h3 className="font-bold text-base">Smart Maintenance Recommendations</h3>
              <div className="space-y-2.5">
                {(dash?.recommendations || []).map((svc: { _id: string; name: string; slug: string; basePriceINR: number | null }) => (
                  <div key={svc._id} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold">{svc.name}</div>
                      <div className="text-slate-500">{svc.basePriceINR ? `Starts ₹${svc.basePriceINR}` : 'Custom Quote'}</div>
                    </div>
                    <Link to={`/book?service=${svc.slug}`} className="px-3 py-1.5 rounded-lg bg-[#101B2B] text-white font-bold">
                      Book
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {section === 'bookings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold">My Bookings & Real-Time Tracking</h2>
            <Link to="/book" className="px-4 py-2 rounded-xl bg-[#101B2B] text-white text-xs font-bold">
              + New Booking
            </Link>
          </div>

          {(bookingsData?.bookings || []).map((b: {
            _id: string;
            bookingNumber: string;
            status: string;
            paymentStatus: string;
            scheduledDate: string;
            timeSlot: string;
            isSampleData?: boolean;
            serviceId?: { name: string };
            providerId?: { businessName: string; verificationStatus: string; isSampleData?: boolean };
            pricingBreakdown: { finalAmount: number };
            additionalCharges?: Array<{ _id: string; description: string; amountINR: number; customerApproved: boolean }>;
          }) => (
            <div key={b._id} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#C8A56A]">{b.bookingNumber}</span>
                    {b.isSampleData && <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">Sample Data</span>}
                  </div>
                  <h3 className="font-bold text-lg">{b.serviceId?.name}</h3>
                  <p className="text-xs text-slate-500">
                    {new Date(b.scheduledDate).toLocaleDateString('en-IN')} • {b.timeSlot} •{' '}
                    {b.providerId ? `${b.providerId.businessName} (${b.providerId.verificationStatus})` : 'Awaiting Assignment'}
                  </p>
                </div>

                <div className="text-right space-y-1">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#101B2B] text-white text-xs font-bold">{b.status}</span>
                  <div className="text-base font-extrabold">₹{b.pricingBreakdown.finalAmount} ({b.paymentStatus})</div>
                </div>
              </div>

              {/* Additional Charges Approval Flow */}
              {(b.additionalCharges || []).length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2 text-xs">
                  <div className="font-bold text-amber-800 dark:text-amber-300">Additional Work / Material Requests</div>
                  {b.additionalCharges!.map((chg) => (
                    <div key={chg._id} className="flex items-center justify-between gap-2">
                      <span>{chg.description} — ₹{chg.amountINR}</span>
                      {chg.customerApproved ? (
                        <span className="text-[#16A36A] font-bold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Approved</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApproveAdditionalCharge(b._id, chg._id)}
                          className="px-3 py-1 rounded-lg bg-[#16A36A] text-white font-bold cursor-pointer"
                        >
                          Approve & Add to Bill
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Actions & Messaging */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {!['Completed', 'Cancelled', 'Refunded'].includes(b.status) && (
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(b._id)}
                    className="px-3 py-1.5 rounded-xl border border-red-300 text-red-600 text-xs font-bold cursor-pointer"
                  >
                    Cancel Booking
                  </button>
                )}
                {b.status === 'Completed' && (
                  <button
                    type="button"
                    onClick={() => setReviewForm({ bookingId: b._id, rating: 5, comment: '' })}
                    className="px-3 py-1.5 rounded-xl bg-[#C8A56A] text-[#101B2B] text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Star className="w-3.5 h-3.5" /> Write Review
                  </button>
                )}
                {b.paymentStatus === 'paid' && b.status !== 'Refunded' && (
                  <button
                    type="button"
                    onClick={() => handleRequestRefund(b._id)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Request Refund
                  </button>
                )}
                <div className="flex-1 flex gap-2 min-w-[220px]">
                  <input
                    type="text"
                    value={chatInputs[b._id] || ''}
                    onChange={(e) => setChatInputs((p) => ({ ...p, [b._id]: e.target.value }))}
                    placeholder="Message provider..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendMessage(b._id)}
                    className="px-3 py-1.5 rounded-xl bg-[#101B2B] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Send
                  </button>
                </div>
              </div>
            </div>
          ))}

          {reviewForm && (
            <form onSubmit={handleSubmitReview} className="rounded-2xl bg-white dark:bg-[#152236] border border-[#C8A56A] p-5 space-y-3">
              <h3 className="font-bold">Submit Verified Service Review</h3>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                className="p-2 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r} Stars</option>
                ))}
              </select>
              <textarea
                required
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Share your feedback..."
                className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm"
              />
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#16A36A] text-white text-xs font-bold cursor-pointer">
                  Publish Review
                </button>
                <button type="button" onClick={() => setReviewForm(null)} className="px-4 py-2 rounded-xl border text-xs">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {section === 'addresses' && (
        <div className="space-y-6">
          <form onSubmit={handleAddAddress} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-bold text-base flex items-center gap-2"><Plus className="w-4 h-4 text-[#C8A56A]" /> Add Saved Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input required value={newAddress.label} onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })} placeholder="Label (Home/Office)" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
              <input required value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} placeholder="City" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
              <input required value={newAddress.pinCode} onChange={(e) => setNewAddress({ ...newAddress, pinCode: e.target.value })} placeholder="PIN Code" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
              <input required value={newAddress.line1} onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })} placeholder="Complete Address" className="sm:col-span-3 p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#101B2B] text-white text-xs font-bold cursor-pointer">Save Address</button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(dash?.addresses || []).map((a: { _id: string; label: string; line1: string; city: string; pinCode: string; propertyType: string }) => (
              <div key={a._id} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-4 flex justify-between items-start">
                <div>
                  <div className="font-bold text-sm">{a.label} ({a.propertyType})</div>
                  <div className="text-xs text-slate-500 mt-1">{a.line1}</div>
                  <div className="text-xs font-semibold mt-1">{a.city} — {a.pinCode}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await api.delete(`/customer/addresses/${a._id}`);
                    refetch();
                  }}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'payments' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-bold text-lg flex items-center gap-2"><Wallet className="w-5 h-5 text-[#C8A56A]" /> Invoices & GST Billing</h2>
            {(payData?.invoices || []).map((inv: { _id: string; invoiceNumber: string; totalAmountINR: number; status: string; issuedAt: string }) => (
              <div key={inv._id} className="p-3.5 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold">{inv.invoiceNumber}</div>
                  <div className="text-slate-500">{new Date(inv.issuedAt).toLocaleDateString('en-IN')} • {inv.status.toUpperCase()}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-sm">₹{inv.totalAmountINR}</span>
                  <a
                    href={`/api/v1/payments/invoices/${inv._id}/pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#101B2B] text-white font-bold flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5 text-[#C8A56A]" /> PDF
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="font-bold text-base">Wallet & Transaction Ledger</h3>
            {(payData?.transactions || []).map((tx: { _id: string; description: string; direction: string; amountINR: number; referenceId: string }) => (
              <div key={tx._id} className="flex justify-between text-xs py-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="font-semibold">{tx.description}</div>
                  <div className="text-slate-400">{tx.referenceId}</div>
                </div>
                <span className={`font-bold ${tx.direction === 'credit' ? 'text-[#16A36A]' : 'text-slate-700 dark:text-slate-200'}`}>
                  {tx.direction === 'credit' ? '+' : '-'}₹{tx.amountINR}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'profile' && (
        <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-xl font-extrabold">Profile & Referral Rewards</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-2xl bg-[#F5F6F8] dark:bg-[#101B2B]">
              <div className="text-xs text-slate-500">Full Name</div>
              <div className="font-bold">{user?.fullName}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#F5F6F8] dark:bg-[#101B2B]">
              <div className="text-xs text-slate-500">Email & Mobile</div>
              <div className="font-bold">{user?.email} • {user?.mobile}</div>
            </div>
            <div className="sm:col-span-2 p-4 rounded-2xl bg-[#101B2B] text-white flex items-center justify-between">
              <div>
                <div className="text-xs text-[#C8A56A] font-bold">INVITE FRIENDS & EARN ₹150 WALLET CREDITS</div>
                <div className="text-lg font-mono font-extrabold mt-1">{user?.referralCode || 'DWELLORA'}</div>
              </div>
              <span className="text-xs text-slate-300">Share code at registration</span>
            </div>
          </div>
        </div>
      )}

      {section === 'support' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateTicket} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-bold text-lg">Raise a Complaint or Support Ticket</h2>
            <input required value={ticketForm.subject} onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })} placeholder="Subject" className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <select value={ticketForm.category} onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })} className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm">
              <option value="general">General Inquiry</option>
              <option value="booking_issue">Booking Issue</option>
              <option value="payment_issue">Payment / Invoice Issue</option>
              <option value="provider_complaint">Provider Complaint</option>
              <option value="safety_emergency">Safety Emergency</option>
            </select>
            <textarea required rows={3} value={ticketForm.description} onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })} placeholder="Describe issue..." className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#101B2B] text-white text-xs font-bold cursor-pointer">Submit Ticket</button>
          </form>

          <div className="space-y-3">
            {(ticketsData?.tickets || []).map((t: { _id: string; ticketNumber: string; subject: string; status: string; description: string }) => (
              <div key={t._id} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-4 text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{t.ticketNumber} — {t.subject}</span>
                  <span className="uppercase text-[#C8A56A]">{t.status}</span>
                </div>
                <p className="text-slate-500">{t.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
