"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Store,
  PlusCircle,
  Package,
  Boxes,
  ShoppingCart,
  Truck,
  RotateCcw,
  DollarSign,
  Percent,
  Wallet,
  Star,
  BarChart3,
  FileSpreadsheet,
  Bell,
  Settings,
  Upload,
} from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl, extractErrorMessage } from "@/lib/api";

type SellerModule =
  | "overview"
  | "shop"
  | "add_product"
  | "manage_products"
  | "inventory"
  | "orders"
  | "shipping"
  | "returns"
  | "revenue"
  | "commissions"
  | "payouts"
  | "reviews"
  | "analytics"
  | "reports"
  | "notifications"
  | "settings";

const SELLER_TABS: Array<{ id: SellerModule; label: string; icon: any }> = [
  { id: "overview", label: "1. Overview", icon: LayoutDashboard },
  { id: "shop", label: "2. My Shop", icon: Store },
  { id: "add_product", label: "3. Add Products", icon: PlusCircle },
  { id: "manage_products", label: "4. Manage Products", icon: Package },
  { id: "inventory", label: "5. Inventory", icon: Boxes },
  { id: "orders", label: "6. Orders", icon: ShoppingCart },
  { id: "shipping", label: "7. Shipping", icon: Truck },
  { id: "returns", label: "8. Returns", icon: RotateCcw },
  { id: "revenue", label: "9. Revenue", icon: DollarSign },
  { id: "commissions", label: "10. Commissions", icon: Percent },
  { id: "payouts", label: "11. Payouts", icon: Wallet },
  { id: "reviews", label: "12. Customer Reviews", icon: Star },
  { id: "analytics", label: "13. Shop Analytics", icon: BarChart3 },
  { id: "reports", label: "14. Sales Reports", icon: FileSpreadsheet },
  { id: "notifications", label: "15. Notifications", icon: Bell },
  { id: "settings", label: "16. Shop Settings", icon: Settings },
];

