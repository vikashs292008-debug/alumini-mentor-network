-- ============================================================================

-- AlumniConnect Complete Production Supabase Schema & Seed

-- Target Supabase Instance: https://vjpkljcdscqylkhbybdj.supabase.co

-- ============================================================================

-- ============================================================================
-- AlumniConnect Database Schema Migration: Initial Schema
-- Migration: 20250101000000_initial_schema.sql
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Extends auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'mentor', 'admin')),
    avatar_path TEXT,
    headline TEXT,
    bio TEXT,
    institution TEXT NOT NULL DEFAULT 'Apex Institute of Technology',
    department TEXT NOT NULL,
    graduation_year INTEGER CHECK (graduation_year >= 1950 AND graduation_year <= 2040),
    location TEXT,
    linkedin_url TEXT,
    github_url TEXT,
    portfolio_url TEXT,
    profile_visibility TEXT NOT NULL DEFAULT 'public' CHECK (profile_visibility IN ('public', 'network', 'private')),
    profile_completion INTEGER NOT NULL DEFAULT 40 CHECK (profile_completion >= 0 AND profile_completion <= 100),
    account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'pending')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_department ON public.profiles(department);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(account_status);

-- ----------------------------------------------------------------------------
-- 2. MENTOR PROFILES (Specific to alumni and industry mentors)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mentor_profiles (
    profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    current_company TEXT NOT NULL,
    designation TEXT NOT NULL,
    industry TEXT NOT NULL,
    years_of_experience INTEGER NOT NULL DEFAULT 1 CHECK (years_of_experience >= 0),
    expertise TEXT[] NOT NULL DEFAULT '{}',
    skills TEXT[] NOT NULL DEFAULT '{}',
    mentoring_topics TEXT[] NOT NULL DEFAULT '{}',
    availability JSONB NOT NULL DEFAULT '{"days": ["Monday", "Wednesday", "Friday"], "time_window": "18:00 - 20:00 UTC", "mode": "virtual", "notice_period_days": 2}'::jsonb,
    maximum_active_mentees INTEGER NOT NULL DEFAULT 5 CHECK (maximum_active_mentees >= 1),
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
    verification_notes TEXT,
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    average_rating NUMERIC(3, 2) DEFAULT 0.0 CHECK (average_rating >= 0.0 AND average_rating <= 5.0),
    total_reviews INTEGER NOT NULL DEFAULT 0,
    total_sessions_completed INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mentor_profiles_verification ON public.mentor_profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_mentor_profiles_industry ON public.mentor_profiles(industry);
CREATE INDEX IF NOT EXISTS idx_mentor_profiles_skills ON public.mentor_profiles USING GIN(skills);
CREATE INDEX IF NOT EXISTS idx_mentor_profiles_topics ON public.mentor_profiles USING GIN(mentoring_topics);

-- ----------------------------------------------------------------------------
-- 3. MENTORSHIP REQUESTS (State machine: pending -> accepted/declined/cancelled -> completed)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mentorship_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    topic TEXT NOT NULL,
    description TEXT NOT NULL,
    preferred_start_at TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled', 'completed')),
    mentor_response TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_student_not_mentor CHECK (student_id <> mentor_id)
);

CREATE INDEX IF NOT EXISTS idx_mentorship_requests_student ON public.mentorship_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_mentorship_requests_mentor ON public.mentorship_requests(mentor_id);
CREATE INDEX IF NOT EXISTS idx_mentorship_requests_status ON public.mentorship_requests(status);

-- ----------------------------------------------------------------------------
-- 4. MENTORSHIP SESSIONS (Scheduled meeting details)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mentorship_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES public.mentorship_requests(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Mentorship Consultation',
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'UTC',
    meeting_method TEXT NOT NULL DEFAULT 'google_meet' CHECK (meeting_method IN ('google_meet', 'zoom', 'teams', 'in_person', 'other')),
    meeting_url TEXT,
    location_description TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'rescheduled')),
    cancellation_reason TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_session_end_after_start CHECK (end_at > start_at)
);

CREATE INDEX IF NOT EXISTS idx_mentorship_sessions_request ON public.mentorship_sessions(request_id);
CREATE INDEX IF NOT EXISTS idx_mentorship_sessions_mentor_time ON public.mentorship_sessions(mentor_id, start_at, end_at);
CREATE INDEX IF NOT EXISTS idx_mentorship_sessions_student ON public.mentorship_sessions(student_id);

-- ----------------------------------------------------------------------------
-- 5. CONVERSATIONS & MESSAGES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mentorship_request_id UUID NOT NULL REFERENCES public.mentorship_requests(id) ON DELETE CASCADE UNIQUE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id, created_at ASC);

-- ----------------------------------------------------------------------------
-- 6. NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN (
        'request_received', 'request_accepted', 'request_declined',
        'session_scheduled', 'session_cancelled', 'new_message',
        'opportunity_approved', 'opportunity_rejected', 'event_reminder',
        'mentor_approved', 'feedback_received', 'announcement'
    )),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    related_entity_type TEXT,
    related_entity_id UUID,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications(recipient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON public.notifications(recipient_id) WHERE read_at IS NULL;

-- ----------------------------------------------------------------------------
-- 7. SAVED MENTORS (Bookmarks)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.saved_mentors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_saved_mentor UNIQUE (student_id, mentor_id)
);

-- ----------------------------------------------------------------------------
-- 8. OPPORTUNITIES / CAREER POSTINGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    posted_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    company_logo_url TEXT,
    description TEXT NOT NULL,
    opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('internship', 'full_time', 'part_time', 'fellowship', 'other')),
    location TEXT NOT NULL,
    work_mode TEXT NOT NULL DEFAULT 'remote' CHECK (work_mode IN ('remote', 'hybrid', 'on_site')),
    required_skills TEXT[] NOT NULL DEFAULT '{}',
    application_url TEXT NOT NULL,
    deadline TIMESTAMPTZ,
    moderation_status TEXT NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'archived')),
    moderation_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_opportunities_status ON public.opportunities(moderation_status);
CREATE INDEX IF NOT EXISTS idx_opportunities_type ON public.opportunities(opportunity_type);

CREATE TABLE IF NOT EXISTS public.saved_opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_saved_opportunity UNIQUE (user_id, opportunity_id)
);

-- ----------------------------------------------------------------------------
-- 9. EVENTS & EVENT REGISTRATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Webinar', 'Workshop', 'Networking', 'Career Fair', 'Panel Discussion', 'Hackathon')),
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'UTC',
    location TEXT NOT NULL,
    meeting_url TEXT,
    cover_image_url TEXT,
    capacity INTEGER NOT NULL DEFAULT 100 CHECK (capacity >= 1),
    organizer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
    registered_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_event_ends_after_starts CHECK (ends_at > starts_at)
);

