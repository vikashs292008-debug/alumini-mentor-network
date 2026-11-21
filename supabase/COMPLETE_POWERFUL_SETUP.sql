-- ============================================================================
-- ALUMNICONNECT @ ATRIA INSTITUTE OF TECHNOLOGY
-- MASTER ENTERPRISE DATABASE SCHEMA & POWERFUL BACKEND SUITE
-- Safe, Idempotent (run as many times as you like without error)
-- ============================================================================

-- Step 0: Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ----------------------------------------------------------------------------
-- 1. CORE PROFILES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'mentor', 'admin')),
    avatar_path TEXT,
    headline TEXT,
    bio TEXT,
    institution TEXT NOT NULL DEFAULT 'Atria Institute of Technology',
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
CREATE INDEX IF NOT EXISTS idx_profiles_name_trgm ON public.profiles USING gin (full_name gin_trgm_ops);

-- ----------------------------------------------------------------------------
-- 2. MENTOR PROFILES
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

CREATE INDEX IF NOT EXISTS idx_mentor_profiles_status ON public.mentor_profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_mentor_profiles_company ON public.mentor_profiles(current_company);
CREATE INDEX IF NOT EXISTS idx_mentor_profiles_industry ON public.mentor_profiles(industry);
CREATE INDEX IF NOT EXISTS idx_mentor_profiles_skills ON public.mentor_profiles USING gin (skills);
CREATE INDEX IF NOT EXISTS idx_mentor_profiles_topics ON public.mentor_profiles USING gin (mentoring_topics);

-- ----------------------------------------------------------------------------
-- 3. MENTORSHIP REQUESTS & SESSIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mentorship_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    topic TEXT NOT NULL,
    message TEXT NOT NULL,
    requested_date DATE,
    preferred_time TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')),
    decline_reason TEXT,
    response_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    responded_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_mentorship_requests_student ON public.mentorship_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_mentorship_requests_mentor ON public.mentorship_requests(mentor_id);
CREATE INDEX IF NOT EXISTS idx_mentorship_requests_status ON public.mentorship_requests(status);

CREATE TABLE IF NOT EXISTS public.mentorship_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID REFERENCES public.mentorship_requests(id) ON DELETE SET NULL,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 45,
    meeting_link TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled', 'no_show')),
    student_notes TEXT,
    mentor_notes TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    feedback_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_sessions_student ON public.mentorship_sessions(student_id);
CREATE INDEX IF NOT EXISTS idx_sessions_mentor ON public.mentorship_sessions(mentor_id);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON public.mentorship_sessions(status);

-- ----------------------------------------------------------------------------
-- 4. REALTIME MESSAGING & NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    participant_one UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    participant_two UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_participants UNIQUE (participant_one, participant_two)
);

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_recipient ON public.messages(recipient_id);

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('request_received', 'request_accepted', 'request_declined', 'session_scheduled', 'session_reminder', 'message_received', 'system_announcement', 'application_status')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    action_url TEXT,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read);

