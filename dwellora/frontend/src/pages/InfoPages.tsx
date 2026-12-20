import React, { useState } from 'react';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

export const AboutPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
    <div className="rounded-3xl bg-[#101B2B] text-white p-8 sm:p-12 space-y-3">
      <span className="text-xs font-bold uppercase text-[#C8A56A]">About DWELLORA</span>
      <h1 className="text-3xl sm:text-4xl font-extrabold">Your Space. Our Responsibility.</h1>
      <p className="text-slate-300 text-sm sm:text-base max-w-3xl">
        DWELLORA is built as India&apos;s comprehensive, technology-driven marketplace uniting everyday home repairs,
        deep sanitization, property management, corporate facility contracts, and PSARA-compliant security staffing.
      </p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {[
        { title: 'Built on Honest Verification', body: 'We strictly separate development sample profiles from verified professionals. No provider carries a verified badge without Admin document approval.' },
        { title: 'Transparent Pricing Engine', body: 'Standard tasks offer upfront estimates; complex renovations, painting, and security contracts use formal inspections and custom quotations.' },
        { title: 'India-First, Global Architecture', body: 'Launching across major Indian cities with Razorpay UPI/cards, GST PDF invoicing, EN/HI multi-language support, and scalable MongoDB Atlas architecture.' },
      ].map((c) => (
        <div key={c.title} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#C8A56A]" />
          <h2 className="font-bold text-base">{c.title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{c.body}</p>
        </div>
      ))}
    </div>
  </div>
);

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="space-y-4">
        <span className="text-xs font-bold uppercase text-[#C8A56A]">Contact DWELLORA</span>
        <h1 className="text-3xl font-extrabold">We&apos;re Here 24/7 for Homes & Enterprises</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Reach out for emergency support, corporate facility inquiries, or partner onboarding assistance.
        </p>
        <div className="space-y-3 text-sm pt-2">
          <div className="flex items-center gap-3"><Phone className="w-4 h-4 text-[#C8A56A]" /> +91 80 4568 9000</div>
          <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-[#C8A56A]" /> support@dwellora.in</div>
          <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-[#C8A56A]" /> Bengaluru HQ • Serving 8+ Major Indian Cities</div>
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
        className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 space-y-4"
      >
        <h2 className="font-bold text-lg">Send Us a Message</h2>
        <input required placeholder="Full Name" className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
        <input required type="email" placeholder="Email Address" className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
        <textarea required rows={4} placeholder="How can our team help?" className="w-full p-3 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
        <button type="submit" className="w-full py-3 rounded-xl bg-[#101B2B] text-white font-bold text-sm cursor-pointer">
          Send Inquiry
        </button>
        {sent && <p className="text-xs text-[#16A36A] font-semibold">Thank you! Our team will respond shortly.</p>}
      </form>
    </div>
  );
};

export const FaqPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-5">
    <h1 className="text-3xl font-extrabold">Frequently Asked Questions</h1>
    {[
      { q: 'How do I approve additional work charges?', a: 'When a provider submits extra labour or material items, they appear in your Booking Details inside the Customer Dashboard with Approve/Reject controls.' },
      { q: 'Are all security guards PSARA compliant?', a: 'Security agencies must provide PSARA license details and personnel police verification documents before Admin approval.' },
      { q: 'How do GST invoices work?', a: 'Every booking automatically generates an itemized GST invoice downloadable as a PDF from Customer Payments.' },
      { q: 'How do refunds work?', a: 'Eligible cancelled or disputed paid bookings can request refunds either to DWELLORA Wallet or the original Razorpay payment method.' },
    ].map((f) => (
      <div key={f.q} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-1.5">
        <h2 className="font-bold text-base">{f.q}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">{f.a}</p>
      </div>
    ))}
  </div>
);

export const PolicyPage: React.FC<{ title: string; type: 'privacy' | 'terms' | 'cancellation' }> = ({ title, type }) => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-5">
    <h1 className="text-3xl font-extrabold">{title}</h1>
    <div className="rounded-3xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
      {type === 'privacy' && (
        <>
          <p>DWELLORA collects only the personal, address, and verification information strictly required to fulfill home services, property care, and security contracts.</p>
          <p>Passwords are hashed using bcrypt, JWT tokens govern role-based sessions, and provider live location tracking is active only when explicitly consented.</p>
        </>
      )}
      {type === 'terms' && (
        <>
          <p>By booking via DWELLORA, customers agree to transparent itemized billing (Base + Labour + Material + Taxes + Platform Charges - Discounts). Providers may not add unapproved charges.</p>
          <p>All security deployments must comply with Indian laws including PSARA and Arms Act regulations.</p>
        </>
      )}
      {type === 'cancellation' && (
        <>
          <p>Bookings cancelled at least 4 hours prior to the scheduled slot qualify for full refund to DWELLORA Wallet or original Razorpay payment instrument.</p>
          <p>Refund requests are tracked in real time through statuses: Refund Initiated → Approved → Processed / Refunded.</p>
        </>
      )}
    </div>
  </div>
);
