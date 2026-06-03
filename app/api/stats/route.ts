import { NextResponse } from "next/server";
import { getCurrentUserStats } from "@/lib/supabase/queries";
import { apiRequireAuth } from "@/lib/supabase/auth";
import { ok, err } from "@/types/api";

// GET /api/stats
export async function GET() {
  try {
    await apiRequireAuth();

    const stats = await getCurrentUserStats();
    if (!stats) {
      return NextResponse.json(
        err("Stats not found — user profile may not exist", "NOT_FOUND"),
        { status: 404 }
      );
    }

    return NextResponse.json(ok(stats));
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json(err("Unauthorized request", "UNAUTHORIZED"), { status: 401 });
    }
    return NextResponse.json(err("Failed to fetch stats"), { status: 500 });
  }
}
