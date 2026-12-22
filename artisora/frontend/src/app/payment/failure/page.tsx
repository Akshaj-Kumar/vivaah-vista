import React from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";

export default function PaymentFailurePage() {
  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <AlertTriangle className="mx-auto h-16 w-16 text-amber-700" />
        <h1 className="mt-4 font-serif text-4xl font-semibold text-[#1F1B18]">Payment Incomplete</h1>
        <p className="mt-2 text-sm text-[#5E554D]">
          No funds were captured. Your handcrafted items remain safely reserved in your collector bag.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/checkout" className="rounded-full bg-[#1F1B18] px-6 py-3 text-xs font-semibold text-[#FAF7F2]">
            Retry Checkout
          </Link>
          <Link href="/contact" className="rounded-full border border-[#D8C8B4] px-6 py-3 text-xs font-semibold">
            Contact Support
          </Link>
        </div>
      </div>
    </MarketplaceShell>
  );
}
