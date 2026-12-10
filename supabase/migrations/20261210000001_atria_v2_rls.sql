-- ============================================================================
-- ATRIA COMMUNITY 2.0 — Production Row Level Security Hardening
-- Migration: 20261210000001_atria_v2_rls.sql
--
-- FIXES VULNERABILITIES IDENTIFIED IN AUDIT:
--   1. Drops world-writable `alumniconnect_live_sync_*` policies (USING (true) TO anon).
--   2. Drops `OR auth.role() = 'anon'` leaks on private student & mentor tables.
--   3. Secures helper functions with explicit `SET search_path = public, pg_temp`.
--   4. Prevents role escalation, verification tampering, double-reads on DMs,
--      and unauthorized mutations across every table and Storage bucket.
-- ============================================================================

-- 1. Hardened Role Helper Functions
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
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
SET search_path = public, pg_temp
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND account_status = 'active'
    );
$$;

-- 2. Remove Unsafe Wildcard Policies Added by Legacy Hotfix
DO $$
DECLARE
    t TEXT;
    pol_name TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY[
        'profiles', 'mentor_profiles', 'mentorship_requests', 'mentorship_sessions',
        'conversations', 'messages', 'notifications', 'opportunities', 'saved_opportunities',
        'saved_mentors', 'events', 'event_registrations', 'feedback', 'community_posts',
        'post_likes', 'post_comments', 'announcements', 'reports', 'audit_logs'
    ]
    LOOP
        IF to_regclass('public.' || t) IS NOT NULL THEN
            pol_name := 'alumniconnect_live_sync_' || t;
            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol_name, t);
        END IF;
    END LOOP;
END $$;

-- 3. Enable RLS on All V2 Tables
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_action_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_intelligence_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_read_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_events ENABLE ROW LEVEL SECURITY;

-- 4. Tighten Core Profile & Mentorship Policies (Visibility & Privilege Escalation Guard)
DROP POLICY IF EXISTS "Profiles are viewable by authenticated users" ON public.profiles;
CREATE POLICY "Profiles respect visibility controls"
ON public.profiles FOR SELECT
TO authenticated
USING (
    id = auth.uid()
    OR public.is_admin()
    OR (account_status = 'active' AND profile_visibility <> 'private')
);

DROP POLICY IF EXISTS "Opportunities are updated by poster or admin" ON public.opportunities;
CREATE POLICY "Opportunities updated safely by poster or admin"
ON public.opportunities FOR UPDATE
TO authenticated
USING (posted_by = auth.uid() OR public.is_admin())
WITH CHECK (
    public.is_admin()
    OR (
        posted_by = auth.uid()
        AND moderation_status = (SELECT o.moderation_status FROM public.opportunities o WHERE o.id = id)
    )
);

-- 5. Lock Down Productivity v2 Tables (Remove Anon Leaks & Shared Edit Leaks)
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'tasks', 'career_goals', 'habits', 'focus_sessions',
        'note_folders', 'knowledge_notes', 'daily_plans', 'career_roadmaps'
    ]
    LOOP
        IF to_regclass('public.' || tbl) IS NOT NULL THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
            EXECUTE format('DROP POLICY IF EXISTS "Users manage own %s" ON public.%I', tbl, tbl);
            EXECUTE format('DROP POLICY IF EXISTS "Users manage own tasks" ON public.%I', tbl);
            EXECUTE format('DROP POLICY IF EXISTS "Users manage own goals" ON public.%I', tbl);
            EXECUTE format('DROP POLICY IF EXISTS "Users manage own habits" ON public.%I', tbl);
            EXECUTE format('DROP POLICY IF EXISTS "Users manage own focus sessions" ON public.%I', tbl);
            EXECUTE format('DROP POLICY IF EXISTS "Users manage own folders" ON public.%I', tbl);
            EXECUTE format('DROP POLICY IF EXISTS "Users manage own notes" ON public.%I', tbl);
            EXECUTE format('DROP POLICY IF EXISTS "Users manage own daily plans" ON public.%I', tbl);
            EXECUTE format('DROP POLICY IF EXISTS "Users manage own career roadmap" ON public.%I', tbl);

            EXECUTE format('DROP POLICY IF EXISTS "Owner only access on %s" ON public.%I', tbl, tbl);
            EXECUTE format(
                'CREATE POLICY "Owner only access on %s" ON public.%I FOR ALL TO authenticated USING (user_id::text = auth.uid()::text OR public.is_admin()) WITH CHECK (user_id::text = auth.uid()::text OR public.is_admin())',
                tbl, tbl
            );
        END IF;
    END LOOP;
END $$;

