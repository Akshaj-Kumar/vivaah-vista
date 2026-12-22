"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { useAppStore } from "@/store/useAppStore";
import { api, extractErrorMessage } from "@/lib/api";

function LoginFormInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { setAuth } = useAppStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const verifyToken = sp?.get("verifyToken");
    if (verifyToken) {
      api
        .post("/auth/verify-email", { token: verifyToken })
        .then(() => setNotice("Email verified successfully. You may now sign in."))
        .catch(() => {});
    }
  }, [sp]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const guestSessionId = localStorage.getItem("artisora_guest_id") || undefined;
      const res = await api.post("/auth/login", { email, password, guestSessionId });
      const { user, accessToken } = res.data.data;
      setAuth(user, accessToken);
      if (user.role === "admin" || user.role === "super_admin" || user.role === "support_staff") {
        router.push("/admin");
      } else if (user.role === "seller") {
        router.push("/seller");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleOAuth = async () => {
    try {
      const res = await api.get("/auth/google");
      if (res.data?.authUrl) window.location.href = res.data.authUrl;
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-[#D8C8B4] bg-white p-8 shadow-sm">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">ARTISORA</p>
        <h1 className="mt-2 text-center font-serif text-3xl font-semibold text-[#1F1B18]">Sign In</h1>

        {notice && (
          <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</div>
        )}
        {error && <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</div>}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-xs text-[#7A5230] hover:underline">
              Forgot password?
            </Link>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#1F1B18] py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] hover:bg-[#7A5230]"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleGoogleOAuth}
          className="mt-3 w-full rounded-full border border-[#D8C8B4] py-2.5 text-xs font-semibold text-[#1F1B18] hover:bg-[#F4EFE6]"
        >
          Continue with Google OAuth
        </button>

        {/* Demo Quick Access for Testing */}
        <div className="mt-6 rounded-2xl bg-[#F4EFE6] p-4 text-[11px]">
          <p className="mb-2 flex items-center gap-1.5 font-semibold text-[#1F1B18]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#7A5230]" /> Demo Sandbox Accounts
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => fillDemo("customer@artisora.world", "ArtisoraUser@2026")}
              className="rounded-full bg-white px-2.5 py-1 font-medium text-[#1F1B18] shadow-2xs hover:bg-[#E8DFD1]"
            >
              Customer Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemo("seller@artisora.world", "ArtisoraUser@2026")}
              className="rounded-full bg-white px-2.5 py-1 font-medium text-[#1F1B18] shadow-2xs hover:bg-[#E8DFD1]"
            >
              Seller Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin@artisora.world", "ArtisoraAdmin@2026")}
              className="rounded-full bg-white px-2.5 py-1 font-medium text-[#1F1B18] shadow-2xs hover:bg-[#E8DFD1]"
            >
              Admin Demo
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#5E554D]">
          New to ARTISORA?{" "}
          <Link href="/register" className="font-semibold text-[#7A5230] hover:underline">
            Create Customer Account
          </Link>{" "}
          or{" "}
          <Link href="/seller/register" className="font-semibold text-[#7A5230] hover:underline">
            Register as Artisan Seller
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <MarketplaceShell>
      <Suspense fallback={<div className="p-12 text-center text-sm">Loading...</div>}>
        <LoginFormInner />
      </Suspense>
    </MarketplaceShell>
  );
}
