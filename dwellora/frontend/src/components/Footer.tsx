import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#101B2B] text-slate-300 pt-14 pb-24 md:pb-10 border-t border-[#C8A56A]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2 space-y-4">
          <BrandLogo dark />
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            India&apos;s premium all-in-one marketplace connecting homeowners, societies, and enterprises with
            background-checked home technicians, domestic staff, property managers, and PSARA-compliant security agencies.
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#C8A56A]">
              ISO-Grade Process
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#16A36A]">
              PSARA Compliant Security
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
              GST Invoicing & Razorpay Ready
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-4">Marketplace</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/services" className="hover:text-[#C8A56A]">All 17 Service Categories</Link></li>
            <li><Link to="/security-services" className="hover:text-[#C8A56A]">Security & Personal Protection</Link></li>
            <li><Link to="/property-management" className="hover:text-[#C8A56A]">Property Management</Link></li>
            <li><Link to="/corporate-solutions" className="hover:text-[#C8A56A]">Corporate & B2B AMC</Link></li>
            <li><Link to="/book" className="hover:text-[#C8A56A]">Book a Service</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-4">Portals & Partners</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/become-a-partner" className="hover:text-[#C8A56A]">Become a Partner</Link></li>
            <li><Link to="/provider/register" className="hover:text-[#C8A56A]">Provider Registration</Link></li>
            <li><Link to="/agency/register" className="hover:text-[#C8A56A]">Security Agency Portal</Link></li>
            <li><Link to="/customer/dashboard" className="hover:text-[#C8A56A]">Customer Dashboard</Link></li>
            <li><Link to="/admin/login" className="hover:text-[#C8A56A]">Super Admin Console</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-4">Company & Policies</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/about" className="hover:text-[#C8A56A]">About DWELLORA</Link></li>
            <li><Link to="/contact" className="hover:text-[#C8A56A]">Contact & Support</Link></li>
            <li><Link to="/faq" className="hover:text-[#C8A56A]">FAQs</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-[#C8A56A]">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-[#C8A56A]">Terms of Service</Link></li>
            <li><Link to="/cancellation-policy" className="hover:text-[#C8A56A]">Cancellation & Refunds</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <p>© {new Date().getFullYear()} DWELLORA Technologies Pvt. Ltd. All rights reserved.</p>
        <p>Built for India with global architectural scalability • Your Space. Our Responsibility.</p>
      </div>
    </footer>
  );
};
