"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Send, MessageCircle } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl } from "@/lib/api";
import { formatMoney } from "@/lib/formatters";

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
  recommendations?: any[];
}

export function AICuratorWidget() {
  const { aiOpen, setAiOpen, currency, language } = useAppStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: "Welcome to ARTISORA. Describe a material, country, or gift occasion (for example: 'handmade ceramic vase from Japan' or 'brass lantern for warm dining room') and I will curate authentic pieces from our catalog.",
    },
  ]);

  const sendQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setLoading(true);
    try {
      const res = await api.post("/search/assistant", { query: q, currency });
      const data = res.data?.data;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data?.reply || "Here are curated handmade creations matching your inquiry:",
          recommendations: data?.recommendations || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Unable to connect to curator service right now. Please try browsing Shop All." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setAiOpen(!aiOpen)}
        aria-label="Open ARTISORA AI Craft Curator"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#1F1B18] px-4 py-3 text-xs font-semibold text-[#FAF7F2] shadow-xl transition hover:bg-[#7A5230]"
      >
        <MessageCircle className="h-4 w-4 text-[#B8863B]" />
        <span className="hidden sm:inline">Craft Concierge</span>
      </button>

      <AnimatePresence>
        {aiOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            className="fixed bottom-20 right-5 z-50 flex h-[480px] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#D8C8B4] bg-[#FAF7F2] shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#1F1B18] px-4 py-3 text-[#FAF7F2]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#B8863B]" />
                <div>
                  <p className="font-serif text-base font-semibold">ARTISORA Craft Concierge</p>
                  <p className="text-[10px] text-[#D8C8B4]">Intelligent Global Discovery</p>
                </div>
              </div>
              <button type="button" onClick={() => setAiOpen(false)} className="rounded-full p-1 hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                      m.role === "user"
                        ? "bg-[#7A5230] text-[#FAF7F2]"
                        : "border border-[#E8DFD1] bg-white text-[#1F1B18]"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.recommendations && m.recommendations.length > 0 && (
                    <div className="mt-2 grid w-full grid-cols-1 gap-2">
                      {m.recommendations.map((rec: any) => (
                        <Link
                          key={rec._id}
                          href={`/products/${rec.slug}`}
                          onClick={() => setAiOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl border border-[#E8DFD1] bg-white p-2 hover:border-[#7A5230]"
                        >
                          <img src={resolveImageUrl(rec.image)} alt={rec.title} className="h-11 w-11 rounded-lg object-cover" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-serif text-xs font-semibold text-[#1F1B18]">{rec.title}</p>
                            <p className="text-[10px] text-[#5E554D]">{rec.countryName}</p>
                            <p className="text-[11px] font-semibold text-[#7A5230]">
                              {formatMoney(rec.pricing.convertedAmount, rec.pricing.displayCurrency, language)}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {loading && <p className="text-[11px] italic text-[#7A5230]">Searching global artisan ateliers...</p>}
            </div>

            <form onSubmit={sendQuery} className="flex items-center gap-2 border-t border-[#E8DFD1] bg-white p-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for pottery, marble, textiles..."
                className="flex-1 bg-transparent text-xs text-[#1F1B18] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-full bg-[#1F1B18] p-2 text-[#FAF7F2] hover:bg-[#7A5230] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
