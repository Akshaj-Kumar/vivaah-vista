import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Crown, Lock, Mail, User, Phone, KeyRound } from 'lucide-react';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'customer',
    city: '',
    state: '',
  });

  useEffect(() => {
    api.get('/auth/demo-accounts').then((res) => setDemoAccounts(res.data.accounts || [])).catch(() => {});
  }, []);

  const redirectByRole = (role) => {
    if (role === 'admin') navigate('/dashboard/admin');
    else if (role === 'vendor') navigate('/dashboard/vendor');
    else if (role === 'planner') navigate('/dashboard/planner');
    else navigate('/dashboard/customer');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      redirectByRole(user.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = async (acc) => {
    setError('');
    setSubmitting(true);
    try {
      const user = await login(acc.email, acc.password);
      redirectByRole(user.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 luxury-card rounded-2xl p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
          <div>
            <h1 className="font-editorial text-3xl font-bold text-[#4A0E1C]">
              {mode === 'login' ? 'Welcome Back' : 'Create Your VIVAAH VISTA Account'}
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Access your wedding planner studio, quotations, checklists, or vendor portal.
            </p>
          </div>
          <Crown className="w-8 h-8 text-[#D4AF37]" />
        </div>

        <div className="flex rounded-xl bg-[#F3EBD8] p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
              mode === 'login' ? 'bg-[#5B0E2D] text-white' : 'text-stone-700'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
              mode === 'register' ? 'bg-[#5B0E2D] text-white' : 'text-stone-700'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="text-xs font-semibold text-stone-600 block mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ananya Sharma"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-stone-600 block mb-1">Phone</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98100 00000"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600 block mb-1">Account Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="customer">Customer / Couple</option>
                    <option value="vendor">Wedding Vendor / Partner</option>
                    <option value="planner">Wedding Planner</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-semibold text-stone-600 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-600 block mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl gold-shimmer text-[#161412] font-bold text-sm cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In to Portal' : 'Create Account'}
          </button>
        </form>
      </div>

      {/* Transparent Demo Accounts Panel */}
      <div className="lg:col-span-5 luxury-gradient text-[#FAF6EE] rounded-2xl p-6 border border-[#D4AF37] space-y-4">
        <div className="flex items-center gap-2 text-[#D4AF37]">
          <KeyRound className="w-5 h-5" />
          <h2 className="font-editorial text-2xl font-bold">Demo Evaluation Portals</h2>
        </div>
        <p className="text-xs text-stone-300 leading-relaxed">
          Clearly labeled demo accounts for testing all four role-based dashboards (Customer, Admin Business Control, Vendor, and Wedding Planner).
        </p>

        <div className="space-y-3">
          {demoAccounts.map((acc) => (
            <button
              key={acc.email}
              onClick={() => quickDemoLogin(acc)}
              className="w-full text-left p-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-[#D4AF37]/40 transition cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#E7C96B]">{acc.label}</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-[#D4AF37] text-[#161412] font-bold">
                  One-Click Sign In
                </span>
              </div>
              <div className="text-xs text-stone-300 mt-1">
                {acc.email} • Password: {acc.password}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
