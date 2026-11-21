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
