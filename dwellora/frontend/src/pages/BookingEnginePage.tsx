import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, CreditCard, MapPin, ShieldCheck, Upload } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

const TIME_SLOTS = [
  '08:30 AM - 10:30 AM',
  '10:30 AM - 12:30 PM',
  '12:30 PM - 02:30 PM',
  '03:00 PM - 05:00 PM',
  '05:30 PM - 07:30 PM',
  'Emergency Priority (Next 60 Mins)',
];

const PROPERTY_TYPES = [
  'Home',
  'Apartment',
  'Villa',
  'Office',
  'Shop',
  'Commercial property',
  'Society',
  'Event venue',
];

export const BookingEnginePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, selectedCity, selectedPinCode } = useAppStore();

  const initialServiceSlug = searchParams.get('service') || '';
  const initialEmergency = searchParams.get('emergency') === 'true';
  const initialProvider = searchParams.get('provider') || '';

  const [step, setStep] = useState(1);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [propertyType, setPropertyType] = useState('Home');
  const [addressLabel, setAddressLabel] = useState('Primary Address');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState(selectedCity);
  const [stateName, setStateName] = useState('Karnataka');
  const [pinCode, setPinCode] = useState(selectedPinCode);
  const [problemDescription, setProblemDescription] = useState('');
  const [mediaAttachments, setMediaAttachments] = useState<Array<{ url: string; type: 'image' | 'video' }>>([]);
  const [scheduledDate, setScheduledDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(initialEmergency ? TIME_SLOTS[5] : TIME_SLOTS[1]);
  const [isEmergency, setIsEmergency] = useState(initialEmergency);
  const [assignmentMode, setAssignmentMode] = useState<'automatic' | 'manual'>(initialProvider ? 'manual' : 'automatic');
  const [providerId, setProviderId] = useState(initialProvider);
  const [quantity, setQuantity] = useState(1);
  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'wallet' | 'cod' | 'razorpay'>('razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<{ bookingNumber: string; _id: string; pricingBreakdown: { finalAmount: number } } | null>(null);

  const { data: catData } = useQuery({
    queryKey: ['booking-categories'],
    queryFn: async () => (await api.get('/catalog/categories')).data,
  });

  const { data: svcData } = useQuery({
    queryKey: ['booking-services', selectedCategorySlug, city],
    queryFn: async () =>
      (await api.get('/catalog/services', { params: { category: selectedCategorySlug || undefined, city, limit: 100 } })).data,
  });

  useEffect(() => {
    if (initialServiceSlug && svcData?.services) {
      const match = svcData.services.find((s: { slug: string; categorySlug: string; _id: string }) => s.slug === initialServiceSlug);
      if (match) {
        setSelectedCategorySlug(match.categorySlug);
        setSelectedServiceId(match._id);
      }
    }
  }, [initialServiceSlug, svcData]);

  const selectedService = (svcData?.services || []).find((s: { _id: string }) => s._id === selectedServiceId);

  const { data: detailData } = useQuery({
    queryKey: ['booking-service-providers', selectedService?.slug, city],
    enabled: Boolean(selectedService?.slug),
    queryFn: async () => (await api.get(`/catalog/services/${selectedService.slug}`, { params: { city } })).data,
  });

  const { data: estimateData, refetch: refetchEstimate } = useQuery({
    queryKey: ['booking-estimate', selectedServiceId, quantity, isEmergency, couponCode],
    enabled: Boolean(selectedServiceId),
    queryFn: async () =>
      (
        await api.post('/bookings/estimate', {
          serviceId: selectedServiceId,
          quantity,
          isEmergency,
          couponCode: couponCode || undefined,
          userId: user?.id,
        })
      ).data,
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    if (!user) {
      setErrorMsg('Please log in to upload media files.');
      return;
    }
    const formData = new FormData();
    Array.from(e.target.files).forEach((f) => formData.append('files', f));
    try {
      const res = await api.post('/bookings/upload-media', formData);
      setMediaAttachments((prev) => [...prev, ...res.data.files]);
    } catch {
      setErrorMsg('File upload failed.');
    }
  };

  const handleConfirmBooking = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        serviceId: selectedServiceId,
        propertyType,
        address: {
          label: addressLabel,
          line1: line1 || 'Address provided at confirmation',
          city,
          state: stateName,
          pinCode,
        },
        problemDescription: problemDescription || `Standard request for ${selectedService?.name}`,
        mediaAttachments,
        scheduledDate,
        timeSlot,
        assignmentMode,
        providerId: assignmentMode === 'manual' ? providerId : undefined,
        quantity,
        isEmergency,
        couponCode: couponCode || undefined,
        paymentMethod,
      });

      const booking = res.data.booking;
      setConfirmedBooking(booking);
      setStep(12);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setErrorMsg(e.response?.data?.message || 'Booking failed. Please check all required fields.');
    } finally {
      setSubmitting(false);
    }
  };

  const est = estimateData?.estimate;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-[#C8A56A]">
          12-Step Guided Booking Engine
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white">
          Book a Trusted DWELLORA Service
        </h1>
        <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-[#C8A56A] h-full transition-all duration-300"
            style={{ width: `${Math.min(100, Math.round((step / 12) * 100))}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-semibold text-slate-500">
          <span>Step {step} of 12</span>
          <span>{city} • {pinCode}</span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">{errorMsg}</div>
      )}

      {confirmedBooking ? (
        <div className="rounded-3xl bg-white dark:bg-[#152236] border border-[#16A36A]/40 p-8 text-center space-y-5 shadow-lg">
          <CheckCircle2 className="w-14 h-14 text-[#16A36A] mx-auto" />
          <h2 className="text-2xl font-extrabold text-[#101B2B] dark:text-white">
            Booking Confirmed: {confirmedBooking.bookingNumber}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
            Your booking has been stored in MongoDB with GST invoice generated. Track status updates, approve any additional charges, or complete Razorpay payment inside your dashboard.
          </p>
          <div className="text-lg font-extrabold text-[#101B2B] dark:text-[#C8A56A]">
            Total Estimate: ₹{confirmedBooking.pricingBreakdown.finalAmount}
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/customer/bookings')}
              className="px-6 py-3 rounded-xl bg-[#101B2B] text-white font-bold text-sm cursor-pointer"
            >
              View & Track Booking
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-sm">
          {/* Step 1 & 2: Category & Specific Service */}
          {step <= 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Step 1 & 2: Select Category & Specific Service</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1.5">Service Category</label>
                  <select
                    value={selectedCategorySlug}
                    onChange={(e) => {
                      setSelectedCategorySlug(e.target.value);
                      setSelectedServiceId('');
                    }}
                    className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  >
                    <option value="">All Categories</option>
                    {(catData?.categories || []).map((c: { _id: string; code: string; name: string; slug: string }) => (
                      <option key={c._id} value={c.slug}>
                        {c.code}. {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1.5">Specific Service</label>
                  <select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  >
                    <option value="">Select a service...</option>
                    {(svcData?.services || []).map((s: { _id: string; name: string; basePriceINR: number | null }) => (
                      <option key={s._id} value={s._id}>
                        {s.name} {s.basePriceINR !== null ? `(₹${s.basePriceINR})` : '(Inspection / Quote)'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isEmergency}
                    onChange={(e) => setIsEmergency(e.target.checked)}
                    className="accent-red-600"
                  />
                  <AlertTriangle className="w-4 h-4 text-red-500" /> Urgent / Emergency Service Request
                </label>

                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold">Units / Rooms / Hours:</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-20 p-2 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!selectedServiceId}
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-xl bg-[#101B2B] text-white text-sm font-bold disabled:opacity-40 cursor-pointer"
                >
                  Continue to Address →
                </button>
              </div>
            </div>
          )}

          {/* Step 3, 4, 5: Location, Problem & Media */}
          {step >= 3 && step <= 5 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Steps 3–5: Property Address, Problem Details & Media</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Property Type</label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  >
                    {PROPERTY_TYPES.map((pt) => (
                      <option key={pt} value={pt}>{pt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Address Label</label>
                  <input
                    type="text"
                    value={addressLabel}
                    onChange={(e) => setAddressLabel(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">Complete Street Address / Flat / Building</label>
                  <input
                    type="text"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="e.g. Flat 402, Prestige Palms, 4th Block"
                    className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">PIN Code</label>
                  <input
                    type="text"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Describe Problem or Requirements</label>
                <textarea
                  rows={3}
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  placeholder="Describe the issue, access instructions, or material requirements..."
                  className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">Upload Photos or Videos (Optional)</label>
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-400 cursor-pointer text-xs font-semibold">
                  <Upload className="w-4 h-4 text-[#C8A56A]" /> Choose Images/Videos
                  <input type="file" multiple accept="image/*,video/*" onChange={handleFileUpload} className="hidden" />
                </label>
                {mediaAttachments.length > 0 && (
                  <p className="text-xs text-[#16A36A] mt-2">{mediaAttachments.length} attachment(s) uploaded.</p>
                )}
              </div>

              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(1)} className="px-5 py-2.5 rounded-xl border text-sm font-semibold cursor-pointer">
                  ← Back
                </button>
                <button type="button" onClick={() => setStep(6)} className="px-6 py-3 rounded-xl bg-[#101B2B] text-white text-sm font-bold cursor-pointer">
                  Continue to Schedule & Expert →
                </button>
              </div>
            </div>
          )}

          {/* Step 6, 7, 8: Date, Slot, Professional */}
          {step >= 6 && step <= 8 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Steps 6–8: Appointment Date, Time Slot & Professional</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Appointment Date</label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Time Slot</label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  >
                    {TIME_SLOTS.map((ts) => (
                      <option key={ts} value={ts}>{ts}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-bold">Professional Assignment</label>
                <div className="flex gap-4 text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={assignmentMode === 'automatic'}
                      onChange={() => setAssignmentMode('automatic')}
                    />
                    Automatic Best-Rated Assignment
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={assignmentMode === 'manual'}
                      onChange={() => setAssignmentMode('manual')}
                    />
                    Choose Professional Manually
                  </label>
                </div>

                {assignmentMode === 'manual' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {(detailData?.providers || []).map((p: { _id: string; businessName: string; ratingAverage: number; isSampleData?: boolean }) => (
                      <button
                        key={p._id}
                        type="button"
                        onClick={() => setProviderId(p._id)}
                        className={`p-3.5 rounded-xl border text-left text-xs cursor-pointer ${
                          providerId === p._id ? 'border-[#C8A56A] bg-[#C8A56A]/10' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="font-bold text-sm">{p.businessName}</div>
                        <div className="text-slate-500 mt-1">★ {p.ratingAverage || 4.8} {p.isSampleData ? '• Sample Profile' : ''}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(3)} className="px-5 py-2.5 rounded-xl border text-sm font-semibold cursor-pointer">
                  ← Back
                </button>
                <button type="button" onClick={() => setStep(9)} className="px-6 py-3 rounded-xl bg-[#101B2B] text-white text-sm font-bold cursor-pointer">
                  Continue to Price Estimate & Payment →
                </button>
              </div>
            </div>
          )}

          {/* Step 9, 10, 11, 12: Price Estimate, Coupon, Payment Method, Confirm */}
          {step >= 9 && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold">Steps 9–12: Price Estimate, Coupon & Payment Method</h2>

              {est && (
                <div className="rounded-2xl bg-[#F5F6F8] dark:bg-[#101B2B] p-5 space-y-2 text-sm">
                  <div className="flex justify-between"><span>Base / Inspection Fee</span><span>₹{est.basePrice}</span></div>
                  {est.emergencyFee > 0 && <div className="flex justify-between text-red-600"><span>Emergency Priority Fee</span><span>₹{est.emergencyFee}</span></div>}
                  <div className="flex justify-between"><span>Platform Charges</span><span>₹{est.platformCharges}</span></div>
                  <div className="flex justify-between"><span>Applicable GST Taxes</span><span>₹{est.applicableTaxes}</span></div>
                  {est.discountAmount > 0 && (
                    <div className="flex justify-between text-[#16A36A] font-bold"><span>Coupon Discount</span><span>-₹{est.discountAmount}</span></div>
                  )}
                  <div className="pt-2 border-t border-slate-300 dark:border-slate-700 flex justify-between text-lg font-extrabold">
                    <span>Estimated Total</span>
                    <span>₹{est.finalAmount}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#16A36A]" /> Any additional labour or material costs require your approval before billing.
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon (e.g. DWELLORA15)"
                  className="flex-1 p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={() => refetchEstimate()}
                  className="px-5 py-3 rounded-xl bg-[#C8A56A] text-[#101B2B] font-bold text-sm cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {est?.couponMessage && <p className="text-xs font-semibold text-[#16A36A]">{est.couponMessage}</p>}

              <div className="space-y-2">
                <label className="block text-xs font-bold">Choose Payment Method</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-semibold">
                  {[
                    { id: 'razorpay', label: 'Razorpay (UPI / Cards / NetBanking)' },
                    { id: 'upi', label: 'UPI Intent / QR' },
                    { id: 'card', label: 'Credit / Debit Card' },
                    { id: 'netbanking', label: 'Net Banking' },
                    { id: 'wallet', label: 'DWELLORA Wallet' },
                    { id: 'cod', label: 'Cash on Delivery (Where Permitted)' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                      className={`p-3 rounded-xl border text-left flex items-center gap-2 cursor-pointer ${
                        paymentMethod === pm.id ? 'border-[#C8A56A] bg-[#C8A56A]/15' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-[#C8A56A] shrink-0" />
                      <span>{pm.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(6)} className="px-5 py-2.5 rounded-xl border text-sm font-semibold cursor-pointer">
                  ← Back
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmBooking}
                  className="px-7 py-3.5 rounded-2xl bg-[#16A36A] hover:bg-emerald-700 text-white text-sm font-extrabold cursor-pointer shadow-lg"
                >
                  {submitting ? 'Confirming Booking...' : 'Confirm & Book Now'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
