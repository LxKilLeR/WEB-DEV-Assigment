import { createClient } from "./server";
import type { CreateCourseInput, UpdateCourseInput, Course } from "@/types/course";
import type { UpdateUserInput, User, StudyStats } from "@/types/user";
import type { CreateActivityLogInput, ActivityLog } from "@/types/activity";

// Courses

export async function insertCourse(
  input: CreateCourseInput
): Promise<Course | null> {
  const supabase = await createClient();
  
  // Strip out progress since it is stored in user_courses
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { progress, ...coursesInput } = input;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("courses") as any)
    .insert([coursesInput])
    .select()
    .single();

  if (error) {
    console.error("[insertCourse]", error.message);
    return null;
  }
  return { ...data, progress: 0 } as Course;
}

export async function updateCourse(
  id: string,
  input: UpdateCourseInput
): Promise<Course | null> {
  const supabase = await createClient();
  
  // Strip progress since it is stored in user_courses
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { progress, ...coursesInput } = input;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("courses") as any)
    .update(coursesInput)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[updateCourse]", error.message);
    return null;
  }

  // Get progress from user_courses if it exists
  const { data: userCourse } = (await supabase
    .from("user_courses")
    .select("progress")
    .eq("course_id", id)
    .maybeSingle()) as { data: { progress: number } | null };

  return { 
    ...data, 
    progress: userCourse?.progress ?? 0 
  } as Course;
}

export async function deleteCourse(id: string): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("courses")
    .delete()
    .eq("id", id);
  return !error;
}

// User Courses

export async function upsertUserCourseProgress(
  courseId: string,
  progress: number
): Promise<boolean> {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) return false;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from("user_courses") as any)
    .upsert({
      user_id: authUser.id,
      course_id: courseId,
      progress,
      completed_at: progress === 100 ? new Date().toISOString() : null,
    }, { onConflict: "user_id,course_id" });

  if (error) {
    console.error("[upsertUserCourseProgress]", error.message);
    return false;
  }
  return true;
}

// Users

export async function updateCurrentUser(
  input: UpdateUserInput
): Promise<User | null> {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("users") as any)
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

// Study Stats

export async function upsertStudyStats(
  userId: string,
  updates: Partial<Omit<StudyStats, "id" | "user_id" | "updated_at">>
): Promise<StudyStats | null> {
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("study_stats") as any)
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

// Activity Logs

export async function insertActivityLog(
  input: CreateActivityLogInput
): Promise<ActivityLog | null> {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("activity_logs") as any)
    .insert([{ ...input, user_id: authUser.id }])
    .select()
    .single();

  if (error) {
    console.error("[insertActivityLog]", error.message);
    return null;
  }

  // Update course progress in user_courses
  if (input.course_id) {
    // 1. Get current user progress for this course
    const { data: userCourseData } = (await supabase
      .from("user_courses")
      .select("progress")
      .eq("user_id", authUser.id)
      .eq("course_id", input.course_id)
      .maybeSingle()) as { data: { progress: number } | null };

    const currentProgress = userCourseData?.progress ?? 0;

    // 2. Get course details to read estimated_hours
    const { data: courseData } = (await supabase
      .from("courses")
      .select("estimated_hours")
      .eq("id", input.course_id)
      .single()) as { data: { estimated_hours: number } | null };

    if (courseData && courseData.estimated_hours > 0) {
      // Calculate progress increment based on completed minutes and estimated hours
      const addedProgress = Math.round(((input.completed_minutes / 60) / courseData.estimated_hours) * 100);
      const newProgress = Math.min(100, currentProgress + Math.max(1, addedProgress));

      // 3. Upsert user course progress
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from("user_courses") as any)
        .upsert({
          user_id: authUser.id,
          course_id: input.course_id,
          progress: newProgress,
          completed_at: newProgress === 100 ? new Date().toISOString() : null,
        }, { onConflict: "user_id,course_id" });
    }
  }

  return data as ActivityLog;
}