export default function SellerDashboardPage() {
  const queryClient = useQueryClient();
  const { user } = useAppStore();
  const [tab, setTab] = useState<SellerModule>("overview");
  const [msg, setMsg] = useState("");

  // Add Product Form State
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [basePrice, setBasePrice] = useState(120);
  const [discountPrice, setDiscountPrice] = useState("");
  const [baseCurrency, setBaseCurrency] = useState("INR");
  const [material, setMaterial] = useState("Hand-Carved Timber & Brass");
  const [craftingTechnique, setCraftingTechnique] = useState("Traditional Workshop Chisel");
  const [dimensions, setDimensions] = useState("30 x 18 x 18 cm");
  const [weightKg, setWeightKg] = useState(1.5);
  const [stockQuantity, setStockQuantity] = useState(10);
  const [productionTimeDays, setProductionTimeDays] = useState(4);
  const [model3dPreset, setModel3dPreset] = useState("amphora_vase");
  const [model3dUrl, setModel3dUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [imageUrls, setImageUrls] = useState("https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80");
  const [description, setDescription] = useState("");

  // Payout State
  const [payoutAmount, setPayoutAmount] = useState("");

  // Shop Settings State
  const [shopDesc, setShopDesc] = useState("");
  const [processingDays, setProcessingDays] = useState(3);

  const { data, isLoading } = useQuery({
    queryKey: ["seller-dashboard"],
    enabled: Boolean(user && (user.role === "seller" || user.role === "admin" || user.role === "super_admin")),
    queryFn: async () => (await api.get("/seller/dashboard")).data.data,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["seller-categories"],
    queryFn: async () => (await api.get("/categories")).data.data,
  });

  if (!user || !["seller", "admin", "super_admin"].includes(user.role)) {
    return (
      <MarketplaceShell>
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <h1 className="font-serif text-3xl text-[#1F1B18]">Seller Studio Access Required</h1>
          <p className="mt-2 text-xs text-[#5E554D]">Sign in with a seller account (e.g. seller@artisora.world) or register your atelier.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login" className="rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#FAF7F2]">
              Seller Sign In
            </Link>
            <Link href="/seller/register" className="rounded-full border border-[#D8C8B4] px-6 py-2.5 text-xs font-semibold">
              Open Atelier
            </Link>
          </div>
        </div>
      </MarketplaceShell>
    );
  }

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["seller-dashboard"] });

  const handleUploadFiles = async (files: FileList | null, target: "images" | "glb" | "video") => {
    if (!files?.length) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    try {
      const res = await api.post("/seller/upload-media", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const urls: string[] = res.data.data.urls || [];
      if (target === "images") setImageUrls((prev) => [prev, ...urls].filter(Boolean).join(", "));
      if (target === "glb" && urls[0]) setModel3dUrl(urls[0]);
      if (target === "video" && urls[0]) setVideoUrl(urls[0]);
      setMsg(`Uploaded ${urls.length} file(s) successfully.`);
    } catch (err) {
      setMsg(extractErrorMessage(err));
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      const images = imageUrls.split(",").map((s) => s.trim()).filter(Boolean);
      await api.post("/seller/products", {
        title,
        categoryId: categoryId || categories[0]?._id,
        basePrice: Number(basePrice),
        discountPrice: discountPrice ? Number(discountPrice) : undefined,
        baseCurrency,
        material,
        craftingTechnique,
        dimensions,
        weightKg: Number(weightKg),
        stockQuantity: Number(stockQuantity),
        productionTimeDays: Number(productionTimeDays),
        model3dPreset,
        model3dUrl: model3dUrl || undefined,
        videoUrl: videoUrl || undefined,
        images,
        images360: images,
        description: description || `${title} — Handcrafted in ${data?.seller?.countryName}.`,
      });
      setTitle("");
      setDescription("");
      setMsg("Product added to your shop catalog!");
      refresh();
      setTab("manage_products");
    } catch (err) {
      setMsg(extractErrorMessage(err));
    }
  };

  const updateStock = async (productId: string, newQty: number) => {
    await api.patch(`/seller/products/${productId}`, { stockQuantity: Math.max(0, newQty) });
    refresh();
  };

  const dispatchOrderItem = async (itemId: string) => {
    await api.patch(`/seller/orders/${itemId}/ship`, { status: "shipped" });
    setMsg("Order marked shipped with generated international tracking.");
    refresh();
  };

  const requestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/seller/payouts/request", { amountUSD: Number(payoutAmount) });
      setPayoutAmount("");
      setMsg("Payout withdrawal request submitted.");
      refresh();
    } catch (err) {
      setMsg(extractErrorMessage(err));
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.patch("/seller/profile", {
      businessDescription: shopDesc || data?.profile?.businessDescription,
      defaultProcessingDays: processingDays,
    });
    setMsg("Shop settings saved.");
    refresh();
  };

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8DFD1] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Multi-Vendor Seller Studio</p>
            <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1F1B18]">
              {data?.seller?.shopName || "Artisan Atelier"}
            </h1>
          </div>
          <span className="rounded-full bg-[#1F1B18] px-4 py-1.5 text-xs font-semibold uppercase text-[#FAF7F2]">
            Status: {data?.seller?.approvalStatus || "loading"} • Base {data?.seller?.baseCurrency}
          </span>
        </div>

        {msg && <div className="mt-4 rounded-xl bg-[#F4EFE6] px-4 py-2.5 text-xs font-medium text-[#5C3D24]">{msg}</div>}

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="space-y-1 rounded-2xl border border-[#E8DFD1] bg-white p-3 lg:col-span-3 lg:self-start">
            {SELLER_TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                    tab === t.id ? "bg-[#1F1B18] text-[#FAF7F2]" : "text-[#5E554D] hover:bg-[#F4EFE6]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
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
                  <div className="space-y-6">
                    <h2 className="font-serif text-2xl font-semibold">Atelier Performance Overview</h2>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      <div className="rounded-2xl bg-[#FAF7F2] p-4">
                        <p className="text-[11px] text-[#5E554D]">Total Products</p>
                        <p className="mt-1 font-serif text-3xl font-bold">{data?.analytics?.totalProducts}</p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF7F2] p-4">
                        <p className="text-[11px] text-[#5E554D]">Total Orders</p>
                        <p className="mt-1 font-serif text-3xl font-bold">{data?.analytics?.totalOrders}</p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF7F2] p-4">
                        <p className="text-[11px] text-[#5E554D]">Gross Earnings (USD)</p>
                        <p className="mt-1 font-serif text-3xl font-bold">${data?.analytics?.grossEarningsUSD}</p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF7F2] p-4">
                        <p className="text-[11px] text-[#5E554D]">Available Payout</p>
                        <p className="mt-1 font-serif text-3xl font-bold text-[#7A5230]">
                          ${data?.analytics?.availableBalanceUSD}
                        </p>
                      </div>
                    </div>

                    {data?.lowStockProducts?.length > 0 && (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                        <strong>Low Stock Alert:</strong> {data.lowStockProducts.length} product(s) at 3 or fewer units.
                      </div>
                    )}
                  </div>
                )}

                {tab === "shop" && (
                  <div className="space-y-4 text-sm">
                    <h2 className="font-serif text-2xl font-semibold">My Shop Profile</h2>
                    <p className="text-xs text-[#5E554D]">{data?.profile?.businessDescription}</p>
                    <p className="text-xs">
                      <strong>Country:</strong> {data?.seller?.countryName} • <strong>Commission Rate:</strong>{" "}
                      {data?.seller?.commissionRate}%
                    </p>
                  </div>
                )}

                {tab === "add_product" && (
                  <form onSubmit={handleCreateProduct} className="space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">Add Handcrafted Product (Images, 360°, GLB/GLTF 3D)</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product Title" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                      <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm">
                        {categories.map((c: any) => (
                          <option key={c._id} value={c._id}>{c.name}</option>
                        ))}
                      </select>
                      <input type="number" required value={basePrice} onChange={(e) => setBasePrice(Number(e.target.value))} placeholder="Base Price" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                      <input type="number" value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value)} placeholder="Discount Price (Optional)" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                      <select value={baseCurrency} onChange={(e) => setBaseCurrency(e.target.value)} className="rounded-xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm">
                        {["INR", "USD", "EUR", "GBP", "JPY", "AED", "MXN", "MAD", "TRY", "IDR"].map((c) => (
                          <option key={c} value={c}>Native Currency: {c}</option>
                        ))}
                      </select>
                      <select value={model3dPreset} onChange={(e) => setModel3dPreset(e.target.value)} className="rounded-xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm">
                        <option value="amphora_vase">3D Preset: Pottery / Vase</option>
                        <option value="carved_bowl">3D Preset: Carved Bowl</option>
                        <option value="brass_lantern">3D Preset: Brass Lantern</option>
                        <option value="woven_basket">3D Preset: Woven Craft / Basket</option>
                        <option value="sculpture_bust">3D Preset: Sculpture</option>
                        <option value="jewellery_pendant">3D Preset: Jewellery Pendant</option>
                        <option value="glass_decanter">3D Preset: Blown Glass</option>
                      </select>
                      <input value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="Material" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                      <input value={craftingTechnique} onChange={(e) => setCraftingTechnique(e.target.value)} placeholder="Crafting Technique" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                      <input value={dimensions} onChange={(e) => setDimensions(e.target.value)} placeholder="Dimensions" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                      <input type="number" step="0.1" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} placeholder="Weight (kg)" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                      <input type="number" value={stockQuantity} onChange={(e) => setStockQuantity(Number(e.target.value))} placeholder="Stock Quantity" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                      <input type="number" value={productionTimeDays} onChange={(e) => setProductionTimeDays(Number(e.target.value))} placeholder="Processing Days" className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                    </div>

                    <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[#F4EFE6] p-4 sm:grid-cols-3 text-xs">
                      <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-white p-3">
                        <Upload className="h-4 w-4 text-[#7A5230]" /> Upload Images / 360°
                        <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleUploadFiles(e.target.files, "images")} />
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-white p-3">
                        <Upload className="h-4 w-4 text-[#7A5230]" /> Upload .GLB/.GLTF 3D
                        <input type="file" accept=".glb,.gltf" className="hidden" onChange={(e) => handleUploadFiles(e.target.files, "glb")} />
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-white p-3">
                        <Upload className="h-4 w-4 text-[#7A5230]" /> Upload Product Video
                        <input type="file" accept="video/*" className="hidden" onChange={(e) => handleUploadFiles(e.target.files, "video")} />
                      </label>
                    </div>

                    <input value={imageUrls} onChange={(e) => setImageUrls(e.target.value)} placeholder="Comma-separated Image URLs" className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-xs" />
                    <input value={model3dUrl} onChange={(e) => setModel3dUrl(e.target.value)} placeholder="GLB / GLTF 3D Model URL (Optional)" className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-xs" />
                    <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Craft story, provenance, and care details..." className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                    <button type="submit" className="rounded-full bg-[#1F1B18] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] hover:bg-[#7A5230]">
                      Publish Creation
                    </button>
                  </form>
                )}

                {(tab === "manage_products" || tab === "inventory") && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold">
                      {tab === "inventory" ? "Inventory Management" : "Manage Products"} ({data?.products?.length || 0})
                    </h2>
                    {(data?.products || []).map((p: any) => (
                      <div key={p._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8DFD1] p-3.5 text-xs">
                        <div className="flex items-center gap-3">
                          <img src={resolveImageUrl(p.images?.[0])} alt={p.title} className="h-12 w-12 rounded-xl object-cover" />
                          <div>
                            <p className="font-semibold text-[#1F1B18]">{p.title}</p>
                            <p className="text-[#5E554D]">{p.basePrice} {p.baseCurrency} • {p.approvalStatus}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span>Stock: <strong>{p.stockQuantity}</strong></span>
                          <button type="button" onClick={() => updateStock(p._id, p.stockQuantity + 5)} className="rounded-full border border-[#D8C8B4] px-2.5 py-1">+5</button>
                          <button type="button" onClick={() => updateStock(p._id, p.stockQuantity - 1)} className="rounded-full border border-[#D8C8B4] px-2.5 py-1">-1</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {(tab === "orders" || tab === "shipping") && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold">Orders & International Dispatch</h2>
                    {(data?.orderItems || []).map((oi: any) => (
                      <div key={oi._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8DFD1] p-4 text-xs">
                        <div>
                          <p className="font-semibold">{oi.title} (×{oi.quantity})</p>
                          <p className="text-[#5E554D]">
                            Order {oi.orderId?.orderNumber} • Destination: {oi.orderId?.shippingAddress?.countryName}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#F4EFE6] px-3 py-1 font-semibold uppercase text-[#7A5230]">
                            {oi.itemStatus}
                          </span>
                          {oi.itemStatus === "pending" && (
                            <button type="button" onClick={() => dispatchOrderItem(oi._id)} className="rounded-full bg-[#1F1B18] px-3.5 py-1.5 font-semibold text-[#FAF7F2]">
                              Mark Shipped
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "returns" && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold">Customer Returns</h2>
                    {!data?.refunds?.length ? <p className="text-xs text-[#5E554D]">No return requests.</p> : data.refunds.map((r: any) => (
                      <div key={r._id} className="rounded-xl border border-[#E8DFD1] p-4 text-xs">
                        <p className="font-semibold">{r.reason}</p>
                        <p className="text-[#5E554D]">Status: {r.status}</p>
                      </div>
                    ))}
                  </div>
                )}

                {(tab === "revenue" || tab === "commissions" || tab === "analytics" || tab === "reports") && (
                  <div className="space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">Revenue, Commissions & Sales Reports</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
                      <div className="rounded-2xl bg-[#FAF7F2] p-4">
                        <p className="text-[#5E554D]">Marketplace Commission Rate</p>
                        <p className="mt-1 text-2xl font-bold">{data?.seller?.commissionRate}%</p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF7F2] p-4">
                        <p className="text-[#5E554D]">Total Units Sold</p>
                        <p className="mt-1 text-2xl font-bold">{data?.analytics?.totalSalesUnits}</p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF7F2] p-4">
                        <p className="text-[#5E554D]">Total Product Views</p>
                        <p className="mt-1 text-2xl font-bold">{data?.analytics?.totalViews}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {(data?.commissions || []).map((c: any) => (
                        <div key={c._id} className="flex justify-between rounded-xl border border-[#E8DFD1] p-3 text-xs">
                          <span>Gross ${c.grossAmountUSD} USD (Fee {c.commissionRatePercent}%: -${c.commissionAmountUSD})</span>
                          <span className="font-bold text-emerald-700">Net +${c.sellerNetUSD} USD</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "payouts" && (
                  <div className="space-y-5">
                    <h2 className="font-serif text-2xl font-semibold">Payouts & Withdrawals</h2>
                    <p className="text-xs text-[#5E554D]">Available Balance: <strong>${data?.seller?.availableBalanceUSD} USD</strong></p>
                    <form onSubmit={requestPayout} className="flex max-w-sm gap-2">
                      <input type="number" required min={1} value={payoutAmount} onChange={(e) => setPayoutAmount(e.target.value)} placeholder="Amount USD" className="flex-1 rounded-xl border border-[#D8C8B4] px-3 py-2 text-xs" />
                      <button type="submit" className="rounded-full bg-[#1F1B18] px-5 py-2 text-xs font-semibold text-[#FAF7F2]">Request Payout</button>
                    </form>
                    <div className="space-y-2">
                      {(data?.payouts || []).map((p: any) => (
                        <div key={p._id} className="flex justify-between rounded-xl border border-[#E8DFD1] p-3 text-xs">
                          <span>{p.payoutNumber} • ${p.amountUSD} USD</span>
                          <span className="font-semibold uppercase text-[#7A5230]">{p.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "reviews" && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold">Customer Reviews</h2>
                    {(data?.reviews || []).map((r: any) => (
                      <div key={r._id} className="rounded-xl border border-[#E8DFD1] p-4 text-xs">
                        <p className="font-semibold">{r.title} ({r.rating}★) — {r.reviewerName}</p>
                        <p className="mt-1 text-[#5E554D]">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "notifications" && (
                  <div className="space-y-2">
                    <h2 className="font-serif text-2xl font-semibold">Workshop Notifications</h2>
                    {(data?.notifications || []).map((n: any) => (
                      <div key={n._id} className="rounded-xl border border-[#E8DFD1] p-3 text-xs">
                        <p className="font-semibold">{n.title}</p>
                        <p className="text-[#5E554D]">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "settings" && (
                  <form onSubmit={saveSettings} className="max-w-lg space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">Shop Settings</h2>
                    <textarea rows={3} value={shopDesc} onChange={(e) => setShopDesc(e.target.value)} placeholder={data?.profile?.businessDescription} className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                    <input type="number" value={processingDays} onChange={(e) => setProcessingDays(Number(e.target.value))} placeholder="Default Processing Days" className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm" />
                    <button type="submit" className="rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#FAF7F2]">Save Shop Settings</button>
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
