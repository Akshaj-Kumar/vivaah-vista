"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Truck, Search, CheckCircle2, MapPin } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { api } from "@/lib/api";

function TrackOrderInner() {
  const sp = useSearchParams();
  const [query, setQuery] = useState(sp?.get("order") || sp?.get("tracking") || "ART-2026-10042");
  const [submitted, setSubmitted] = useState(query);

  const { data, isLoading, error } = useQuery({
    queryKey: ["track-shipment", submitted],
    enabled: Boolean(submitted),
    queryFn: async () => (await api.get(`/shipping/track?q=${encodeURIComponent(submitted)}`)).data.data,
  });

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(query.trim());
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">International Logistics</p>
      <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1F1B18]">Track Your Handcrafted Shipment</h1>
      <p className="mt-2 text-xs text-[#5E554D]">
        Enter your Order Number (e.g. <code>ART-2026-10042</code>) or Tracking Number (e.g. <code>ART-DHL-982410</code>).
      </p>

      <form onSubmit={handleTrack} className="mt-6 flex gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-[#D8C8B4] bg-white px-4 py-2.5">
          <Search className="h-4 w-4 text-[#7A5230]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order or Tracking Number"
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
        </div>
        <button type="submit" className="rounded-full bg-[#1F1B18] px-7 py-2.5 text-xs font-semibold text-[#FAF7F2]">
          Track
        </button>
      </form>

      {isLoading && <div className="skeleton-shimmer mt-8 h-48 rounded-3xl" />}
      {error && (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-800">
          No shipment found for &ldquo;{submitted}&rdquo;. Verify your order or tracking number and try again.
        </div>
      )}

      {data?.shipment && (
        <div className="mt-8 rounded-3xl border border-[#E8DFD1] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DFD1] pb-5">
            <div>
              <p className="text-xs text-[#5E554D]">Order {data.shipment.orderNumber}</p>
              <h2 className="font-serif text-2xl font-semibold text-[#1F1B18]">
                {data.shipment.carrierName} — {data.shipment.trackingNumber}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1B18] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2]">
              <Truck className="h-3.5 w-3.5 text-[#B8863B]" /> {data.shipment.status.replace("_", " ")}
            </span>
          </div>

          <div className="mt-6 space-y-5">
            {(data.shipment.events || []).map((ev: any, idx: number) => (
              <div key={idx} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <CheckCircle2 className="h-5 w-5 text-[#7A5230]" />
                  {idx < data.shipment.events.length - 1 && <div className="mt-1 h-full w-0.5 bg-[#E8DFD1]" />}
                </div>
                <div className="pb-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1F1B18]">
                    {ev.status.replace("_", " ")}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#7A5230]">
                    <MapPin className="h-3 w-3" /> {ev.location}
                  </p>
                  <p className="mt-1 text-xs text-[#5E554D]">{ev.note}</p>
                  <p className="mt-1 text-[10px] text-[#8E8275]">{new Date(ev.timestamp).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <MarketplaceShell>
      <Suspense fallback={<div className="p-12 text-center text-sm">Loading tracking...</div>}>
        <TrackOrderInner />
      </Suspense>
    </MarketplaceShell>
  );
}
