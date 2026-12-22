import React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";

export default function PaymentSuccessPage() {
  return (
    <MarketplaceShell>
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-700" />
        <h1 className="mt-4 font-serif text-4xl font-semibold text-[#1F1B18]">Payment Confirmed</h1>
        <p className="mt-2 text-sm text-[#5E554D]">
          Your handcrafted acquisition has been verified and sent to the artisan workshop for archival crating.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/dashboard" className="rounded-full bg-[#1F1B18] px-6 py-3 text-xs font-semibold text-[#FAF7F2]">
            View My Orders
          </Link>
          <Link href="/shop" className="rounded-full border border-[#D8C8B4] px-6 py-3 text-xs font-semibold">
            Continue Exploring
          </Link>
        </div>
      </div>
    </MarketplaceShell>
  );
}
