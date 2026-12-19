import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { BookOpen, Sparkles, HelpCircle, Tag } from 'lucide-react';

export default function InspirationPage() {
  const [content, setContent] = useState([]);

  useEffect(() => {
    api.get('/marketplace/content').then((res) => setContent(res.data.data || []));
  }, []);

  const blogs = content.filter((c) => c.type === 'blog');
  const gallery = content.filter((c) => c.type === 'inspiration');
  const faqs = content.filter((c) => c.type === 'faq');
  const offers = content.filter((c) => c.type === 'offer');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
          Editorial Showcase & Destination Insights
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#4A0E1C]">
          Inspiration Gallery & Wedding Journal
        </h1>
      </div>

      {/* Offers */}
      {offers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {offers.map((o) => (
            <div key={o._id} className="luxury-gradient text-[#FAF6EE] rounded-2xl p-6 border border-[#D4AF37] flex items-center gap-4">
              <Tag className="w-10 h-10 text-[#D4AF37] shrink-0" />
              <div>
                <span className="text-xs uppercase tracking-widest text-[#E7C96B]">{o.subtitle}</span>
                <h3 className="font-editorial text-2xl font-bold">{o.title}</h3>
                <p className="text-xs text-stone-200 mt-1">{o.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Gallery */}
      <section className="space-y-5">
        <h2 className="font-editorial text-3xl font-bold text-[#4A0E1C] flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-[#C9A227]" /> Wedding Inspiration Gallery
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {gallery.map((g) => (
            <div key={g._id} className="luxury-card rounded-2xl overflow-hidden group">
              <div className="h-60 overflow-hidden">
                <img src={g.image} alt={g.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <div className="p-4">
                <span className="text-[11px] uppercase tracking-widest text-[#8A6D1B]">{g.subtitle}</span>
                <h3 className="font-editorial text-xl font-bold text-[#161412]">{g.title}</h3>
                <p className="text-xs text-stone-600 mt-1">{g.content}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Blogs */}
      <section className="space-y-5">
        <h2 className="font-editorial text-3xl font-bold text-[#4A0E1C] flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-[#C9A227]" /> Destination Planning Guides
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogs.map((b) => (
            <article key={b._id} className="luxury-card rounded-2xl overflow-hidden">
              <img src={b.image} alt={b.title} className="w-full h-48 object-cover" />
              <div className="p-5 space-y-2">
                <span className="text-xs font-semibold text-[#8A6D1B]">{b.subtitle}</span>
                <h3 className="font-editorial text-xl font-bold text-[#4A0E1C]">{b.title}</h3>
                <p className="text-xs text-stone-600 leading-relaxed">{b.content}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="luxury-card rounded-2xl p-8 space-y-4">
        <h2 className="font-editorial text-3xl font-bold text-[#4A0E1C] flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-[#C9A227]" /> Frequently Asked Questions
        </h2>
        <div className="space-y-4 divide-y divide-stone-200">
          {faqs.map((f) => (
            <div key={f._id} className="pt-4">
              <h4 className="font-semibold text-base text-[#161412]">{f.title}</h4>
              <p className="text-sm text-stone-600 mt-1">{f.content}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
