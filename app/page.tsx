import { Suspense } from "react";
import { StaggeredGrid } from "@/components/motion/StaggeredGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SkeletonTile } from "@/components/ui/SkeletonTile";
import { HeroTile } from "@/components/dashboard/HeroTile";
import { CourseTiles } from "@/components/dashboard/CourseTiles";
import { ActivityTile } from "@/components/dashboard/ActivityTile";
import { AIInsightsPanel } from "@/components/dashboard/AIInsightsPanel";
import { StatsTile } from "@/components/dashboard/StatsTile";

/**
 * Dashboard root — async Server Component.
 *
 * Data is NOT awaited here; promises are passed into each tile
 * which suspends individually inside its own Suspense boundary.
 * This maximises streaming: the static shell (heading, grid layout)
 * renders instantly while each section loads in parallel.
 */
export default function Home() {
  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto w-full min-h-screen">
      <SectionHeading
        title="Dashboard"
        description="Your learning overview and AI-driven insights."
      />

      <StaggeredGrid>
        {/* Hero — suspends on greeting logic only, very fast */}
        <Suspense fallback={<SkeletonTile className="col-span-full md:col-span-2 lg:col-span-3 min-h-[220px]" lines={2} />}>
          <HeroTile />
        </Suspense>

        {/* Stats — suspends on study_stats query */}
        <Suspense fallback={<SkeletonTile className="col-span-full md:col-span-2 lg:col-span-1 min-h-[180px]" lines={4} />}>
          <StatsTile />
        </Suspense>

        {/* AI Insights — independent boundary */}
        <Suspense fallback={<SkeletonTile className="col-span-full md:col-span-2 min-h-[180px]" lines={3} />}>
          <AIInsightsPanel />
        </Suspense>

        {/* Activity Heatmap — independent boundary */}
        <Suspense fallback={<SkeletonTile className="col-span-full md:col-span-2 min-h-[160px]" lines={2} />}>
          <ActivityTile />
        </Suspense>

        {/* Courses — each card suspends independently */}
        <Suspense fallback={
          <>
            {[...Array(4)].map((_, i) => <SkeletonTile key={i} lines={3} />)}
          </>
        }>
          <CourseTiles />
        </Suspense>
      </StaggeredGrid>
    </div>
  );
}
