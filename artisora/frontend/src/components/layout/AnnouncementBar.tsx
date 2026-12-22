"use client";

import React from "react";
import Link from "next/link";
import { Globe, Sparkles, X } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { LANGUAGE_OPTIONS } from "@/lib/formatters";

export function AnnouncementBar() {
  const { countryName, countryFlag, currency, suggestedLanguage, setLanguage, dismissLanguageSuggestion } =
    useAppStore();

  const suggestedLangObj = LANGUAGE_OPTIONS.find((l) => l.code === suggestedLanguage);

  return (
    <div className="bg-[#1F1B18] text-[#FAF7F2]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11px] tracking-wide sm:px-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#B8863B]" />
          <span>
            Complimentary Insured Global Express Over $280 • Code{" "}
            <strong className="text-[#E8DFD1]">ARTISAN15</strong> for 15% Off
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[#D8C8B4]">
            <Globe className="h-3.5 w-3.5 text-[#B8863B]" />
            <span>
              Delivering to {countryFlag} {countryName} ({currency})
            </span>
          </span>

          {suggestedLangObj && (
            <div className="flex items-center gap-1.5 rounded-full bg-[#7A5230] px-2.5 py-0.5 text-[10px] text-[#FAF7F2]">
              <button
                type="button"
                onClick={() => setLanguage(suggestedLangObj.code)}
                className="underline-offset-2 hover:underline"
              >
                Switch to {suggestedLangObj.native}?
              </button>
              <button type="button" onClick={dismissLanguageSuggestion} aria-label="Dismiss language suggestion">
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          <Link href="/track-order" className="hidden text-[#E8DFD1] underline-offset-4 hover:underline md:inline">
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}
