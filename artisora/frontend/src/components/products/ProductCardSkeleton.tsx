import React from "react";

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E8DFD1] bg-white">
      <div className="skeleton-shimmer aspect-[4/4.4] w-full" />
      <div className="space-y-2.5 p-4">
        <div className="skeleton-shimmer h-3 w-1/3 rounded" />
        <div className="skeleton-shimmer h-5 w-4/5 rounded" />
        <div className="skeleton-shimmer h-3 w-1/2 rounded" />
        <div className="skeleton-shimmer mt-3 h-5 w-1/3 rounded" />
      </div>
    </div>
  );
}
