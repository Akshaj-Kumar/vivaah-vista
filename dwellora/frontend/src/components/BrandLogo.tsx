import React from 'react';

export const BrandLogo: React.FC<{ dark?: boolean; compact?: boolean }> = ({ dark = false, compact = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="w-9 h-9 rounded-xl bg-[#101B2B] border border-[#C8A56A]/60 flex items-center justify-center shadow-sm">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 10.5L12 3L21 10.5V20C21 20.55 20.55 21 20 21H4C3.45 21 3 20.55 3 20V10.5Z"
            stroke="#C8A56A"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 21V13H15V21"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="8.5" r="1.4" fill="#C8A56A" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-[#101B2B] dark:text-white'}`}>
            DWELLORA
          </div>
          <div className="text-[10px] font-semibold tracking-wider uppercase text-[#C8A56A]">
            Your Space. Our Responsibility.
          </div>
        </div>
      )}
    </div>
  );
};
