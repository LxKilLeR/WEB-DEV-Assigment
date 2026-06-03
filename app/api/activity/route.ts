import { NextRequest, NextResponse } from "next/server";
import { getActivityLogs, getCurrentUserStats, getCurrentUser } from "@/lib/supabase/queries";
import { insertActivityLog, updateCurrentUser, upsertStudyStats } from "@/lib/supabase/mutations";
import { apiRequireAuth } from "@/lib/supabase/auth";
import {
  CreateActivityLogSchema,
  ActivityQuerySchema,
} from "@/types/activity";
import { ok, err, paginated } from "@/types/api";

// GET /api/activity
export async function GET(request: NextRequest) {
  try {
    await apiRequireAuth();

    const { searchParams } = request.nextUrl;
    const parsed = ActivityQuerySchema.safeParse({
      limit: searchParams.get("limit"),
      offset: searchParams.get("offset"),
      course_id: searchParams.get("course_id"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        err("Invalid query parameters", "VALIDATION_ERROR"),
        { status: 422 }
      );
    }

    const { limit, offset } = parsed.data;
    const logs = await getActivityLogs(limit, offset);

    return NextResponse.json(paginated(logs, logs.length, limit, offset));
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json(err("Unauthorized request", "UNAUTHORIZED"), { status: 401 });
    }
    return NextResponse.json(err("Failed to fetch activity"), { status: 500 });
  }
}

// POST /api/activity
export async function POST(request: NextRequest) {
  try {
    const authUser = await apiRequireAuth();

    const body = await request.json();
    const parsed = CreateActivityLogSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json(
        err(firstError.message, "VALIDATION_ERROR", firstError.path.join(".")),
        { status: 422 }
      );
    }

    const log = await insertActivityLog(parsed.data);
    if (!log) {
      return NextResponse.json(err("Failed to log activity"), { status: 500 });
    }

    // Update Study Stats and User XP
    const [currentStats, currentUser] = await Promise.all([
      getCurrentUserStats(),
      getCurrentUser(),
    ]);

    if (currentStats && currentUser) {
      // Calculate focus additions
      const addedHours = parsed.data.completed_minutes / 60;
      const newHours = Number(currentStats.total_hours) + addedHours;
      const newProgress = Math.min(100, currentStats.weekly_progress + Math.round(parsed.data.completed_minutes / 8));
      
      // Calculate XP additions (+2 XP per study minute logged)
      const addedXp = parsed.data.completed_minutes * 2;
      const newXp = currentUser.xp_points + addedXp;

      // Persist updates in parallel
      await Promise.all([
        upsertStudyStats(authUser.id, {
          total_hours: newHours,
          weekly_progress: newProgress,
        }),
        updateCurrentUser({
          xp_points: newXp,
        }),
      ]);
    }

    return NextResponse.json(ok(log), { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json(err("Unauthorized request", "UNAUTHORIZED"), { status: 401 });
    }
    return NextResponse.json(err("Internal server error"), { status: 500 });
  }
}
