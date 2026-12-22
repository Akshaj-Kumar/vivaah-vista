"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { useAppStore } from "@/store/useAppStore";
import { api, extractErrorMessage } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const { setAuth } = useAppStore();
  const [email, setEmail] = useState("admin@artisora.world");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    try {
      const res = await api.post("/auth/login", { email, password });
      const { user, accessToken } = res.data.data;
      if (!["admin", "super_admin", "support_staff"].includes(user.role)) {
        setErr("This portal requires Administrator or Support Staff privileges.");
        return;
      }
      setAuth(user, accessToken);
      router.push("/admin");
    } catch (error) {
      setErr(extractErrorMessage(error));
    }
  };

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-[#D8C8B4] bg-white p-8 shadow-sm">
          <div className="flex items-center justify-center gap-2 text-[#7A5230]">
            <ShieldCheck className="h-6 w-6" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">RBAC Protected</span>
          </div>
          <h1 className="mt-2 text-center font-serif text-3xl font-semibold text-[#1F1B18]">Admin Console Sign In</h1>
          {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{err}</div>}
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Administrator Password" className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
            <button type="submit" className="w-full rounded-full bg-[#1F1B18] py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] hover:bg-[#7A5230]">
              Enter Admin Console
            </button>
          </form>
        </div>
      </div>
    </MarketplaceShell>
  );
}
