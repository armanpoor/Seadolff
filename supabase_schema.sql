-- ==============================================================================
-- سامانه آموزشی هوش مصنوعی کاربردی مدیران شرکت خدمات دریایی و بندری سی‌دلف
-- برگزارکننده و مدرس: آکادمی مهارتی اپسیلون (مهندس حسین آرمان‌پور)
-- حامی برگزاری دوره: پارک علم و فناوری هرمزگان
-- PostgreSQL / Supabase Complete Migration Script (15 Tables + Indexes)
-- ==============================================================================

-- Enable UUID generation extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. users: Pre-provisioned managers (30) & instructor (1) — No public sign-up
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_plain_or_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  job_title TEXT NOT NULL,
  department_id TEXT NOT NULL,
  department_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('manager', 'instructor')) DEFAULT 'manager',
  ai_level TEXT NOT NULL CHECK (ai_level IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
  software_stack_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_login TIMESTAMPTZ,
  total_study_seconds INTEGER NOT NULL DEFAULT 0 CHECK (total_study_seconds >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_role ON public.users (role);
CREATE INDEX IF NOT EXISTS idx_users_department_id ON public.users (department_id);

-- ------------------------------------------------------------------------------
-- 2. sessions: 8 workshop sessions (120 min each, Phase 1 & Phase 2)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_number INTEGER NOT NULL UNIQUE CHECK (session_number BETWEEN 1 AND 8),
  title TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 120 CHECK (duration_minutes > 0),
  phase INTEGER NOT NULL CHECK (phase IN (1, 2)),
  status TEXT NOT NULL CHECK (status IN ('published', 'coming_soon')) DEFAULT 'coming_soon',
  summary TEXT NOT NULL,
  topics_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  outcome TEXT NOT NULL,
  is_unlocked_globally BOOLEAN NOT NULL DEFAULT FALSE
);

-- ------------------------------------------------------------------------------
-- 3. module_progress: Granular completion tracking per user/session/module
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.module_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  session_number INTEGER NOT NULL REFERENCES public.sessions(session_number) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  CONSTRAINT uq_module_progress_user_session_module UNIQUE (user_id, session_number, module_id)
);

CREATE INDEX IF NOT EXISTS idx_module_progress_user ON public.module_progress (user_id, session_number);

-- ------------------------------------------------------------------------------
-- 4. session_files: Downloadable/viewable workshop files & slides
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.session_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_number INTEGER NOT NULL REFERENCES public.sessions(session_number) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  file_type TEXT NOT NULL CHECK (file_type IN ('pdf', 'pptx', 'xlsx', 'video', 'other')),
  file_url TEXT NOT NULL,
  file_size TEXT NOT NULL DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_session_files_session ON public.session_files (session_number);

-- ------------------------------------------------------------------------------
-- 5. file_views: Resource view/download analytics per manager
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.file_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_id UUID NOT NULL REFERENCES public.session_files(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL CHECK (action_type IN ('view', 'download')) DEFAULT 'view',
  view_count INTEGER NOT NULL DEFAULT 1 CHECK (view_count >= 1),
  first_viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_file_views_file_user_action UNIQUE (file_id, user_id, action_type)
);

CREATE INDEX IF NOT EXISTS idx_file_views_user ON public.file_views (user_id);

-- ------------------------------------------------------------------------------
-- 6. session_time_logs: Active session heartbeat tracker (30s pings)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.session_time_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  session_number INTEGER NOT NULL REFERENCES public.sessions(session_number) ON DELETE CASCADE,
  seconds_spent INTEGER NOT NULL DEFAULT 0 CHECK (seconds_spent >= 0),
  last_ping_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_session_time_logs_user_session UNIQUE (user_id, session_number)
);

CREATE INDEX IF NOT EXISTS idx_session_time_logs_user ON public.session_time_logs (user_id);

-- ------------------------------------------------------------------------------
-- 7. quiz_questions: Session mastery questions with explanations
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_number INTEGER NOT NULL REFERENCES public.sessions(session_number) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  options_json JSONB NOT NULL,
  correct_option_index INTEGER NOT NULL CHECK (correct_option_index >= 0),
  explanation TEXT NOT NULL DEFAULT '',
  order_index INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_quiz_questions_session ON public.quiz_questions (session_number, order_index);

-- ------------------------------------------------------------------------------
-- 8. quiz_attempts: Manager quiz submissions & gate pass history
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  session_number INTEGER NOT NULL REFERENCES public.sessions(session_number) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  answers_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_session ON public.quiz_attempts (user_id, session_number);

-- ------------------------------------------------------------------------------
-- 9. assignments: Practical operational assignments per session
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_number INTEGER NOT NULL REFERENCES public.sessions(session_number) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  due_date TIMESTAMPTZ,
  max_score INTEGER NOT NULL DEFAULT 100 CHECK (max_score > 0)
);

