import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Filter, Search, ShieldCheck, Star } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CategoryIcon } from '../components/CategoryIcon';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export const ServicesPage: React.FC = () => {
  const { category } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { selectedCity } = useAppStore();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [emergencyOnly, setEmergencyOnly] = useState(searchParams.get('emergency') === 'true');
  const [page, setPage] = useState(1);

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/catalog/categories')).data,
  });

  const { data: svcData, isLoading } = useQuery({
    queryKey: ['services', category, searchParams.get('search'), selectedCity, emergencyOnly, page],
    queryFn: async () =>
      (
        await api.get('/catalog/services', {
          params: {
            category: category || undefined,
            city: selectedCity,
            search: searchParams.get('search') || undefined,
            emergency: emergencyOnly || undefined,
            page,
            limit: 24,
          },
        })
      ).data,
  });

  const categories = catData?.categories || [];
  const activeCat = categories.find((c: { slug: string }) => c.slug === category);

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (searchInput.trim()) next.set('search', searchInput.trim());
    else next.delete('search');
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-3xl bg-[#101B2B] text-white p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#C8A56A]">
            DWELLORA Marketplace • {selectedCity}
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold">
            {activeCat ? `${activeCat.code}. ${activeCat.name}` : 'All Home, Property & Security Services'}
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            {activeCat
              ? activeCat.description
              : 'Browse 180+ specialized services across 17 categories (A–Q), filtered live by city availability.'}
          </p>
          {activeCat?.complianceNote && (
            <div className="inline-flex items-center gap-2 text-xs bg-[#16A36A]/20 text-emerald-200 px-3 py-1.5 rounded-xl border border-[#16A36A]/40">
              <ShieldCheck className="w-4 h-4 shrink-0" /> {activeCat.complianceNote}
            </div>
          )}
        </div>

        <form onSubmit={applySearch} className="flex w-full lg:w-auto gap-2">
          <div className="relative flex-1 lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Filter services..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C8A56A]"
            />
          </div>
          <button type="submit" className="px-5 py-3 rounded-xl bg-[#C8A56A] text-[#101B2B] font-bold text-sm cursor-pointer">
            Search
          </button>
        </form>
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <Link
          to="/services"
          onClick={() => setPage(1)}
          className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
            !category
              ? 'bg-[#101B2B] text-white border-[#101B2B]'
              : 'bg-white dark:bg-[#152236] border-slate-200 dark:border-slate-800'
          }`}
        >
          All 17 Categories
        </Link>
        <button
          type="button"
          onClick={() => setEmergencyOnly(!emergencyOnly)}
          className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
            emergencyOnly
              ? 'bg-red-600 text-white border-red-600'
              : 'bg-white dark:bg-[#152236] border-slate-200 dark:border-slate-800 text-red-600'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" /> Emergency Only
        </button>
        {categories.map((cat: { _id: string; code: string; name: string; slug: string; iconName: string; serviceCount: number }) => (
          <Link
            key={cat._id}
            to={`/services/${cat.slug}`}
            onClick={() => setPage(1)}
            className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
              category === cat.slug
                ? 'bg-[#101B2B] text-white border-[#C8A56A]'
                : 'bg-white dark:bg-[#152236] border-slate-200 dark:border-slate-800 hover:border-[#C8A56A]'
            }`}
          >
            <CategoryIcon name={cat.iconName} className="w-3.5 h-3.5 text-[#C8A56A]" />
            <span>{cat.code}. {cat.name}</span>
            <span className="opacity-60">({cat.serviceCount})</span>
          </Link>
        ))}
      </div>

      {svcData?.locationWarning && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2">
          <Filter className="w-4 h-4 shrink-0" /> {svcData.locationWarning}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-48 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {(svcData?.services || []).map(
            (svc: {
              _id: string;
              name: string;
              slug: string;
              shortDescription: string;
              pricingModel: string;
              basePriceINR: number | null;
              inspectionFeeINR?: number;
              unitLabel?: string;
              requiresInspection: boolean;
              requiresCustomQuotation: boolean;
              supportsEmergency: boolean;
              ratingAverage: number;
              categoryId?: { name: string };
            }) => (
              <div
                key={svc._id}
                className="dwellora-card rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-[#F5F6F8] dark:bg-slate-800 font-semibold">
                      {svc.categoryId?.name}
                    </span>
                    <div className="flex items-center gap-2">
                      {svc.supportsEmergency && (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold text-[10px]">
                          24/7 Urgent
                        </span>
                      )}
                      <span className="flex items-center gap-1 font-bold text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500" /> {svc.ratingAverage || 4.8}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/service/${svc.slug}`}
                    className="block font-bold text-lg text-[#101B2B] dark:text-white hover:text-[#C8A56A]"
                  >
                    {svc.name}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{svc.shortDescription}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-400 font-semibold uppercase">
                      {svc.pricingModel.replace(/_/g, ' ')}
                    </div>
                    {svc.basePriceINR !== null ? (
                      <div className="text-base font-extrabold text-[#101B2B] dark:text-white">
                        ₹{svc.basePriceINR}{' '}
                        <span className="text-xs font-normal text-slate-400">/ {svc.unitLabel || 'service'}</span>
                      </div>
                    ) : (
                      <div className="text-sm font-bold text-[#C8A56A]">
                        {svc.requiresCustomQuotation ? 'Custom Quotation' : 'Inspection Required'}
                        {svc.inspectionFeeINR ? ` (₹${svc.inspectionFeeINR} visit)` : ''}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/service/${svc.slug}`}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-[#C8A56A]"
                    >
                      Details
                    </Link>
                    <Link
                      to={`/book?service=${svc.slug}`}
                      className="px-3.5 py-2 rounded-xl bg-[#101B2B] hover:bg-[#C8A56A] hover:text-[#101B2B] text-white text-xs font-bold transition-colors"
                    >
                      Book
                    </Link>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {svcData?.pagination && svcData.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="text-xs font-semibold">
            Page {page} of {svcData.pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= svcData.pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
