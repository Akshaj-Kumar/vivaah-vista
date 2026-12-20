import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export interface PortalNavItem {
  to: string;
  label: string;
}

export const DashboardShell: React.FC<{
  title: string;
  subtitle: string;
  navItems: PortalNavItem[];
  children: React.ReactNode;
}> = ({ title, subtitle, navItems, children }) => {
  const { pathname } = useLocation();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3">
          <div className="rounded-3xl bg-[#101B2B] text-white p-5 space-y-5 lg:sticky lg:top-24">
            <div className="border-b border-white/10 pb-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#C8A56A]">{subtitle}</div>
              <h1 className="text-lg font-extrabold mt-0.5">{title}</h1>
            </div>
            <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {navItems.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                      active ? 'bg-[#C8A56A] text-[#101B2B] font-bold' : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-6">{children}</div>
      </div>
    </div>
  );
};
