"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  User,
  MapPin,
  Package,
  Heart,
  Eye,
  Star,
  RotateCcw,
  CreditCard,
  Bell,
  Lock,
  FileText,
  Truck,
} from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { useAppStore } from "@/store/useAppStore";
import { api, API_BASE_URL, resolveImageUrl, extractErrorMessage } from "@/lib/api";
import { formatLocalDate } from "@/lib/formatters";

type CustomerTab =
  | "profile"
  | "orders"
  | "addresses"
  | "wishlist"
  | "recent"
  | "reviews"
  | "returns"
  | "payments"
  | "notifications"
  | "security";

export default function CustomerDashboardPage() {
  const queryClient = useQueryClient();
  const { user, language, setAuth } = useAppStore();
  const [tab, setTab] = useState<CustomerTab>("orders");
  const [statusMsg, setStatusMsg] = useState("");

  // Profile form state
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState("");

  // New Address state
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrZip, setAddrZip] = useState("");
  const [addrCountry, setAddrCountry] = useState("US");

  // Security password state
  const [currPass, setCurrPass] = useState("");
  const [newPass, setNewPass] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["customer-dashboard"],
    enabled: Boolean(user),
    queryFn: async () => (await api.get("/customer/dashboard")).data.data,
  });

  const { data: notifData } = useQuery({
    queryKey: ["customer-notifications"],
    enabled: Boolean(user),
    queryFn: async () => (await api.get("/notifications")).data.data,
  });

  if (!user) {
    return (
      <MarketplaceShell>
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <h1 className="font-serif text-3xl text-[#1F1B18]">Sign In to Access Your Collector Dashboard</h1>
          <Link href="/login" className="mt-5 inline-block rounded-full bg-[#1F1B18] px-7 py-3 text-xs font-semibold text-[#FAF7F2]">
            Sign In
          </Link>
        </div>
      </MarketplaceShell>
    );
  }

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["customer-dashboard"] });

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.patch("/customer/profile", { fullName, phone });
    if (res.data?.data?.user) {
      setAuth(res.data.data.user, useAppStore.getState().token);
    }
    setStatusMsg("Profile updated.");
    refresh();
  };

  const addAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post("/customer/addresses", {
      label: addrLabel,
      fullName: user.fullName,
      phone: phone || "+1-555-0100",
      street: addrStreet,
      city: addrCity,
      state: addrState,
      postalCode: addrZip,
      countryCode: addrCountry,
      countryName: addrCountry,
      isDefault: true,
    });
    setAddrStreet("");
    setAddrCity("");
    setAddrState("");
    setAddrZip("");
    refresh();
  };

  const requestReturn = async (orderNumber: string) => {
    await api.post(`/orders/${orderNumber}/return`, { reason: "Customer return requested via Dashboard" });
    setStatusMsg(`Return request logged for ${orderNumber}.`);
    refresh();
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/customer/change-password", { currentPassword: currPass, newPassword: newPass });
      setCurrPass("");
      setNewPass("");
      setStatusMsg("Password updated securely.");
    } catch (err) {
      setStatusMsg(extractErrorMessage(err));
    }
  };

  const markAllRead = async () => {
    await api.post("/notifications/read-all");
    queryClient.invalidateQueries({ queryKey: ["customer-notifications"] });
  };

  const TABS: Array<{ id: CustomerTab; label: string; icon: any }> = [
    { id: "orders", label: "My Orders & Tracking", icon: Package },
    { id: "profile", label: "Profile & Preferences", icon: User },
    { id: "addresses", label: "Saved Addresses", icon: MapPin },
    { id: "wishlist", label: "Wishlist", icon: Heart },
    { id: "recent", label: "Recently Viewed", icon: Eye },
    { id: "reviews", label: "My Reviews", icon: Star },
    { id: "returns", label: "Returns & Refunds", icon: RotateCcw },
    { id: "payments", label: "Payment History", icon: CreditCard },
    { id: "notifications", label: `Notifications (${notifData?.unreadCount || 0})`, icon: Bell },
    { id: "security", label: "Security Settings", icon: Lock },
  ];

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="border-b border-[#E8DFD1] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Collector Account</p>
          <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1F1B18]">Welcome, {user.fullName}</h1>
        </div>

        {statusMsg && (
          <div className="mt-4 rounded-xl border border-[#D8C8B4] bg-[#F4EFE6] px-4 py-2.5 text-xs text-[#5C3D24]">
            {statusMsg}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="space-y-1 rounded-2xl border border-[#E8DFD1] bg-white p-3 lg:col-span-3 lg:self-start">
            {TABS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                    tab === item.id ? "bg-[#1F1B18] text-[#FAF7F2]" : "text-[#5E554D] hover:bg-[#F4EFE6] hover:text-[#1F1B18]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </aside>

          <div className="rounded-3xl border border-[#E8DFD1] bg-white p-6 sm:p-8 lg:col-span-9">
            {isLoading ? (
              <div className="skeleton-shimmer h-56 rounded-2xl" />
            ) : (
              <>
                {tab === "orders" && (
                  <div className="space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">My Orders & Tracking</h2>
                    {!data?.orders?.length ? (
                      <p className="text-xs text-[#5E554D]">No orders placed yet.</p>
                    ) : (
                      data.orders.map((ord: any) => (
                        <div key={ord._id} className="rounded-2xl border border-[#E8DFD1] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="font-serif text-lg font-semibold">{ord.orderNumber}</p>
                              <p className="text-[11px] text-[#5E554D]">
                                {formatLocalDate(ord.createdAt, language)} • {ord.shippingAddress?.countryName}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold">
                                {ord.displayTotal} {ord.displayCurrency}
                              </p>
                              <span className="rounded-full bg-[#F4EFE6] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#7A5230]">
                                {ord.orderStatus} • {ord.paymentStatus}
                              </span>
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Link
                              href={`/track-order?order=${ord.orderNumber}`}
                              className="inline-flex items-center gap-1 rounded-full bg-[#1F1B18] px-3.5 py-1.5 text-[11px] font-semibold text-[#FAF7F2]"
                            >
                              <Truck className="h-3 w-3" /> Track Shipment
                            </Link>
                            <a
                              href={`${API_BASE_URL}/orders/${ord.orderNumber}/invoice`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-[#D8C8B4] px-3.5 py-1.5 text-[11px] font-semibold"
                            >
                              <FileText className="h-3 w-3" /> Invoice PDF
                            </a>
                            <button
                              type="button"
                              onClick={() => requestReturn(ord.orderNumber)}
                              className="rounded-full border border-[#D8C8B4] px-3.5 py-1.5 text-[11px] font-semibold text-[#7A5230]"
                            >
                              Request Return
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {tab === "profile" && (
                  <form onSubmit={saveProfile} className="max-w-lg space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">Profile & Regional Preferences</h2>
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
                    />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone"
                      className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
                    />
                    <button type="submit" className="rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#FAF7F2]">
                      Save Changes
                    </button>
                  </form>
                )}

                {tab === "addresses" && (
                  <div className="space-y-6">
                    <h2 className="font-serif text-2xl font-semibold">Saved Addresses</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {(data?.addresses || []).map((a: any) => (
                        <div key={a._id} className="rounded-2xl border border-[#E8DFD1] p-4 text-xs">
                          <p className="font-bold text-[#7A5230]">{a.label}</p>
                          <p className="mt-1 font-semibold">{a.fullName}</p>
                          <p>{a.street}</p>
                          <p>{a.city}, {a.state} {a.postalCode}</p>
                          <p>{a.countryName}</p>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.delete(`/customer/addresses/${a._id}`);
                              refresh();
                            }}
                            className="mt-2 text-red-700 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={addAddress} className="grid grid-cols-1 gap-3 rounded-2xl bg-[#F4EFE6] p-4 sm:grid-cols-2">
                      <input value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} placeholder="Label (Home, Studio)" className="rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <input required value={addrStreet} onChange={(e) => setAddrStreet(e.target.value)} placeholder="Street Address" className="rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <input required value={addrCity} onChange={(e) => setAddrCity(e.target.value)} placeholder="City" className="rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <input required value={addrState} onChange={(e) => setAddrState(e.target.value)} placeholder="State" className="rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <input required value={addrZip} onChange={(e) => setAddrZip(e.target.value)} placeholder="Postal Code" className="rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <input required value={addrCountry} onChange={(e) => setAddrCountry(e.target.value)} placeholder="Country Code (US, IN, GB)" className="rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <button type="submit" className="rounded-full bg-[#1F1B18] py-2 text-xs font-semibold text-[#FAF7F2] sm:col-span-2">
                        Add Address
                      </button>
                    </form>
                  </div>
                )}

                {tab === "wishlist" && (
                  <div>
                    <h2 className="font-serif text-2xl font-semibold">Saved Wishlist</h2>
                    <Link href="/wishlist" className="mt-3 inline-block text-xs font-semibold text-[#7A5230] underline">
                      Open Full Wishlist Gallery →
                    </Link>
                  </div>
                )}

                {tab === "recent" && (
                  <div>
                    <h2 className="font-serif text-2xl font-semibold">Recently Viewed Works</h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {(data?.user?.recentlyViewedProducts || []).map((p: any) => (
                        <Link key={p._id} href={`/products/${p.slug}`} className="rounded-2xl border border-[#E8DFD1] p-3 hover:border-[#7A5230]">
                          <img src={resolveImageUrl(p.images?.[0])} alt={p.title} className="h-32 w-full rounded-xl object-cover" />
                          <p className="mt-2 truncate font-serif text-sm font-semibold">{p.title}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "reviews" && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold">My Reviews</h2>
                    {(data?.reviews || []).map((r: any) => (
                      <div key={r._id} className="rounded-xl border border-[#E8DFD1] p-4 text-xs">
                        <p className="font-semibold">{r.title} ({r.rating}★)</p>
                        <p className="mt-1 text-[#5E554D]">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "returns" && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold">Returns & Refunds</h2>
                    {(data?.refunds || []).map((rf: any) => (
                      <div key={rf._id} className="rounded-xl border border-[#E8DFD1] p-4 text-xs">
                        <p className="font-semibold">Status: {rf.status.toUpperCase()} — {rf.refundAmount} {rf.refundCurrency}</p>
                        <p className="text-[#5E554D]">{rf.reason}</p>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "payments" && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold">Payment History</h2>
                    {(data?.payments || []).map((pay: any) => (
                      <div key={pay._id} className="flex justify-between rounded-xl border border-[#E8DFD1] p-4 text-xs">
                        <span>{pay.gateway.toUpperCase()} • {pay.gatewayPaymentId}</span>
                        <span className="font-semibold">{pay.amount} {pay.currency} ({pay.status})</span>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "notifications" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-2xl font-semibold">Notifications</h2>
                      <button type="button" onClick={markAllRead} className="text-xs font-semibold text-[#7A5230] hover:underline">
                        Mark all read
                      </button>
                    </div>
                    {(notifData?.notifications || []).map((n: any) => (
                      <div key={n._id} className={`rounded-xl border p-3.5 text-xs ${n.isRead ? "border-[#E8DFD1]" : "border-[#7A5230] bg-[#FAF7F2]"}`}>
                        <p className="font-semibold">{n.title}</p>
                        <p className="mt-0.5 text-[#5E554D]">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "security" && (
                  <form onSubmit={changePassword} className="max-w-md space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">Security Settings</h2>
                    <input type="password" required value={currPass} onChange={(e) => setCurrPass(e.target.value)} placeholder="Current Password" className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                    <input type="password" required minLength={8} value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="New Password (min 8 chars)" className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                    <button type="submit" className="rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#FAF7F2]">
                      Update Password
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </MarketplaceShell>
  );
}
