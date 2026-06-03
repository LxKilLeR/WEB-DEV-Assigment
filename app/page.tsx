import { Suspense } from "react";
import { BentoGrid } from "@/components/ui/BentoGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SkeletonTile } from "@/components/ui/SkeletonTile";
import { HeroTile } from "@/components/dashboard/HeroTile";
import { CourseTiles } from "@/components/dashboard/CourseTiles";
import { ActivityTile } from "@/components/dashboard/ActivityTile";
import { AIInsightsPanel } from "@/components/dashboard/AIInsightsPanel";
import { StatsTile } from "@/components/dashboard/StatsTile";
import { getCourses, getCurrentUser, getCurrentUserStats, getActivityLogs } from "@/lib/supabase/queries";
import { requireAuth } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

// Dashboard layout - fetches data in parallel and streams it using React 19 Suspense
export default async function Home() {
  await requireAuth();

  // Fetch page data in parallel
  const profilePromise = getCurrentUser();
  const statsPromise = getCurrentUserStats();
  const activityPromise = getActivityLogs(150);
  const coursesPromise = getCourses();

  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-7xl mx-auto w-full min-h-screen overflow-x-hidden min-w-0">
      <SectionHeading
        title="Dashboard"
        description="Your learning overview and AI-driven insights."
      />

      <BentoGrid>
        {/* Hero — suspends independently */}
        <Suspense fallback={<SkeletonTile className="col-span-full md:col-span-2 xl:col-span-3 min-h-[220px]" lines={2} />}>
          <HeroTile profilePromise={profilePromise} />
        </Suspense>

        {/* Stats — suspends independently */}
        <Suspense fallback={<SkeletonTile className="col-span-full md:col-span-1 xl:col-span-1 min-h-[180px]" lines={4} />}>
          <StatsTile statsPromise={statsPromise} />
        </Suspense>

        {/* AI Insights — independent boundary */}
        <Suspense fallback={<SkeletonTile className="col-span-full md:col-span-1 xl:col-span-2 min-h-[180px]" lines={3} />}>
          <AIInsightsPanel />
        </Suspense>

        {/* Activity Heatmap — independent boundary */}
        <Suspense fallback={<SkeletonTile className="col-span-full md:col-span-2 xl:col-span-2 min-h-[160px]" lines={2} />}>
          <ActivityTile activityPromise={activityPromise} />
        </Suspense>

        {/* Courses — each card suspends independently */}
        <Suspense fallback={
          <>
            {[...Array(4)].map((_, i) => <SkeletonTile key={i} lines={3} />)}
          </>
        }>
          <CourseTiles coursesPromise={coursesPromise} />
        </Suspense>
      </BentoGrid>
    </div>
  );
}
