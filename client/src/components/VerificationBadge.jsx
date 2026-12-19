import React from 'react';
import { VERIFICATION_LABELS } from '../services/api';
import { ShieldCheck, Building2, Sparkles, Clock } from 'lucide-react';

export default function VerificationBadge({ status = 'sample_demo', className = '' }) {
  const cfg = VERIFICATION_LABELS[status] || VERIFICATION_LABELS.sample_demo;
  const Icon =
    status === 'verified_partner'
      ? ShieldCheck
      : status === 'independently_listed'
      ? Building2
      : status === 'coming_soon'
      ? Clock
      : Sparkles;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.badge} ${className}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {cfg.label}
    </span>
  );
}
