import React from "react";
import { cn } from "@/lib/utils";

interface SkeletonTileProps {
  className?: string;
  lines?: number;
}

export const SkeletonTile = ({ className, lines = 3 }: SkeletonTileProps) => (
  <div
    className={cn(
      "rounded-2xl border border-white/5 bg-zinc-950/20 backdrop-blur-md p-6 relative overflow-hidden",
      className
    )}
  >
    {/* Heading block shimmer */}
    <div className="h-4 w-1/3 rounded-full mb-5 shimmer-sweep" />
    
    {/* Body lines shimmers */}
    {Array.from({ length: lines }).map((_, i) => (
      <div
        key={i}
        className="h-3 rounded-full mb-3.5 shimmer-sweep"
        style={{ width: `${100 - i * 15}%` }}
      />
    ))}
    
    {/* Footer button/bar shimmer */}
    <div className="h-9 w-1/2 rounded-xl mt-5 shimmer-sweep" />
  </div>
);

/** Full dashboard skeleton matching the BentoGrid layout */
export const DashboardSkeleton = () => (
  <div className="p-6 md:p-10 max-w-7xl mx-auto w-full min-h-screen select-none">
    {/* Heading skeleton */}
    <div className="mb-8">
      <div className="h-7 w-40 rounded-full mb-3.5 shimmer-sweep" />
      <div className="h-3 w-64 rounded-full shimmer-sweep" />
    </div>

    {/* Grid skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <SkeletonTile className="col-span-full md:col-span-2 lg:col-span-3 min-h-[220px]" lines={2} />
      <SkeletonTile className="col-span-full md:col-span-2 lg:col-span-1 min-h-[180px]" lines={4} />
      <SkeletonTile className="col-span-full md:col-span-2 min-h-[180px]" lines={3} />
      <SkeletonTile className="col-span-full md:col-span-2 min-h-[160px]" lines={2} />
      {[...Array(4)].map((_, i) => (
        <SkeletonTile key={i} lines={3} />
      ))}
    </div>
  </div>
);
