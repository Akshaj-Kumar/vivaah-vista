"use client";

import React from "react";
import { motion } from "framer-motion";

export function LoadingScreen({ label = "Curating Artisanal Works..." }: { label?: string }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center bg-[#FAF7F2] px-6 text-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 2.8, ease: "linear" }}
        className="mb-5 h-11 w-11 rounded-full border-2 border-[#D8C8B4] border-t-[#7A5230]"
      />
      <p className="font-serif text-xl tracking-wide text-[#1F1B18]">ARTISORA</p>
      <p className="mt-1 text-xs uppercase tracking-[0.22em] text-[#7A5230]">{label}</p>
    </div>
  );
}
