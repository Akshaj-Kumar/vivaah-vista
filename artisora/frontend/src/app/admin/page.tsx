"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ShieldCheck,
  Users,
  Store,
  Package,
  FolderTree,
  ShoppingBag,
  Globe,
  RefreshCw,
  Download,
  Ticket,
  FileText,
  Activity,
} from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { useAppStore } from "@/store/useAppStore";
import { api, API_BASE_URL, extractErrorMessage } from "@/lib/api";

type AdminTab =
  | "overview"
  | "sellers"
  | "products"
  | "users"
  | "categories"
  | "orders_refunds"
  | "international"
  | "coupons"
  | "moderation"
  | "cms"
  | "logs";

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const { user } = useAppStore();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [msg, setMsg] = useState("");

  const [newCatName, setNewCatName] = useState("");
  const [newCatSub, setNewCatSub] = useState("");
  const [newCountryCode, setNewCountryCode] = useState("");
  const [newCountryName, setNewCountryName] = useState("");
  const [newCountryCurr, setNewCountryCurr] = useState("USD");
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponVal, setNewCouponVal] = useState(10);

  const isAdmin = Boolean(user && ["admin", "super_admin", "support_staff"].includes(user.role));

  const { data, isLoading } = useQuery({
    queryKey: ["admin-overview"],
    enabled: isAdmin,
    queryFn: async () => (await api.get("/admin/overview")).data.data,
  });

  if (!isAdmin) {
    return (
      <MarketplaceShell>
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <ShieldCheck className="mx-auto h-12 w-12 text-[#7A5230]" />
          <h1 className="mt-3 font-serif text-3xl text-[#1F1B18]">Administrator Authorization Required</h1>
          <Link href="/admin/login" className="mt-5 inline-block rounded-full bg-[#1F1B18] px-7 py-3 text-xs font-semibold text-[#FAF7F2]">
            Admin Sign In
          </Link>
        </div>
      </MarketplaceShell>
    );
  }

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-overview"] });

  const updateSeller = async (id: string, approvalStatus: string) => {
    await api.patch(`/admin/sellers/${id}`, { approvalStatus });
    setMsg(`Seller status updated to ${approvalStatus}.`);
    refresh();
  };

  const updateUserStatus = async (id: string, status: string) => {
    await api.patch(`/admin/users/${id}`, { status });
    refresh();
  };

  const updateProductApproval = async (id: string, approvalStatus: string) => {
    await api.patch(`/admin/products/${id}`, { approvalStatus });
    refresh();
  };

  const createCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/admin/categories", {
        name: newCatName,
        subcategories: newCatSub.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setNewCatName("");
      setNewCatSub("");
      setMsg("Category created.");
      refresh();
    } catch (err) {
      setMsg(extractErrorMessage(err));
    }
  };

  const createCountry = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post("/admin/countries", {
      code: newCountryCode,
      name: newCountryName,
      region: "Global",
      defaultCurrency: newCountryCurr,
    });
    setNewCountryCode("");
    setNewCountryName("");
    setMsg("Country saved.");
    refresh();
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post("/admin/coupons", {
      code: newCouponCode,
      title: `Admin Promo ${newCouponCode.toUpperCase()}`,
      discountType: "percentage",
      discountValue: Number(newCouponVal),
    });
    setNewCouponCode("");
    setMsg("Coupon created.");
    refresh();
  };

  const refreshRates = async () => {
    await api.post("/admin/exchange-rates/refresh");
    setMsg("Exchange rates refreshed from live feed.");
    refresh();
  };

  const TABS: Array<{ id: AdminTab; label: string; icon: any }> = [
    { id: "overview", label: "Overview & Analytics", icon: ShieldCheck },
    { id: "sellers", label: "Seller Approvals", icon: Store },
    { id: "products", label: "Product Moderation", icon: Package },
    { id: "users", label: "User Management", icon: Users },
    { id: "categories", label: "Category Management", icon: FolderTree },
    { id: "orders_refunds", label: "Orders, Refunds & Payouts", icon: ShoppingBag },
    { id: "international", label: "Countries, Currencies & FX", icon: Globe },
    { id: "coupons", label: "Coupons & Campaigns", icon: Ticket },
    { id: "moderation", label: "Reviews & Support", icon: FileText },
    { id: "logs", label: "Security Audit Logs", icon: Activity },
  ];

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8DFD1] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Centralized Administration</p>
            <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1F1B18]">ARTISORA Admin Console</h1>
          </div>
          <a
            href={`${API_BASE_URL}/admin/reports/orders-csv`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#1F1B18] px-5 py-2.5 text-xs font-semibold text-[#FAF7F2]"
          >
            <Download className="h-3.5 w-3.5" /> Export Orders CSV Report
          </a>
        </div>

        {msg && <div className="mt-4 rounded-xl bg-[#F4EFE6] px-4 py-2.5 text-xs text-[#5C3D24]">{msg}</div>}

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="space-y-1 rounded-2xl border border-[#E8DFD1] bg-white p-3 lg:col-span-3 lg:self-start">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                    tab === t.id ? "bg-[#1F1B18] text-[#FAF7F2]" : "text-[#5E554D] hover:bg-[#F4EFE6]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </aside>

          <div className="rounded-3xl border border-[#E8DFD1] bg-white p-6 sm:p-8 lg:col-span-9">
            {isLoading ? (
              <div className="skeleton-shimmer h-64 rounded-2xl" />
            ) : (
              <>
                {tab === "overview" && (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {[
                      { label: "Total Customers", val: data?.kpis?.totalCustomers },
                      { label: "Total Sellers", val: data?.kpis?.totalSellers },
                      { label: "Pending Seller Approvals", val: data?.kpis?.pendingSellers },
                      { label: "Total Products", val: data?.kpis?.totalProducts },
                      { label: "Total Orders", val: data?.kpis?.totalOrders },
                      { label: "Total Revenue (USD)", val: `$${data?.kpis?.totalRevenueUSD}` },
                      { label: "Total Transactions", val: data?.kpis?.totalTransactions },
                      { label: "Marketplace Commission", val: `$${data?.kpis?.marketplaceCommissionUSD}` },
                      { label: "Pending Products", val: data?.kpis?.pendingProducts },
                    ].map((k) => (
                      <div key={k.label} className="rounded-2xl bg-[#FAF7F2] p-4">
                        <p className="text-[11px] uppercase tracking-wider text-[#5E554D]">{k.label}</p>
                        <p className="mt-1 font-serif text-3xl font-bold text-[#1F1B18]">{k.val ?? 0}</p>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "sellers" && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold">Seller Verification & Approvals</h2>
                    {(data?.sellers || []).map((s: any) => (
                      <div key={s._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8DFD1] p-4 text-xs">
                        <div>
                          <p className="font-semibold text-[#1F1B18]">{s.shopName} ({s.countryName})</p>
                          <p className="text-[#5E554D]">{s.email} • Status: <strong>{s.approvalStatus}</strong></p>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => updateSeller(s._id, "approved")} className="rounded-full bg-emerald-700 px-3 py-1 text-white">Approve</button>
                          <button type="button" onClick={() => updateSeller(s._id, "rejected")} className="rounded-full bg-amber-700 px-3 py-1 text-white">Reject</button>
                          <button type="button" onClick={() => updateSeller(s._id, "suspended")} className="rounded-full bg-red-700 px-3 py-1 text-white">Suspend</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "products" && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold">Product Approval Queue</h2>
                    {(data?.products || []).slice(0, 25).map((p: any) => (
                      <div key={p._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8DFD1] p-3 text-xs">
                        <div>
                          <p className="font-semibold">{p.title}</p>
                          <p className="text-[#5E554D]">{p.categoryName} • {p.basePrice} {p.baseCurrency} • {p.approvalStatus}</p>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => updateProductApproval(p._id, "approved")} className="rounded-full border border-emerald-700 px-3 py-1 text-emerald-700">Approve</button>
                          <button type="button" onClick={() => updateProductApproval(p._id, "rejected")} className="rounded-full border border-red-700 px-3 py-1 text-red-700">Reject</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "users" && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold">User Accounts</h2>
                    {(data?.users || []).slice(0, 30).map((u: any) => (
                      <div key={u._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8DFD1] p-3 text-xs">
                        <div>
                          <p className="font-semibold">{u.fullName} ({u.role})</p>
                          <p className="text-[#5E554D]">{u.email} • {u.status}</p>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => updateUserStatus(u._id, "active")} className="rounded-full border px-3 py-1">Activate</button>
                          <button type="button" onClick={() => updateUserStatus(u._id, "suspended")} className="rounded-full border border-red-700 px-3 py-1 text-red-700">Suspend</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "categories" && (
                  <div className="space-y-5">
                    <h2 className="font-serif text-2xl font-semibold">Categories ({data?.categories?.length || 0})</h2>
                    <form onSubmit={createCategory} className="flex flex-wrap gap-2 rounded-2xl bg-[#F4EFE6] p-4">
                      <input required value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="New Category Name" className="rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <input value={newCatSub} onChange={(e) => setNewCatSub(e.target.value)} placeholder="Subcategories (comma separated)" className="flex-1 rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <button type="submit" className="rounded-full bg-[#1F1B18] px-5 py-2 text-xs font-semibold text-[#FAF7F2]">Create</button>
                    </form>
                    <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                      {(data?.categories || []).map((c: any) => (
                        <div key={c._id} className="rounded-xl border border-[#E8DFD1] p-2.5">
                          <p className="font-semibold">{c.name}</p>
                          <p className="text-[#5E554D]">{c.productCount} products</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "orders_refunds" && (
                  <div className="space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">Recent Orders & Refunds</h2>
                    {(data?.recentOrders || []).map((o: any) => (
                      <div key={o._id} className="flex justify-between rounded-xl border border-[#E8DFD1] p-3 text-xs">
                        <span><strong>{o.orderNumber}</strong> • {o.customerInfo?.email}</span>
                        <span>${o.totalUSD} USD ({o.paymentStatus} / {o.orderStatus})</span>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "international" && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-2xl font-semibold">Countries, Currencies & Exchange Rates</h2>
                      <button type="button" onClick={refreshRates} className="inline-flex items-center gap-1.5 rounded-full bg-[#7A5230] px-4 py-2 text-xs font-semibold text-[#FAF7F2]">
                        <RefreshCw className="h-3.5 w-3.5" /> Refresh Live FX
                      </button>
                    </div>
                    <form onSubmit={createCountry} className="flex flex-wrap gap-2 rounded-2xl bg-[#F4EFE6] p-4">
                      <input required maxLength={2} value={newCountryCode} onChange={(e) => setNewCountryCode(e.target.value)} placeholder="ISO Code (e.g. ES)" className="w-28 rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <input required value={newCountryName} onChange={(e) => setNewCountryName(e.target.value)} placeholder="Country Name" className="flex-1 rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <input required value={newCountryCurr} onChange={(e) => setNewCountryCurr(e.target.value)} placeholder="Currency" className="w-24 rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <button type="submit" className="rounded-full bg-[#1F1B18] px-5 py-2 text-xs font-semibold text-[#FAF7F2]">Add Country</button>
                    </form>
                    <p className="text-xs text-[#5E554D]">
                      FX Source: <strong>{data?.exchangeRates?.source}</strong> • {data?.currencies?.length} active currencies
                    </p>
                  </div>
                )}

                {tab === "coupons" && (
                  <div className="space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">Promotional Coupons</h2>
                    <form onSubmit={createCoupon} className="flex flex-wrap gap-2 rounded-2xl bg-[#F4EFE6] p-4">
                      <input required value={newCouponCode} onChange={(e) => setNewCouponCode(e.target.value)} placeholder="Code (e.g. DIWALI20)" className="rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <input type="number" required value={newCouponVal} onChange={(e) => setNewCouponVal(Number(e.target.value))} placeholder="% Off" className="w-28 rounded-xl border border-[#D8C8B4] bg-white px-3 py-2 text-xs" />
                      <button type="submit" className="rounded-full bg-[#1F1B18] px-5 py-2 text-xs font-semibold text-[#FAF7F2]">Create Coupon</button>
                    </form>
                    {(data?.coupons || []).map((c: any) => (
                      <div key={c._id} className="flex justify-between rounded-xl border border-[#E8DFD1] p-3 text-xs">
                        <span><strong>{c.code}</strong> — {c.title}</span>
                        <span>Used {c.usedCount} times</span>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "moderation" && (
                  <div className="space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">Support Tickets & Reviews</h2>
                    {(data?.tickets || []).map((t: any) => (
                      <div key={t._id} className="rounded-xl border border-[#E8DFD1] p-3 text-xs">
                        <p className="font-semibold">{t.ticketNumber}: {t.subject} ({t.status})</p>
                        <p className="text-[#5E554D]">{t.name} ({t.email})</p>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "logs" && (
                  <div className="space-y-2">
                    <h2 className="font-serif text-2xl font-semibold">Security & Audit Logs</h2>
                    {(data?.auditLogs || []).map((log: any) => (
                      <div key={log._id} className="flex justify-between rounded-xl border border-[#E8DFD1] p-3 text-xs">
                        <span><strong>{log.action}</strong> — {log.actorEmail} ({log.actorRole})</span>
                        <span className="text-[#5E554D]">{new Date(log.createdAt).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </MarketplaceShell>
  );
}
