"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { useAppStore } from "@/store/useAppStore";
import { api, extractErrorMessage } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth, countryCode, currency, language } = useAppStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newsletterOptIn, setNewsletterOptIn] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const guestSessionId = localStorage.getItem("artisora_guest_id") || undefined;
      const res = await api.post("/auth/register", {
        fullName,
        email,
        password,
        countryCode,
        preferredCurrency: currency,
        preferredLanguage: language,
        newsletterOptIn,
        guestSessionId,
      });
      setAuth(res.data.data.user, res.data.data.accessToken);
      router.push("/dashboard");
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-[#D8C8B4] bg-white p-8 shadow-sm">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Collector Account</p>
          <h1 className="mt-2 text-center font-serif text-3xl font-semibold text-[#1F1B18]">Join ARTISORA</h1>

          {error && <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 8 characters)"
              className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
            />
            <label className="flex items-center gap-2 text-xs text-[#5E554D]">
              <input type="checkbox" checked={newsletterOptIn} onChange={(e) => setNewsletterOptIn(e.target.checked)} />
              Receive seasonal craft dispatches & private exhibition previews
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#1F1B18] py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] hover:bg-[#7A5230]"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#5E554D]">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-[#7A5230] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </MarketplaceShell>
  );
}
