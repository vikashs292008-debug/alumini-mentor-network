-- ============================================================================
-- ATRIA COMMUNITY 2.0 — Atomic RPCs, Triggers & Institutional Intelligence Views
-- Migration: 20261210000002_atria_v2_rpc_and_views.sql
-- ============================================================================

-- 1. Concurrency-Safe Atomic Session Booking (Prevents Double Bookings via Row Lock)
CREATE OR REPLACE FUNCTION public.book_mentorship_session_atomic(
    p_request_id UUID,
    p_title TEXT,
    p_start_at TIMESTAMPTZ,
    p_end_at TIMESTAMPTZ,
    p_meeting_method TEXT DEFAULT 'google_meet',
    p_meeting_url TEXT DEFAULT NULL,
    p_agenda TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_req RECORD;
    v_conflict INTEGER;
    v_session_id UUID;
BEGIN
    IF p_end_at <= p_start_at THEN
        RAISE EXCEPTION 'Session end time must be after start time';
    END IF;

    SELECT * INTO v_req
    FROM public.mentorship_requests
    WHERE id = p_request_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Mentorship request not found';
    END IF;

    IF auth.uid() NOT IN (v_req.student_id, v_req.mentor_id) AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized session booking attempt';
    END IF;

    -- Lock mentor's active sessions to eliminate race-condition double booking
    PERFORM 1 FROM public.mentorship_sessions
    WHERE mentor_id = v_req.mentor_id AND status = 'scheduled'
    FOR UPDATE;

    SELECT COUNT(*) INTO v_conflict
    FROM public.mentorship_sessions
    WHERE mentor_id = v_req.mentor_id
      AND status = 'scheduled'
      AND (start_at, end_at) OVERLAPS (p_start_at, p_end_at);

    IF v_conflict > 0 THEN
        RAISE EXCEPTION 'Mentor already has a confirmed overlapping session in this slot';
    END IF;

    INSERT INTO public.mentorship_sessions (
        request_id, student_id, mentor_id, title, start_at, end_at,
        meeting_method, meeting_url, agenda, status
    ) VALUES (
        p_request_id, v_req.student_id, v_req.mentor_id, p_title, p_start_at, p_end_at,
        p_meeting_method, p_meeting_url, p_agenda, 'scheduled'
    )
    RETURNING id INTO v_session_id;

    -- Ensure long-term mentorship relationship record exists
    INSERT INTO public.mentorship_relationships (student_id, mentor_id, status, primary_goal)
    VALUES (v_req.student_id, v_req.mentor_id, 'active', v_req.topic)
    ON CONFLICT (student_id, mentor_id) DO NOTHING;

    RETURN jsonb_build_object(
        'success', TRUE,
        'session_id', v_session_id
    );
END;
$$;

-- 2. Admin-Only Role Assignment (Prevents Self-Escalation)
CREATE OR REPLACE FUNCTION public.promote_user_role(
    p_target_user_id UUID,
    p_new_role TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Forbidden: administrator privileges required';
    END IF;

    IF p_new_role NOT IN ('student', 'mentor', 'admin') THEN
        RAISE EXCEPTION 'Invalid target role %', p_new_role;
    END IF;

    UPDATE public.profiles
    SET role = p_new_role, updated_at = TIMEZONE('utc', NOW())
    WHERE id = p_target_user_id;

    INSERT INTO public.user_roles (user_id, role_code, assigned_by)
    VALUES (p_target_user_id, p_new_role, auth.uid())
    ON CONFLICT (user_id, role_code) DO NOTHING;

    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (auth.uid(), 'ROLE_UPDATED', 'profile', p_target_user_id, jsonb_build_object('new_role', p_new_role));

    RETURN jsonb_build_object('success', TRUE, 'user_id', p_target_user_id, 'role', p_new_role);
END;
$$;

-- 3. Toggle Bookmark Counter-Safe Helper
CREATE OR REPLACE FUNCTION public.toggle_post_bookmark(p_post_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_existing UUID;
BEGIN
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    SELECT id INTO v_existing
    FROM public.post_bookmarks
    WHERE post_id = p_post_id AND user_id = v_uid;

    IF v_existing IS NOT NULL THEN
        DELETE FROM public.post_bookmarks WHERE id = v_existing;
        RETURN jsonb_build_object('bookmarked', FALSE);
    END IF;

    INSERT INTO public.post_bookmarks (post_id, user_id) VALUES (p_post_id, v_uid);
    RETURN jsonb_build_object('bookmarked', TRUE);
END;
$$;

-- 4. Anonymized Institutional Growth Intelligence View (Admin & Competition Reporting)
CREATE OR REPLACE VIEW public.institutional_growth_impact_view AS
SELECT
    COUNT(*) FILTER (WHERE p.role = 'student' AND p.account_status = 'active') AS active_students,
    COUNT(*) FILTER (WHERE p.role = 'mentor' AND mp.verification_status = 'approved') AS verified_mentors,
    (SELECT COUNT(*) FROM public.mentorship_requests WHERE status = 'accepted') AS successful_matches,
    (SELECT COUNT(*) FROM public.mentorship_sessions WHERE status = 'completed') AS completed_sessions,
    (SELECT COUNT(*) FROM public.mentorship_action_items WHERE status = 'completed') AS completed_action_items,
    (SELECT COUNT(*) FROM public.opportunity_applications WHERE stage IN ('applied', 'interviewing', 'offered')) AS tracked_applications,
    (SELECT COUNT(*) FROM public.opportunity_applications WHERE stage = 'offered') AS verified_offers,
    COALESCE((SELECT ROUND(AVG(rating), 2) FROM public.feedback), 0) AS average_session_rating
FROM public.profiles p
LEFT JOIN public.mentor_profiles mp ON mp.profile_id = p.id;
