import { cache } from "react";
import { createClient } from "./server";
import { Course } from "@/types/course";
import { User, StudyStats } from "@/types/user";
import { ActivityLog } from "@/types/activity";

// Courses

type CourseWithProgressQueryResult = {
  id: string;
  title: string;
  description: string;
  category: string;
  icon_name: string;
  estimated_hours: number;
  url: string;
  created_at: string;
  user_courses: { progress: number }[];
};

/** Fetch all courses. Deduplicated per request via React cache(). */
export const getCourses = cache(async (): Promise<Course[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select("*, user_courses(progress)")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[getCourses]", error.message);
    return [];
  }

  const rows = (data as unknown as CourseWithProgressQueryResult[]) || [];
  return rows.map((row) => {
    const userCourse = row.user_courses?.[0];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { user_courses, ...courseData } = row;
    return {
      ...courseData,
      progress: userCourse ? userCourse.progress : 0,
    };
  }) as Course[];
});

/** Fetch a single course by ID. */
export const getCourseById = cache(
  async (id: string): Promise<Course | null> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("courses")
      .select("*, user_courses(progress)")
      .eq("id", id)
      .single();

    if (error || !data) return null;

    const row = data as unknown as CourseWithProgressQueryResult;
    const userCourse = row.user_courses?.[0];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { user_courses, ...courseData } = row;
    return {
      ...courseData,
      progress: userCourse ? userCourse.progress : 0,
    } as Course;
  }
);

// Users

/** Fetch the current authenticated user's profile. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .single();

  if (error) return null;
  return data as User;
});

// Study Stats

/** Fetch study stats for the current user. */
export const getCurrentUserStats = cache(
  async (): Promise<StudyStats | null> => {
    const supabase = await createClient();

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) return null;

    const { data, error } = await supabase
      .from("study_stats")
      .select("*")
      .eq("user_id", authUser.id)
      .single();

    if (error) return null;
    return data as StudyStats;
  }
);

// Activity Logs

/** Fetch recent activity logs for the current user. */
export const getActivityLogs = cache(
  async (limit = 20, offset = 0): Promise<ActivityLog[]> => {
    const supabase = await createClient();

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) return [];

    const { data, error } = await supabase
      .from("activity_logs")
      .select("*")
      .eq("user_id", authUser.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("[getActivityLogs]", error.message);
      return [];
    }
    return data as ActivityLog[];
  }
);

// Parallel Dashboard Fetch

/**
 * Fetches all dashboard data in parallel using Promise.all().
 * Reduces total wait time to the slowest single query instead of sum.
 */
export async function getDashboardData() {
  const [courses, user, stats, activity] = await Promise.all([
    getCourses(),
    getCurrentUser(),
    getCurrentUserStats(),
    getActivityLogs(50),
  ]);

  return { courses, user, stats, activity };
}
