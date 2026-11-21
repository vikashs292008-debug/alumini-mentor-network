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