CREATE TABLE IF NOT EXISTS public.event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    registration_status TEXT NOT NULL DEFAULT 'registered' CHECK (registration_status IN ('registered', 'cancelled', 'waitlisted')),
    attendance_status TEXT NOT NULL DEFAULT 'pending' CHECK (attendance_status IN ('pending', 'attended', 'absent')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_event_user_registration UNIQUE (event_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 10. FEEDBACK & RATINGS (Post session completion)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.mentorship_sessions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT NOT NULL,
    moderation_status TEXT NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'flagged', 'hidden')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_session_student_feedback UNIQUE (session_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_feedback_mentor ON public.feedback(mentor_id);

-- ----------------------------------------------------------------------------
-- 11. LINKEDIN-STYLE COMMUNITY POSTS & ENGAGEMENT
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.community_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    media_url TEXT,
    post_type TEXT NOT NULL DEFAULT 'general' CHECK (post_type IN ('general', 'milestone', 'advice', 'hiring', 'question')),
    likes_count INTEGER NOT NULL DEFAULT 0,
    comments_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.post_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_post_user_like UNIQUE (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.post_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 12. ANNOUNCEMENTS, REPORTS & AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    target_roles TEXT[] NOT NULL DEFAULT '{"all"}',
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reported_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    entity_type TEXT NOT NULL CHECK (entity_type IN ('profile', 'opportunity', 'event', 'post', 'comment', 'feedback')),
    entity_id UUID NOT NULL,
    reason TEXT NOT NULL,
    details TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);


-- ============================================================================
-- AlumniConnect Database Schema Migration: Row Level Security (RLS)
-- Migration: 20250101000001_rls_policies.sql
-- ============================================================================

-- Helper functions for role-checking without recursive queries
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin' AND account_status = 'active'
    );
$$;

CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND account_status = 'active'
    );
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_mentors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- PROFILES POLICIES
-- ----------------------------------------------------------------------------
-- Public / authenticated can read active public profiles
CREATE POLICY "Profiles are viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (
    account_status = 'active' OR id = auth.uid() OR public.is_admin()
);

-- Users can insert their own profile on signup
CREATE POLICY "Users can create their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (
    id = auth.uid()
);

-- Users can update only their own profile
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (
    id = auth.uid() AND
    -- Prevent self-escalation of role or account_status in direct user update
    role = (SELECT role FROM public.profiles WHERE id = auth.uid()) AND
    account_status = (SELECT account_status FROM public.profiles WHERE id = auth.uid())
);

-- Admin can manage all profiles
CREATE POLICY "Admins have full access to profiles"
ON public.profiles FOR ALL
TO authenticated
USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- MENTOR PROFILES POLICIES
-- ----------------------------------------------------------------------------
-- Verified mentors are readable by everyone authenticated
CREATE POLICY "Verified mentor profiles are viewable"
ON public.mentor_profiles FOR SELECT
TO authenticated
USING (
    verification_status = 'approved' OR profile_id = auth.uid() OR public.is_admin()
);

-- Mentors can update their own details (cannot modify verification status or ratings directly)
CREATE POLICY "Mentors can update own mentor profile"
ON public.mentor_profiles FOR UPDATE
TO authenticated
USING (profile_id = auth.uid())
WITH CHECK (
    profile_id = auth.uid() AND
    verification_status = (SELECT verification_status FROM public.mentor_profiles WHERE profile_id = auth.uid())
);

-- Admins can update mentor profile verification
CREATE POLICY "Admins have full access to mentor profiles"
ON public.mentor_profiles FOR ALL
TO authenticated
USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- MENTORSHIP REQUESTS POLICIES
-- ----------------------------------------------------------------------------
-- Participants and admins can view requests
CREATE POLICY "Participants can view requests"
ON public.mentorship_requests FOR SELECT
TO authenticated
USING (
    student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin()
);

-- Students can insert new requests
CREATE POLICY "Students can create requests"
ON public.mentorship_requests FOR INSERT
TO authenticated
WITH CHECK (
    student_id = auth.uid() AND
    -- Only request to verified mentors
    EXISTS (
        SELECT 1 FROM public.mentor_profiles
        WHERE profile_id = mentor_id AND verification_status = 'approved'
    )
);

-- Participants can update requests based on status transition rules
CREATE POLICY "Participants can update requests"
ON public.mentorship_requests FOR UPDATE
TO authenticated
USING (student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin())
WITH CHECK (student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- MENTORSHIP SESSIONS POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "Participants can view their sessions"
ON public.mentorship_sessions FOR SELECT
TO authenticated
USING (
    student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin()
);

CREATE POLICY "Mentors and admins can schedule or update sessions"
ON public.mentorship_sessions FOR ALL
TO authenticated
USING (mentor_id = auth.uid() OR public.is_admin())
WITH CHECK (mentor_id = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- CONVERSATIONS & MESSAGES POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "Conversation participants can view conversation"
ON public.conversations FOR SELECT
TO authenticated
USING (student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin());

CREATE POLICY "Conversation participants can view messages"
ON public.messages FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.conversations c
        WHERE c.id = messages.conversation_id
        AND (c.student_id = auth.uid() OR c.mentor_id = auth.uid() OR public.is_admin())
    )
);

CREATE POLICY "Participants can insert messages"
ON public.messages FOR INSERT
TO authenticated
WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
        SELECT 1 FROM public.conversations c
        WHERE c.id = conversation_id
        AND (c.student_id = auth.uid() OR c.mentor_id = auth.uid())
    )
);

-- ----------------------------------------------------------------------------
-- NOTIFICATIONS POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view and update own notifications"
ON public.notifications FOR SELECT
TO authenticated
USING (recipient_id = auth.uid());

CREATE POLICY "Users can mark own notifications as read"
ON public.notifications FOR UPDATE
TO authenticated
USING (recipient_id = auth.uid())
WITH CHECK (recipient_id = auth.uid());

-- ----------------------------------------------------------------------------
-- SAVED MENTORS & SAVED OPPORTUNITIES
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can manage saved mentors"
ON public.saved_mentors FOR ALL
TO authenticated
USING (student_id = auth.uid())
WITH CHECK (student_id = auth.uid());

CREATE POLICY "Users can manage saved opportunities"
ON public.saved_opportunities FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- OPPORTUNITIES POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "Approved opportunities are viewable by all"
ON public.opportunities FOR SELECT
TO authenticated
USING (
    moderation_status = 'approved' OR posted_by = auth.uid() OR public.is_admin()
);

CREATE POLICY "Verified mentors and admins can post opportunities"
ON public.opportunities FOR INSERT
TO authenticated
WITH CHECK (
    posted_by = auth.uid() AND
    (
        public.is_admin() OR
        EXISTS (
            SELECT 1 FROM public.mentor_profiles
            WHERE profile_id = auth.uid() AND verification_status = 'approved'
        )
    )
);

