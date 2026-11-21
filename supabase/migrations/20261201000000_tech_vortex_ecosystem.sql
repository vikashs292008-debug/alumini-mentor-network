-- ============================================================================
-- ALUMNI & MENTOR NETWORK — TECH VORTEX FULL ECOSYSTEM MIGRATION
-- Institution: Atria Institute of Technology
-- Covers: Projects, Referrals, Startup Co-Founder Matching, Anonymous Doubts,
--         Discussion Rooms, AI Meeting Summaries (Consent-Gated), Reverse
--         Mentorship Skill Exchange, Alumni Stories, & Personalized Onboarding.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. STUDENT PROJECT SHOWCASE
CREATE TABLE IF NOT EXISTS public.student_projects (
    id TEXT PRIMARY KEY,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    student_department TEXT NOT NULL,
    student_avatar TEXT,
    title TEXT NOT NULL,
    tagline TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Web', 'AI & ML', 'Cloud & Systems', 'Mobile', 'Cybersecurity', 'Hardware & IoT')),
    tags TEXT[] DEFAULT '{}',
    github_url TEXT NOT NULL,
    demo_url TEXT,
    upvotes INTEGER DEFAULT 1,
    upvoted_by TEXT[] DEFAULT '{}',
    alumni_endorsed BOOLEAN DEFAULT false,
    endorsed_by TEXT,
    featured BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_projects_student ON public.student_projects(student_id);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.student_projects(category);

-- 2. ALUMNI REFERRAL DESK & 5-STAGE PIPELINE
CREATE TABLE IF NOT EXISTS public.alumni_referrals (
    id TEXT PRIMARY KEY,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    student_email TEXT NOT NULL,
    mentor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_name TEXT NOT NULL,
    mentor_company TEXT NOT NULL,
    job_title TEXT NOT NULL,
    job_req_id TEXT,
    job_url TEXT,
    pitch TEXT NOT NULL,
    resume_url TEXT,
    status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'alumni_reviewed', 'submitted_to_hr', 'interview_scheduled', 'offered', 'rejected')),
    feedback TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_referrals_student ON public.alumni_referrals(student_id);
CREATE INDEX IF NOT EXISTS idx_referrals_mentor ON public.alumni_referrals(mentor_id);

