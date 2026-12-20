import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Lock, Mail, Phone, UserCheck, ShieldCheck, Headphones, Send, HelpCircle, FileText, MapPin } from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';
import { TravexaLogo } from '../components/TravexaLogo';

// ==================== LOGIN ====================
export const LoginPage: React.FC<{ isAdminPortal?: boolean }> = ({ isAdminPortal = false }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setAuth, notify } = useAppStore();

  const [identifier, setIdentifier] = useState(isAdminPortal ? 'admin@travexa.travel' : '');
  const [password, setPassword] = useState(isAdminPortal ? 'Password123!' : '');
  const [loading, setLoading] = useState(false);

  const redirect = searchParams.get('redirect') || (isAdminPortal ? '/admin/dashboard' : '/dashboard');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { identifier, password });
      setAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
      notify(`Welcome back, ${data.data.user.name}!`, 'success');
      if (data.data.user.role === 'travel_partner') navigate('/partner/dashboard');
      else if (['super_admin', 'admin', 'booking_manager', 'finance_manager'].includes(data.data.user.role)) navigate('/admin/dashboard');
      else navigate(redirect);
    } catch (err: any) {
      notify(err.response?.data?.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleDemo = async () => {
    try {
      const { data } = await api.post('/auth/google', {
        email: 'customer@travexa.travel',
        name: 'Aarav Sharma',
        googleId: 'google_demo_oauth_01',
      });
      setAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
      notify('Signed in with Google Authentication!', 'success');
      navigate(redirect);
    } catch {
      notify('Google authentication failed.', 'error');
    }
  };

  const fillDemo = (email: string) => {
    setIdentifier(email);
    setPassword('Password123!');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center"><TravexaLogo size="md" /></div>
          <h1 className="font-display text-2xl font-extrabold">
            {isAdminPortal ? 'TRAVEXA Admin Control Login' : 'Sign In to TRAVEXA'}
          </h1>
          <p className="text-xs text-slate-500">Your World. Your Journey. One Platform.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-semibold block mb-1">Email or Mobile Number</label>
            <input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold">Password</label>
              <Link to="/forgot-password" className="text-xs text-blue-600 font-semibold hover:underline">Forgot password?</Link>
            </div>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0A192F] to-[#1D4ED8] text-white font-bold text-sm shadow-lg disabled:opacity-50">
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {!isAdminPortal && (
          <button type="button" onClick={handleGoogleDemo} className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2">
            Continue with Google
          </button>
        )}

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5 space-y-2 border border-slate-200 dark:border-slate-700">
          <div className="text-[11px] font-bold uppercase text-slate-500">Demo Evaluation Accounts (Password: Password123!)</div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => fillDemo('customer@travexa.travel')} className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold">Customer</button>
            <button type="button" onClick={() => fillDemo('partner@travexa.travel')} className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold">Partner</button>
            <button type="button" onClick={() => fillDemo('admin@travexa.travel')} className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold">Super Admin</button>
          </div>
        </div>

        {!isAdminPortal && (
          <p className="text-center text-xs text-slate-500">
            New to TRAVEXA? <Link to="/register" className="text-orange-600 font-bold hover:underline">Create an account</Link>
          </p>
        )}
      </div>
    </div>
  );
};

