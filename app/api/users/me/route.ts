import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/supabase/queries";
import { updateCurrentUser } from "@/lib/supabase/mutations";
import { apiRequireAuth } from "@/lib/supabase/auth";
import { UpdateUserSchema } from "@/types/user";
import { ok, err } from "@/types/api";

// GET /api/users/me
export async function GET() {
  try {
    await apiRequireAuth();

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(err("User profile not found", "NOT_FOUND"), {
        status: 404,
      });
    }

    return NextResponse.json(ok(user));
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json(err("Unauthorized request", "UNAUTHORIZED"), { status: 401 });
    }
    return NextResponse.json(err("Failed to fetch user"), { status: 500 });
  }
}

// PATCH /api/users/me
export async function PATCH(request: NextRequest) {
  try {
    await apiRequireAuth();

    const body = await request.json();
    const parsed = UpdateUserSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json(
        err(firstError.message, "VALIDATION_ERROR", firstError.path.join(".")),
        { status: 422 }
      );
    }

    const user = await updateCurrentUser(parsed.data);
    if (!user) {
      return NextResponse.json(err("Update failed"), { status: 500 });
    }

    return NextResponse.json(ok(user));
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json(err("Unauthorized request", "UNAUTHORIZED"), { status: 401 });
    }
    return NextResponse.json(err("Internal server error"), { status: 500 });
  }
}