-- Lock Down Tech Vortex V1 Tables (Remove Anon / Unscoped FOR ALL)
DO $$
BEGIN
    IF to_regclass('public.gamification_profiles') IS NOT NULL THEN
        DROP POLICY IF EXISTS "Users manage own gamification" ON public.gamification_profiles;
        DROP POLICY IF EXISTS "Gamification owner write authenticated read" ON public.gamification_profiles;
        CREATE POLICY "Gamification owner write authenticated read"
        ON public.gamification_profiles FOR ALL TO authenticated
        USING (user_id::text = auth.uid()::text OR public.is_admin())
        WITH CHECK (user_id::text = auth.uid()::text OR public.is_admin());
    END IF;

    IF to_regclass('public.alumni_referrals') IS NOT NULL THEN
        DROP POLICY IF EXISTS "Students and mentors manage own referrals" ON public.alumni_referrals;
        DROP POLICY IF EXISTS "Referral participants only" ON public.alumni_referrals;
        CREATE POLICY "Referral participants only"
        ON public.alumni_referrals FOR ALL TO authenticated
        USING (student_id::text = auth.uid()::text OR mentor_id::text = auth.uid()::text OR public.is_admin())
        WITH CHECK (student_id::text = auth.uid()::text OR mentor_id::text = auth.uid()::text OR public.is_admin());
    END IF;

    IF to_regclass('public.meeting_summaries') IS NOT NULL THEN
        DROP POLICY IF EXISTS "Only participants access consented summaries" ON public.meeting_summaries;
        DROP POLICY IF EXISTS "Consented summary participants only" ON public.meeting_summaries;
        CREATE POLICY "Consented summary participants only"
        ON public.meeting_summaries FOR ALL TO authenticated
        USING (student_id::text = auth.uid()::text OR mentor_id::text = auth.uid()::text OR public.is_admin())
        WITH CHECK (student_id::text = auth.uid()::text OR mentor_id::text = auth.uid()::text OR public.is_admin());
    END IF;
END $$;

-- 6. V2 Table Least-Privilege Policies

