import React from 'react';
import { Info } from 'lucide-react';

interface DemoNoticeBannerProps {
  moduleName: string;
  customText?: string;
}

export const DemoNoticeBanner: React.FC<DemoNoticeBannerProps> = ({ moduleName, customText }) => {
  return (
    <div className="rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/40 px-4 py-2.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
      <Info className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
      <div>
        <span className="font-bold">Demo / Sample Inventory Mode ({moduleName}): </span>
        <span>
          {customText ||
            'Live third-party API credentials are not connected in this environment. Listings below are clearly labelled sample inventory for demonstration and workflow verification.'}
        </span>
      </div>
    </div>
  );
};
