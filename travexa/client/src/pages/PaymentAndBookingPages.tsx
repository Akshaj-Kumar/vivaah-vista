import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ShieldCheck, CreditCard, CheckCircle2, XCircle, Download, Trash2, Lock } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export const PaymentPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, cart, removeFromCart, clearCart, notify } = useAppStore();

  const bookingIdParam = searchParams.get('bookingId');
  const [booking, setBooking] = useState<any>(null);
  const [gateway, setGateway] = useState<'razorpay' | 'stripe' | 'upi' | 'card' | 'netbanking' | 'wallet'>('razorpay');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (bookingIdParam) {
      api.get(`/bookings/${bookingIdParam}`).then((res) => setBooking(res.data.data.booking));
    }
  }, [bookingIdParam]);

  const cartSubtotal = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const cartTaxes = cart.reduce((s, i) => s + i.taxes * i.quantity, 0);
  const cartTotal = Math.max(100, cartSubtotal + cartTaxes - discount);

  const applyCartCoupon = async () => {
    try {
      const { data } = await api.post('/catalog/coupons/validate', { code: couponCode, amount: cartSubtotal, module: 'all' });
      setDiscount(data.data.discountAmount);
      notify(`Applied ${couponCode}: saved ${formatINR(data.data.discountAmount)}`, 'success');
    } catch (err: any) {
      notify(err.response?.data?.message || 'Invalid coupon', 'error');
    }
  };

  const handlePay = async (simulateFail = false) => {
    if (!user) {
      notify('Please sign in to complete payment.', 'info');
      navigate('/login?redirect=/payment');
      return;
    }

    setProcessing(true);
    try {
      let targetBookingId = booking?._id;

      // If checking out from multi-component Trip Bundle cart
      if (!targetBookingId && cart.length > 0) {
        const res = await api.post('/bookings', {
          idempotencyKey: `bundle-${Date.now()}`,
          items: cart.map((c) => ({
            serviceType: c.serviceType,
            serviceRefId: c.serviceRefId,
            title: c.title,
            subtitle: c.subtitle,
            supplierName: c.supplierName,
            travelDate: c.travelDate,
            returnDate: c.returnDate,
            quantity: c.quantity,
            unitPrice: c.unitPrice,
            taxes: c.taxes,
            meta: c.meta,
          })),
          travellers: [{ firstName: user.name.split(' ')[0], lastName: user.name.split(' ').slice(1).join(' ') || 'Traveller' }],
          contactEmail: user.email,
          contactPhone: user.phone || '+919876543210',
          couponCode: discount > 0 ? couponCode : undefined,
        });
        targetBookingId = res.data.data._id;
      }

      if (!targetBookingId) {
        notify('No active booking or bundle items to pay for.', 'error');
        setProcessing(false);
        return;
      }

      const orderRes = await api.post('/payments/create-order', {
        bookingId: targetBookingId,
        gateway,
        paymentMethod: gateway.toUpperCase(),
      });
      const { orderId } = orderRes.data.data;

      if (simulateFail) {
        await api.post('/payments/fail', { orderId, reason: 'Simulated payment decline for verification.' });
        navigate(`/payment/failed?bookingId=${targetBookingId}`);
        return;
      }

      await api.post('/payments/verify', { orderId });
      clearCart();
      notify('Payment verified and booking confirmed!', 'success');
      navigate(`/payment/success/${targetBookingId}`);
    } catch (err: any) {
      notify(err.response?.data?.message || 'Payment processing error', 'error');
      navigate('/payment/failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Secure TRAVEXA Checkout</h1>
          <p className="text-xs text-slate-500">Encrypted gateway • Server-side HMAC verification • Zero raw card storage</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full">
          <Lock className="h-3.5 w-3.5" /> PCI-Safe Sandbox
        </span>
      </div>

      {!booking && cart.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center space-y-3">
          <p className="font-bold">Your Trip Bundle & Checkout Queue is empty.</p>
          <Link to="/" className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">Explore Flights, Hotels & Packages</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Items Summary */}
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
              <h2 className="font-bold text-base">
                {booking ? `Booking ${booking.bookingReference}` : `Multi-Component Trip Bundle (${cart.length} items)`}
              </h2>
              {booking
                ? booking.items?.map((it: any) => (
                    <div key={it._id} className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-3.5 flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-sm">{it.title}</div>
                        <div className="text-slate-500">{it.subtitle} • Travel: {it.travelDate}</div>
                      </div>
                      <div className="font-extrabold">{formatINR(it.totalPrice)}</div>
                    </div>
                  ))
                : cart.map((c) => (
                    <div key={c.id} className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-3.5 flex justify-between items-center text-xs">
                      <div>
                        <span className="uppercase font-bold text-orange-600 text-[10px]">{c.serviceType}</span>
                        <div className="font-bold text-sm">{c.title}</div>
                        <div className="text-slate-500">{c.subtitle} • Qty: {c.quantity}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-extrabold">{formatINR((c.unitPrice + c.taxes) * c.quantity)}</span>
                        <button type="button" onClick={() => removeFromCart(c.id)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
            </div>

            {/* Payment Method */}
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <h2 className="font-bold text-base flex items-center gap-2"><CreditCard className="h-5 w-5 text-blue-600" /> Choose Payment Method</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { id: 'razorpay', label: 'Razorpay (India)' },
                  { id: 'stripe', label: 'Stripe (Global)' },
                  { id: 'upi', label: 'UPI / GPay / PhonePe' },
                  { id: 'card', label: 'Credit / Debit Card' },
                  { id: 'netbanking', label: 'Net Banking' },
                  { id: 'wallet', label: 'Travel Wallets' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setGateway(m.id as any)}
                    className={`rounded-xl border p-3 text-xs font-bold text-left transition ${
                      gateway === m.id ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                TRAVEXA uses tokenized gateway orders and server-side HMAC validation. Raw card details & CVV are never stored.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 h-fit">
            <h2 className="font-bold text-base">Total Payable</h2>
            {!booking && (
              <div className="flex gap-2">
                <input value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="TRAVEXA10" className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
                <button type="button" onClick={applyCartCoupon} className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Apply</button>
              </div>
            )}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(booking ? booking.subtotal : cartSubtotal)}</span></div>
              <div className="flex justify-between"><span>Taxes & GST</span><span>{formatINR(booking ? booking.taxes : cartTaxes)}</span></div>
              {(booking?.discountAmount || discount) > 0 && (
                <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatINR(booking ? booking.discountAmount : discount)}</span></div>
              )}
              <div className="flex justify-between font-extrabold text-xl pt-2 border-t border-slate-100 dark:border-slate-800">
                <span>Grand Total</span>
                <span className="text-blue-700 dark:text-blue-400">{formatINR(booking ? booking.totalAmount : cartTotal)}</span>
              </div>
            </div>
            <button type="button" disabled={processing} onClick={() => handlePay(false)} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-lg disabled:opacity-50">
              {processing ? 'Verifying Payment...' : 'Pay Securely & Confirm'}
            </button>
            <button type="button" disabled={processing} onClick={() => handlePay(true)} className="w-full py-2 rounded-xl border border-red-300 text-red-600 text-xs font-semibold hover:bg-red-50">
              Test Payment Failure Flow
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const PaymentSuccessPage: React.FC = () => {
  const { bookingId } = useParams();
  const [details, setDetails] = useState<any>(null);

  useEffect(() => {
    if (bookingId) {
      api.get(`/bookings/${bookingId}`).then((res) => setDetails(res.data.data)).catch(() => {});
    }
  }, [bookingId]);

  const downloadPdf = async (type: 'ticket' | 'invoice') => {
    const res = await api.get(`/bookings/${bookingId}/pdf?type=${type}`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TRAVEXA-${type}-${details?.booking?.bookingReference || bookingId}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="rounded-3xl border border-emerald-200 dark:border-emerald-900 bg-white dark:bg-slate-900 p-8 text-center space-y-5 shadow-xl">
        <CheckCircle2 className="h-16 w-16 text-emerald-500 mx-auto" />
        <h1 className="font-display text-3xl font-extrabold">Booking Confirmed!</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Your payment has been verified. Reference ID: <strong className="text-blue-600">{details?.booking?.bookingReference || bookingId}</strong>
        </p>
        {details?.payment && (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-4 text-xs space-y-1">
            <div>Transaction ID: <strong>{details.payment.paymentId}</strong></div>
            <div>Amount Paid: <strong>{formatINR(details.payment.amount)}</strong> • Invoice: <strong>{details.booking?.invoiceNumber}</strong></div>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button type="button" onClick={() => downloadPdf('ticket')} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5">
            <Download className="h-4 w-4" /> Download E-Ticket / Voucher
          </button>
          <button type="button" onClick={() => downloadPdf('invoice')} className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5">
            <Download className="h-4 w-4" /> Download GST Invoice
          </button>
          <Link to={`/dashboard/bookings/${bookingId}`} className="px-5 py-2.5 rounded-xl bg-orange-500 text-white text-xs font-bold">
            View Booking Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export const PaymentFailedPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('bookingId');
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="rounded-3xl border border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 p-8 text-center space-y-4 shadow-xl">
        <XCircle className="h-16 w-16 text-red-500 mx-auto" />
        <h1 className="font-display text-3xl font-extrabold">Payment Failed or Declined</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Your booking was not confirmed and no funds were captured. You can retry checkout safely.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          {bookingId && (
            <Link to={`/payment?bookingId=${bookingId}`} className="px-5 py-2.5 rounded-xl bg-orange-500 text-white text-xs font-bold">
              Retry Payment
            </Link>
          )}
          <Link to="/support" className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
};
