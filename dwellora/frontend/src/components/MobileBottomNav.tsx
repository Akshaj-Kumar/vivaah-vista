import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarPlus, Grid, Home, ShieldCheck, User } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const MobileBottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const { user } = useAppStore();
  const accountLink = user ? `/${user.role === 'corporate' ? 'corporate-solutions' : `${user.role}/dashboard`}` : '/login';

  const items = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/services', label: 'Services', icon: Grid },
    { to: '/book', label: 'Book', icon: CalendarPlus },
    { to: '/security-services', label: 'Security', icon: ShieldCheck },
    { to: accountLink, label: user ? 'Portal' : 'Account', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#101B2B]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around"
    >
      {items.map((item) => {
        const active = pathname === item.to;
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold ${
              active ? 'text-[#C8A56A]' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
