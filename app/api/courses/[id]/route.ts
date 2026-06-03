import { NextRequest, NextResponse } from "next/server";
import { getCourseById } from "@/lib/supabase/queries";
import { updateCourse, deleteCourse } from "@/lib/supabase/mutations";
import { apiRequireAuth } from "@/lib/supabase/auth";
import { UpdateCourseSchema } from "@/types/course";
import { ok, err } from "@/types/api";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/courses/[id]
export async function GET(_: NextRequest, ctx: RouteContext) {
  try {
    await apiRequireAuth();
    const { id } = await ctx.params;

    const course = await getCourseById(id);
    if (!course) {
      return NextResponse.json(err("Course not found", "NOT_FOUND"), {
        status: 404,
      });
    }

    return NextResponse.json(ok(course));
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json(err("Unauthorized request", "UNAUTHORIZED"), { status: 401 });
    }
    return NextResponse.json(err("Internal server error"), { status: 500 });
  }
}

// PATCH /api/courses/[id]
export async function PATCH(request: NextRequest, ctx: RouteContext) {
  try {
    await apiRequireAuth();
    const { id } = await ctx.params;

    const body = await request.json();
    const parsed = UpdateCourseSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json(
        err(firstError.message, "VALIDATION_ERROR", firstError.path.join(".")),
        { status: 422 }
      );
    }

    const course = await updateCourse(id, parsed.data);
    if (!course) {
      return NextResponse.json(err("Course not found or update failed"), {
        status: 404,
      });
    }

    return NextResponse.json(ok(course));
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json(err("Unauthorized request", "UNAUTHORIZED"), { status: 401 });
    }
    return NextResponse.json(err("Internal server error"), { status: 500 });
  }
}

// DELETE /api/courses/[id]
export async function DELETE(_: NextRequest, ctx: RouteContext) {
  try {
    await apiRequireAuth();
    const { id } = await ctx.params;

    const success = await deleteCourse(id);
    if (!success) {
      return NextResponse.json(err("Course not found or delete failed"), {
        status: 404,
      });
    }

    return new Response(null, { status: 204 });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json(err("Unauthorized request", "UNAUTHORIZED"), { status: 401 });
    }
    return NextResponse.json(err("Internal server error"), { status: 500 });
  }
}
