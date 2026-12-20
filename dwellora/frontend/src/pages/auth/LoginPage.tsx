import React, { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAppStore } from '../../store/useAppStore';

export const LoginPage: React.FC<{ adminMode?: boolean }> = ({ adminMode = false }) => {
  const navigate = useNavigate();
  const { setUser } = useAppStore();
  const [emailOrMobile, setEmailOrMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        emailOrMobile,
        password,
        expectedRole: adminMode ? 'admin' : undefined,
      });
      localStorage.setItem('dwellora_access_token', res.data.accessToken);
      localStorage.setItem('dwellora_refresh_token', res.data.refreshToken);
      setUser(res.data.user);

      const role = res.data.user.role;
      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'provider') navigate('/provider/dashboard');
      else if (role === 'agency') navigate('/agency/dashboard');
      else if (role === 'corporate') navigate('/corporate-solutions');
      else navigate('/customer/dashboard');
    } catch (err: unknown) {
      const eObj = err as { response?: { data?: { message?: string } } };
      setError(eObj.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-6">
        <div className="space-y-1 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#101B2B] text-[#C8A56A] flex items-center justify-center mx-auto mb-3">
            {adminMode ? <ShieldCheck className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </div>
          <h1 className="text-2xl font-extrabold">{adminMode ? 'Super Admin Login' : 'Welcome Back to DWELLORA'}</h1>
          <p className="text-xs text-slate-500">
            {adminMode ? 'Restricted operational command center' : 'Sign in as Customer, Provider, Agency, or Corporate Client'}
          </p>
        </div>

        {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Email or Mobile Number</label>
            <input
              type="text"
              required
              value={emailOrMobile}
              onChange={(e) => setEmailOrMobile(e.target.value)}
              placeholder="name@domain.com or +91..."
              className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#101B2B] hover:bg-[#1A2B44] text-white font-bold text-sm cursor-pointer"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {!adminMode && (
          <div className="text-center text-xs space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <p className="text-slate-500">
              New to DWELLORA?{' '}
              <Link to="/register" className="font-bold text-[#C8A56A] hover:underline">
                Create Customer Account
              </Link>
            </p>
            <div className="flex justify-center gap-4 text-[11px] font-semibold text-slate-500">
              <Link to="/provider/register" className="hover:text-[#C8A56A]">Provider Onboarding</Link>
              <Link to="/agency/register" className="hover:text-[#C8A56A]">Security Agency Portal</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
