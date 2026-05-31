import { z } from "zod";
import { Database } from "./database";

// ── Raw DB type ──────────────────────────────────────────────
export type CourseRow = Database["public"]["Tables"]["courses"]["Row"];

// ── Zod Schemas ──────────────────────────────────────────────
export const CourseSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().max(1000).default(""),
  category: z.string().min(1).max(50).default("general"),
  icon_name: z.string().min(1).max(50).default("BookOpen"),
  progress: z.number().int().min(0).max(100).default(0),
  estimated_hours: z.number().int().min(0).default(0),
  url: z.string().url().default("#"),
  created_at: z.string().datetime(),
});

export const CreateCourseSchema = CourseSchema.omit({
  id: true,
  created_at: true,
});

export const UpdateCourseSchema = CreateCourseSchema.partial();

// ── Domain Types ─────────────────────────────────────────────
export type Course = z.infer<typeof CourseSchema>;
export type CreateCourseInput = z.infer<typeof CreateCourseSchema>;
export type UpdateCourseInput = z.infer<typeof UpdateCourseSchema>;