// ==================== REGISTER ====================
export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth, notify } = useAppStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otpPreview, setOtpPreview] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [step, setStep] = useState<'form' | 'otp'>('form');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/register', { name, email, phone, password });
      setAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
      if (data.data.devOtpPreview) {
        setOtpPreview(data.data.devOtpPreview);
        setStep('otp');
        notify('Account created! Verify OTP (preview shown below in dev mode).', 'success');
      } else {
        notify('Registration successful!', 'success');
        navigate('/dashboard');
      }
    } catch (err: any) {
      notify(err.response?.data?.message || 'Registration failed', 'error');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/verify-otp', { email, otp: otpInput });
      notify('OTP verified! Welcome to TRAVEXA.', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      notify(err.response?.data?.message || 'Invalid OTP', 'error');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center"><TravexaLogo size="md" /></div>
          <h1 className="font-display text-2xl font-extrabold">Create Your TRAVEXA Account</h1>
          <p className="text-xs text-slate-500">Manage bookings, saved travellers, e-tickets & wishlists in one place</p>
        </div>

        {step === 'form' ? (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold block mb-1">Full Name *</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Aarav Sharma" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Email Address *</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="aarav@example.com" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Mobile Number</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 9876543210" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Password (6+ chars) *</label>
              <input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-lg">
              Register & Send OTP
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/50 p-3 text-xs text-blue-800 dark:text-blue-200">
              Dev Mode OTP Preview: <strong>{otpPreview}</strong>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Enter 6-Digit OTP</label>
              <input required value={otpInput} onChange={(e) => setOtpInput(e.target.value)} placeholder="123456" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold text-sm">Verify OTP & Continue</button>
            <button type="button" onClick={() => navigate('/dashboard')} className="w-full text-xs text-slate-500 hover:underline">Skip for now</button>
          </form>
        )}

        <p className="text-center text-xs text-slate-500">
          Already have an account? <Link to="/login" className="text-blue-600 font-bold hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

// ==================== FORGOT PASSWORD ====================
export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { notify } = useAppStore();
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devToken, setDevToken] = useState('');
  const [step, setStep] = useState<'request' | 'reset'>('request');

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await api.post('/auth/forgot-password', { email });
    if (data.data?.devResetToken) setDevToken(data.data.devResetToken);
    setStep('reset');
    notify('Reset token generated.', 'info');
  };

  const completeReset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/reset-password', { email, resetToken, newPassword });
      notify('Password reset successful! Please sign in.', 'success');
      navigate('/login');
    } catch (err: any) {
      notify(err.response?.data?.message || 'Reset failed', 'error');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-5 shadow-xl">
        <h1 className="font-display text-2xl font-extrabold">Reset Your Password</h1>
        {step === 'request' ? (
          <form onSubmit={requestReset} className="space-y-4">
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Registered email address" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold text-sm">Send Reset Token</button>
          </form>
        ) : (
          <form onSubmit={completeReset} className="space-y-4">
            {devToken && <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">Dev Token: <code>{devToken}</code></div>}
            <input required value={resetToken} onChange={(e) => setResetToken(e.target.value)} placeholder="Reset token" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            <input required minLength={6} type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (6+ chars)" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
            <button type="submit" className="w-full py-3 rounded-xl bg-orange-500 text-white font-bold text-sm">Update Password</button>
          </form>
        )}
      </div>
    </div>
  );
};

