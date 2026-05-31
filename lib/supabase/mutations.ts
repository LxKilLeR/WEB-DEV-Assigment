import { createClient } from "./server";
import type { CreateCourseInput, UpdateCourseInput, Course } from "@/types/course";
import type { UpdateUserInput, User, StudyStats } from "@/types/user";
import type { CreateActivityLogInput, ActivityLog } from "@/types/activity";

// ── Courses ──────────────────────────────────────────────────

export async function insertCourse(
  input: CreateCourseInput
): Promise<Course | null> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("courses")
    .insert([input])
    .select()
    .single();

  if (error) {
    console.error("[insertCourse]", error.message);
    return null;
  }
  return data as Course;
}

export async function updateCourse(
  id: string,
  input: UpdateCourseInput
): Promise<Course | null> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("courses")
    .update(input)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[updateCourse]", error.message);
    return null;
  }
  return data as Course;
}

export async function deleteCourse(id: string): Promise<boolean> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from("courses").delete().eq("id", id);
  return !error;
}

// ── Users ─────────────────────────────────────────────────────

export async function updateCurrentUser(
  input: UpdateUserInput
): Promise<User | null> {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("users")
    .update(input)
    .eq("id", authUser.id)
    .select()
    .single();

  if (error) {
    console.error("[updateCurrentUser]", error.message);
    return null;
  }
  return data as User;
}

// ── Study Stats ───────────────────────────────────────────────

export async function upsertStudyStats(
  userId: string,
  updates: Partial<Omit<StudyStats, "id" | "user_id" | "updated_at">>
): Promise<StudyStats | null> {
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("study_stats")
    .upsert(
      [{ user_id: userId, ...updates, updated_at: new Date().toISOString() }],
      { onConflict: "user_id" }
    )
    .select()
    .single();

  if (error) {
    console.error("[upsertStudyStats]", error.message);
    return null;
  }
  return data as StudyStats;
}

// ── Activity Logs ─────────────────────────────────────────────

export async function insertActivityLog(
  input: CreateActivityLogInput
): Promise<ActivityLog | null> {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("activity_logs")
    .insert([{ ...input, user_id: authUser.id }])
    .select()
    .single();

  if (error) {
    console.error("[insertActivityLog]", error.message);
    return null;
  }
  return data as ActivityLog;
}