CREATE INDEX IF NOT EXISTS idx_assignments_session ON public.assignments (session_number);

-- ------------------------------------------------------------------------------
-- 10. assignment_submissions: Manager deliverables & instructor grading
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assignment_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  text_answer TEXT NOT NULL DEFAULT '',
  file_name TEXT,
  file_url TEXT,
  score INTEGER CHECK (score >= 0),
  instructor_feedback TEXT,
  status TEXT NOT NULL CHECK (status IN ('submitted', 'graded', 'needs_revision')) DEFAULT 'submitted',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  graded_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_assignment_submissions_user ON public.assignment_submissions (user_id);
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_assignment ON public.assignment_submissions (assignment_id);

-- ------------------------------------------------------------------------------
-- 11. bottlenecks: Operational bottlenecks logged for ROI & AI app PoCs
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bottlenecks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  task_name TEXT NOT NULL,
  department_name TEXT NOT NULL,
  software_used TEXT NOT NULL DEFAULT '',
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  minutes_per_occurrence INTEGER NOT NULL CHECK (minutes_per_occurrence > 0),
  annual_hours_saved NUMERIC(10, 2) NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bottlenecks_user ON public.bottlenecks (user_id);

-- ------------------------------------------------------------------------------
-- 12. discussions: Threaded Q&A per session
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_number INTEGER NOT NULL REFERENCES public.sessions(session_number) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.discussions(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_discussions_session ON public.discussions (session_number, created_at);

-- ------------------------------------------------------------------------------
-- 13. announcements: Executive notices from Epsilon Skills Academy
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('normal', 'important')) DEFAULT 'normal',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_announcements_created ON public.announcements (created_at DESC);

-- ------------------------------------------------------------------------------
-- 14. attendance: Classroom workshop attendance per session & manager
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_number INTEGER NOT NULL REFERENCES public.sessions(session_number) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late')) DEFAULT 'present',
  note TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_attendance_session_user UNIQUE (session_number, user_id)
);

CREATE INDEX IF NOT EXISTS idx_attendance_session ON public.attendance (session_number);

-- ------------------------------------------------------------------------------
-- 15. app_settings: Global workshop settings (unlock gate, logos, quiz threshold)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_settings (
  key TEXT PRIMARY KEY,
  value_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Default initial settings seed
INSERT INTO public.app_settings (key, value_json)
VALUES
  ('unlock_all_published_sessions', 'false'::jsonb),
  ('quiz_pass_threshold', '70'::jsonb),
  ('custom_logos', '{"seadulf": "", "epsilon": "", "hormozganStp": ""}'::jsonb),
  (
    'visibility_config',
    '{"session_visibility":{"1":"visible","2":"visible","3":"hidden","4":"hidden","5":"hidden","6":"hidden","7":"hidden","8":"hidden"},"feature_visibility":{"show_assignment_tab":false,"show_discussions_tab":false,"show_phase0_checklist":true}}'::jsonb
  )
ON CONFLICT (key) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 16. it_order_canvases: Session 8 IT Tool Order Canvas & Unit AI Ambassador
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.it_order_canvases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  user_full_name TEXT NOT NULL DEFAULT '',
  department_id TEXT NOT NULL DEFAULT '',
  department_name TEXT NOT NULL DEFAULT '',
  cluster_id TEXT NOT NULL DEFAULT 'blue',
  tool_title TEXT NOT NULL,
  source_systems_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  real_input TEXT NOT NULL DEFAULT '',
  expected_logic TEXT NOT NULL DEFAULT '',
  desired_nexus_output TEXT NOT NULL DEFAULT '',
  human_approval_point TEXT NOT NULL DEFAULT '',
  estimated_annual_hours_saved NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ambassador_name TEXT NOT NULL DEFAULT '',
  ambassador_role TEXT NOT NULL DEFAULT '',
  it_validation_status TEXT NOT NULL CHECK (it_validation_status IN ('pending', 'reviewed', 'approved_poc', 'needs_clarification')) DEFAULT 'pending',
  it_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_it_order_canvases_user ON public.it_order_canvases (user_id);
CREATE INDEX IF NOT EXISTS idx_it_order_canvases_cluster ON public.it_order_canvases (cluster_id);

-- ==============================================================================
-- SUPABASE STORAGE BUCKET SETUP (Run in Supabase Dashboard -> Storage or SQL)
-- ==============================================================================
-- Create a public or signed bucket named `course-files` for workshop slides,
-- Excel templates, PDF handbooks, and manager assignment deliverables:
--
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('course-files', 'course-files', true)
-- ON CONFLICT (id) DO NOTHING;
--
-- Recommended Storage RLS Policies:
-- 1. Allow authenticated/anon read on `course-files` for workshop resources.
-- 2. Allow uploads to `course-files/submissions/*` and instructor folder `course-files/resources/*`.
-- ==============================================================================