-- ----------------------------------------------------------------------------
-- 5. CAMPUS EVENTS & WEBINARS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    host_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    host_name TEXT NOT NULL DEFAULT 'Atria Career Cell',
    event_type TEXT NOT NULL CHECK (event_type IN ('webinar', 'workshop', 'ama', 'panel', 'networking')),
    target_audience TEXT NOT NULL DEFAULT 'all' CHECK (target_audience IN ('students', 'mentors', 'alumni', 'all')),
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    is_virtual BOOLEAN NOT NULL DEFAULT TRUE,
    meeting_url TEXT,
    venue_name TEXT,
    max_attendees INTEGER,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'in_progress', 'completed', 'cancelled')),
    cover_image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    attendance_status TEXT NOT NULL DEFAULT 'registered' CHECK (attendance_status IN ('registered', 'attended', 'cancelled', 'no_show')),
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_event_registration UNIQUE (event_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 6. COMMUNITY DISCUSSIONS & FORUMS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.community_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    post_type TEXT NOT NULL DEFAULT 'general' CHECK (post_type IN ('general', 'question', 'advice', 'career_win', 'referral_share')),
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
    CONSTRAINT unique_post_user_like UNIQUE (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.post_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. RESUME REVIEWS & INTERVIEW PREP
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

CREATE TABLE IF NOT EXISTS public.interview_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES public.interview_questions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    notes_solution TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('draft', 'completed', 'shared_with_mentor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 8. AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    metadata JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 9. REALTIME PUBLICATION SETUP
-- ============================================================================
DO $$
BEGIN
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
    EXCEPTION WHEN duplicate_object THEN NULL; END;

    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
    EXCEPTION WHEN duplicate_object THEN NULL; END;

    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.mentorship_requests;
    EXCEPTION WHEN duplicate_object THEN NULL; END;

    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.community_posts;
    EXCEPTION WHEN duplicate_object THEN NULL; END;
END $$;

-- ============================================================================
-- 10. POWERFUL RPC FUNCTIONS
-- ============================================================================

-- A. Helper: is_admin security definer function (avoids recursive RLS loops)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin' AND account_status = 'active'
    );
$$;

-- B. Powerful Fast Search Function for Mentors (GIN & Trigram accelerated)
CREATE OR REPLACE FUNCTION public.search_mentors_rpc(
    search_term TEXT DEFAULT '',
    filter_industry TEXT DEFAULT '',
    filter_department TEXT DEFAULT ''
)
RETURNS TABLE (
    profile_id UUID,
    full_name TEXT,
    avatar_path TEXT,
    department TEXT,
    institution TEXT,
    current_company TEXT,
    designation TEXT,
    industry TEXT,
    years_of_experience INTEGER,
    skills TEXT[],
    mentoring_topics TEXT[],
    average_rating NUMERIC(3, 2),
    total_sessions_completed INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN QUERY
    SELECT
        p.id AS profile_id,
        p.full_name,
        p.avatar_path,
        p.department,
        p.institution,
        m.current_company,
        m.designation,
        m.industry,
        m.years_of_experience,
        m.skills,
        m.mentoring_topics,
        m.average_rating,
        m.total_sessions_completed
    FROM public.profiles p
    JOIN public.mentor_profiles m ON m.profile_id = p.id
    WHERE p.role = 'mentor'
      AND p.account_status = 'active'
      AND m.verification_status = 'approved'
      AND (
          search_term = ''
          OR p.full_name ILIKE '%' || search_term || '%'
          OR m.current_company ILIKE '%' || search_term || '%'
          OR m.designation ILIKE '%' || search_term || '%'
          OR search_term = ANY(m.skills)
          OR search_term = ANY(m.mentoring_topics)
      )
      AND (filter_industry = '' OR m.industry = filter_industry)
      AND (filter_department = '' OR p.department = filter_department)
    ORDER BY m.average_rating DESC, m.total_sessions_completed DESC;
END;
$$;

-- C. Smart Mentorship Recommendation Algorithm in pure PostgreSQL
CREATE OR REPLACE FUNCTION public.get_smart_mentor_matches(p_student_id UUID)
RETURNS TABLE (
    mentor_id UUID,
    full_name TEXT,
    current_company TEXT,
    designation TEXT,
    match_score INTEGER,
    match_reasons TEXT[]
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_dept TEXT;
BEGIN
    SELECT department INTO v_dept FROM public.profiles WHERE id = p_student_id;

    RETURN QUERY
    SELECT
        p.id AS mentor_id,
        p.full_name,
        m.current_company,
        m.designation,
        (
            CASE WHEN p.department = v_dept THEN 40 ELSE 15 END +
            LEAST(m.years_of_experience * 5, 30) +
            CASE WHEN m.total_sessions_completed > 5 THEN 20 ELSE 10 END +
            ROUND(COALESCE(m.average_rating, 4.5) * 2)::INTEGER
        )::INTEGER AS match_score,
        ARRAY[
            CASE WHEN p.department = v_dept THEN 'Same Department (' || v_dept || ')' ELSE 'Cross-disciplinary Mentor' END,
            m.years_of_experience || '+ years in ' || m.industry,
            m.total_sessions_completed || ' sessions delivered'
        ] AS match_reasons
    FROM public.profiles p
    JOIN public.mentor_profiles m ON m.profile_id = p.id
    WHERE p.role = 'mentor'
      AND p.account_status = 'active'
      AND m.verification_status = 'approved'
      AND p.id <> p_student_id
    ORDER BY match_score DESC
    LIMIT 10;
END;
$$;

-- D. Realtime Automated Notification on Mentorship Request Status Change
CREATE OR REPLACE FUNCTION public.handle_mentorship_status_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_mentor_name TEXT;
BEGIN
    IF (OLD.status = 'pending' AND NEW.status = 'accepted') THEN
        SELECT full_name INTO v_mentor_name FROM public.profiles WHERE id = NEW.mentor_id;
        INSERT INTO public.notifications (user_id, type, title, message, action_url)
        VALUES (
            NEW.student_id,
            'request_accepted',
            'Mentorship Request Accepted! 🎉',
            COALESCE(v_mentor_name, 'Your mentor') || ' has accepted your request on "' || NEW.topic || '". Check your sessions to connect.',
            '/student/dashboard'
        );
    ELSIF (OLD.status = 'pending' AND NEW.status = 'declined') THEN
        SELECT full_name INTO v_mentor_name FROM public.profiles WHERE id = NEW.mentor_id;
        INSERT INTO public.notifications (user_id, type, title, message, action_url)
        VALUES (
            NEW.student_id,
            'request_declined',
            'Mentorship Request Update',
            COALESCE(v_mentor_name, 'Your mentor') || ' was unable to accept your request at this time. Explore other Atria alumni mentors.',
            '/mentors'
        );
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_mentorship_status ON public.mentorship_requests;
CREATE TRIGGER trg_notify_mentorship_status
AFTER UPDATE ON public.mentorship_requests
FOR EACH ROW
EXECUTE FUNCTION public.handle_mentorship_status_notification();

-- E. Auto Count Likes & Comments on Community Posts
CREATE OR REPLACE FUNCTION public.update_post_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF (TG_OP = 'INSERT' AND TG_TABLE_NAME = 'post_likes') THEN
        UPDATE public.community_posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
    ELSIF (TG_OP = 'DELETE' AND TG_TABLE_NAME = 'post_likes') THEN
        UPDATE public.community_posts SET likes_count = GREATEST(0, likes_count - 1) WHERE id = OLD.post_id;
    ELSIF (TG_OP = 'INSERT' AND TG_TABLE_NAME = 'post_comments') THEN
        UPDATE public.community_posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
    ELSIF (TG_OP = 'DELETE' AND TG_TABLE_NAME = 'post_comments') THEN
        UPDATE public.community_posts SET comments_count = GREATEST(0, comments_count - 1) WHERE id = OLD.post_id;
    END IF;
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_like_counter ON public.post_likes;
CREATE TRIGGER trg_like_counter AFTER INSERT OR DELETE ON public.post_likes FOR EACH ROW EXECUTE FUNCTION public.update_post_counters();

DROP TRIGGER IF EXISTS trg_comment_counter ON public.post_comments;
CREATE TRIGGER trg_comment_counter AFTER INSERT OR DELETE ON public.post_comments FOR EACH ROW EXECUTE FUNCTION public.update_post_counters();

-- ============================================================================
-- 11. ROW LEVEL SECURITY (RLS) ACTIVATION
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes_and_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_attempts ENABLE ROW LEVEL SECURITY;

-- Non-recursive Profiles Policy
DROP POLICY IF EXISTS "Public profiles read access" ON public.profiles;
CREATE POLICY "Public profiles read access" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Mentor Profiles Policy
DROP POLICY IF EXISTS "Public mentor profiles read" ON public.mentor_profiles;
CREATE POLICY "Public mentor profiles read" ON public.mentor_profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Mentors update own profile" ON public.mentor_profiles;
CREATE POLICY "Mentors update own profile" ON public.mentor_profiles FOR UPDATE USING (auth.uid() = profile_id);

-- Requests Policy
DROP POLICY IF EXISTS "Users view own requests" ON public.mentorship_requests;
CREATE POLICY "Users view own requests" ON public.mentorship_requests FOR SELECT USING (auth.uid() = student_id OR auth.uid() = mentor_id);

DROP POLICY IF EXISTS "Students insert requests" ON public.mentorship_requests;
CREATE POLICY "Students insert requests" ON public.mentorship_requests FOR INSERT WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "Mentors and students update requests" ON public.mentorship_requests;
CREATE POLICY "Mentors and students update requests" ON public.mentorship_requests FOR UPDATE USING (auth.uid() = student_id OR auth.uid() = mentor_id);

-- Messages Policy
DROP POLICY IF EXISTS "Users read own messages" ON public.messages;
CREATE POLICY "Users read own messages" ON public.messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

DROP POLICY IF EXISTS "Users send messages" ON public.messages;
CREATE POLICY "Users send messages" ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- Notifications Policy
DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
CREATE POLICY "Users read own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- Community Posts Policy
DROP POLICY IF EXISTS "Anyone can read posts" ON public.community_posts;
CREATE POLICY "Anyone can read posts" ON public.community_posts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert posts" ON public.community_posts;
CREATE POLICY "Users can insert posts" ON public.community_posts FOR INSERT WITH CHECK (auth.uid() = author_id);

-- Finish
SELECT 'AlumniConnect database setup complete! Atria Institute of Technology schema is live and powerful.' AS status;
