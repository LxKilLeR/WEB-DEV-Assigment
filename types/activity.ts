import { z } from "zod";
import { Database } from "./database";

// ── Raw DB type ──────────────────────────────────────────────
export type ActivityLogRow =
  Database["public"]["Tables"]["activity_logs"]["Row"];

// ── Zod Schemas ──────────────────────────────────────────────
export const ActivityTypeEnum = z.enum([
  "lesson",
  "quiz",
  "review",
  "project",
]);

export const ActivityLogSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  course_id: z.string().uuid().nullable(),
  activity_type: ActivityTypeEnum,
  completed_minutes: z.number().int().min(0),
  created_at: z.string().datetime(),
});

export const CreateActivityLogSchema = z.object({
  course_id: z.string().uuid().nullable().optional(),
  activity_type: ActivityTypeEnum,
  completed_minutes: z.number().int().min(1).max(1440),
});

// Query params schema for pagination
export const ActivityQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  course_id: z.string().uuid().optional(),
});

// ── Domain Types ─────────────────────────────────────────────
export type ActivityType = z.infer<typeof ActivityTypeEnum>;
export type ActivityLog = z.infer<typeof ActivityLogSchema>;
export type CreateActivityLogInput = z.infer<typeof CreateActivityLogSchema>;
export type ActivityQuery = z.infer<typeof ActivityQuerySchema>;
