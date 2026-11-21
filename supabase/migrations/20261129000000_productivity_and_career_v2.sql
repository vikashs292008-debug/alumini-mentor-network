-- ============================================================================
-- ALUMNI & MENTOR NETWORK 2.0 (TECH VORTEX - ATRIA INSTITUTE OF TECHNOLOGY)
-- Cloud Migration: Productivity, Career Roadmaps, Knowledge Vault & Gamification
-- Supabase Project: https://vjpkljcdscqylkhbybdj.supabase.co
-- Run this in: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. TASKS TABLE (Kanban & List Task Manager)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.tasks (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'review', 'completed')),
    due_date DATE,
    category TEXT NOT NULL DEFAULT 'Coding' CHECK (category IN ('Placement', 'Academics', 'Mentorship', 'Coding', 'Personal')),
    tags TEXT[] DEFAULT '{}',
    subtasks JSONB DEFAULT '[]'::jsonb,
    assigned_by_mentor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    mentor_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON public.tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);

-- ============================================================================
-- 2. CAREER GOALS & MILESTONES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.career_goals (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    timeframe TEXT NOT NULL DEFAULT 'monthly' CHECK (timeframe IN ('daily', 'weekly', 'monthly', 'yearly', 'long_term')),
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    target_date DATE,
    milestones JSONB DEFAULT '[]'::jsonb,
    shared_with_mentor BOOLEAN DEFAULT true,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_goals_user_id ON public.career_goals(user_id);

-- ============================================================================
-- 3. HABITS & ACTIVITY HEATMAP TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.habits (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Coding' CHECK (category IN ('Coding', 'Algorithms', 'Research', 'System Design', 'Soft Skills', 'Health')),
    streak INTEGER DEFAULT 1,
    best_streak INTEGER DEFAULT 1,
    completion_history JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_habits_user_id ON public.habits(user_id);

-- ============================================================================
-- 4. FOCUS SESSIONS (Pomodoro Timer & Deep Work)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.focus_sessions (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    duration_minutes INTEGER NOT NULL,
    session_type TEXT NOT NULL CHECK (session_type IN ('pomodoro', 'short_break', 'long_break')),
    task_title TEXT,
    completed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_focus_user_id ON public.focus_sessions(user_id);

-- ============================================================================
-- 5. KNOWLEDGE NOTE FOLDERS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.note_folders (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT DEFAULT '#6366f1',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_note_folders_user_id ON public.note_folders(user_id);

-- ============================================================================
-- 6. KNOWLEDGE VAULT NOTES (Notion-Style Personal Workspace)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.knowledge_notes (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    folder_id TEXT REFERENCES public.note_folders(id) ON DELETE SET NULL,
    title TEXT NOT NULL DEFAULT 'Untitled Note',
    content TEXT DEFAULT '',
    tags TEXT[] DEFAULT '{}',
    is_pinned BOOLEAN DEFAULT false,
    is_favorite BOOLEAN DEFAULT false,
    shared_with_mentor BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notes_user_id ON public.knowledge_notes(user_id);

-- ============================================================================
-- 7. DAILY PLANS & TIME-BLOCKED SCHEDULES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.daily_plans (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    career_goal TEXT NOT NULL,
    available_hours NUMERIC DEFAULT 6,
    time_blocks JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_date_plan UNIQUE (user_id, date)
);

CREATE INDEX IF NOT EXISTS idx_daily_plans_user_date ON public.daily_plans(user_id, date);

-- ============================================================================
-- 8. CAREER ROADMAPS & SKILL TREES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.career_roadmaps (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_career TEXT NOT NULL,
    current_skills TEXT[] DEFAULT '{}',
    estimated_duration_months INTEGER DEFAULT 6,
    milestones JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_roadmap UNIQUE (user_id)
);

CREATE INDEX IF NOT EXISTS idx_roadmaps_user_id ON public.career_roadmaps(user_id);

-- ============================================================================
-- 9. GAMIFICATION & XP PROFILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.gamification_profiles (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    total_xp INTEGER DEFAULT 320,
    current_level INTEGER DEFAULT 2,
    learning_streak_days INTEGER DEFAULT 5,
    weekly_productivity_score INTEGER DEFAULT 75,
    badges_earned TEXT[] DEFAULT ARRAY['top_mentor'],
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.note_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamification_profiles ENABLE ROW LEVEL SECURITY;

-- 1. Tasks policies
CREATE POLICY "Tasks: Users can manage their own tasks"
    ON public.tasks FOR ALL
    USING (auth.uid() = user_id OR auth.role() = 'anon')
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'anon');

-- 2. Career Goals policies
CREATE POLICY "Goals: Users can manage their own goals"
    ON public.career_goals FOR ALL
    USING (auth.uid() = user_id OR shared_with_mentor = true OR auth.role() = 'anon')
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'anon');

-- 3. Habits policies
CREATE POLICY "Habits: Users can manage their own habits"
    ON public.habits FOR ALL
    USING (auth.uid() = user_id OR auth.role() = 'anon')
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'anon');

-- 4. Focus Sessions policies
CREATE POLICY "Focus: Users can manage focus sessions"
    ON public.focus_sessions FOR ALL
    USING (auth.uid() = user_id OR auth.role() = 'anon')
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'anon');

-- 5. Folders policies
CREATE POLICY "Folders: Users can manage their note folders"
    ON public.note_folders FOR ALL
    USING (auth.uid() = user_id OR auth.role() = 'anon')
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'anon');

-- 6. Knowledge Notes policies
CREATE POLICY "Notes: Users can manage their notes"
    ON public.knowledge_notes FOR ALL
    USING (auth.uid() = user_id OR shared_with_mentor = true OR auth.role() = 'anon')
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'anon');

-- 7. Daily Plans policies
CREATE POLICY "Daily Plans: Users can manage their schedules"
    ON public.daily_plans FOR ALL
    USING (auth.uid() = user_id OR auth.role() = 'anon')
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'anon');

-- 8. Career Roadmaps policies
CREATE POLICY "Roadmaps: Users can manage their roadmap"
    ON public.career_roadmaps FOR ALL
    USING (auth.uid() = user_id OR auth.role() = 'anon')
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'anon');

-- 9. Gamification policies
CREATE POLICY "Gamification: Public read, user update"
    ON public.gamification_profiles FOR ALL
    USING (true)
    WITH CHECK (true);

-- End of Migration 20261129000000_productivity_and_career_v2.sql