// ==================== CUSTOMER SUPPORT & LIVE CHAT ====================
export const CustomerSupportPage: React.FC = () => {
  const { user, notify } = useAppStore();
  const [tickets, setTickets] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Booking Assistance');
  const [bookingRef, setBookingRef] = useState('');
  const [description, setDescription] = useState('');

  // Live Socket.IO Chat
  const [chatMsgs, setChatMsgs] = useState<Array<{ sender: string; text: string; timestamp?: string }>>([
    { sender: 'TRAVEXA Live Desk', text: 'Connected to TRAVEXA Support Room. Send a message or create a ticket below.' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [socketRef, setSocketRef] = useState<any>(null);

  useEffect(() => {
    if (user) {
      api.get('/support/tickets').then((res) => setTickets(res.data.data || [])).catch(() => {});
    }
    api.get('/catalog/home').then((res) => {
      // fetch FAQs via public endpoint or static fallback
    }).catch(() => {});

    const s = io({ path: '/socket.io', reconnectionAttempts: 2, timeout: 4000 });
    s.emit('join_support', 'travexa-public-desk');
    s.on('support_message', (msg: any) => {
      setChatMsgs((prev) => [...prev, msg]);
    });
    setSocketRef(s);
    return () => {
      s.disconnect();
    };
  }, [user]);

  const sendLiveChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !socketRef) return;
    socketRef.emit('support_message', {
      roomId: 'travexa-public-desk',
      sender: user?.name || 'Guest Traveller',
      text: chatInput.trim(),
    });
    setChatInput('');
  };

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/support/tickets', {
        name: user?.name || 'Guest Traveller',
        email: user?.email || 'guest@travexa.travel',
        category,
        bookingReference: bookingRef || undefined,
        subject,
        description,
      });
      setTickets([data.data, ...tickets]);
      setSubject('');
      setDescription('');
      notify(`Support Ticket ${data.data.ticketNumber} created!`, 'success');
    } catch {
      notify('Could not create ticket.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl travexa-gradient text-white p-6 sm:p-10 space-y-2">
        <h1 className="font-display text-3xl font-extrabold flex items-center gap-2"><Headphones className="h-7 w-7 text-orange-400" /> 24×7 Customer Support & Assistance</h1>
        <p className="text-sm text-blue-100">Booking assistance, cancellations, refunds, complaint registration, live chat & ticket tracking.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Ticket */}
        <form onSubmit={createTicket} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="font-bold text-lg">Raise a Support Ticket</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
              <option>Booking Assistance</option>
              <option>Cancellation</option>
              <option>Refund</option>
              <option>Complaint</option>
              <option>Technical</option>
              <option>Partner Inquiry</option>
            </select>
            <input value={bookingRef} onChange={(e) => setBookingRef(e.target.value)} placeholder="Booking Ref (e.g. TVX-...)" className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
          </div>
          <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject *" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
          <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe how we can assist you..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm">Submit Support Ticket</button>
        </form>

        {/* Live Socket.IO Chat */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between h-[360px]">
          <div className="font-bold text-lg pb-2 border-b border-slate-100 dark:border-slate-800">Real-Time Live Support Chat</div>
          <div className="flex-1 overflow-y-auto py-3 space-y-2">
            {chatMsgs.map((m, idx) => (
              <div key={idx} className="rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
                <strong className="text-blue-600">{m.sender}: </strong>
                <span>{m.text}</span>
              </div>
            ))}
          </div>
          <form onSubmit={sendLiveChat} className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Message live desk..." className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1"><Send className="h-3.5 w-3.5" /> Send</button>
          </form>
        </div>
      </div>

      {/* User Ticket History */}
      {tickets.length > 0 && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
          <h2 className="font-bold text-lg">Your Support Tickets</h2>
          <div className="space-y-2">
            {tickets.map((t) => (
              <div key={t._id} className="rounded-2xl border border-slate-100 dark:border-slate-800 p-4 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <div className="text-xs font-bold text-blue-600">{t.ticketNumber} • {t.category}</div>
                  <div className="font-bold text-sm">{t.subject}</div>
                  <div className="text-xs text-slate-500">{t.description}</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold uppercase">{t.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQs */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="font-bold text-lg flex items-center gap-2"><HelpCircle className="h-5 w-5 text-blue-600" /> Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1">
            <div className="font-bold text-sm">How do I download my e-ticket or GST invoice?</div>
            <p className="text-slate-600 dark:text-slate-400">Open My Bookings → Click any confirmed booking → Download PDF E-Ticket or GST Tax Invoice.</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1">
            <div className="font-bold text-sm">Can I combine flights, hotels & airport cabs in one booking?</div>
            <p className="text-slate-600 dark:text-slate-400">Yes! Click "Add to Trip Bundle" on any service and complete a single unified checkout while preserving separate supplier confirmation IDs.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== ABOUT, CONTACT & LEGAL ====================
export const AboutPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
    <div className="rounded-3xl travexa-gradient text-white p-8 sm:p-12 space-y-3">
      <TravexaLogo variant="light" size="lg" />
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold pt-2">About TRAVEXA</h1>
      <p className="text-blue-100 text-base max-w-2xl">
        "Your World. Your Journey. One Platform." TRAVEXA unites domestic and international travel discovery, multi-service booking, custom itinerary planning, and partner operations in one enterprise-grade ecosystem.
      </p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
        <h3 className="font-bold text-lg">Unified Ecosystem</h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">13 interconnected travel modules — Flights, Hotels, Trains, Buses, Cabs, Holidays, Trip Planner, Cruises, Activities, Insurance & Visa Assistance.</p>
      </div>
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
        <h3 className="font-bold text-lg">Transparent Partner Network</h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">Every travel supplier undergoes document verification and Admin approval before services become publicly bookable.</p>
      </div>
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
        <h3 className="font-bold text-lg">Honest Disclosure</h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">TRAVEXA acts strictly as a digital travel intermediary and never claims to be an airline, railway operator, hotelier, or government authority.</p>
      </div>
    </div>
  </div>
);

export const ContactPage: React.FC = () => {
  const { notify } = useAppStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/support/tickets', {
      name,
      email,
      category: 'General',
      subject: `Contact Inquiry from ${name}`,
      description: message,
    });
    notify('Message sent! Our support team will reply via email.', 'success');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="space-y-4">
        <h1 className="font-display text-3xl font-extrabold">Contact TRAVEXA</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">Reach our customer assistance desk, corporate travel team, or partner onboarding specialists.</p>
        <div className="space-y-3 text-sm pt-2">
          <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-orange-500" /> concierge@travexa.travel</div>
          <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-orange-500" /> +91 1800-555-8728 (Toll Free)</div>
          <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-orange-500" /> TRAVEXA Tower, Indiranagar, Bengaluru 560038</div>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-sm">
        <h2 className="font-bold text-lg">Send a Message</h2>
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
        <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
        <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm">Send Message</button>
      </form>
    </div>
  );
};

export const LegalPage: React.FC = () => {
  const { type } = useParams();
  const titles: Record<string, string> = {
    terms: 'Terms and Conditions',
    privacy: 'Privacy Policy',
    'cancellation-policy': 'Cancellation Policy',
    'refund-policy': 'Refund Policy',
    'booking-terms': 'Booking Terms & Supplier Conditions',
    cookies: 'Cookie Policy',
    'partner-agreement': 'Travel Partner Agreement',
  };
  const title = titles[type || 'terms'] || 'Legal & Compliance Policy';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center gap-2 text-orange-600 text-xs font-bold uppercase"><FileText className="h-4 w-4" /> TRAVEXA Legal & Compliance</div>
      <h1 className="font-display text-3xl font-extrabold">{title}</h1>
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p><strong>1. Intermediary Role:</strong> TRAVEXA Technologies Pvt. Ltd. operates as an all-in-one online travel booking and itinerary management platform. TRAVEXA is not an airline, Indian Railways operator, hotel owner, or licensed insurance underwriter unless explicitly stated.</p>
        <p><strong>2. GST & Tax Compliance:</strong> Applicable GST (CGST/SGST/IGST) and service fees are itemized clearly prior to payment confirmation and on downloadable GST invoices.</p>
        <p><strong>3. Payments & Data Security:</strong> TRAVEXA processes payments through PCI-compliant gateways (Razorpay & Stripe) and never stores raw card numbers or CVV codes in our database.</p>
        <p><strong>4. Cancellations & Refunds:</strong> Supplier-specific cancellation charges apply. Eligible refunds are tracked transparently through your Customer Dashboard and processed back to the original payment method.</p>
        <p><strong>5. Visa & Insurance Disclosures:</strong> Visa assistance is strictly informational and administrative; official approvals belong solely to sovereign embassies. Insurance policies are underwritten by authorized partner insurers.</p>
      </div>
    </div>
  );
};