CREATE POLICY "Authors or admins can update opportunities"
ON public.opportunities FOR UPDATE
TO authenticated
USING (posted_by = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- EVENTS & REGISTRATIONS POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "Published events are viewable by all"
ON public.events FOR SELECT
TO authenticated
USING (status = 'published' OR organizer_id = auth.uid() OR public.is_admin());

CREATE POLICY "Admins can manage all events"
ON public.events FOR ALL
TO authenticated
USING (public.is_admin());

CREATE POLICY "Users can view their own event registrations"
ON public.event_registrations FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Users can register or cancel for events"
ON public.event_registrations FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own event registrations"
ON public.event_registrations FOR UPDATE
TO authenticated
USING (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- FEEDBACK POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "Approved feedback is viewable"
ON public.feedback FOR SELECT
TO authenticated
USING (
    moderation_status = 'approved' OR student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin()
);

CREATE POLICY "Students can submit feedback for completed session"
ON public.feedback FOR INSERT
TO authenticated
WITH CHECK (
    student_id = auth.uid() AND
    EXISTS (
        SELECT 1 FROM public.mentorship_sessions s
        WHERE s.id = session_id
        AND s.student_id = auth.uid()
        AND s.status = 'completed'
    )
);

-- ----------------------------------------------------------------------------
-- COMMUNITY POSTS, LIKES & COMMENTS POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "Active users can view posts"
ON public.community_posts FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can create posts"
ON public.community_posts FOR INSERT
TO authenticated
WITH CHECK (author_id = auth.uid());

CREATE POLICY "Users can edit or delete their own posts"
ON public.community_posts FOR ALL
TO authenticated
USING (author_id = auth.uid() OR public.is_admin());

CREATE POLICY "Users can view likes"
ON public.post_likes FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can like or unlike posts"
ON public.post_likes FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view comments"
ON public.post_comments FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can insert comments"
ON public.post_comments FOR INSERT
TO authenticated
WITH CHECK (author_id = auth.uid());

-- ----------------------------------------------------------------------------
-- ANNOUNCEMENTS, REPORTS & AUDIT LOGS POLICIES
-- ----------------------------------------------------------------------------
CREATE POLICY "Announcements are readable by all active users"
ON public.announcements FOR SELECT
TO authenticated
USING (status = 'active' OR public.is_admin());

CREATE POLICY "Admins can manage announcements"
ON public.announcements FOR ALL
TO authenticated
USING (public.is_admin());

CREATE POLICY "Users can submit reports"
ON public.reports FOR INSERT
TO authenticated
WITH CHECK (reporter_id = auth.uid());

CREATE POLICY "Admins can view and resolve reports"
ON public.reports FOR ALL
TO authenticated
USING (public.is_admin());

CREATE POLICY "Only admins can view audit logs"
ON public.audit_logs FOR SELECT
TO authenticated
USING (public.is_admin());


-- ============================================================================
-- AlumniConnect Database Schema Migration: Triggers, Functions & RPC
-- Migration: 20250101000002_triggers_and_functions.sql
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. AUTH USER CREATION HOOK
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    assigned_role TEXT;
    user_name TEXT;
    user_dept TEXT;
    grad_yr INTEGER;
BEGIN
    assigned_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
    -- Guarantee that public registration cannot create an admin account
    IF assigned_role NOT IN ('student', 'mentor') THEN
        assigned_role := 'student';
    END IF;

    user_name := COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1));
    user_dept := COALESCE(new.raw_user_meta_data->>'department', 'Computer Science & Engineering');
    
    BEGIN
        grad_yr := (new.raw_user_meta_data->>'graduation_year')::INTEGER;
    EXCEPTION WHEN OTHERS THEN
        grad_yr := 2025;
    END;

    INSERT INTO public.profiles (
        id,
        email,
        full_name,
        role,
        institution,
        department,
        graduation_year,
        profile_completion,
        account_status
    ) VALUES (
        new.id,
        new.email,
        user_name,
        assigned_role,
        COALESCE(new.raw_user_meta_data->>'institution', 'Apex Institute of Technology'),
        user_dept,
        grad_yr,
        CASE WHEN assigned_role = 'mentor' THEN 50 ELSE 40 END,
        'active'
    );

    IF assigned_role = 'mentor' THEN
        INSERT INTO public.mentor_profiles (
            profile_id,
            current_company,
            designation,
            industry,
            years_of_experience,
            expertise,
            skills,
            mentoring_topics,
            verification_status
        ) VALUES (
            new.id,
            COALESCE(new.raw_user_meta_data->>'current_company', 'Technology Industry'),
            COALESCE(new.raw_user_meta_data->>'designation', 'Senior Engineer / Consultant'),
            COALESCE(new.raw_user_meta_data->>'industry', 'Software & Technology'),
            3,
            ARRAY['Career Guidance', 'System Design'],
            ARRAY['Software Engineering', 'Leadership'],
            ARRAY['Resume Review', 'Mock Interview', 'Career Transition'],
            'pending'
        );
    END IF;

    RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. SECURE RPC: ACCEPT MENTORSHIP REQUEST
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.accept_mentorship_request(
    p_request_id UUID,
    p_response TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_req RECORD;
    v_conversation_id UUID;
BEGIN
    SELECT * INTO v_req FROM public.mentorship_requests WHERE id = p_request_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Mentorship request not found';
    END IF;

    IF v_req.mentor_id <> auth.uid() AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized: only assigned mentor can accept this request';
    END IF;

    IF v_req.status <> 'pending' THEN
        RAISE EXCEPTION 'Request cannot be accepted from state %', v_req.status;
    END IF;

    UPDATE public.mentorship_requests
    SET status = 'accepted',
        mentor_response = p_response,
        updated_at = NOW()
    WHERE id = p_request_id;

    -- Ensure conversation exists
    INSERT INTO public.conversations (mentorship_request_id, student_id, mentor_id)
    VALUES (p_request_id, v_req.student_id, v_req.mentor_id)
    ON CONFLICT (mentorship_request_id) DO NOTHING
    RETURNING id INTO v_conversation_id;

    -- Send notification to student
    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        v_req.student_id,
        'request_accepted',
        'Mentorship Request Accepted! 🎉',
        'Your mentorship request has been accepted. You can now coordinate session times and message your mentor.',
        'mentorship_request',
        p_request_id
    );

    -- Audit log
    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (auth.uid(), 'accept_request', 'mentorship_request', p_request_id, jsonb_build_object('response', p_response));

    RETURN jsonb_build_object('success', true, 'status', 'accepted', 'conversation_id', v_conversation_id);
END;
$$;

-- ----------------------------------------------------------------------------
-- 3. SECURE RPC: DECLINE MENTORSHIP REQUEST
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.decline_mentorship_request(
    p_request_id UUID,
    p_reason TEXT DEFAULT 'Unavailable at requested time'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_req RECORD;
BEGIN
    SELECT * INTO v_req FROM public.mentorship_requests WHERE id = p_request_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Mentorship request not found';
    END IF;

    IF v_req.mentor_id <> auth.uid() AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized: only assigned mentor can decline';
    END IF;

    IF v_req.status <> 'pending' THEN
        RAISE EXCEPTION 'Request cannot be declined from state %', v_req.status;
    END IF;

    UPDATE public.mentorship_requests
    SET status = 'declined',
        mentor_response = p_reason,
        updated_at = NOW()
    WHERE id = p_request_id;

    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        v_req.student_id,
        'request_declined',
        'Mentorship Request Update',
        'The mentor was unable to accept your request at this time: ' || p_reason,
        'mentorship_request',
        p_request_id
    );

    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (auth.uid(), 'decline_request', 'mentorship_request', p_request_id, jsonb_build_object('reason', p_reason));

    RETURN jsonb_build_object('success', true, 'status', 'declined');
END;
$$;

-- ----------------------------------------------------------------------------
-- 4. SECURE RPC: SCHEDULE SESSION WITH CONFLICT DETECTION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.schedule_mentorship_session(
    p_request_id UUID,
    p_title TEXT,
    p_start_at TIMESTAMPTZ,
    p_end_at TIMESTAMPTZ,
    p_meeting_method TEXT,
    p_meeting_url TEXT,
    p_location_description TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_req RECORD;
    v_conflict_count INTEGER;
    v_session_id UUID;
BEGIN
    SELECT * INTO v_req FROM public.mentorship_requests WHERE id = p_request_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Mentorship request not found';
    END IF;

    IF v_req.mentor_id <> auth.uid() AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized: only mentor can schedule session';
    END IF;

    IF p_end_at <= p_start_at THEN
        RAISE EXCEPTION 'Session end time must be after start time';
    END IF;

    -- Check for conflicting sessions for mentor
    SELECT COUNT(*) INTO v_conflict_count
    FROM public.mentorship_sessions
    WHERE mentor_id = v_req.mentor_id
      AND status = 'scheduled'
      AND (start_at, end_at) OVERLAPS (p_start_at, p_end_at);

    IF v_conflict_count > 0 THEN
        RAISE EXCEPTION 'Time slot conflicts with another confirmed mentoring session';
    END IF;

    INSERT INTO public.mentorship_sessions (
        request_id,
        student_id,
        mentor_id,
        title,
        start_at,
        end_at,
        meeting_method,
        meeting_url,
        location_description,
        status
    ) VALUES (
        p_request_id,
        v_req.student_id,
        v_req.mentor_id,
        COALESCE(p_title, 'Mentorship Session: ' || v_req.topic),
        p_start_at,
        p_end_at,
        p_meeting_method,
        p_meeting_url,
        p_location_description,
        'scheduled'
    ) RETURNING id INTO v_session_id;

    -- Notify student
    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        v_req.student_id,
        'session_scheduled',
        'Mentorship Session Confirmed! 📅',
        'Your mentor has scheduled your session for ' || to_char(p_start_at, 'Mon DD, YYYY at HH24:MI UTC'),
        'mentorship_session',
        v_session_id
    );

    RETURN jsonb_build_object('success', true, 'session_id', v_session_id);
