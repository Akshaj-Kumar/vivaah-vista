"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { api, extractErrorMessage } from "@/lib/api";

function ForgotPasswordInner() {
  const sp = useSearchParams();
  const urlToken = sp?.get("token") || "";
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(urlToken);
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setMsg(res.data.message);
      if (res.data.devResetToken) setToken(res.data.devResetToken);
    } catch (error) {
      setErr(extractErrorMessage(error));
    }
  };

  const confirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    try {
      const res = await api.post("/auth/reset-password", { token, password });
      setMsg(res.data.message);
    } catch (error) {
      setErr(extractErrorMessage(error));
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-[#D8C8B4] bg-white p-8">
        <h1 className="font-serif text-3xl font-semibold text-[#1F1B18]">Password Recovery</h1>
        {msg && <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{msg}</div>}
        {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{err}</div>}

        {!token ? (
          <form onSubmit={requestReset} className="mt-5 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter registered email"
              className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
            />
            <button type="submit" className="w-full rounded-full bg-[#1F1B18] py-3 text-xs font-semibold text-[#FAF7F2]">
              Send Reset Link
            </button>
          </form>
        ) : (
          <form onSubmit={confirmReset} className="mt-5 space-y-4">
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Reset Token"
              className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-xs"
            />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New Password (min 8 chars)"
              className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
            />
            <button type="submit" className="w-full rounded-full bg-[#7A5230] py-3 text-xs font-semibold text-[#FAF7F2]">
              Update Password
            </button>
          </form>
        )}
        <p className="mt-5 text-center text-xs">
          <Link href="/login" className="text-[#7A5230] hover:underline">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <MarketplaceShell>
      <Suspense fallback={<div className="p-12 text-center text-sm">Loading...</div>}>
        <ForgotPasswordInner />
      </Suspense>
    </MarketplaceShell>
  );
}
