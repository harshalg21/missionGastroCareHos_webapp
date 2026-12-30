import React from 'react';

/**
 * Calm, zero-bounce skeleton placeholder primitives for Option A Skeleton Handoff.
 * Respects reduced motion and cross-fades cleanly once live Supabase data arrives.
 */
export function SkeletonBox({
  className = '',
  dark = false
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-xl relative overflow-hidden ${
        dark
          ? 'bg-slate-700/55 border border-slate-600/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] skeleton-shimmer-dark'
          : 'bg-[#CFE0E5]/75 border border-white/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] skeleton-shimmer-light'
      } ${className}`}
    />
  );
}

export function SlotGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading available time slots" className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-9 rounded-xl relative overflow-hidden border border-white/75 bg-[#E6EFF2]/80 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_3px_rgba(15,23,42,0.04)] flex items-center justify-center skeleton-shimmer-light"
        >
          <SkeletonBox className="h-3 w-12 rounded-md" />
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 2, cols = 2 }: { count?: number; cols?: 2 | 3 }) {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className={`grid grid-cols-1 ${cols === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-6`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-[#A9C3C9]/70 rounded-3xl p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <SkeletonBox className="h-5 w-24 rounded-full" />
            <SkeletonBox className="h-4 w-16 rounded-md" />
          </div>
          <SkeletonBox className="h-6 w-3/4" />
          <div className="space-y-2">
            <SkeletonBox className="h-3.5 w-full" />
            <SkeletonBox className="h-3.5 w-5/6" />
          </div>
          <div className="pt-2 flex items-center justify-between">
            <SkeletonBox className="h-4 w-24" />
            <SkeletonBox className="h-9 w-28 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5, dark = true }: { rows?: number; dark?: boolean }) {
  return (
    <div role="status" aria-label="Loading records" className="space-y-2.5 py-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className={`flex items-center justify-between gap-4 px-3 py-3 rounded-xl border ${
            dark ? 'bg-slate-900/50 border-slate-700/60' : 'bg-white border-slate-200'
          }`}
        >
          <SkeletonBox dark={dark} className="h-4 w-20" />
          <div className="flex-1 space-y-1.5">
            <SkeletonBox dark={dark} className="h-3.5 w-36" />
            <SkeletonBox dark={dark} className="h-3 w-24" />
          </div>
          <SkeletonBox dark={dark} className="h-4 w-24 hidden sm:block" />
          <SkeletonBox dark={dark} className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function RouteSkeletonFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page content"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 min-h-[55vh]"
    >
      <div className="space-y-3 border-b border-[#A9C3C9]/50 pb-8">
        <SkeletonBox className="h-4 w-40 rounded-full" />
        <SkeletonBox className="h-10 w-3/4 max-w-xl" />
        <SkeletonBox className="h-5 w-full max-w-2xl" />
      </div>
      <CardGridSkeleton count={3} cols={3} />
    </div>
  );
}
