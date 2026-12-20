import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BadgeCheck, CheckCircle2, Clock, FileText, MapPin, ShieldCheck, Star } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { selectedCity, user } = useAppStore();
  const [quoteTitle, setQuoteTitle] = useState('');
  const [quoteRequirements, setQuoteRequirements] = useState('');
  const [areaSqft, setAreaSqft] = useState('');
  const [quoteMsg, setQuoteMsg] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['service-detail', slug, selectedCity],
    queryFn: async () => (await api.get(`/catalog/services/${slug}`, { params: { city: selectedCity } })).data,
  });

  if (isLoading) {
    return <div className="max-w-5xl mx-auto p-8 text-center">Loading service details...</div>;
  }

  const svc = data?.service;
  if (!svc) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center space-y-4">
        <h1 className="text-2xl font-bold">Service Not Found</h1>
        <Link to="/services" className="text-[#C8A56A] font-semibold underline">
          Return to Services Marketplace
        </Link>
      </div>
    );
  }

  const handleRequestQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.post('/bookings/quotations', {
        serviceId: svc._id,
        city: selectedCity,
        projectTitle: quoteTitle,
        requirements: quoteRequirements,
        areaSqft: areaSqft ? Number(areaSqft) : undefined,
      });
      setQuoteMsg(`Quotation request ${res.data.quotation.quotationNumber} submitted! Providers in ${selectedCity} can now send itemized offers.`);
      setQuoteTitle('');
      setQuoteRequirements('');
    } catch {
      setQuoteMsg('Unable to submit quotation request.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <img src={svc.imageUrl} alt={svc.name} className="w-full h-64 object-cover" />
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link to={`/services/${svc.categorySlug}`} className="px-3 py-1 rounded-full bg-[#F5F6F8] dark:bg-slate-800 font-bold">
                  {svc.categoryId?.name}
                </Link>
                <span className="px-3 py-1 rounded-full bg-[#16A36A]/15 text-[#16A36A] font-bold flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {data.availableInSelectedCity ? `Available in ${selectedCity}` : `Check availability in ${selectedCity}`}
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 font-bold flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-500" /> {svc.ratingAverage || 4.8}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101B2B] dark:text-white">{svc.name}</h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">{svc.description}</p>

              {svc.psaraComplianceRequired && (
                <div className="p-4 rounded-2xl bg-[#101B2B] text-white text-xs flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#C8A56A] shrink-0" />
                  <span>
                    All security deployments comply with Indian laws including PSARA licensing, police verification, and valid arms licenses where applicable.
                  </span>
                </div>
              )}

              <div className="pt-4 space-y-3">
                <h2 className="font-bold text-base">Service Standard Checklist</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(svc.checklist || []).map((item: string) => (
                    <div key={item} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Available Professionals in City */}
          <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-extrabold">Professionals Serving {selectedCity}</h2>
            {(data.providers || []).length === 0 ? (
              <p className="text-sm text-slate-500">No professionals currently active in {selectedCity} for this category.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data.providers.map((p: {
                  _id: string;
                  businessName: string;
                  experienceYears: number;
                  ratingAverage: number;
                  verificationStatus: string;
                  backgroundChecked: boolean;
                  isSampleData?: boolean;
                }) => (
                  <div key={p._id} className="p-4 rounded-2xl bg-[#F5F6F8] dark:bg-[#101B2B] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-bold text-sm">{p.businessName}</div>
                      {p.verificationStatus === 'verified' && p.backgroundChecked ? (
                        <span className="text-[10px] font-bold text-[#16A36A] flex items-center gap-1">
                          <BadgeCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-amber-600">
                          {p.isSampleData ? 'Sample Profile' : 'Pending Review'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      {p.experienceYears} yrs exp • ★ {p.ratingAverage || 4.8}
                    </div>
                    <Link
                      to={`/book?service=${svc.slug}&provider=${p._id}`}
                      className="inline-block text-xs font-bold text-[#C8A56A] hover:underline"
                    >
                      Select this professional →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Pricing & Action Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm sticky top-24">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase text-[#C8A56A]">
                Pricing Mode: {svc.pricingModel.replace(/_/g, ' ')}
              </div>
              {svc.basePriceINR !== null ? (
                <div className="text-3xl font-extrabold text-[#101B2B] dark:text-white">
                  ₹{svc.basePriceINR} <span className="text-sm font-normal text-slate-400">/ {svc.unitLabel}</span>
                </div>
              ) : (
                <div className="text-xl font-extrabold text-[#101B2B] dark:text-white">
                  Inspection & Custom Quotation
                </div>
              )}
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Est. duration: {svc.estimatedDurationMinutes} mins
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F5F6F8] dark:bg-[#101B2B] text-xs space-y-1.5">
              <div className="font-bold">Transparent Billing Formula:</div>
              <div className="text-slate-500 dark:text-slate-400">
                Base + Labour + Material + Approved Add-ons + GST ({svc.taxRatePercent}%) + Platform ({svc.platformChargePercent}%) − Discounts
              </div>
            </div>

            <Link
              to={`/book?service=${svc.slug}`}
              className="w-full py-3.5 rounded-2xl bg-[#101B2B] hover:bg-[#1A2B44] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              Proceed to 12-Step Booking <ArrowRight className="w-4 h-4 text-[#C8A56A]" />
            </Link>

            {(svc.requiresCustomQuotation || svc.requiresInspection) && (
              <form onSubmit={handleRequestQuotation} className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <FileText className="w-4 h-4 text-[#C8A56A]" /> Request Custom Quotation
                </div>
                <input
                  type="text"
                  required
                  value={quoteTitle}
                  onChange={(e) => setQuoteTitle(e.target.value)}
                  placeholder="Project title (e.g. 3BHK Interior Painting)"
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700"
                />
                <input
                  type="number"
                  value={areaSqft}
                  onChange={(e) => setAreaSqft(e.target.value)}
                  placeholder="Approx area in sq.ft (optional)"
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700"
                />
                <textarea
                  required
                  rows={3}
                  value={quoteRequirements}
                  onChange={(e) => setQuoteRequirements(e.target.value)}
                  placeholder="Describe scope, rooms, or contract duration..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#C8A56A] text-[#101B2B] font-bold text-xs cursor-pointer"
                >
                  Submit Quotation Request
                </button>
                {quoteMsg && <p className="text-xs text-[#16A36A] font-medium">{quoteMsg}</p>}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
