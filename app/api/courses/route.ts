import { NextRequest, NextResponse } from "next/server";
import { getCourses } from "@/lib/supabase/queries";
import { insertCourse } from "@/lib/supabase/mutations";
import { apiRequireAuth } from "@/lib/supabase/auth";
import { CreateCourseSchema } from "@/types/course";
import { ok, err, paginated } from "@/types/api";

// GET /api/courses
export async function GET(request: NextRequest) {
  try {
    await apiRequireAuth();

    const { searchParams } = request.nextUrl;
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 100);
    const offset = parseInt(searchParams.get("offset") ?? "0");

    const courses = await getCourses();
    const slice = courses.slice(offset, offset + limit);

    return NextResponse.json(paginated(slice, courses.length, limit, offset));
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json(err("Unauthorized request", "UNAUTHORIZED"), { status: 401 });
    }
    return NextResponse.json(err("Failed to fetch courses"), { status: 500 });
  }
}

// POST /api/courses
export async function POST(request: NextRequest) {
  try {
    await apiRequireAuth();

    const body = await request.json();
    const parsed = CreateCourseSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json(
        err(firstError.message, "VALIDATION_ERROR", firstError.path.join(".")),
        { status: 422 }
      );
    }

    const course = await insertCourse(parsed.data);
    if (!course) {
      return NextResponse.json(err("Failed to create course"), { status: 500 });
    }

    return NextResponse.json(ok(course), { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json(err("Unauthorized request", "UNAUTHORIZED"), { status: 401 });
    }
    return NextResponse.json(err("Internal server error"), { status: 500 });
  }
}