END;
$$;

-- ----------------------------------------------------------------------------
-- 5. SECURE RPC: COMPLETE SESSION & SUBMIT FEEDBACK
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.complete_mentorship_session(p_session_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_sess RECORD;
BEGIN
    SELECT * INTO v_sess FROM public.mentorship_sessions WHERE id = p_session_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Session not found';
    END IF;

    IF v_sess.mentor_id <> auth.uid() AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;

    UPDATE public.mentorship_sessions
    SET status = 'completed',
        completed_at = NOW(),
        updated_at = NOW()
    WHERE id = p_session_id;

    UPDATE public.mentorship_requests
    SET status = 'completed',
        updated_at = NOW()
    WHERE id = v_sess.request_id;

    UPDATE public.mentor_profiles
    SET total_sessions_completed = total_sessions_completed + 1
    WHERE profile_id = v_sess.mentor_id;

    -- Prompt student for feedback
    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        v_sess.student_id,
        'feedback_received',
        'How was your mentorship session?',
        'Your session has been marked as completed. Please leave a rating and brief review to help your mentor!',
        'mentorship_session',
        p_session_id
    );

    RETURN jsonb_build_object('success', true, 'status', 'completed');
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_session_feedback(
    p_session_id UUID,
    p_rating INTEGER,
    p_review TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_sess RECORD;
    v_new_avg NUMERIC(3, 2);
    v_new_total INTEGER;
BEGIN
    SELECT * INTO v_sess FROM public.mentorship_sessions WHERE id = p_session_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Session not found';
    END IF;

    IF v_sess.student_id <> auth.uid() THEN
        RAISE EXCEPTION 'Only the student participant can submit feedback';
    END IF;

    IF v_sess.status <> 'completed' THEN
        RAISE EXCEPTION 'Feedback can only be submitted for completed sessions';
    END IF;

    INSERT INTO public.feedback (
        session_id,
        student_id,
        mentor_id,
        rating,
        review,
        moderation_status
    ) VALUES (
        p_session_id,
        auth.uid(),
        v_sess.mentor_id,
        p_rating,
        p_review,
        'approved'
    );

    -- Recalculate average rating for mentor
    SELECT COALESCE(ROUND(AVG(rating)::numeric, 2), 0.0), COUNT(*)
    INTO v_new_avg, v_new_total
    FROM public.feedback
    WHERE mentor_id = v_sess.mentor_id AND moderation_status = 'approved';

    UPDATE public.mentor_profiles
    SET average_rating = v_new_avg,
        total_reviews = v_new_total,
        updated_at = NOW()
    WHERE profile_id = v_sess.mentor_id;

    -- Notify mentor
    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        v_sess.mentor_id,
        'feedback_received',
        'New Feedback Received ⭐',
        'A student left you a ' || p_rating || '-star review for your completed session.',
        'feedback',
        p_session_id
    );

    RETURN jsonb_build_object('success', true, 'rating', p_rating, 'average_rating', v_new_avg);
END;
$$;

-- ----------------------------------------------------------------------------
-- 6. SECURE RPC: ADMIN MENTOR VERIFICATION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_verify_mentor(
    p_mentor_id UUID,
    p_action TEXT, -- 'approved' or 'rejected'
    p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only administrators can verify mentors';
    END IF;

    IF p_action NOT IN ('approved', 'rejected') THEN
        RAISE EXCEPTION 'Invalid verification action';
    END IF;

    UPDATE public.mentor_profiles
    SET verification_status = p_action,
        verified_at = CASE WHEN p_action = 'approved' THEN NOW() ELSE NULL END,
        verified_by = auth.uid(),
        verification_notes = p_notes,
        updated_at = NOW()
    WHERE profile_id = p_mentor_id;

    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        p_mentor_id,
        'mentor_approved',
        CASE WHEN p_action = 'approved' THEN 'Mentor Application Approved! 🚀' ELSE 'Mentor Application Update' END,
        CASE WHEN p_action = 'approved'
             THEN 'Congratulations! Your mentor profile is now verified and students can book mentorship sessions with you.'
             ELSE 'Your mentor application could not be verified at this time: ' || COALESCE(p_notes, 'Requirements not met.')
        END,
        'mentor_profile',
        p_mentor_id
    );

    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (auth.uid(), 'verify_mentor', 'mentor_profile', p_mentor_id, jsonb_build_object('status', p_action, 'notes', p_notes));

    RETURN jsonb_build_object('success', true, 'status', p_action);
END;
$$;

-- ----------------------------------------------------------------------------
-- 7. SECURE RPC: EVENT REGISTRATION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.register_for_event(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_evt RECORD;
    v_already_registered BOOLEAN;
BEGIN
    SELECT * INTO v_evt FROM public.events WHERE id = p_event_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Event not found';
    END IF;

    IF v_evt.status <> 'published' THEN
        RAISE EXCEPTION 'Event is not open for registration';
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM public.event_registrations
        WHERE event_id = p_event_id AND user_id = auth.uid()
    ) INTO v_already_registered;

    IF v_already_registered THEN
        RAISE EXCEPTION 'You are already registered for this event';
    END IF;

    IF v_evt.registered_count >= v_evt.capacity THEN
        RAISE EXCEPTION 'Event has reached maximum capacity';
    END IF;

    INSERT INTO public.event_registrations (event_id, user_id, registration_status)
    VALUES (p_event_id, auth.uid(), 'registered');

    UPDATE public.events
    SET registered_count = registered_count + 1
    WHERE id = p_event_id;

    RETURN jsonb_build_object('success', true, 'registered_count', v_evt.registered_count + 1);
END;
$$;

-- ----------------------------------------------------------------------------
-- 8. COMPOSITE VIEWS FOR FAST QUERIES
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.mentor_directory_view AS
SELECT
    p.id,
    p.full_name,
    p.avatar_path,
    p.headline,
    p.bio,
    p.institution,
    p.department,
    p.graduation_year,
    p.location,
    p.linkedin_url,
    p.github_url,
    m.current_company,
    m.designation,
    m.industry,
    m.years_of_experience,
    m.expertise,
    m.skills,
    m.mentoring_topics,
    m.availability,
    m.maximum_active_mentees,
    m.verification_status,
    m.average_rating,
    m.total_reviews,
    m.total_sessions_completed
FROM public.profiles p
JOIN public.mentor_profiles m ON p.id = m.profile_id
WHERE p.account_status = 'active'
  AND m.verification_status = 'approved';


-- ============================================================================
-- AlumniConnect Database Schema Migration: Advanced ASIP Productivity Features
-- Migration: 20250101000003_advanced_features.sql
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. RESUME & PORTFOLIO REVIEWS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.resumes_and_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    target_role TEXT NOT NULL,
    resume_url TEXT NOT NULL,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'reviewed')),
    mentor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    feedback_text TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    rubric JSONB DEFAULT '{"impact_metrics": 4, "formatting_clarity": 4, "technical_depth": 4, "role_relevance": 4}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_resumes_student ON public.resumes_and_reviews(student_id);
