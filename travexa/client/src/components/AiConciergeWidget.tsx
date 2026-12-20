import React, { useState } from 'react';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import { api } from '../lib/api';

interface ChatMsg {
  sender: 'user' | 'bot';
  text: string;
}

export const AiConciergeWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      sender: 'bot',
      text: 'Welcome to TRAVEXA AI Concierge! Ask me about destinations, hotels, our Customized Trip Planner, or share your TVX booking reference to check recorded status.',
    },
  ]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [...prev, { sender: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/support/ai-chat', { message: trimmed });
      setMessages((prev) => [...prev, { sender: 'bot', text: data.data?.reply || 'Please try again.' }]);
    } catch {
      setMessages((prev) => [...prev, { sender: 'bot', text: 'Unable to reach AI Concierge right now.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-[330px] sm:w-[370px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[500px]">
          <div className="travexa-gradient text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-orange-400" />
              <div>
                <div className="text-sm font-bold">TRAVEXA AI Concierge</div>
                <div className="text-[10px] text-blue-200">Destinations • Trip Planning • Verified Status</div>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-slate-50 dark:bg-slate-950">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line max-w-[88%] ${
                  m.sender === 'user'
                    ? 'ml-auto bg-blue-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <div className="text-xs text-slate-400 italic px-2">TRAVEXA AI is typing...</div>}
          </div>

          <form onSubmit={sendMessage} className="p-2.5 border-t border-slate-200 dark:border-slate-800 flex gap-2 bg-white dark:bg-slate-900">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Goa, Dubai, hotels, or TVX-..."
              className="flex-1 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="p-2 rounded-xl bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0A192F] to-[#1D4ED8] text-white px-4 py-3 shadow-xl hover:scale-105 transition-transform border border-blue-400/30"
        >
          <MessageSquare className="h-5 w-5 text-orange-400" />
          <span className="text-xs font-bold hidden sm:inline">TRAVEXA AI</span>
        </button>
      )}
    </div>
  );
};
