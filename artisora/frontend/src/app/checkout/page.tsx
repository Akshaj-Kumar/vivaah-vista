"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { CheckCircle2, ShieldCheck, Truck, CreditCard, FileText, ArrowRight, ArrowLeft } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { useAppStore } from "@/store/useAppStore";
import { api, API_BASE_URL, extractErrorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/formatters";

const STEPS = [
  "Customer Information",
  "Shipping Address",
  "Delivery Method",
  "Payment Method",
  "Order Review",
  "Order Confirmation",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user, currency, countryCode, countryName, language, setCartCount } = useAppStore();

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("+1-555-0190");

  const [street, setStreet] = useState("");
  const [apartment, setApartment] = useState("");
  const [city, setCity] = useState("");
  const [stateRegion, setStateRegion] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [destCountry, setDestCountry] = useState(countryCode || "US");

  const [carrierCode, setCarrierCode] = useState("DHL_INTL");
  const [paymentGateway, setPaymentGateway] = useState<"stripe" | "razorpay" | "sandbox">("sandbox");

  const [confirmedOrder, setConfirmedOrder] = useState<any>(null);

  const { data: cart } = useQuery({
    queryKey: ["checkout-cart", currency, destCountry, carrierCode],
    queryFn: async () =>
      (await api.get(`/cart?currency=${currency}&country=${destCountry}&carrier=${carrierCode}`)).data.data,
  });

  const handleConfirmOrder = async () => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const orderRes = await api.post("/orders", {
        customerInfo: { fullName, email, phone },
        shippingAddress: {
          fullName,
          phone,
          street,
          apartment,
          city,
          state: stateRegion,
          postalCode,
          countryCode: destCountry,
          countryName: destCountry === countryCode ? countryName : destCountry,
        },
        carrierCode,
        paymentGateway,
        displayCurrency: currency,
      });

      const orderData = orderRes.data.data;
      const orderNumber = orderData.order.orderNumber;

      // Create server-side payment intent & verify settlement
      const intentRes = await api.post("/payments/create-intent", {
        orderNumber,
        gateway: paymentGateway,
      });

      const verifyRes = await api.post("/payments/verify", {
        orderNumber,
        gateway: paymentGateway,
        gatewayPaymentId: intentRes.data.data.intent.gatewayPaymentId,
      });

      setConfirmedOrder({
        order: verifyRes.data.data.order,
        trackingNumber: orderData.trackingNumber,
        paymentRoute: orderData.paymentRoute,
      });
      setCartCount(0);
      setStep(5);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, "Checkout failed. Please review your details."));
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5230]">Secure Global Checkout</p>
          <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1F1B18]">Complete Your Acquisition</h1>

          {/* Animated Progress Bar */}
          <div className="mt-6">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8DFD1]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.4 }}
                className="h-full rounded-full bg-[#7A5230]"
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] sm:grid-cols-6">
              {STEPS.map((label, idx) => (
                <div
                  key={label}
                  className={`font-medium ${
                    idx === step ? "font-bold text-[#1F1B18]" : idx < step ? "text-[#7A5230]" : "text-[#8E8275]"
                  }`}
                >
                  {idx + 1}. {label}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs sm:p-8 lg:col-span-8">
            {errorMsg && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            {/* Step 1 */}
            {step === 0 && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold">1. Customer Information</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Full Name</label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Clara Sterling"
                      className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="clara@example.com"
                      className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Phone (for courier delivery)</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!fullName || !email) {
                      setErrorMsg("Please provide your full name and email.");
                      return;
                    }
                    setErrorMsg("");
                    setStep(1);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1F1B18] px-7 py-3 text-xs font-semibold text-[#FAF7F2]"
                >
                  Continue to Shipping Address <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Step 2 */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold">2. International Shipping Address</h2>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Street Address</label>
                  <input
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="418 Crosby Street"
                    className="w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    value={apartment}
                    onChange={(e) => setApartment(e.target.value)}
                    placeholder="Apt / Suite (Optional)"
                    className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    value={stateRegion}
                    onChange={(e) => setStateRegion(e.target.value)}
                    placeholder="State / Province"
                    className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Postal / ZIP Code"
                    className="rounded-xl border border-[#D8C8B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Destination Country Code</label>
                  <select
                    value={destCountry}
                    onChange={(e) => setDestCountry(e.target.value)}
                    className="w-full rounded-xl border border-[#D8C8B4] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="US">United States (US)</option>
                    <option value="IN">India (IN)</option>
                    <option value="GB">United Kingdom (GB)</option>
                    <option value="FR">France (FR)</option>
                    <option value="DE">Germany (DE)</option>
                    <option value="IT">Italy (IT)</option>
                    <option value="JP">Japan (JP)</option>
                    <option value="AE">United Arab Emirates (AE)</option>
                    <option value="CA">Canada (CA)</option>
                    <option value="AU">Australia (AU)</option>
                    <option value="SG">Singapore (SG)</option>
                    <option value="SA">Saudi Arabia (SA)</option>
                  </select>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(0)} className="inline-flex items-center gap-1 rounded-full border border-[#D8C8B4] px-5 py-2.5 text-xs font-semibold">
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!street || !city || !stateRegion || !postalCode) {
                        setErrorMsg("Please complete all required address fields.");
                        return;
                      }
                      setErrorMsg("");
                      setStep(2);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1F1B18] px-7 py-3 text-xs font-semibold text-[#FAF7F2]"
                  >
                    Continue to Delivery Method <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold">3. International Delivery Method</h2>
                <div className="space-y-3">
                  {(cart?.shipping?.availableMethods || []).map((m: any) => (
                    <label
                      key={m.carrierCode}
                      className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition ${
                        carrierCode === m.carrierCode ? "border-[#7A5230] bg-[#FAF7F2]" : "border-[#E8DFD1]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="carrier"
                          checked={carrierCode === m.carrierCode}
                          onChange={() => setCarrierCode(m.carrierCode)}
                          className="mt-1"
                        />
                        <div>
                          <p className="flex items-center gap-2 text-sm font-semibold text-[#1F1B18]">
                            <Truck className="h-4 w-4 text-[#7A5230]" /> {m.name}
                          </p>
                          <p className="text-xs text-[#5E554D]">{m.description}</p>
                          <p className="mt-1 text-[11px] font-medium text-[#7A5230]">Est. {m.estimatedDays}</p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold">
                        {m.feeUSD === 0 ? "Complimentary" : `$${m.feeUSD} USD`}
                      </span>
                    </label>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(1)} className="rounded-full border border-[#D8C8B4] px-5 py-2.5 text-xs font-semibold">
                    Back
                  </button>
                  <button type="button" onClick={() => setStep(3)} className="rounded-full bg-[#1F1B18] px-7 py-3 text-xs font-semibold text-[#FAF7F2]">
                    Continue to Payment Method
                  </button>
                </div>
              </div>
            )}

            {/* Step 4 */}
            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold">4. Payment Gateway</h2>
                <p className="text-xs text-[#5E554D]">
                  ARTISORA never stores raw card numbers or CVV. Payments settle transparently according to gateway currency support.
                </p>

                <div className="space-y-3">
                  {[
                    {
                      id: "stripe",
                      title: "Stripe International (Cards, Apple Pay, Google Pay)",
                      desc: "Supports USD, EUR, GBP, JPY, CAD, AUD, SGD, AED. Uses test/sandbox simulation unless STRIPE_SECRET_KEY is configured.",
                    },
                    {
                      id: "razorpay",
                      title: "Razorpay India (UPI, NetBanking, Indian Cards)",
                      desc: "Processes Indian payments in INR ₹ (converts automatically if display currency differs). Uses sandbox simulation if keys unset.",
                    },
                    {
                      id: "sandbox",
                      title: "ARTISORA Verified Sandbox Test Checkout",
                      desc: "Immediate end-to-end test payment verification generating order, inventory decrement, invoice PDF & tracking.",
                    },
                  ].map((gw) => (
                    <label
                      key={gw.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${
                        paymentGateway === gw.id ? "border-[#7A5230] bg-[#FAF7F2]" : "border-[#E8DFD1]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="gateway"
                        checked={paymentGateway === gw.id}
                        onChange={() => setPaymentGateway(gw.id as any)}
                        className="mt-1"
                      />
                      <div>
                        <p className="flex items-center gap-2 text-sm font-semibold text-[#1F1B18]">
                          <CreditCard className="h-4 w-4 text-[#7A5230]" /> {gw.title}
                        </p>
                        <p className="mt-1 text-xs text-[#5E554D]">{gw.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(2)} className="rounded-full border border-[#D8C8B4] px-5 py-2.5 text-xs font-semibold">
                    Back
                  </button>
                  <button type="button" onClick={() => setStep(4)} className="rounded-full bg-[#1F1B18] px-7 py-3 text-xs font-semibold text-[#FAF7F2]">
                    Review Order
                  </button>
                </div>
              </div>
            )}

            {/* Step 5 */}
            {step === 4 && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold">5. Order & Duties Review</h2>
                <div className="rounded-2xl bg-[#F4EFE6] p-4 text-xs space-y-1.5">
                  <p><strong>Recipient:</strong> {fullName} ({email})</p>
                  <p><strong>Ship To:</strong> {street}, {city}, {stateRegion} {postalCode}, {destCountry}</p>
                  <p><strong>Carrier:</strong> {cart?.shipping?.carrierName} ({cart?.shipping?.estimatedDays})</p>
                  <p><strong>Gateway:</strong> {paymentGateway.toUpperCase()} • Display Currency: {currency}</p>
                  {paymentGateway === "razorpay" && currency !== "INR" && (
                    <p className="font-semibold text-[#7A5230]">
                      Note: Razorpay settles in INR ₹. Your card/UPI will be charged the equivalent INR total.
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(3)} className="rounded-full border border-[#D8C8B4] px-5 py-2.5 text-xs font-semibold">
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmOrder}
                    className="inline-flex items-center gap-2 rounded-full bg-[#7A5230] px-8 py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] hover:bg-[#1F1B18] disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {submitting ? "Verifying & Confirming..." : "Confirm & Pay Securely"}
                  </button>
                </div>
              </div>
            )}

            {/* Step 6 */}
            {step === 5 && confirmedOrder && (
              <div className="py-4 text-center">
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-700" />
                <h2 className="mt-3 font-serif text-3xl font-semibold text-[#1F1B18]">Order Confirmed</h2>
                <p className="mt-2 text-sm text-[#5E554D]">
                  Order Number: <strong className="text-[#1F1B18]">{confirmedOrder.order.orderNumber}</strong> • Tracking:{" "}
                  <strong className="text-[#7A5230]">{confirmedOrder.trackingNumber}</strong>
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <a
                    href={`${API_BASE_URL}/orders/${confirmedOrder.order.orderNumber}/invoice`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#1F1B18]"
                  >
                    <FileText className="h-4 w-4" /> Download Official PDF Invoice
                  </a>
                  <button
                    type="button"
                    onClick={() => router.push(`/track-order?order=${confirmedOrder.order.orderNumber}`)}
                    className="rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs font-semibold text-[#FAF7F2]"
                  >
                    Track Shipment
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Cart Totals Summary */}
          <aside className="rounded-3xl border border-[#E8DFD1] bg-white p-6 lg:col-span-4 lg:self-start">
            <h3 className="font-serif text-xl font-semibold text-[#1F1B18]">Acquisition Summary</h3>
            {cart?.items?.length ? (
              <div className="mt-4 space-y-2.5 text-xs">
                {cart.items.map((item: any) => (
                  <div key={item._id} className="flex justify-between">
                    <span className="truncate pr-2 text-[#5E554D]">
                      {item.quantity}× {item.title}
                    </span>
                    <span className="shrink-0 font-semibold">
                      {formatMoney(item.pricing.convertedLineAmount, item.pricing.displayCurrency, language)}
                    </span>
                  </div>
                ))}
                <div className="space-y-1.5 border-t border-[#E8DFD1] pt-3">
                  <div className="flex justify-between text-[#5E554D]">
                    <span>Shipping</span>
                    <span>
                      {cart.totalsDisplay.shipping === 0
                        ? "Complimentary"
                        : formatMoney(cart.totalsDisplay.shipping, cart.totalsDisplay.currency, language)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5E554D]">
                    <span>Regional Tax / VAT</span>
                    <span>{formatMoney(cart.totalsDisplay.tax, cart.totalsDisplay.currency, language)}</span>
                  </div>
                  <div className="flex justify-between text-[#5E554D]">
                    <span>Est. Customs Duties</span>
                    <span>{formatMoney(cart.totalsDisplay.dutiesEstimate, cart.totalsDisplay.currency, language)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E8DFD1] pt-2 text-base font-bold text-[#1F1B18]">
                    <span>Total</span>
                    <span>{formatMoney(cart.totalsDisplay.total, cart.totalsDisplay.currency, language)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 text-xs text-[#5E554D]">
                {confirmedOrder ? (
                  <p>Payment status: <strong>{confirmedOrder.order.paymentStatus.toUpperCase()}</strong></p>
                ) : (
                  <Link href="/shop" className="text-[#7A5230] underline">Return to shop</Link>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </MarketplaceShell>
  );
}
