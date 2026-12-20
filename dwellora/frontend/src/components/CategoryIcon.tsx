import React from 'react';
import {
  Bug,
  Building2,
  CalendarCheck,
  Cpu,
  Droplets,
  Hammer,
  KeyRound,
  Paintbrush,
  ShieldCheck,
  Sparkles,
  Sun,
  Trees,
  Truck,
  Users,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap,
  Droplets,
  Wind,
  Sparkles,
  Paintbrush,
  Hammer,
  Wrench,
  Building2,
  Bug,
  Trees,
  ShieldCheck,
  Users,
  Truck,
  Sun,
  Cpu,
  KeyRound,
  CalendarCheck,
};

export const CategoryIcon: React.FC<{ name: string; className?: string }> = ({ name, className = 'w-5 h-5' }) => {
  const Icon = ICON_MAP[name] || Wrench;
  return <Icon className={className} />;
};
