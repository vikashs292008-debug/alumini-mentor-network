-- ============================================================================
-- ATRIA COMMUNITY 2.0 — Safe Rollback Script
-- File: supabase/rollback_atria_v2.sql
--
-- Reverses ONLY schema additions from 20261210000000–20261210000002 cleanly.
-- Preserves all existing profiles, mentor_profiles, sessions, posts, & messages.
-- ============================================================================

DROP VIEW IF EXISTS public.institutional_growth_impact_view;
DROP FUNCTION IF EXISTS public.book_mentorship_session_atomic(UUID, TEXT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.promote_user_role(UUID, TEXT);
DROP FUNCTION IF EXISTS public.toggle_post_bookmark(UUID);

-- Rollback V2 additive tables (note: does NOT touch core user tables)
DROP TABLE IF EXISTS public.platform_events;
DROP TABLE IF EXISTS public.message_read_receipts;
DROP TABLE IF EXISTS public.conversation_participants;
DROP TABLE IF EXISTS public.project_milestones;
DROP TABLE IF EXISTS public.collaboration_requests;
DROP TABLE IF EXISTS public.project_members;
DROP TABLE IF EXISTS public.post_bookmarks;
DROP TABLE IF EXISTS public.community_topics;
DROP TABLE IF EXISTS public.growth_intelligence_snapshots;
DROP TABLE IF EXISTS public.skill_assessments;
DROP TABLE IF EXISTS public.opportunity_applications;
DROP TABLE IF EXISTS public.learning_resources;
DROP TABLE IF EXISTS public.mentor_recommendations;
DROP TABLE IF EXISTS public.mentorship_action_items;
DROP TABLE IF EXISTS public.session_notes;
DROP TABLE IF EXISTS public.mentor_availability;
DROP TABLE IF EXISTS public.mentorship_relationships;
DROP TABLE IF EXISTS public.mentor_verifications;
DROP TABLE IF EXISTS public.user_skills;
DROP TABLE IF EXISTS public.skills;
DROP TABLE IF EXISTS public.user_preferences;
DROP TABLE IF EXISTS public.student_profiles;
DROP TABLE IF EXISTS public.user_roles;
DROP TABLE IF EXISTS public.roles;