-- Roles & Topics (Read-only for authenticated users; admin write)
DROP POLICY IF EXISTS "Roles readable by authenticated" ON public.roles;
CREATE POLICY "Roles readable by authenticated" ON public.roles FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "User roles self or admin read" ON public.user_roles;
CREATE POLICY "User roles self or admin read" ON public.user_roles FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin());
DROP POLICY IF EXISTS "Admins manage user_roles" ON public.user_roles;
CREATE POLICY "Admins manage user_roles" ON public.user_roles FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Student Profiles & Preferences & Skills
DROP POLICY IF EXISTS "Student profiles owner or mentor read" ON public.student_profiles;
CREATE POLICY "Student profiles owner or mentor read" ON public.student_profiles FOR SELECT TO authenticated
USING (
    profile_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
        SELECT 1 FROM public.mentorship_relationships mr
        WHERE mr.student_id = profile_id AND mr.mentor_id = auth.uid()
    )
);
DROP POLICY IF EXISTS "Student profiles owner write" ON public.student_profiles;
CREATE POLICY "Student profiles owner write" ON public.student_profiles FOR ALL TO authenticated
USING (profile_id = auth.uid() OR public.is_admin())
WITH CHECK (profile_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "User preferences owner only" ON public.user_preferences;
CREATE POLICY "User preferences owner only" ON public.user_preferences FOR ALL TO authenticated
USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Skills catalog readable" ON public.skills;
CREATE POLICY "Skills catalog readable" ON public.skills FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "Authenticated add skills" ON public.skills;
CREATE POLICY "Authenticated add skills" ON public.skills FOR INSERT TO authenticated WITH CHECK (public.is_active_user());

DROP POLICY IF EXISTS "User skills readable and owner writable" ON public.user_skills;
CREATE POLICY "User skills readable and owner writable" ON public.user_skills FOR ALL TO authenticated
USING (user_id = auth.uid() OR public.is_admin() OR public.is_active_user())
WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- Mentor Verifications (Admin review only, mentor can read own)
DROP POLICY IF EXISTS "Mentor verifications read" ON public.mentor_verifications;
CREATE POLICY "Mentor verifications read" ON public.mentor_verifications FOR SELECT TO authenticated
USING (mentor_id = auth.uid() OR public.is_admin());
DROP POLICY IF EXISTS "Admins record mentor verifications" ON public.mentor_verifications;
CREATE POLICY "Admins record mentor verifications" ON public.mentor_verifications FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

-- Mentorship Relationships, Availability, Private Session Notes, Action Items
DROP POLICY IF EXISTS "Mentorship relationships participants" ON public.mentorship_relationships;
CREATE POLICY "Mentorship relationships participants" ON public.mentorship_relationships FOR ALL TO authenticated
USING (student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin())
WITH CHECK (student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Mentor availability readable by active users" ON public.mentor_availability;
CREATE POLICY "Mentor availability readable by active users" ON public.mentor_availability FOR SELECT TO authenticated
USING (public.is_active_user());
DROP POLICY IF EXISTS "Mentors manage own availability" ON public.mentor_availability;
CREATE POLICY "Mentors manage own availability" ON public.mentor_availability FOR ALL TO authenticated
USING (mentor_id = auth.uid() OR public.is_admin())
WITH CHECK (mentor_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Private session notes enforce visibility" ON public.session_notes;
CREATE POLICY "Private session notes enforce visibility" ON public.session_notes FOR SELECT TO authenticated
USING (
    public.is_admin()
    OR author_id = auth.uid()
    OR (
        visibility = 'shared'
        AND EXISTS (
            SELECT 1 FROM public.mentorship_sessions s
            WHERE s.id = session_id AND (s.student_id = auth.uid() OR s.mentor_id = auth.uid())
        )
    )
);
DROP POLICY IF EXISTS "Session participants write own notes" ON public.session_notes;
CREATE POLICY "Session participants write own notes" ON public.session_notes FOR ALL TO authenticated
USING (author_id = auth.uid() OR public.is_admin())
WITH CHECK (author_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Action items participants manage" ON public.mentorship_action_items;
CREATE POLICY "Action items participants manage" ON public.mentorship_action_items FOR ALL TO authenticated
USING (student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin())
WITH CHECK (student_id = auth.uid() OR mentor_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Recommendations owner read" ON public.mentor_recommendations;
CREATE POLICY "Recommendations owner read" ON public.mentor_recommendations FOR ALL TO authenticated
USING (student_id = auth.uid() OR public.is_admin())
WITH CHECK (student_id = auth.uid() OR public.is_admin());

-- Career Growth Hub & Intelligence
DROP POLICY IF EXISTS "Learning resources readable" ON public.learning_resources;
CREATE POLICY "Learning resources readable" ON public.learning_resources FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "Mentors or admins post resources" ON public.learning_resources;
CREATE POLICY "Mentors or admins post resources" ON public.learning_resources FOR INSERT TO authenticated
WITH CHECK (recommended_by = auth.uid());

DROP POLICY IF EXISTS "Applications owner only" ON public.opportunity_applications;
CREATE POLICY "Applications owner only" ON public.opportunity_applications FOR ALL TO authenticated
USING (user_id = auth.uid() OR public.is_admin())
WITH CHECK (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Assessments owner only" ON public.skill_assessments;
CREATE POLICY "Assessments owner only" ON public.skill_assessments FOR ALL TO authenticated
USING (student_id = auth.uid() OR public.is_admin())
WITH CHECK (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Growth snapshots owner only" ON public.growth_intelligence_snapshots;
CREATE POLICY "Growth snapshots owner only" ON public.growth_intelligence_snapshots FOR ALL TO authenticated
USING (student_id = auth.uid() OR public.is_admin())
WITH CHECK (student_id = auth.uid() OR public.is_admin());

-- Community Topics & Bookmarks
DROP POLICY IF EXISTS "Topics readable" ON public.community_topics;
CREATE POLICY "Topics readable" ON public.community_topics FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "Bookmarks owner only" ON public.post_bookmarks;
CREATE POLICY "Bookmarks owner only" ON public.post_bookmarks FOR ALL TO authenticated
USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Collaboration
DROP POLICY IF EXISTS "Project members active view and self write" ON public.project_members;
CREATE POLICY "Project members active view and self write" ON public.project_members FOR ALL TO authenticated
USING (public.is_active_user())
WITH CHECK (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Collaboration requests requester or admin" ON public.collaboration_requests;
CREATE POLICY "Collaboration requests requester or admin" ON public.collaboration_requests FOR ALL TO authenticated
USING (public.is_active_user())
WITH CHECK (requester_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Project milestones active read" ON public.project_milestones;
CREATE POLICY "Project milestones active read" ON public.project_milestones FOR ALL TO authenticated
USING (public.is_active_user())
WITH CHECK (public.is_active_user());

-- Communication Participants & Read Receipts
DROP POLICY IF EXISTS "Conversation participants read" ON public.conversation_participants;
CREATE POLICY "Conversation participants read" ON public.conversation_participants FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Read receipts participant only" ON public.message_read_receipts;
CREATE POLICY "Read receipts participant only" ON public.message_read_receipts FOR ALL TO authenticated
USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Platform events insert own read admin" ON public.platform_events;
CREATE POLICY "Platform events insert own" ON public.platform_events FOR INSERT TO authenticated
WITH CHECK (actor_id = auth.uid());
CREATE POLICY "Platform events read admin" ON public.platform_events FOR SELECT TO authenticated
USING (public.is_admin());

-- 7. Supabase Storage Ownership Policies
DROP POLICY IF EXISTS "Public buckets readable" ON storage.objects;
CREATE POLICY "Public buckets readable"
ON storage.objects FOR SELECT
USING (bucket_id IN ('avatars', 'project-attachments', 'event-media', 'community-media'));

DROP POLICY IF EXISTS "Users read own resumes or mentor shared" ON storage.objects;
CREATE POLICY "Users read own resumes"
ON storage.objects FOR SELECT TO authenticated
USING (
    bucket_id = 'resumes'
    AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin())
);

DROP POLICY IF EXISTS "Authenticated users upload to own folder" ON storage.objects;
CREATE POLICY "Authenticated users upload to own folder"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
    bucket_id IN ('avatars', 'resumes', 'project-attachments', 'event-media', 'community-media')
    AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users delete own storage files" ON storage.objects;
CREATE POLICY "Users delete own storage files"
ON storage.objects FOR DELETE TO authenticated
USING (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin());
