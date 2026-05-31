import { DashboardSkeleton } from "@/components/ui/SkeletonTile";

/**
 * loading.tsx — shown instantly by Next.js while the page streams in.
 * Wraps page.tsx in a Suspense boundary automatically.
 */
export default function Loading() {
  return <DashboardSkeleton />;
}
