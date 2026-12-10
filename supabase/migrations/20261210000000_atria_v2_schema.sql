-- ============================================================================
-- ATRIA COMMUNITY 2.0 — Production Schema Evolution (Non-Destructive)
-- Migration: 20261210000000_atria_v2_schema.sql
--
-- SAFETY GUARANTEES:
--   * Zero DROP TABLE, TRUNCATE, or DELETE statements.
--   * Preserves all existing auth.users, profiles, mentors, posts & data.
--   * Idempotent: safe to re-run cleanly.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. NORMALIZED IDENTITY, PREFERENCES & SKILLS TAXONOMY
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.roles (
    code TEXT PRIMARY KEY CHECK (code IN ('student', 'mentor', 'admin', 'faculty', 'coordinator')),
    label TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

INSERT INTO public.roles (code, label, description)
VALUES
    ('student', 'Student', 'Current Atria Institute of Technology learner'),
    ('mentor', 'Alumni Mentor', 'Verified alumni industry mentor'),
    ('admin', 'Administrator', 'Institutional platform administrator'),
    ('faculty', 'Faculty Advisor', 'Academic faculty mentor'),
    ('coordinator', 'Placement Coordinator', 'Campus placement & ASIP coordinator')
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role_code TEXT NOT NULL REFERENCES public.roles(code) ON DELETE CASCADE,
    assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    CONSTRAINT uq_user_role UNIQUE (user_id, role_code)
);

-- Backfill user_roles from existing profiles safely
INSERT INTO public.user_roles (user_id, role_code)
SELECT p.id, p.role
FROM public.profiles p
WHERE p.role IN ('student', 'mentor', 'admin')
ON CONFLICT (user_id, role_code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.student_profiles (
    profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    usn_roll_number TEXT,
    semester INTEGER CHECK (semester BETWEEN 1 AND 8),
    cgpa NUMERIC(4, 2) CHECK (cgpa BETWEEN 0.0 AND 10.0),
    target_role TEXT,
    target_industry TEXT,
    dream_companies TEXT[] NOT NULL DEFAULT '{}',
    skills TEXT[] NOT NULL DEFAULT '{}',
    career_interests TEXT[] NOT NULL DEFAULT '{}',
    preferred_mentoring_mode TEXT NOT NULL DEFAULT 'virtual' CHECK (preferred_mentoring_mode IN ('virtual', 'in_person', 'hybrid')),
    resume_storage_path TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS public.user_preferences (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    theme TEXT NOT NULL DEFAULT 'dark' CHECK (theme IN ('light', 'dark', 'system')),
    profile_visibility TEXT NOT NULL DEFAULT 'public' CHECK (profile_visibility IN ('public', 'network', 'private')),
    email_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    session_reminders BOOLEAN NOT NULL DEFAULT TRUE,
    opportunity_alerts BOOLEAN NOT NULL DEFAULT TRUE,
    weekly_digest BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS public.skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Engineering',
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS public.user_skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
    proficiency_level INTEGER NOT NULL DEFAULT 3 CHECK (proficiency_level BETWEEN 1 AND 5),
    verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    acquired_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    CONSTRAINT uq_user_skill UNIQUE (user_id, skill_id)
);

CREATE TABLE IF NOT EXISTS public.mentor_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reviewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    decision TEXT NOT NULL CHECK (decision IN ('pending', 'approved', 'rejected')),
    evidence_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

-- Add skill/preference fields cleanly to existing profiles if missing
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS skills TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS target_role TEXT;

-- ----------------------------------------------------------------------------
-- 2. INTELLIGENT MENTORSHIP HUB TABLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mentorship_relationships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'ended')),
    primary_goal TEXT,
    started_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    ended_at TIMESTAMPTZ,
    CONSTRAINT chk_rel_distinct_users CHECK (student_id <> mentor_id),
    CONSTRAINT uq_active_mentor_student UNIQUE (student_id, mentor_id)
);

CREATE TABLE IF NOT EXISTS public.mentor_availability (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time_utc TIME NOT NULL,
    end_time_utc TIME NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    CONSTRAINT chk_avail_window CHECK (end_time_utc > start_time_utc)
);

ALTER TABLE public.mentorship_sessions
    ADD COLUMN IF NOT EXISTS agenda TEXT;

CREATE TABLE IF NOT EXISTS public.session_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES public.mentorship_sessions(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    visibility TEXT NOT NULL DEFAULT 'shared' CHECK (visibility IN ('private_mentor', 'private_student', 'shared')),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS public.mentorship_action_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES public.mentorship_sessions(id) ON DELETE SET NULL,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    due_date DATE,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS public.mentor_recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    compatibility_score NUMERIC(5, 2) NOT NULL CHECK (compatibility_score BETWEEN 0 AND 100),
    explanation JSONB NOT NULL DEFAULT '{}'::jsonb,
    algorithm_version TEXT NOT NULL DEFAULT 'v2-deterministic',
    computed_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    CONSTRAINT uq_student_mentor_rec UNIQUE (student_id, mentor_id)
);