CREATE INDEX IF NOT EXISTS idx_resumes_mentor ON public.resumes_and_reviews(mentor_id);
CREATE INDEX IF NOT EXISTS idx_resumes_status ON public.resumes_and_reviews(status);

ALTER TABLE public.resumes_and_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own resumes"
ON public.resumes_and_reviews FOR SELECT
TO authenticated
USING (student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin());

CREATE POLICY "Students can submit resumes for review"
ON public.resumes_and_reviews FOR INSERT
TO authenticated
WITH CHECK (student_id = auth.uid());

CREATE POLICY "Mentors can update and provide feedback"
ON public.resumes_and_reviews FOR UPDATE
TO authenticated
USING (
    student_id = auth.uid() OR
    mentor_id = auth.uid() OR
    public.is_admin() OR
    (status = 'pending_review' AND EXISTS (SELECT 1 FROM public.mentor_profiles WHERE profile_id = auth.uid() AND verification_status = 'approved'))
);

-- ----------------------------------------------------------------------------
-- 2. INTERVIEW QUESTION BANK & PRACTICE ATTEMPTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.interview_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company TEXT NOT NULL,
    role_category TEXT NOT NULL CHECK (role_category IN ('System Design', 'Frontend', 'Machine Learning', 'Quant Finance', 'DevOps & Cloud', 'Behavioral')),
    title TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    prompt TEXT NOT NULL,
    key_points TEXT[] NOT NULL DEFAULT '{}',
    sample_framework TEXT NOT NULL,
    suggested_mentor_topic TEXT NOT NULL,
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    practice_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Interview questions are viewable by all active users"
ON public.interview_questions FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Mentors and admins can contribute interview questions"
ON public.interview_questions FOR INSERT
TO authenticated
WITH CHECK (
    public.is_admin() OR
    EXISTS (SELECT 1 FROM public.mentor_profiles WHERE profile_id = auth.uid() AND verification_status = 'approved')
);

CREATE TABLE IF NOT EXISTS public.interview_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES public.interview_questions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    notes_solution TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('draft', 'completed', 'shared_with_mentor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.interview_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own interview attempts"
ON public.interview_attempts FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 3. COMMUNITY POLLS & ENGAGEMENT
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.community_polls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    options JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_votes INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.poll_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    poll_id UUID NOT NULL REFERENCES public.community_polls(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    option_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_poll_user UNIQUE (poll_id, user_id)
);

ALTER TABLE public.community_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poll_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Polls viewable by active users"
ON public.community_polls FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Active users can vote on polls"
ON public.poll_votes FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Active users can view poll votes"
ON public.poll_votes FOR SELECT
TO authenticated
USING (true);

-- ----------------------------------------------------------------------------
-- 4. ALUMNI IMPACT BADGES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.alumni_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    badge_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    icon_name TEXT NOT NULL,
    awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.alumni_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Badges viewable by all authenticated users"
ON public.alumni_badges FOR SELECT
TO authenticated
USING (true);



-- ----------------------------------------------------------------------------
-- OPTIONAL STARTER SEED: Auth Users & Sample Data
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  -- Insert Auth users for sample accounts (allows seed to satisfy foreign keys)
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  VALUES
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin.chen@apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"admin","full_name":"Dr. Robert Chen"}', NOW(), NOW()),
    ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'sarah.jenkins@apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"admin","full_name":"Sarah Jenkins"}', NOW(), NOW()),
    ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'priya.sharma@alumni.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"mentor","full_name":"Priya Sharma"}', NOW(), NOW()),
    ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'david.kim@alumni.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"mentor","full_name":"David Kim"}', NOW(), NOW()),
    ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'elena.rostova@alumni.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"mentor","full_name":"Elena Rostova"}', NOW(), NOW()),
    ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'marcus.j@alumni.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"mentor","full_name":"Marcus Johnson"}', NOW(), NOW()),
    ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ananya.p@alumni.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"mentor","full_name":"Ananya Patel"}', NOW(), NOW()),
    ('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'lucas.silva@alumni.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"mentor","full_name":"Lucas Silva"}', NOW(), NOW()),
    ('10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'chloe.zhao@alumni.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"mentor","full_name":"Chloe Zhao"}', NOW(), NOW()),
    ('10000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'james.w@alumni.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"mentor","full_name":"James Wilson"}', NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'aarav.mehta@student.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"student","full_name":"Aarav Mehta"}', NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'sophia.m@student.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"student","full_name":"Sophia Martinez"}', NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'liam.nguyen@student.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"student","full_name":"Liam Nguyen"}', NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'emily.davis@student.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"student","full_name":"Emily Davis"}', NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'daniel.oc@student.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"student","full_name":"Daniel O Connor"}', NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'zainab.m@student.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"student","full_name":"Zainab Al-Mansoor"}', NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'kevin.tan@student.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"student","full_name":"Kevin Tan"}', NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'maya.patel@student.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"student","full_name":"Maya Patel"}', NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'tariq.h@student.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"student","full_name":"Tariq Hassan"}', NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'jessica.t@student.apex.edu', crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"role":"student","full_name":"Jessica Taylor"}', NOW(), NOW())
  ON CONFLICT (id) DO NOTHING;
END $$;


-- ============================================================================
-- AlumniConnect Database Seed Script (Development & Demo Data)
-- File: supabase/seed.sql
-- ============================================================================
-- NOTE: In production or a connected Supabase project, users must be registered
-- in auth.users first, or seeded via Supabase CLI / auth admin API.
-- For local mock/testing mode, fixed UUIDs are used so relational integrity is 100% valid.

-- Fictional UUIDs for Demo Accounts:
-- Admins:
-- Admin 1: 00000000-0000-0000-0000-000000000001 (Dr. Robert Chen, Dean of Alumni Affairs)
-- Admin 2: 00000000-0000-0000-0000-000000000002 (Sarah Jenkins, Career Center Admin)
-- Mentors (8):
-- Mentor 1: 10000000-0000-0000-0000-000000000001 (Priya Sharma, Staff Eng @ Google)
-- Mentor 2: 10000000-0000-0000-0000-000000000002 (David Kim, Principal Architect @ Microsoft)
-- Mentor 3: 10000000-0000-0000-0000-000000000003 (Elena Rostova, VP of Product @ Stripe)
-- Mentor 4: 10000000-0000-0000-0000-000000000004 (Marcus Johnson, Lead AI Scientist @ Anthropic)
-- Mentor 5: 10000000-0000-0000-0000-000000000005 (Ananya Patel, Engineering Manager @ Netflix)
-- Mentor 6: 10000000-0000-0000-0000-000000000006 (Lucas Silva, Quantitative Strategist @ Goldman Sachs)
-- Mentor 7: 10000000-0000-0000-0000-000000000007 (Chloe Zhao, Security Architect @ Cloudflare)
-- Mentor 8: 10000000-0000-0000-0000-000000000008 (James Wilson, Senior Robotics Engineer @ Tesla)
-- Students (10):
-- Student 1-10: 20000000-0000-0000-0000-000000000001 to 20000000-0000-0000-0000-000000000010

