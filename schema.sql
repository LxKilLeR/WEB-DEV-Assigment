-- ============================================================
-- Student Learning Dashboard – Supabase PostgreSQL Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

-- 1. Users (mirrors Supabase auth.users with extra profile data)
CREATE TABLE IF NOT EXISTS public.users (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name         TEXT NOT NULL DEFAULT '',
  email        TEXT NOT NULL DEFAULT '',
  avatar_url   TEXT,
  streak       INTEGER NOT NULL DEFAULT 0,
  xp_points    INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL
);

-- 2. Courses
CREATE TABLE IF NOT EXISTS public.courses (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  category         TEXT NOT NULL DEFAULT 'general',
  icon_name        TEXT NOT NULL DEFAULT 'BookOpen',
  estimated_hours  INTEGER NOT NULL DEFAULT 0,
  url              TEXT NOT NULL DEFAULT '#',
  created_at       TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL
);

-- 2b. User Courses (Enrollment & Progress tracking)
CREATE TABLE IF NOT EXISTS public.user_courses (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id        UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  progress         INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  completed_at     TIMESTAMP WITH TIME ZONE,
  created_at       TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL,
  UNIQUE(user_id, course_id)
);

-- 3. Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id         UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  activity_type     TEXT NOT NULL CHECK (activity_type IN ('lesson', 'quiz', 'review', 'project')),
  completed_minutes INTEGER NOT NULL DEFAULT 0 CHECK (completed_minutes >= 0),
  created_at        TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL
);

-- 4. Study Stats
CREATE TABLE IF NOT EXISTS public.study_stats (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  total_hours       NUMERIC(8,2) NOT NULL DEFAULT 0,
  completed_courses INTEGER NOT NULL DEFAULT 0,
  weekly_progress   INTEGER NOT NULL DEFAULT 0 CHECK (weekly_progress BETWEEN 0 AND 100),
  updated_at        TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id   ON public.activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_course_id  ON public.activity_logs(course_id);
CREATE INDEX IF NOT EXISTS idx_courses_category         ON public.courses(category);
CREATE INDEX IF NOT EXISTS idx_study_stats_user_id      ON public.study_stats(user_id);
CREATE INDEX IF NOT EXISTS idx_user_courses_user_id     ON public.user_courses(user_id);
CREATE INDEX IF NOT EXISTS idx_user_courses_course_id   ON public.user_courses(course_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_stats    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_courses   ENABLE ROW LEVEL SECURITY;

-- Users: own row only
CREATE POLICY "users_select_own"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "users_update_own"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "users_insert_own"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Courses: readable by authenticated users (shared catalog)
CREATE POLICY "courses_select_authenticated"
  ON public.courses FOR SELECT
  TO authenticated
  USING (true);

-- User Courses: own rows only
CREATE POLICY "user_courses_select_own"
  ON public.user_courses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "user_courses_upsert_own"
  ON public.user_courses FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Activity Logs: own rows only
CREATE POLICY "activity_logs_select_own"
  ON public.activity_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "activity_logs_insert_own"
  ON public.activity_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Study Stats: own row only
CREATE POLICY "study_stats_select_own"
  ON public.study_stats FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "study_stats_upsert_own"
  ON public.study_stats FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- FUNCTION: auto-create profile row on signup
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.users (id, name, email, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data->>'avatar_url'
  );

  INSERT INTO public.study_stats (user_id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- SEED DATA – Courses
-- ============================================================

INSERT INTO public.courses (id, title, description, category, icon_name, estimated_hours, url) VALUES
(
  'a326b485-f12b-4221-a20c-03d159dbef45',
  'Advanced React Patterns',
  'Master compound components, render props, custom hooks, and performance optimization techniques used in production React apps.',
  'frontend',
  'Code2',
  24,
  'https://react.dev'
),
(
  'b829c629-9e8c-4f11-9a72-cfb2742918bb',
  'Motion Design Fundamentals',
  'Learn physics-based animations, orchestration, gesture handling, and layout animations using Framer Motion.',
  'design',
  'PenTool',
  12,
  'https://framer.com/motion'
),
(
  'c931d743-7f2d-4819-b2f4-f8b1c4b2a8d1',
  'Next.js Architecture',
  'Deep dive into App Router, Server Components, streaming, caching strategies, and Vercel deployment best practices.',
  'fullstack',
  'Layout',
  18,
  'https://nextjs.org'
),
(
  'd441e852-c31a-4c28-bb73-fb9d7e5d2633',
  'TypeScript Mastery',
  'Advanced types, generics, conditional types, template literals, and building type-safe APIs from scratch.',
  'language',
  'Terminal',
  30,
  'https://typescriptlang.org'
),
(
  'e552f963-8a22-4df1-8da1-ee0a98f73111',
  'Supabase & PostgreSQL',
  'Production database design, Row Level Security, Edge Functions, Realtime subscriptions, and Auth patterns.',
  'backend',
  'Database',
  20,
  'https://supabase.com'
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  icon_name = EXCLUDED.icon_name,
  estimated_hours = EXCLUDED.estimated_hours,
  url = EXCLUDED.url;
