import React from 'react';
import { formatINR } from '../services/api';
import { Calculator, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function BudgetSummaryPanel({ quote, guestCount, loading }) {
  if (!quote) {
    return (
      <div className="luxury-card rounded-2xl p-6 sticky top-24">
        <div className="flex items-center gap-2 text-[#5B0E2D] mb-2">
          <Calculator className="w-5 h-5" />
          <h3 className="font-editorial text-xl font-bold">Live Wedding Quotation</h3>
        </div>
        <p className="text-sm text-stone-500">
          Select a city, events, and preferences to compute a live decimal-safe wedding budget.
        </p>
      </div>
    );
  }

  const rows = [
    { label: 'Venue Allocation', val: quote.venueCost },
    { label: 'Catering & Dining', val: quote.foodCost },
    { label: 'Guest Accommodation', val: quote.accommodationCost },
    { label: 'Decoration & Mandaps', val: quote.decorationCost },
    { label: 'Photography & Film', val: quote.photographyCost },
    { label: 'Entertainment & Artists', val: quote.entertainmentCost },
    { label: 'Special Effects', val: quote.specialEffectsCost },
    { label: 'Fleet & Transportation', val: quote.transportationCost },
    { label: 'Selected Vendors', val: quote.vendorAddonCost },
  ].filter((r) => r.val > 0);

  return (
    <div className="luxury-card rounded-2xl p-6 sticky top-24 space-y-4">
      <div className="flex items-center justify-between border-b border-[#D4AF37]/30 pb-3">
        <div>
          <span className="text-[11px] uppercase tracking-widest text-[#8A6D1B] font-semibold">
            Dynamic Budget Engine
          </span>
          <h3 className="font-editorial text-xl font-bold text-[#4A0E1C]">Live Quotation</h3>
        </div>
        {loading && <span className="text-xs text-[#5B0E2D] animate-pulse">Updating...</span>}
      </div>

      <div className="space-y-2 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between text-stone-700">
            <span>{r.label}</span>
            <span className="font-semibold text-[#161412]">{formatINR(r.val)}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-stone-200 pt-3 space-y-1.5 text-xs text-stone-600">
        <div className="flex justify-between">
          <span>Base Services Subtotal</span>
          <span className="font-medium text-stone-900">{formatINR(quote.baseCost)}</span>
        </div>
        <div className="flex justify-between">
          <span>Management & Logistics</span>
          <span>{formatINR((quote.managementFee || 0) + (quote.logisticsAndTravel || 0))}</span>
        </div>
        {quote.seasonalAdjustment > 0 && (
          <div className="flex justify-between text-amber-800">
            <span>Peak Season Adjustment</span>
            <span>+ {formatINR(quote.seasonalAdjustment)}</span>
          </div>
        )}
        {quote.weekendAdjustment > 0 && (
          <div className="flex justify-between text-amber-800">
            <span>Weekend Date Adjustment</span>
            <span>+ {formatINR(quote.weekendAdjustment)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Service Charges, Contingency & Platform Fee</span>
          <span>
            {formatINR((quote.serviceCharges || 0) + (quote.contingency || 0) + (quote.platformCommission || 0))}
          </span>
        </div>
        {quote.discounts > 0 && (
          <div className="flex justify-between text-emerald-700 font-semibold">
            <span>Coupon Discount</span>
            <span>- {formatINR(quote.discounts)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>GST ({quote.gstPercentage || 18}%)</span>
          <span>{formatINR(quote.taxes)}</span>
        </div>
      </div>

      <div className="rounded-xl bg-[#4A0E1C] text-[#FAF6EE] p-4 space-y-2">
        <div className="flex justify-between items-baseline">
          <span className="text-xs uppercase tracking-wider text-[#E7C96B]">Total Estimated Budget</span>
          <span className="font-editorial text-2xl font-bold text-[#D4AF37]">
            {formatINR(quote.totalEstimatedCost)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/15 text-xs">
          <div>
            <span className="text-stone-300 block">Per Guest ({guestCount})</span>
            <span className="font-semibold text-white">{formatINR(quote.perPersonCost)}</span>
          </div>
          <div className="text-right">
            <span className="text-stone-300 block">Advance ({quote.advancePercentage || 25}%)</span>
            <span className="font-semibold text-[#E7C96B]">{formatINR(quote.advancePayment)}</span>
          </div>
        </div>
        <div className="text-[11px] text-stone-300 flex justify-between pt-1">
          <span>Remaining Milestone Balance</span>
          <span>{formatINR(quote.remainingPayment)}</span>
        </div>
      </div>

      {quote.hasCustomQuoteItems ? (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            Includes <strong>“Request Quote”</strong> items where verified pricing isn’t fixed upfront. Final figure confirmed after admin/vendor approval.
          </span>
        </div>
      ) : (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
          <span>Indicative decimal-safe estimate. Final booking requires date availability & quotation approval.</span>
        </div>
      )}
    </div>
  );
}
