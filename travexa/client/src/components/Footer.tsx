import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Shield } from 'lucide-react';
import { TravexaLogo } from './TravexaLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0A192F] text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <TravexaLogo variant="light" showTagline size="md" />
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              TRAVEXA is a next-generation all-in-one travel booking and trip management platform uniting flights,
              hotels, trains, buses, cabs, holiday packages, cruises, activities, and travel planning under one digital ecosystem.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl bg-slate-800/80 border border-slate-700 px-3 py-2 text-xs text-slate-300">
              <Shield className="h-4 w-4 text-orange-400 shrink-0" />
              <span>TRAVEXA is a travel booking intermediary; not an airline, railway operator, hotel, or insurer.</span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-400 pt-2">
              <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-orange-400" /> concierge@travexa.travel</div>
              <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-orange-400" /> +91 1800-555-8728 (24×7 Support)</div>
              <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-orange-400" /> Bengaluru • Mumbai • New Delhi • Dubai</div>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Travel Booking</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/flights" className="hover:text-white transition">Flights</Link></li>
              <li><Link to="/hotels" className="hover:text-white transition">Hotels & Resorts</Link></li>
              <li><Link to="/trains" className="hover:text-white transition">Indian Railways</Link></li>
              <li><Link to="/buses" className="hover:text-white transition">Buses & Volvo</Link></li>
              <li><Link to="/cabs" className="hover:text-white transition">Cabs & Transfers</Link></li>
              <li><Link to="/cruises" className="hover:text-white transition">Cruises</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Holidays & Services</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/packages" className="hover:text-white transition">Holiday Packages</Link></li>
              <li><Link to="/trip-planner" className="hover:text-white transition">Customized Trip Planner</Link></li>
              <li><Link to="/activities" className="hover:text-white transition">Activities & Experiences</Link></li>
              <li><Link to="/destinations" className="hover:text-white transition">Destination Guides</Link></li>
              <li><Link to="/insurance" className="hover:text-white transition">Travel Insurance</Link></li>
              <li><Link to="/visa-assistance" className="hover:text-white transition">Visa & Passport Assistance</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Company & Legal</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/about" className="hover:text-white transition">About TRAVEXA</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact Us</Link></li>
              <li><Link to="/support" className="hover:text-white transition">Customer Support</Link></li>
              <li><Link to="/partner/register" className="hover:text-white transition">Partner Registration</Link></li>
              <li><Link to="/admin/login" className="hover:text-white transition">Admin Portal</Link></li>
              <li><Link to="/legal/terms" className="hover:text-white transition">Terms & Conditions</Link></li>
              <li><Link to="/legal/privacy" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link to="/legal/cancellation-policy" className="hover:text-white transition">Cancellation Policy</Link></li>
              <li><Link to="/legal/refund-policy" className="hover:text-white transition">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} TRAVEXA Technologies Pvt. Ltd. All rights reserved. Everything You Need to Travel, All in One Place.</p>
          <div className="flex items-center gap-4">
            <span>Razorpay & Stripe Sandbox Ready</span>
            <span>•</span>
            <span>GST Compliant Invoicing</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
