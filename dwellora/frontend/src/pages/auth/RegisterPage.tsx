import React, { useState } from 'react';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAppStore } from '../../store/useAppStore';

export const RegisterPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setUser } = useAppStore();

  const [role, setRole] = useState<'customer' | 'corporate'>(
    searchParams.get('role') === 'corporate' ? 'corporate' : 'customer'
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [pinCode, setPinCode] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [referralCodeUsed, setReferralCodeUsed] = useState('');

  const [otpStep, setOtpStep] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register', {
        fullName,
        email,
        mobile,
        password,
        address,
        city,
        pinCode,
        role,
        companyName: role === 'corporate' ? companyName : undefined,
        gstNumber: role === 'corporate' ? gstNumber : undefined,
        referralCodeUsed: referralCodeUsed || undefined,
      });
      localStorage.setItem('dwellora_access_token', res.data.accessToken);
      localStorage.setItem('dwellora_refresh_token', res.data.refreshToken);
      setUser(res.data.user);
      if (res.data.otpDelivery?.devOtpPreview) {
        setDevOtpHint(res.data.otpDelivery.devOtpPreview);
      }
      setOtpStep(true);
    } catch (err: unknown) {
      const eObj = err as { response?: { data?: { message?: string } } };
      setError(eObj.response?.data?.message || 'Registration failed.');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/otp/verify', { otp: otpInput });
      navigate(role === 'corporate' ? '/corporate-solutions' : '/customer/dashboard');
    } catch (err: unknown) {
      const eObj = err as { response?: { data?: { message?: string } } };
      setError(eObj.response?.data?.message || 'Invalid OTP.');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-6">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-2xl bg-[#101B2B] text-[#C8A56A] flex items-center justify-center mx-auto mb-3">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold">Create Your DWELLORA Account</h1>
          <p className="text-xs text-slate-500">Customer & Corporate registration with OTP verification</p>
        </div>

        {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}

        {!otpStep ? (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="flex gap-2 p-1 rounded-xl bg-[#F5F6F8] dark:bg-slate-800">
              {(['customer', 'corporate'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                    role === r ? 'bg-[#101B2B] text-white' : 'text-slate-500'
                  }`}
                >
                  {r === 'customer' ? 'Home / Customer' : 'Corporate / Society'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <input
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="Mobile (+9198...)"
                className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 8 chars)"
                className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              {role === 'corporate' && (
                <>
                  <input
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Company / Society Name"
                    className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                  <input
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    placeholder="GST Number (Optional)"
                    className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </>
              )}
              <input
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Full Address"
                className="sm:col-span-2 p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <input
                required
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="PIN Code"
                className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <input
                value={referralCodeUsed}
                onChange={(e) => setReferralCodeUsed(e.target.value)}
                placeholder="Referral Code (Optional)"
                className="sm:col-span-2 p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm uppercase"
              />
            </div>

            <button type="submit" className="w-full py-3.5 rounded-xl bg-[#C8A56A] text-[#101B2B] font-extrabold text-sm cursor-pointer">
              Register & Send OTP
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#16A36A] mx-auto" />
            <h2 className="font-bold text-lg">Verify Mobile OTP</h2>
            <p className="text-xs text-slate-500">Enter the 6-digit verification code sent to {mobile}</p>
            {devOtpHint && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                SMS Gateway not configured in dev mode. Development OTP: <strong>{devOtpHint}</strong>
              </div>
            )}
            <input
              required
              maxLength={6}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="6-digit OTP"
              className="w-48 mx-auto block text-center tracking-widest font-mono text-lg p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-300"
            />
            <div className="flex gap-3 justify-center">
              <button type="submit" className="px-6 py-3 rounded-xl bg-[#16A36A] text-white font-bold text-sm cursor-pointer">
                Verify & Continue
              </button>
              <button
                type="button"
                onClick={() => navigate('/customer/dashboard')}
                className="px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer"
              >
                Skip for Now
              </button>
            </div>
          </form>
        )}

        <p className="text-center text-xs text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-[#C8A56A] hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};
