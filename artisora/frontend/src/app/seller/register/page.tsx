"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Store, ShieldCheck } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { useAppStore } from "@/store/useAppStore";
import { api, extractErrorMessage } from "@/lib/api";

export default function SellerRegisterPage() {
  const router = useRouter();
  const { setAuth } = useAppStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("IN");
  const [shopName, setShopName] = useState("");
  const [craftSpecialization, setCraftSpecialization] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState(10);
  const [businessDescription, setBusinessDescription] = useState("");
  const [city, setCity] = useState("");
  const [street, setStreet] = useState("");
  const [profileImageUrl, setProfileImageUrl] = useState("");
  const [shopBannerUrl, setShopBannerUrl] = useState("");
  const [verificationDocUrl, setVerificationDocUrl] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      const res = await api.post("/seller/register", {
        fullName,
        email,
        password,
        phone,
        countryCode,
        shopName,
        craftSpecialization,
        yearsOfExperience,
        businessDescription,
        address: { street, city, state: "", postalCode: "", countryCode },
        profileImageUrl,
        shopBannerUrl,
        verificationDocUrl,
      });
      setAuth(res.data.data.user, res.data.data.accessToken);
      router.push("/seller");
    } catch (error) {
      setErr(extractErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#D8C8B4] bg-white p-7 shadow-sm sm:p-10">
          <div className="flex items-center gap-3">
            <Store className="h-7 w-7 text-[#7A5230]" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">
                Global Artisan Onboarding
              </p>
              <h1 className="font-serif text-3xl font-semibold text-[#1F1B18]">Open Your ARTISORA Atelier</h1>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#5E554D]">
            Artisans, craftsmen, cooperatives, and handicraft businesses from ANY country can register, set native base
            pricing, upload 3D GLB/GLTF models & 360° photography, and sell globally.
          </p>

          {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{err}</div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Artisan / Owner Full Name" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Business Email" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
              <input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 8 chars)" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
              <input required value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="Business / Shop Name" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
              <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)} className="rounded-xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm">
                <option value="IN">India (INR ₹)</option>
                <option value="JP">Japan (JPY ¥)</option>
                <option value="IT">Italy (EUR €)</option>
                <option value="FR">France (EUR €)</option>
                <option value="MX">Mexico (MXN $)</option>
                <option value="MA">Morocco (MAD)</option>
                <option value="TR">Turkey (TRY ₺)</option>
                <option value="ID">Indonesia (IDR)</option>
                <option value="TH">Thailand (THB ฿)</option>
                <option value="NP">Nepal (NPR)</option>
                <option value="VN">Vietnam (VND)</option>
                <option value="CN">China (CNY ¥)</option>
                <option value="GB">United Kingdom (GBP £)</option>
                <option value="DE">Germany (EUR €)</option>
                <option value="BR">Brazil (BRL R$)</option>
                <option value="US">United States (USD $)</option>
              </select>
              <input required value={craftSpecialization} onChange={(e) => setCraftSpecialization(e.target.value)} placeholder="Craft Specialization (e.g. Blue Pottery)" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
              <input type="number" min={1} value={yearsOfExperience} onChange={(e) => setYearsOfExperience(Number(e.target.value))} placeholder="Years of Experience" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Workshop City / Region" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
              <input value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Workshop Street Address" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
              <input value={profileImageUrl} onChange={(e) => setProfileImageUrl(e.target.value)} placeholder="Profile Image URL (Optional)" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
              <input value={shopBannerUrl} onChange={(e) => setShopBannerUrl(e.target.value)} placeholder="Shop Banner URL (Optional)" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
            </div>

            <input
              value={verificationDocUrl}
              onChange={(e) => setVerificationDocUrl(e.target.value)}
              placeholder="Business / Guild Identity Document URL (where legally required)"
              className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
            />
            <textarea
              required
              rows={3}
              value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)}
              placeholder="Tell collectors about your workshop heritage, materials, and handmade techniques..."
              className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
            />

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1F1B18] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] hover:bg-[#7A5230]"
            >
              <ShieldCheck className="h-4 w-4 text-[#B8863B]" />
              {loading ? "Submitting Atelier..." : "Submit Seller Registration"}
            </button>
          </form>
        </div>
      </div>
    </MarketplaceShell>
  );
}
