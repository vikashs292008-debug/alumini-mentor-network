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
