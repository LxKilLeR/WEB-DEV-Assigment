-- ============================================================
-- Migration: User-Specific Course Progress
-- ============================================================

-- 1. Create user_courses enrollment table
CREATE TABLE IF NOT EXISTS public.user_courses (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id        UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  progress         INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  completed_at     TIMESTAMP WITH TIME ZONE,
  created_at       TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL,
  UNIQUE(user_id, course_id)
);

-- 2. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_courses_user_id ON public.user_courses(user_id);
CREATE INDEX IF NOT EXISTS idx_user_courses_course_id ON public.user_courses(course_id);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;

-- 4. Set RLS Policies
CREATE POLICY "user_courses_select_own"
  ON public.user_courses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "user_courses_upsert_own"
  ON public.user_courses FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 5. Drop progress column from courses table
ALTER TABLE public.courses DROP COLUMN IF EXISTS progress;
