import React from 'react';

interface TravexaLogoProps {
  variant?: 'light' | 'dark' | 'auto';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const TravexaLogo: React.FC<TravexaLogoProps> = ({
  variant = 'auto',
  showTagline = false,
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const titleSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';
  const textColor =
    variant === 'light'
      ? 'text-white'
      : variant === 'dark'
        ? 'text-[#0A192F]'
        : 'text-[#0A192F] dark:text-white';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg className={iconSize} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="tvxLogoBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0A192F" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="tvxLogoAccent" x1="16" y1="16" x2="50" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#tvxLogoBg)" />
        <circle cx="32" cy="32" r="20" stroke="#60A5FA" strokeOpacity="0.4" strokeWidth="2" />
        <path d="M18 35.5L47 20L36.5 46L30.5 35.5L18 35.5Z" fill="#FFFFFF" />
        <path d="M30.5 35.5L47 20L34 38.5L30.5 35.5Z" fill="url(#tvxLogoAccent)" />
      </svg>
      <div className="leading-none">
        <div className={`font-display font-extrabold tracking-tight ${titleSize} ${textColor}`}>
          TRAVE<span className="text-orange-500">XA</span>
        </div>
        {showTagline && (
          <div className="text-[10px] font-medium tracking-wide text-slate-500 dark:text-slate-400 mt-0.5">
            Your World. Your Journey. One Platform.
          </div>
        )}
      </div>
    </div>
  );
};