-- ----------------------------------------------------------------------------
-- 3. CAREER GROWTH HUB & ATRIA GROWTH INTELLIGENCE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.learning_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    skill_tag TEXT NOT NULL,
    difficulty TEXT NOT NULL DEFAULT 'intermediate' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    recommended_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    is_verified BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS public.opportunity_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE SET NULL,
    company TEXT NOT NULL,
    position TEXT NOT NULL,
    location TEXT,
    stage TEXT NOT NULL DEFAULT 'saved' CHECK (stage IN ('saved', 'applied', 'interviewing', 'offered', 'rejected')),
    applied_date DATE,
    interview_date DATE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS public.skill_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_role TEXT NOT NULL,
    current_skills TEXT[] NOT NULL DEFAULT '{}',
    missing_skills TEXT[] NOT NULL DEFAULT '{}',
    readiness_score NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (readiness_score BETWEEN 0 AND 100),
    assessed_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS public.growth_intelligence_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    career_goal TEXT,
    readiness_score NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (readiness_score BETWEEN 0 AND 100),
    milestones_completed INTEGER NOT NULL DEFAULT 0,
    sessions_completed INTEGER NOT NULL DEFAULT 0,
    skills_verified INTEGER NOT NULL DEFAULT 0,
    applications_submitted INTEGER NOT NULL DEFAULT 0,
    snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    CONSTRAINT uq_student_daily_snapshot UNIQUE (student_id, snapshot_date)
);

-- ----------------------------------------------------------------------------
-- 4. PROFESSIONAL COMMUNITY, BOOKMARKS & MODERATION
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.community_topics (
    slug TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    description TEXT
);

INSERT INTO public.community_topics (slug, label, description)
VALUES
    ('career-advice', 'Career Guidance', 'Interview strategies, internships & career transitions'),
    ('technical-qa', 'Technical Q&A', 'Architecture, coding & academic engineering help'),
    ('alumni-story', 'Alumni Success Stories', 'Real journeys of Atria graduates'),
    ('opportunity', 'Referrals & Hiring', 'Verified job openings & referral threads'),
    ('announcement', 'Institutional Updates', 'Campus coordination & ASIP announcements')
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE public.community_posts
    ADD COLUMN IF NOT EXISTS topic_slug TEXT REFERENCES public.community_topics(slug) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS moderation_status TEXT NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('approved', 'flagged', 'removed'));

CREATE TABLE IF NOT EXISTS public.post_bookmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    CONSTRAINT uq_post_user_bookmark UNIQUE (post_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 5. COLLABORATION & EVENTS NORMALIZATION
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.project_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role_in_team TEXT NOT NULL DEFAULT 'contributor',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    CONSTRAINT uq_project_member UNIQUE (project_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.collaboration_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id TEXT NOT NULL,
    requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    CONSTRAINT uq_project_collab_req UNIQUE (project_id, requester_id)
);

CREATE TABLE IF NOT EXISTS public.project_milestones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id TEXT NOT NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    due_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

-- ----------------------------------------------------------------------------
-- 6. COMMUNICATION CENTER PARTICIPANTS, READ RECEIPTS & TELEMETRY EVENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.conversation_participants (
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.message_read_receipts (
    message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    read_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    PRIMARY KEY (message_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.platform_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    event_name TEXT NOT NULL,
    module TEXT NOT NULL,
    properties JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

-- ----------------------------------------------------------------------------
-- 7. PERFORMANCE INDEXES ON FOREIGN KEYS & COMMON FILTERS
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_user_roles_user ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_skills_user ON public.user_skills(user_id);
CREATE INDEX IF NOT EXISTS idx_mentorship_action_items_student_status ON public.mentorship_action_items(student_id, status);
CREATE INDEX IF NOT EXISTS idx_mentorship_action_items_mentor ON public.mentorship_action_items(mentor_id);
CREATE INDEX IF NOT EXISTS idx_mentor_recommendations_student_score ON public.mentor_recommendations(student_id, compatibility_score DESC);
CREATE INDEX IF NOT EXISTS idx_opportunity_applications_user_stage ON public.opportunity_applications(user_id, stage);
CREATE INDEX IF NOT EXISTS idx_post_bookmarks_user ON public.post_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_project_members_user ON public.project_members(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON public.messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient_read ON public.notifications(recipient_id, read_at);
CREATE INDEX IF NOT EXISTS idx_platform_events_module_created ON public.platform_events(module, created_at DESC);

-- ----------------------------------------------------------------------------
-- 8. SUPABASE STORAGE BUCKETS FOR PROFILE PHOTOS, RESUMES & ATTACHMENTS
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
    ('avatars', 'avatars', true, 3145728, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('resumes', 'resumes', false, 10485760, ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
    ('project-attachments', 'project-attachments', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
    ('event-media', 'event-media', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('community-media', 'community-media', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;
