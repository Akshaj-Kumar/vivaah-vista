"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { useAppStore } from "@/store/useAppStore";
import { api, extractErrorMessage } from "@/lib/api";

export default function ContactPage() {
  const { user } = useAppStore();
  const [name, setName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [category, setCategory] = useState("general");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [ticketNum, setTicketNum] = useState("");
  const [err, setErr] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    try {
      const res = await api.post("/support/tickets", { name, email, category, subject, message });
      setTicketNum(res.data.data.ticketNumber);
      setSubject("");
      setMessage("");
    } catch (error) {
      setErr(extractErrorMessage(error));
    }
  };

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Collector & Artisan Concierge</p>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1F1B18]">Contact ARTISORA</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5E554D]">
              Need assistance with a custom commission, international customs clearance, or seller onboarding? Submit a support ticket directly to our global concierge team.
            </p>
            <div className="mt-6 space-y-3 text-xs text-[#5E554D]">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-[#7A5230]" /> concierge@artisora.world</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#7A5230]" /> Global Hubs: New York • London • Jaipur • Kyoto</p>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E8DFD1] bg-white p-6 sm:p-8 md:col-span-7">
            {ticketNum ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
                <h2 className="mt-3 font-serif text-2xl font-semibold">Support Ticket Created</h2>
                <p className="mt-1 text-xs text-[#5E554D]">Reference: <strong>{ticketNum}</strong></p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {err && <p className="text-xs text-red-700">{err}</p>}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your Email" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                </div>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm">
                  <option value="general">General Inquiry</option>
                  <option value="order">Order & Tracking Support</option>
                  <option value="shipping">International Shipping & Customs</option>
                  <option value="payment">Payment & Refunds</option>
                  <option value="seller_support">Artisan Seller Onboarding</option>
                </select>
                <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How may we help?" className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                <button type="submit" className="rounded-full bg-[#1F1B18] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] hover:bg-[#7A5230]">
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </MarketplaceShell>
  );
}