-- 1. Insert Profiles
INSERT INTO public.profiles (id, full_name, email, role, avatar_path, headline, bio, institution, department, graduation_year, location, profile_completion, account_status)
VALUES
    -- Admins
    ('00000000-0000-0000-0000-000000000001', 'Dr. Robert Chen', 'admin.chen@apex.edu', 'admin', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'Dean of Alumni & Industry Partnerships', 'Dedicated to fostering lifelong connections between students and our world-class alumni network.', 'Apex Institute of Technology', 'Administration', 1998, 'San Francisco, CA', 100, 'active'),
    ('00000000-0000-0000-0000-000000000002', 'Sarah Jenkins', 'sarah.jenkins@apex.edu', 'admin', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', 'Director of Career Services & ASIP Coordinator', 'Helping students discover opportunities and alumni give back to their alma mater.', 'Apex Institute of Technology', 'Career Services', 2012, 'Boston, MA', 100, 'active'),

    -- Mentors
    ('10000000-0000-0000-0000-000000000001', 'Priya Sharma', 'priya.sharma@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150', 'Staff Software Engineer @ Google | Cloud & Distributed Systems', 'Apex CS 2016. Passionate about large-scale distributed systems, Kubernetes, and mentoring women in engineering.', 'Apex Institute of Technology', 'Computer Science & Engineering', 2016, 'Mountain View, CA', 95, 'active'),
    ('10000000-0000-0000-0000-000000000002', 'David Kim', 'david.kim@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'Principal Solutions Architect @ Microsoft Azure', 'Helping developers scale cloud architectures. Glad to guide students on system design and enterprise cloud.', 'Apex Institute of Technology', 'Electrical & Computer Engineering', 2014, 'Seattle, WA', 90, 'active'),
    ('10000000-0000-0000-0000-000000000003', 'Elena Rostova', 'elena.rostova@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'VP of Product @ Stripe | Former YC Founder', 'Product leader passionate about fintech rails, API economy, developer experience, and early-stage startup advising.', 'Apex Institute of Technology', 'Information Systems', 2013, 'New York, NY', 95, 'active'),
    ('10000000-0000-0000-0000-000000000004', 'Marcus Johnson', 'marcus.j@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', 'Lead Research Scientist @ Anthropic | Generative AI & Alignment', 'Focusing on LLM pretraining, RLHF, and safe AI systems. Open for research mentorship and graduate school advising.', 'Apex Institute of Technology', 'Computer Science & Engineering', 2017, 'San Francisco, CA', 100, 'active'),
    ('10000000-0000-0000-0000-000000000005', 'Ananya Patel', 'ananya.p@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=150', 'Engineering Manager @ Netflix | Streaming Infrastructure', 'Managing high-throughput media encoding teams. Passionate about engineering leadership, culture, and career transitions.', 'Apex Institute of Technology', 'Electronics & Communications', 2015, 'Los Gatos, CA', 92, 'active'),
    ('10000000-0000-0000-0000-000000000006', 'Lucas Silva', 'lucas.silva@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150', 'Quantitative Strategist @ Goldman Sachs', 'Apex Math & CS dual major. Specializing in high-frequency statistical arbitrage, algorithmic trading, and Python/C++.', 'Apex Institute of Technology', 'Mathematics & Computing', 2018, 'New York, NY', 88, 'active'),
    ('10000000-0000-0000-0000-000000000007', 'Chloe Zhao', 'chloe.zhao@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', 'Security Architect @ Cloudflare | Zero Trust & AppSec', 'Protecting edge networks and securing web infrastructure. Can help students prepare for cybersecurity certs and roles.', 'Apex Institute of Technology', 'Cybersecurity & Networks', 2019, 'Austin, TX', 90, 'active'),
    ('10000000-0000-0000-0000-000000000008', 'James Wilson', 'james.w@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', 'Staff Robotics Engineer @ Tesla Autopilot', 'Autonomous systems, ROS2, computer vision, and embedded C++. Ready to guide aspiring robotics and hardware engineers.', 'Apex Institute of Technology', 'Mechanical & Mechatronics', 2015, 'Palo Alto, CA', 94, 'active'),

    -- Students
    ('20000000-0000-0000-0000-000000000001', 'Aarav Mehta', 'aarav.mehta@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', 'Junior CS Major | Aspiring Distributed Systems Engineer', 'Passionate about Go, Rust, and containerization. Seeking guidance for summer 2026 SWE internships.', 'Apex Institute of Technology', 'Computer Science & Engineering', 2026, 'San Jose, CA', 75, 'active'),
    ('20000000-0000-0000-0000-000000000002', 'Sophia Martinez', 'sophia.m@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', 'Senior AI/Data Science Student', 'Building computer vision models for healthcare diagnostics. Interested in research labs and ML engineering roles.', 'Apex Institute of Technology', 'Data Science & Artificial Intelligence', 2025, 'Boston, MA', 85, 'active'),
    ('20000000-0000-0000-0000-000000000003', 'Liam Nguyen', 'liam.nguyen@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150', 'Sophomore Information Systems Major', 'Exploring product management and UI/UX design. Founder of Apex Design Club.', 'Apex Institute of Technology', 'Information Systems', 2027, 'Chicago, IL', 60, 'active'),
    ('20000000-0000-0000-0000-000000000004', 'Emily Davis', 'emily.davis@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', 'Junior Cyber Defense Major', 'Active CTF participant. Looking for advice on SOC analyst roles and reverse engineering.', 'Apex Institute of Technology', 'Cybersecurity & Networks', 2026, 'Austin, TX', 70, 'active'),
    ('20000000-0000-0000-0000-000000000005', 'Daniel O Connor', 'daniel.oc@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150', 'Senior Mechatronics Major', 'Autonomous drone enthusiast. Seeking advice on embedded C++ and autonomous navigation careers.', 'Apex Institute of Technology', 'Mechanical & Mechatronics', 2025, 'Seattle, WA', 80, 'active'),
    ('20000000-0000-0000-0000-000000000006', 'Zainab Al-Mansoor', 'zainab.m@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', 'Master of Science in Software Engineering', 'Focusing on microservices, event-driven architecture, and cloud observability.', 'Apex Institute of Technology', 'Computer Science & Engineering', 2025, 'Dallas, TX', 90, 'active'),
    ('20000000-0000-0000-0000-000000000007', 'Kevin Tan', 'kevin.tan@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', 'Junior Quant Finance Enthusiast', 'Mathematics and Computer Science double major. Studying stochastic calculus and algorithmic trading.', 'Apex Institute of Technology', 'Mathematics & Computing', 2026, 'New York, NY', 70, 'active'),
    ('20000000-0000-0000-0000-000000000008', 'Maya Patel', 'maya.patel@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'Sophomore Full-Stack Web Enthusiast', 'Learning React, TypeScript, and Node.js. Excited to contribute to open-source.', 'Apex Institute of Technology', 'Computer Science & Engineering', 2027, 'Atlanta, GA', 65, 'active'),
    ('20000000-0000-0000-0000-000000000009', 'Tariq Hassan', 'tariq.h@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150', 'Junior Cloud Infrastructure Student', 'AWS certified cloud practitioner. Preparing for Solutions Architect Associate exam.', 'Apex Institute of Technology', 'Information Technology', 2026, 'Denver, CO', 75, 'active'),
    ('20000000-0000-0000-0000-000000000010', 'Jessica Taylor', 'jessica.t@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', 'Senior Product Management Student', 'Leading customer discovery projects and sprint planning for campus incubator ventures.', 'Apex Institute of Technology', 'Information Systems', 2025, 'Philadelphia, PA', 80, 'active')
ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    headline = EXCLUDED.headline,
    bio = EXCLUDED.bio,
    avatar_path = EXCLUDED.avatar_path;

-- 2. Insert Mentor Profiles (All approved)
INSERT INTO public.mentor_profiles (profile_id, current_company, designation, industry, years_of_experience, expertise, skills, mentoring_topics, availability, maximum_active_mentees, verification_status, average_rating, total_reviews, total_sessions_completed)
VALUES
    ('10000000-0000-0000-0000-000000000001', 'Google', 'Staff Software Engineer', 'Software & Cloud', 9, ARRAY['Distributed Systems', 'Cloud Architecture', 'System Design'], ARRAY['Go', 'Kubernetes', 'GCP', 'Microservices', 'C++'], ARRAY['System Design Prep', 'Tech Interview Mastery', 'Career Transition', 'Resume Review'], '{"days": ["Tuesday", "Thursday"], "time_window": "17:00 - 19:00 UTC", "mode": "virtual"}'::jsonb, 5, 'approved', 4.95, 18, 22),
    ('10000000-0000-0000-0000-000000000002', 'Microsoft', 'Principal Solutions Architect', 'Cloud & Enterprise', 11, ARRAY['Cloud Strategy', 'Enterprise DevOps', 'Solutions Architecture'], ARRAY['Azure', 'Terraform', 'C#', '.NET Core', 'Docker'], ARRAY['Cloud Certifications', 'Architecture Deep-Dive', 'Consulting Careers'], '{"days": ["Monday", "Wednesday"], "time_window": "18:00 - 20:00 UTC", "mode": "virtual"}'::jsonb, 4, 'approved', 4.88, 12, 16),
    ('10000000-0000-0000-0000-000000000003', 'Stripe', 'VP of Product', 'Fintech', 12, ARRAY['Product Strategy', 'Fintech APIs', 'Product Management'], ARRAY['Product Roadmaps', 'User Research', 'Data Analysis', 'SQL', 'Fintech'], ARRAY['Product Management Prep', 'Startup Strategy', 'Executive Presence'], '{"days": ["Friday"], "time_window": "16:00 - 18:00 UTC", "mode": "virtual"}'::jsonb, 3, 'approved', 4.98, 15, 20),
    ('10000000-0000-0000-0000-000000000004', 'Anthropic', 'Lead Research Scientist', 'Artificial Intelligence', 8, ARRAY['LLMs', 'Deep Learning', 'AI Alignment'], ARRAY['PyTorch', 'Transformers', 'Python', 'RLHF', 'CUDA'], ARRAY['AI/ML Research', 'PhD / Grad School Prep', 'GenAI Architecture'], '{"days": ["Saturday"], "time_window": "14:00 - 17:00 UTC", "mode": "virtual"}'::jsonb, 4, 'approved', 5.00, 14, 19),
    ('10000000-0000-0000-0000-000000000005', 'Netflix', 'Engineering Manager', 'Media & Entertainment', 10, ARRAY['Engineering Management', 'Streaming Media', 'Hiring'], ARRAY['Java', 'Spring Boot', 'AWS', 'Kafka', 'Team Leadership'], ARRAY['Leadership Skills', 'Engineering Ladder Guidance', 'Mock Interviews'], '{"days": ["Wednesday", "Thursday"], "time_window": "19:00 - 21:00 UTC", "mode": "virtual"}'::jsonb, 5, 'approved', 4.90, 11, 15),
    ('10000000-0000-0000-0000-000000000006', 'Goldman Sachs', 'Quantitative Strategist', 'Finance & Trading', 7, ARRAY['Quantitative Trading', 'High-Frequency Systems', 'Financial Math'], ARRAY['Python', 'C++', 'NumPy', 'Stochastic Calculus', 'Pandas'], ARRAY['Quant Interview Prep', 'Financial Engineering', 'Math to Tech Pivot'], '{"days": ["Tuesday"], "time_window": "18:00 - 20:00 UTC", "mode": "virtual"}'::jsonb, 3, 'approved', 4.85, 9, 13),
    ('10000000-0000-0000-0000-000000000007', 'Cloudflare', 'Security Architect', 'Cybersecurity', 6, ARRAY['Zero Trust', 'Application Security', 'Threat Modeling'], ARRAY['Rust', 'Cryptography', 'Linux', 'Network Protocols', 'Wireshark'], ARRAY['Cybersecurity Career Path', 'Security Certifications', 'Bug Bounty Guidance'], '{"days": ["Monday", "Thursday"], "time_window": "17:30 - 19:30 UTC", "mode": "virtual"}'::jsonb, 4, 'approved', 4.92, 10, 14),
    ('10000000-0000-0000-0000-000000000008', 'Tesla', 'Staff Robotics Engineer', 'Automotive & Robotics', 10, ARRAY['Robotics Software', 'Autonomous Navigation', 'Embedded Systems'], ARRAY['C++', 'ROS2', 'SLAM', 'Computer Vision', 'Linux RT'], ARRAY['Robotics Careers', 'Hardware-Software Interfacing', 'Autonomous Vehicles'], '{"days": ["Sunday"], "time_window": "15:00 - 18:00 UTC", "mode": "virtual"}'::jsonb, 4, 'approved', 4.94, 13, 17)
ON CONFLICT (profile_id) DO UPDATE SET
    current_company = EXCLUDED.current_company,
    designation = EXCLUDED.designation,
    industry = EXCLUDED.industry,
    average_rating = EXCLUDED.average_rating;

-- 3. Mentorship Requests (Various statuses: pending, accepted, completed)
INSERT INTO public.mentorship_requests (id, student_id, mentor_id, topic, description, preferred_start_at, status, mentor_response)
VALUES
    ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'System Design & Kubernetes Career Prep', 'I am preparing for junior backend engineer interviews and would love feedback on designing high-throughput caching and RPC layers.', NOW() + INTERVAL '2 days', 'accepted', 'Looking forward to our session! Bring your system architecture diagrams.'),
    ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', 'LLM Alignment and Research Lab Application', 'Seeking advice on crafting a statement of purpose for top AI research labs and transitioning from CV to foundational LLMs.', NOW() + INTERVAL '4 days', 'accepted', 'Glad to review your SOP and discuss Anthropic research methodologies.'),
    ('30000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Transitioning from Engineering to Product Management', 'I have built multiple side projects and want to understand how APM programs evaluate undergraduate applicants.', NOW() + INTERVAL '3 days', 'pending', NULL),
    ('30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000007', 'Zero Trust Architecture and Security Certifications', 'Completed a session on penetration testing and threat modeling.', NOW() - INTERVAL '5 days', 'completed', 'Great session! You have solid foundational networking knowledge.'),
    ('30000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000006', 'Quant Trading Interview Roadmap', 'Discussed probability theory, green book brainteasers, and Python backtesting.', NOW() - INTERVAL '10 days', 'completed', 'Very sharp mathematical thinking. Keep drilling stochastic problems.')
ON CONFLICT (id) DO NOTHING;

-- 4. Mentorship Sessions
INSERT INTO public.mentorship_sessions (id, request_id, student_id, mentor_id, title, start_at, end_at, timezone, meeting_method, meeting_url, status, completed_at)
VALUES
    ('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Distributed Systems & Caching Architecture', NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 45 minutes', 'UTC', 'google_meet', 'https://meet.google.com/abc-xyz-demo', 'scheduled', NULL),
    ('40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', 'LLM Research Statement Review', NOW() + INTERVAL '4 days', NOW() + INTERVAL '4 days 1 hour', 'UTC', 'google_meet', 'https://meet.google.com/llm-research-demo', 'scheduled', NULL),
    ('40000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000007', 'Threat Modeling & Cloudflare Zero Trust', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days' + INTERVAL '45 minutes', 'UTC', 'google_meet', 'https://meet.google.com/sec-session-demo', 'completed', NOW() - INTERVAL '5 days'),
    ('40000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000006', 'Quant Interview Mock & Probability Breakdown', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days' + INTERVAL '1 hour', 'UTC', 'google_meet', 'https://meet.google.com/quant-prep-demo', 'completed', NOW() - INTERVAL '10 days')
ON CONFLICT (id) DO NOTHING;

-- 5. Conversations & Messages
INSERT INTO public.conversations (id, mentorship_request_id, student_id, mentor_id)
VALUES
    ('50000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001'),
    ('50000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004')
ON CONFLICT (mentorship_request_id) DO NOTHING;

INSERT INTO public.messages (conversation_id, sender_id, body, created_at)
VALUES
    ('50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Hi Priya! Thank you so much for accepting my mentorship request. I have prepared a slide deck with the distributed cache architecture we discussed.', NOW() - INTERVAL '1 day'),
    ('50000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Hello Aarav! Happy to help. Please review raft consensus and cache invalidation strategies prior to our call on Tuesday. See you on Google Meet!', NOW() - INTERVAL '20 hours');

-- 6. Feedback Records
INSERT INTO public.feedback (id, session_id, student_id, mentor_id, rating, review, moderation_status)
VALUES
    ('60000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000007', 5, 'Chloe was extraordinarily insightful! She walked me through how Cloudflare analyzes traffic at the edge and gave actionable pointers on landing an AppSec internship.', 'approved'),
    ('60000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000006', 5, 'Lucas gave the most practical quantitative finance interview advice I have ever received. He explained exactly what hiring desks look for in math problem-solving.', 'approved')
ON CONFLICT (id) DO NOTHING;

-- 7. Career Opportunities
INSERT INTO public.opportunities (id, posted_by, title, company, company_logo_url, description, opportunity_type, location, work_mode, required_skills, application_url, deadline, moderation_status)
VALUES
    ('70000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Software Engineering Intern - Cloud Platforms', 'Google', 'https://www.google.com/favicon.ico', 'Join our Cloud Spanner and Kubernetes core teams. 12-week summer internship for undergraduates in CS or related fields.', 'internship', 'Sunnyvale, CA', 'hybrid', ARRAY['Go', 'C++', 'Distributed Systems', 'Algorithms'], 'https://careers.google.com/jobs/results/demo', NOW() + INTERVAL '30 days', 'approved'),
    ('70000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', 'Associate Product Manager (APM) - 2026 Cohort', 'Stripe', 'https://stripe.com/favicon.ico', 'Rotational APM program across payments infrastructure, billing, and developer platform APIs.', 'full_time', 'San Francisco, CA / New York, NY', 'hybrid', ARRAY['Product Strategy', 'Analytics', 'SQL', 'User Research'], 'https://stripe.com/jobs/demo', NOW() + INTERVAL '45 days', 'approved'),
    ('70000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004', 'AI Alignment & Safety Research Fellow', 'Anthropic', 'https://anthropic.com/favicon.ico', 'Work directly with research scientists on interpretability, constitutional AI, and evaluations.', 'fellowship', 'San Francisco, CA', 'on_site', ARRAY['PyTorch', 'Transformers', 'Linear Algebra', 'Python'], 'https://anthropic.com/careers/demo', NOW() + INTERVAL '20 days', 'approved'),
    ('70000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000007', 'Junior Security Analyst - Edge Infrastructure', 'Cloudflare', 'https://cloudflare.com/favicon.ico', 'Monitor real-time threat telemetry, mitigate automated bot campaigns, and assist in incident response.', 'full_time', 'Austin, TX', 'remote', ARRAY['Linux', 'Networking', 'Python', 'Wireshark', 'Bash'], 'https://cloudflare.com/careers/demo', NOW() + INTERVAL '60 days', 'approved'),
    ('70000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000008', 'Robotics Systems & Autopilot Engineering Intern', 'Tesla', 'https://tesla.com/favicon.ico', 'Hands-on embedded robotics software development on real vehicle hardware test rigs.', 'internship', 'Palo Alto, CA', 'on_site', ARRAY['C++', 'ROS2', 'Control Theory', 'Linux RT'], 'https://tesla.com/careers/demo', NOW() + INTERVAL '25 days', 'approved')
ON CONFLICT (id) DO NOTHING;

-- 8. Events & Registrations
INSERT INTO public.events (id, title, description, category, starts_at, ends_at, timezone, location, meeting_url, capacity, organizer_id, status, registered_count)
VALUES
    ('80000000-0000-0000-0000-000000000001', 'Apex Alumni Tech Summit: Navigating AI in 2026', 'Join alumni leaders from Google, Anthropic, and Microsoft for a 2-hour panel on the future of software engineering in the era of generative intelligence.', 'Panel Discussion', NOW() + INTERVAL '5 days 18 hours', NOW() + INTERVAL '5 days 20 hours', 'UTC', 'Virtual Auditorium & Apex Hall A', 'https://meet.google.com/summit-apex-2026', 250, '00000000-0000-0000-0000-000000000001', 'published', 84),
    ('80000000-0000-0000-0000-000000000002', 'Mastering the FAANG System Design Interview', 'Live interactive breakdown of URL shorteners, distributed caches, and rate limiters with Priya Sharma (Staff Eng @ Google).', 'Workshop', NOW() + INTERVAL '9 days 17 hours', NOW() + INTERVAL '9 days 19 hours', 'UTC', 'Zoom Webinar Room 1', 'https://zoom.us/j/demo-faang-prep', 150, '10000000-0000-0000-0000-000000000001', 'published', 62),
    ('80000000-0000-0000-0000-000000000003', 'Annual Spring Engineering & Fintech Career Fair', 'Meet top recruiters and alumni engineers from over 35 partner companies. Bring updated resumes and portfolios.', 'Career Fair', NOW() + INTERVAL '14 days', NOW() + INTERVAL '14 days 6 hours', 'UTC', 'Campus Student Union Grand Hall', NULL, 500, '00000000-0000-0000-0000-000000000002', 'published', 210)
ON CONFLICT (id) DO NOTHING;

-- 9. Community Posts (LinkedIn Style)
INSERT INTO public.community_posts (id, author_id, content, post_type, likes_count, comments_count, created_at)
VALUES
    ('90000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Excited to announce our team at Google Cloud is hiring summer 2026 interns! As an Apex alumna (CS 2016), I love seeing applications from our campus. Check out the opportunities tab and reach out for a referral or resume review session.', 'hiring', 48, 12, NOW() - INTERVAL '1 day'),
    ('90000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', 'Advice for undergraduates thinking about AI/ML research: do not just read papers—reproduce them. Build a minimal transformer from scratch in PyTorch, write a 2-page synthesis on failure modes, and put it on GitHub. That will teach you 10x more than certifications.', 'advice', 89, 24, NOW() - INTERVAL '2 days'),
    ('90000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', 'Huge shoutout to the AlumniConnect platform! Had an incredible 1-on-1 mentorship session with Priya Sharma on distributed systems caching. Highly recommend every junior book a slot with our mentors.', 'milestone', 34, 6, NOW() - INTERVAL '12 hours')
ON CONFLICT (id) DO NOTHING;

-- 10. Notifications
INSERT INTO public.notifications (recipient_id, type, title, body, created_at)
VALUES
    ('20000000-0000-0000-0000-000000000001', 'session_scheduled', 'Mentorship Session Confirmed! 📅', 'Priya Sharma confirmed your session for Distributed Systems Architecture.', NOW() - INTERVAL '1 day'),
    ('20000000-0000-0000-0000-000000000001', 'announcement', 'Spring Career Fair Open for Registration', 'The 2026 Annual Career Fair is now published. Check the Events tab to reserve your spot.', NOW() - INTERVAL '2 days')
ON CONFLICT DO NOTHING;
