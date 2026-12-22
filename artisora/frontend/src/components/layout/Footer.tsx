"use client";

import React from "react";
import Link from "next/link";
import { Globe, ShieldCheck, Truck, Award } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export function Footer() {
  const { exchangeRateSource, exchangeRateUpdatedAt, currency } = useAppStore();

  return (
    <footer className="border-t border-[#D8C8B4]/60 bg-[#1F1B18] text-[#E8DFD1]">
      {/* Trust Pillars */}
      <div className="border-b border-[#342D27]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div className="flex items-start gap-3.5">
            <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#B8863B]" />
            <div>
              <h4 className="font-serif text-base font-semibold text-[#FAF7F2]">Verified Master Artisans</h4>
              <p className="mt-1 text-xs leading-relaxed text-[#B5A99B]">
                Every guild & studio is vetted for authentic handmade provenance.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Globe className="mt-0.5 h-5 w-5 shrink-0 text-[#B8863B]" />
            <div>
              <h4 className="font-serif text-base font-semibold text-[#FAF7F2]">Live Multi-Currency</h4>
              <p className="mt-1 text-xs leading-relaxed text-[#B5A99B]">
                Artisan native pricing preserved; live conversion to {currency}.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#B8863B]" />
            <div>
              <h4 className="font-serif text-base font-semibold text-[#FAF7F2]">Insured Global Dispatch</h4>
              <p className="mt-1 text-xs leading-relaxed text-[#B5A99B]">
                Archival crating via DHL Express, FedEx International, UPS & India Post.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#B8863B]" />
            <div>
              <h4 className="font-serif text-base font-semibold text-[#FAF7F2]">14-Day Collector Guarantee</h4>
              <p className="mt-1 text-xs leading-relaxed text-[#B5A99B]">
                PCI-compliant Stripe & Razorpay settlements with full buyer protection.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-14 sm:px-6 md:grid-cols-5">
        <div className="col-span-2 md:col-span-2">
          <Link href="/" className="inline-block">
            <span className="font-serif text-3xl font-bold tracking-[0.14em] text-[#FAF7F2]">ARTISORA</span>
          </Link>
          <p className="mt-1 text-[11px] uppercase tracking-[0.24em] text-[#B8863B]">The World of Handmade</p>
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#B5A99B]">
            A global multi-vendor sanctuary connecting master potters, weavers, metalworkers, carvers, and ateliers from
            every continent directly with collectors worldwide.
          </p>
          <div className="mt-5 text-[11px] text-[#9A8E80]">
            Exchange rate feed: <span className="text-[#E8DFD1]">{exchangeRateSource}</span>
            {exchangeRateUpdatedAt ? ` • Updated ${new Date(exchangeRateUpdatedAt).toLocaleDateString()}` : ""}
          </div>
        </div>

        <div>
          <h5 className="font-serif text-base font-semibold text-[#FAF7F2]">Marketplace</h5>
          <ul className="mt-4 space-y-2.5 text-xs text-[#B5A99B]">
            <li><Link href="/shop" className="hover:text-[#FAF7F2]">Shop All Creations</Link></li>
            <li><Link href="/categories" className="hover:text-[#FAF7F2]">All 35 Categories</Link></li>
            <li><Link href="/artisans" className="hover:text-[#FAF7F2]">Explore Artisans</Link></li>
            <li><Link href="/countries" className="hover:text-[#FAF7F2]">Explore by Country</Link></li>
            <li><Link href="/blog" className="hover:text-[#FAF7F2]">Collector Journal</Link></li>
          </ul>
        </div>

        <div>
          <h5 className="font-serif text-base font-semibold text-[#FAF7F2]">Portals</h5>
          <ul className="mt-4 space-y-2.5 text-xs text-[#B5A99B]">
            <li><Link href="/dashboard" className="hover:text-[#FAF7F2]">Customer Dashboard</Link></li>
            <li><Link href="/track-order" className="hover:text-[#FAF7F2]">Track Your Order</Link></li>
            <li><Link href="/seller/register" className="hover:text-[#FAF7F2]">Become a Seller</Link></li>
            <li><Link href="/seller" className="hover:text-[#FAF7F2]">Seller Studio</Link></li>
            <li><Link href="/admin/login" className="hover:text-[#FAF7F2]">Admin Console</Link></li>
          </ul>
        </div>

        <div>
          <h5 className="font-serif text-base font-semibold text-[#FAF7F2]">Policies & Care</h5>
          <ul className="mt-4 space-y-2.5 text-xs text-[#B5A99B]">
            <li><Link href="/about" className="hover:text-[#FAF7F2]">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-[#FAF7F2]">Contact Concierge</Link></li>
            <li><Link href="/faq" className="hover:text-[#FAF7F2]">FAQ</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-[#FAF7F2]">Shipping & Duties</Link></li>
            <li><Link href="/return-policy" className="hover:text-[#FAF7F2]">Return Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-[#FAF7F2]">Privacy & GDPR</Link></li>
            <li><Link href="/terms" className="hover:text-[#FAF7F2]">Terms & Conditions</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#342D27] py-6 text-center text-[11px] text-[#9A8E80]">
        © {new Date().getFullYear()} ARTISORA — The World of Handmade. All rights reserved internationally.
      </div>
    </footer>
  );
}
