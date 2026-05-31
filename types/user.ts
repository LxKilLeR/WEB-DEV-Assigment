import { z } from "zod";
import { Database } from "./database";

// ── Raw DB type ──────────────────────────────────────────────
export type UserRow = Database["public"]["Tables"]["users"]["Row"];
export type StudyStatsRow = Database["public"]["Tables"]["study_stats"]["Row"];

// ── Zod Schemas ──────────────────────────────────────────────
export const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  email: z.email(),
  avatar_url: z.string().url().nullable().optional(),
  streak: z.number().int().min(0).default(0),
  xp_points: z.number().int().min(0).default(0),
  created_at: z.string().datetime(),
});

export const UpdateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  avatar_url: z.string().url().nullable().optional(),
  streak: z.number().int().min(0).optional(),
  xp_points: z.number().int().min(0).optional(),
});

export const StudyStatsSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  total_hours: z.number().min(0),
  completed_courses: z.number().int().min(0),
  weekly_progress: z.number().int().min(0).max(100),
  updated_at: z.string().datetime(),
});

// ── Domain Types ─────────────────────────────────────────────
export type User = z.infer<typeof UserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
export type StudyStats = z.infer<typeof StudyStatsSchema>;

// ── Enriched view type ───────────────────────────────────────
export type UserWithStats = User & {
  stats: StudyStats | null;
};