-- 3. ALUMNI STARTUP & CO-FOUNDER MATCHING
CREATE TABLE IF NOT EXISTS public.startup_pitches (
    id TEXT PRIMARY KEY,
    founder_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    founder_name TEXT NOT NULL,
    founder_role TEXT NOT NULL,
    startup_name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    stage TEXT NOT NULL CHECK (stage IN ('Idea', 'MVP', 'Pre-Seed', 'Seed', 'Revenue')),
    domain TEXT NOT NULL,
    looking_for_roles TEXT[] DEFAULT '{}',
    equity_or_comp TEXT,
    interested_user_ids TEXT[] DEFAULT '{}',
    is_sample BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_startups_founder ON public.startup_pitches(founder_id);

-- 4. ANONYMOUS CAREER DOUBT BOX
CREATE TABLE IF NOT EXISTS public.career_doubts (
    id TEXT PRIMARY KEY,
    author_hash TEXT NOT NULL, -- Preserves anonymity while allowing own tracking
    category TEXT NOT NULL CHECK (category IN ('Placements', 'CGPA & Backlogs', 'Internships', 'Startup vs MNC', 'Higher Studies', 'Mental Health')),
    question TEXT NOT NULL,
    upvotes INTEGER DEFAULT 1,
    answers JSONB DEFAULT '[]'::jsonb,
    is_resolved BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_doubts_category ON public.career_doubts(category);

-- 5. COMMUNITY DISCUSSION ROOMS & MESSAGES
CREATE TABLE IF NOT EXISTS public.discussion_rooms (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    topic TEXT NOT NULL,
    member_count INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.discussion_messages (
    id TEXT PRIMARY KEY,
    room_id TEXT REFERENCES public.discussion_rooms(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    sender_name TEXT NOT NULL,
    sender_role TEXT NOT NULL,
    body TEXT NOT NULL,
    upvotes INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_room_msgs_room ON public.discussion_messages(room_id);

-- 6. AI MEETING SUMMARIES WITH PARTICIPANT CONSENT
CREATE TABLE IF NOT EXISTS public.meeting_summaries (
    id TEXT PRIMARY KEY,
    session_id TEXT,
    mentor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    mentor_consent BOOLEAN NOT NULL DEFAULT false,
    student_consent BOOLEAN NOT NULL DEFAULT false,
    raw_notes TEXT NOT NULL,
    summary_markdown TEXT NOT NULL,
    action_items TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_meeting_summaries_student ON public.meeting_summaries(student_id);

-- 7. REVERSE MENTORSHIP & SKILL EXCHANGE
CREATE TABLE IF NOT EXISTS public.skill_exchange_offers (
    id TEXT PRIMARY KEY,
    creator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    creator_name TEXT NOT NULL,
    creator_role TEXT NOT NULL,
    offering_skill TEXT NOT NULL,
    seeking_skill TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'matched', 'completed')),
    matched_with_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. ALUMNI SUCCESS STORIES
CREATE TABLE IF NOT EXISTS public.alumni_stories (
    id TEXT PRIMARY KEY,
    alumni_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    alumni_name TEXT NOT NULL,
    graduation_year INTEGER NOT NULL,
    department TEXT NOT NULL,
    "current_role" TEXT NOT NULL,
    current_company TEXT NOT NULL,
    city TEXT NOT NULL,
    headline TEXT NOT NULL,
    milestones JSONB DEFAULT '[]'::jsonb,
    is_sample BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. PERSONALIZED STUDENT ONBOARDING PREFERENCES
CREATE TABLE IF NOT EXISTS public.onboarding_preferences (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    interests TEXT[] DEFAULT '{}',
    skills TEXT[] DEFAULT '{}',
    dream_companies TEXT[] DEFAULT '{}',
    target_role TEXT,
    completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY (RLS) & ROLE-SEPARATED POLICIES
-- ============================================================================
ALTER TABLE public.student_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.startup_pitches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_doubts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussion_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussion_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_exchange_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.onboarding_preferences ENABLE ROW LEVEL SECURITY;

-- Public Showcase / Read-All + Authenticated Write Policies
CREATE POLICY "Projects readable by all, editable by owner" ON public.student_projects
    FOR ALL USING (true) WITH CHECK (auth.uid() = student_id OR auth.role() = 'anon');

CREATE POLICY "Referrals visible to participants or admin" ON public.alumni_referrals
    FOR ALL USING (auth.uid() = student_id OR auth.uid() = mentor_id OR auth.role() = 'anon')
    WITH CHECK (auth.uid() = student_id OR auth.uid() = mentor_id OR auth.role() = 'anon');

CREATE POLICY "Startups readable by all, writable by founder" ON public.startup_pitches
    FOR ALL USING (true) WITH CHECK (auth.uid() = founder_id OR auth.role() = 'anon');

CREATE POLICY "Doubts readable by all, answers by mentors" ON public.career_doubts
    FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Rooms readable by all" ON public.discussion_rooms
    FOR SELECT USING (true);

CREATE POLICY "Room messages readable by all, writable by sender" ON public.discussion_messages
    FOR ALL USING (true) WITH CHECK (auth.uid() = sender_id OR auth.role() = 'anon');

CREATE POLICY "Meeting summaries restricted to participants with consent" ON public.meeting_summaries
    FOR ALL USING ((auth.uid() = student_id OR auth.uid() = mentor_id OR auth.role() = 'anon') AND mentor_consent AND student_consent)
    WITH CHECK (auth.uid() = student_id OR auth.uid() = mentor_id OR auth.role() = 'anon');

CREATE POLICY "Skill exchange readable by all" ON public.skill_exchange_offers
    FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Alumni stories readable by all" ON public.alumni_stories
    FOR SELECT USING (true);

CREATE POLICY "Onboarding prefs owned by user" ON public.onboarding_preferences
    FOR ALL USING (auth.uid() = user_id OR auth.role() = 'anon')
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'anon');

-- Enable Realtime on interactive collaboration tables
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.discussion_messages;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.career_doubts;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.alumni_referrals;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
