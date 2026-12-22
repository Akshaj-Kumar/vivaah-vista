"use client";

import React, { useState } from "react";
import { Product3DViewer } from "./Product3DViewer";

const SHOWCASE_PIECES = [
  {
    label: "Jaipur Cobalt Amphora",
    origin: "India",
    preset: "amphora_vase",
    colors: { primary: "#2E5A88", secondary: "#F2ECE1", accent: "#C49A45" },
  },
  {
    label: "Fez Pierced Brass Lantern",
    origin: "Morocco",
    preset: "brass_lantern",
    colors: { primary: "#C89B3C", secondary: "#70521B", accent: "#F5DEB3" },
  },
  {
    label: "Cotswold Walnut Bowl",
    origin: "United Kingdom",
    preset: "carved_bowl",
    colors: { primary: "#7A4E2D", secondary: "#D8C0A2", accent: "#B8863B" },
  },
];

export function Hero3DShowcase() {
  const [selected, setSelected] = useState(0);
  const current = SHOWCASE_PIECES[selected];

  return (
    <div className="relative">
      <Product3DViewer
        title={current.label}
        preset={current.preset}
        colors={current.colors}
        compact
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-[#5E554D]">
          <span className="font-semibold text-[#1F1B18]">{current.label}</span> — {current.origin}
        </div>
        <div className="flex gap-1.5">
          {SHOWCASE_PIECES.map((piece, idx) => (
            <button
              key={piece.label}
              type="button"
              onClick={() => setSelected(idx)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                selected === idx
                  ? "border-[#7A5230] bg-[#7A5230] text-[#FAF7F2]"
                  : "border-[#D8C8B4] bg-[#FAF7F2] text-[#5E554D] hover:border-[#7A5230]"
              }`}
            >
              {piece.origin}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
