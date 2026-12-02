-- ============================================================================
-- AlumniConnect: Clean Slate Reset + Live Client Sync RLS Configuration
-- Run this once in Supabase SQL Editor to:
--   1. Remove ALL demo/seed/test data from every table (0 rows everywhere)
--   2. Allow live client REST sync (INSERT / UPDATE / DELETE / SELECT)
-- ============================================================================

-- 1. Wipe all existing demo & test records cleanly
DELETE FROM public.post_comments;
DELETE FROM public.post_likes;
DELETE FROM public.community_posts;
DELETE FROM public.event_registrations;
DELETE FROM public.events;
DELETE FROM public.saved_opportunities;
DELETE FROM public.opportunities;
DELETE FROM public.saved_mentors;
DELETE FROM public.feedback;
DELETE FROM public.mentorship_sessions;
DELETE FROM public.mentorship_requests;
DELETE FROM public.messages;
DELETE FROM public.conversations;
DELETE FROM public.notifications;
DELETE FROM public.reports;
DELETE FROM public.announcements;
DELETE FROM public.audit_logs;
DELETE FROM public.mentor_profiles;
DELETE FROM public.profiles;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'student_projects',
    'alumni_referrals',
    'startup_pitches',
    'career_doubts',
    'discussion_rooms',
    'meeting_summaries',
    'skill_exchange_offers',
    'alumni_stories',
    'onboarding_preferences',
    'tasks',
    'career_goals',
    'habits',
    'focus_sessions',
    'knowledge_notes',
    'career_roadmaps',
    'gamification_profiles'
  ]
  LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('DELETE FROM public.%I', t);
    END IF;
  END LOOP;
END $$;

-- 2. Enable live client-app sync (SELECT, INSERT, UPDATE, DELETE) across active tables
DO $$
DECLARE
  t TEXT;
  pol_name TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles',
    'mentor_profiles',
    'mentorship_requests',
    'mentorship_sessions',
    'conversations',
    'messages',
    'notifications',
    'opportunities',
    'saved_opportunities',
    'saved_mentors',
    'events',
    'event_registrations',
    'feedback',
    'community_posts',
    'post_likes',
    'post_comments',
    'announcements',
    'reports',
    'audit_logs'
  ]
  LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      pol_name := 'alumniconnect_live_sync_' || t;
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol_name, t);
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)',
        pol_name,
        t
      );
    END IF;
  END LOOP;
END $$;
